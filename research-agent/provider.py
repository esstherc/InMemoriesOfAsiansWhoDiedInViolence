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
    if config.get("web_search_tool") not in ("web_search", "web_search_preview"):
        raise ProviderConfigurationError("Select a supported hosted web search tool.")
    key = os.environ.get("MODEL_API_KEY", "").strip()
    if not key:
        raise ProviderConfigurationError("Missing MODEL_API_KEY. Add it under Repository secrets in GitHub Actions settings.")
    return base, key


def request_json(config, payload):
    base, key = configuration(config)
    request = Request(base + "/responses", data=json.dumps(payload).encode(), method="POST",
                      headers={"Content-Type": "application/json", "Authorization": "Bearer " + key})
    try:
        with build_opener(NoRedirect()).open(request, timeout=config.get("request_timeout_seconds", 240)) as response:
            # No automatic POST retries: a timed-out request may already be billable.
            body = response.read(16 * 1024 * 1024 + 1)
    except HTTPError as exc:
        messages = {
            400: "NewAPI rejected request parameters. Check Responses, structured output and web_search support for this model/channel.",
            401: "NewAPI rejected MODEL_API_KEY; verify the repository secret.",
            403: "NewAPI denied this model or tool; check token/channel permissions.",
            404: "NewAPI Responses endpoint or model was not found; check routing and model ID.",
            429: "NewAPI quota or rate limit reached. Check account balance and limits.",
        }
        if exc.code in messages:
            raise ProviderConfigurationError(messages[exc.code]) from None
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
        names = [person["name"], *person.get("aliases", [])]
        if any(normalize(name) and f" {normalize(name)} " in f" {query} "
               for name in names for query in normalized_queries):
            audited.add(person["id"])
    claimed = set(result["checked_case_ids"])
    if claimed - audited:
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


def research(*, task, policy, previously_reported, config):
    payload = build_payload(task, policy, previously_reported, config)
    return parse_response(request_json(config, payload), task)


if __name__ == "__main__":
    try:
        configuration(read_json(Path(__file__).with_name("config.json")))
        print("NewAPI configuration and MODEL_API_KEY are present; live capability is not yet verified.")
    except ProviderConfigurationError as exc:
        print(str(exc), file=sys.stderr)
        sys.exit(1)
