"""NewAPI Responses adapter using hosted web search, with evidence-gated output."""
import json
import os
import re
import sys
from pathlib import Path
from urllib.error import HTTPError, URLError
from urllib.parse import urlsplit
from urllib.request import HTTPRedirectHandler, Request, build_opener

from core import RESULT_SCHEMA, canonical_url, read_json, validate_shape

USER_AGENT = "MemorialResearchAgent/1.0 (+https://github.com/esstherc/InMemoriesOfAsiansWhoDiedInViolence)"


class ProviderConfigurationError(RuntimeError):
    """Only application-authored, credential-free messages belong in this error."""


class ProviderResponseError(RuntimeError):
    pass


class NoRedirect(HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        raise ProviderConfigurationError("API redirect refused; check the configured HTTPS base URL.")


def configuration(config):
    base = config.get("base_url", "").rstrip("/")
    parsed = urlsplit(base)
    if (config.get("provider") != "newapi" or parsed.scheme != "https" or not parsed.hostname
            or parsed.username or parsed.password or parsed.query or parsed.fragment):
        raise ProviderConfigurationError("Set provider=newapi and a valid HTTPS base_url in config.json.")
    if not config.get("model", "").strip():
        raise ProviderConfigurationError("Set the NewAPI model ID in config.json.")
    allowed_tools = ("web_search_20250305",) if config.get("api_style") == "anthropic_messages" else ("web_search", "web_search_preview")
    if config.get("web_search_tool") not in allowed_tools:
        raise ProviderConfigurationError("Select a supported hosted web search tool.")
    key = os.environ.get("MODEL_API_KEY", "").strip()
    if not key:
        raise ProviderConfigurationError("Missing MODEL_API_KEY. Add it under Repository secrets in GitHub Actions settings.")
    return base, key


def request_json(config, payload):
    base, key = configuration(config)
    native = config.get("api_style") == "anthropic_messages"
    headers = {"Content-Type": "application/json", "User-Agent": USER_AGENT, "Accept": "application/json"}
    headers.update({"x-api-key": key, "anthropic-version": "2023-06-01"} if native else {"Authorization": "Bearer " + key})
    request = Request(base + ("/messages" if native else "/responses"),
                      data=json.dumps(payload).encode(), method="POST", headers=headers)
    try:
        with build_opener(NoRedirect()).open(request, timeout=config.get("request_timeout_seconds", 240)) as response:
            # No automatic POST retries: a timed-out request may already be billable.
            body = response.read(16 * 1024 * 1024 + 1)
    except HTTPError as exc:
        content_type = exc.headers.get("Content-Type", "") if exc.headers else ""
        body = exc.read(8192) if exc.fp is not None else b""
        hints = []
        if "text/html" in content_type:
            hints.append("HTML error page; possible edge/WAF denial rather than a model error")
        try:
            error = json.loads(body).get("error", {})
            message = (error.get("message", "") if isinstance(error, dict) else "").lower()
            for words, label in ((["ip", "ip地址", "ip 地址"], "IP restriction"),
                                 (["token", "令牌", "密钥"], "token restriction"),
                                 (["channel", "渠道"], "channel restriction"),
                                 (["model", "模型"], "model restriction"),
                                 (["quota", "余额", "额度"], "quota restriction")):
                if any(word in message for word in words):
                    hints.append(label)
        except (ValueError, AttributeError, UnicodeDecodeError):
            pass
        messages = {
            400: "NewAPI rejected request parameters. Check Responses, structured output and web_search support for this model/channel.",
            401: "NewAPI rejected MODEL_API_KEY; verify the repository secret.",
            403: "NewAPI returned HTTP 403. Check the diagnostic hints for token, model/channel, IP or edge restrictions.",
            404: "NewAPI Responses endpoint or model was not found; check routing and model ID.",
            429: "NewAPI quota or rate limit reached. Check account balance and limits.",
        }
        if exc.code in messages:
            suffix = " Hints: " + ", ".join(hints) if hints else ""
            raise ProviderConfigurationError(messages[exc.code] + suffix) from None
        raise ProviderResponseError(f"NewAPI HTTP {exc.code}; response body omitted.") from None
    except (URLError, TimeoutError, OSError):
        raise ProviderResponseError("NewAPI network error or timeout; request was not retried.") from None
    if len(body) > 16 * 1024 * 1024:
        raise ProviderResponseError("NewAPI response exceeded the size limit.")
    try:
        return json.loads(body)
    except (ValueError, UnicodeDecodeError):
        raise ProviderResponseError("NewAPI did not return valid JSON.") from None


def build_payload(task, policy, previously_reported, config):
    tool = {"type": config["web_search_tool"]}
    if tool["type"] == "web_search":
        tool["external_web_access"] = True
    return {
        "model": config["model"], "store": False, "stream": False,
        "reasoning": {"effort": config.get("reasoning_effort", "low")},
        "tools": [tool], "tool_choice": "required",
        "max_tool_calls": config["max_tool_calls_per_request"],
        "max_output_tokens": config["max_output_tokens"],
        "include": ["web_search_call.action.sources"],
        "instructions": policy + "\nUse exact supplied names in search queries so coverage can be audited. Return only the required factual JSON. Never include hidden reasoning.",
        "input": json.dumps({"task": task, "previously_reported": previously_reported}, ensure_ascii=False),
        "text": {"format": {"type": "json_schema", "name": "daily_research", "strict": True, "schema": RESULT_SCHEMA}},
    }


def normalize(value):
    return re.sub(r"[^\w]+", " ", value.casefold()).strip()


def searchable_names(person):
    # Research leads may append a parenthetical attribution to the actual name.
    primary = re.split(r"[（(]", person["name"], maxsplit=1)[0].strip()
    # A legacy lead can contain two victims joined by a connector. Require both
    # names in the query, while allowing quotation marks between them.
    primary = re.sub(r"\s+(?:与|和|and|&)\s+", " ", primary, flags=re.IGNORECASE)
    return list(dict.fromkeys([primary, *person.get("aliases", [])]))


def parse_response(response, task):
    if not isinstance(response, dict) or response.get("status") != "completed" or response.get("error"):
        raise ProviderResponseError("NewAPI returned an incomplete or failed response.")
    text, queries, observed, opened = [], [], set(), set()
    search_calls = 0

    def add_url(value, target):
        if isinstance(value, str):
            try:
                target.add(canonical_url(value))
            except ValueError:
                pass

    for item in response.get("output", []):
        if item.get("type") == "web_search_call" and item.get("status") == "completed":
            action = item.get("action", {})
            if action.get("type") == "search":
                search_calls += 1
                raw_queries = action.get("queries", [])
                if isinstance(raw_queries, str):
                    raw_queries = [raw_queries]
                if isinstance(action.get("query"), str):
                    raw_queries = [*raw_queries, action["query"]]
                queries.extend(q for q in raw_queries if isinstance(q, str) and q.strip())
            # These URLs originate in tool metadata, never in the model's answer.
            for source in action.get("sources", []):
                if isinstance(source, dict):
                    add_url(source.get("url"), observed)
            if action.get("type") in ("open_page", "find_in_page"):
                add_url(action.get("url"), observed)
                if action.get("type") == "open_page":
                    add_url(action.get("url"), opened)
        elif item.get("type") == "message":
            for content in item.get("content", []):
                if content.get("type") == "refusal":
                    raise ProviderResponseError("Model refused the request.")
                if content.get("type") == "output_text":
                    text.append(content.get("text", ""))
        # Deliberately discard reasoning items and all unneeded response fields.
    if not search_calls or not queries:
        raise ProviderConfigurationError("No auditable web-search queries returned. Check NewAPI tool passthrough; plain model answers cannot substitute for retrieval.")
    try:
        result = json.loads("".join(text))
        validate_shape(result, RESULT_SCHEMA)
    except (ValueError, TypeError):
        raise ProviderResponseError("Model output did not match the research schema.") from None

    normalized_queries = [normalize(q) for q in queries]
    audited = set()
    for person in task["people"]:
        names = searchable_names(person)
        if any(normalize(name) and f" {normalize(name)} " in f" {query} "
               for name in names for query in normalized_queries):
            audited.add(person["id"])
    claimed = set(result["checked_case_ids"])
    if not task["people"] and claimed:
        result["checked_case_ids"] = []
        result["limitations"].append("发现任务不计入逐人核查；已忽略模型声称的个人检查记录。")
    elif claimed - audited:
        result["checked_case_ids"] = sorted(claimed & audited)
        result["task_complete"] = False
        result["limitations"].append("部分人物缺少可审计的姓名检索记录，未记为已查。")
    if not task["people"] and len(set(queries)) < 4:
        result["task_complete"] = False
        result["limitations"].append("发现任务实际查询不足四条，保留补查。")
    usage = response.get("usage") or {}
    usage = {k: usage[k] for k in ("input_tokens", "output_tokens", "total_tokens")
             if isinstance(usage.get(k), int)}
    usage["web_search_calls"] = search_calls
    usage["requests"] = 1
    return {"result": result, "observed_urls": sorted(observed), "read_urls": sorted(opened),
            "queries": list(dict.fromkeys(queries)), "usage": usage}


def build_claude_payload(task, policy, previously_reported, config):
    return {
        "model": config["model"], "max_tokens": config["max_output_tokens"],
        "system": policy + "\nUse exact supplied names in queries; for a lead with a parenthetical attribution, search the name before the parenthesis. Run the bounded searches requested by this task, then open one or two of the strongest original pages; do not spend the entire search budget on exploratory queries. A discovery task is complete after its four requested searches, even if other sources or known_people remain unsearched; followups cover known_people individually. Name coverage gaps in limitations. A followup is complete after searching every assigned person by exact name and alias/event terms. Include every actually searched assigned ID in checked_case_ids. Search is never exhaustive. Use only valid ISO dates or empty strings, and only supplied IDs for existing cases. Return only JSON matching the output contract, no markdown fences. Include only new developments, at most five findings per task and at most two sources per finding. Keep each summary under 70 words and each source evidence under 35 words. If more findings exist, mark task_complete false and list the remaining leads in limitations.",
        "messages": [{"role": "user", "content": json.dumps({"task": task,
            "previously_reported": previously_reported, "output_schema": RESULT_SCHEMA}, ensure_ascii=False)}],
        "tools": [
            {"type": config["web_search_tool"], "name": "web_search", "max_uses": config["max_tool_calls_per_request"]},
            {"type": config["web_fetch_tool"], "name": "web_fetch",
             "max_uses": min(2, config["max_tool_calls_per_request"]),
             "max_content_tokens": config.get("max_fetch_content_tokens", 3000)}],
    }


def parse_claude_response(response, task):
    if not isinstance(response, dict) or response.get("stop_reason") != "end_turn":
        reason = response.get("stop_reason", "unknown") if isinstance(response, dict) else "invalid_response"
        if reason not in ("max_tokens", "pause_turn", "tool_use", "stop_sequence", "unknown", "invalid_response"):
            reason = "other"
        raise ProviderResponseError(f"NewAPI Claude response ended with {reason}; report incomplete.")
    queries, observed, opened, text_parts = [], set(), set(), []
    search_uses, fetch_uses = 0, 0
    uses = {}
    for block in response.get("content", []):
        if block.get("type") == "server_tool_use":
            uses[block.get("id")] = block
        elif block.get("type") == "web_search_tool_result":
            content = block.get("content")
            if isinstance(content, dict):
                raise ProviderResponseError("Claude web search returned a tool error.")
            if not isinstance(content, list):
                raise ProviderResponseError("Claude web search did not return auditable results.")
            use = uses.get(block.get("tool_use_id"), {})
            query = use.get("input", {}).get("query", "")
            if use.get("name") != "web_search" or not isinstance(query, str) or not query.strip():
                raise ProviderResponseError("Claude web search query metadata was missing.")
            search_uses += 1
            queries.append(query)
            for source in content:
                if isinstance(source, dict) and source.get("type") == "web_search_result":
                    try: observed.add(canonical_url(source.get("url", "")))
                    except ValueError: pass
        elif block.get("type") == "web_fetch_tool_result":
            content = block.get("content")
            if isinstance(content, dict) and content.get("type", "").endswith("error"):
                continue
            use = uses.get(block.get("tool_use_id"), {})
            url = use.get("input", {}).get("url", "")
            if use.get("name") == "web_fetch":
                try:
                    url = canonical_url(url)
                    # A successful fetch carries page text; a search result does not.
                    if content:
                        observed.add(url)
                        opened.add(url)
                        fetch_uses += 1
                except ValueError:
                    pass
        elif block.get("type") == "text":
            text_parts.append(block.get("text", ""))
    if not search_uses or not queries:
        raise ProviderConfigurationError("Claude channel returned no auditable web searches. Check NewAPI's web-search passthrough.")
    try:
        result = json.loads("".join(text_parts))
        validate_shape(result, RESULT_SCHEMA)
    except (ValueError, TypeError):
        raise ProviderResponseError("Claude output did not match the research schema.") from None
    normalized_queries = [normalize(q) for q in queries]
    audited = {person["id"] for person in task["people"] if any(
        normalize(name) and f" {normalize(name)} " in f" {query} "
        for name in searchable_names(person) for query in normalized_queries)}
    claimed = set(result["checked_case_ids"])
    if not task["people"] and claimed:
        result["checked_case_ids"] = []
        result["limitations"].append("发现任务不计入逐人核查；已忽略模型声称的个人检查记录。")
    elif claimed - audited:
        result["checked_case_ids"] = sorted(claimed & audited)
        result["task_complete"] = False
        result["limitations"].append("部分人物缺少可审计的姓名检索记录，未记为已查。")
    if not task["people"] and len(set(queries)) < 4:
        result["task_complete"] = False
        result["limitations"].append("发现任务实际查询不足四条，保留补查。")
    usage = response.get("usage") or {}
    usage = {k: usage[k] for k in ("input_tokens", "output_tokens") if isinstance(usage.get(k), int)}
    usage.update(web_search_calls=search_uses, web_fetch_calls=fetch_uses, requests=1)
    return {"result": result, "observed_urls": sorted(observed), "read_urls": sorted(opened),
            "queries": list(dict.fromkeys(queries)), "usage": usage}


def research(*, task, policy, previously_reported, config):
    if config.get("api_style") == "anthropic_messages":
        payload = build_claude_payload(task, policy, previously_reported, config)
        return parse_claude_response(request_json(config, payload), task)
    payload = build_payload(task, policy, previously_reported, config)
    return parse_response(request_json(config, payload), task)


def diagnose(config):
    """Read-only model catalog probe. Never echo API error bodies or credentials."""
    base, key = configuration(config)
    req = Request(base + "/models", headers={"Authorization": "Bearer " + key,
                  "User-Agent": USER_AGENT, "Accept": "application/json"})
    try:
        with build_opener(NoRedirect()).open(req, timeout=30) as response:
            data = json.loads(response.read(2 * 1024 * 1024))
        models = [m.get("id", "") for m in data.get("data", []) if isinstance(m, dict)]
        selected = config["model"] in models
        candidates = [m for m in models if re.fullmatch(r"[A-Za-z0-9_.:/-]{1,120}", m)
                      and any(s in m.lower() for s in ("gpt", "search", "sonar", "gemini"))][:80]
        print(json.dumps({"model_catalog_status": 200, "selected_model_listed": selected,
                          "model_count": len(models), "candidate_model_ids": candidates}, ensure_ascii=False))
    except HTTPError as exc:
        print(json.dumps({"model_catalog_status": exc.code,
                          "html_error": "text/html" in exc.headers.get("Content-Type", "")}))
    except (URLError, TimeoutError, ValueError, OSError):
        print("Model catalog request failed; no credential or response body logged.")


if __name__ == "__main__":
    try:
        config = read_json(Path(__file__).with_name("config.json"))
        configuration(config)
        print("NewAPI configuration and MODEL_API_KEY are present; live capability is not yet verified.")
        if "--diagnose" in sys.argv:
            diagnose(config)
    except ProviderConfigurationError as exc:
        print(str(exc), file=sys.stderr)
        sys.exit(1)
