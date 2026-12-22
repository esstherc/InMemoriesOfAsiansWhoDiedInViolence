"""Provider-independent planning, evidence validation and incremental reporting."""
import hashlib
import json
import re
from datetime import date, datetime, timedelta
from pathlib import Path
from urllib.parse import parse_qsl, urlencode, urlsplit, urlunsplit
from zoneinfo import ZoneInfo


def read_json(path):
    return json.loads(Path(path).read_text(encoding="utf-8"))


def write_json(path, value):
    path = Path(path)
    path.parent.mkdir(parents=True, exist_ok=True)
    tmp = path.with_suffix(path.suffix + ".tmp")
    tmp.write_text(json.dumps(value, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    tmp.replace(path)


def canonical_url(url):
    """Remove known tracking parameters, never content-identifying parameters."""
    parts = urlsplit(url)
    if parts.scheme not in ("http", "https") or not parts.hostname or parts.username or parts.password:
        raise ValueError("Source must be a public HTTP(S) URL without credentials")
    query = [(k, v) for k, v in parse_qsl(parts.query, keep_blank_values=True)
             if not k.lower().startswith("utm_") and k.lower() not in ("fbclid", "gclid", "cmp")]
    return urlunsplit((parts.scheme.lower(), parts.netloc.lower(), parts.path or "/", urlencode(query), ""))


def normalized_place(value):
    return re.sub(r"\s+", " ", re.sub(r"\([^)]*\)", "", value).replace(" ,", ",")).strip().casefold()


def known_person_match(name, incident, place, registry):
    """Return one known person for a distinctive exact name, or a strict alias match."""
    name = name.strip().casefold()
    exact = [person for person in registry
             if any((name == alias.casefold() or name.startswith(alias.casefold() + "（")
                     or name.startswith(alias.casefold() + " ("))
                    for alias in [person["name"], *person.get("aliases", [])])
             and (not incident or not person.get("incident") or incident == person["incident"])]
    if len(exact) == 1 and len(name.split()) >= 2:
        return exact[0]
    strict = [person for person in registry
              if normalized_place(place) == normalized_place(person.get("place", ""))
              and (not incident or not person.get("incident") or incident == person["incident"])
              and any(len(alias) >= 5 and alias.casefold() in name
                      for alias in [person["name"], *person.get("aliases", [])])]
    return strict[0] if len(strict) == 1 else None


def load_registry(repo, config, state):
    text = (Path(repo) / "data.js").read_text(encoding="utf-8")
    prefix = "window.ASIAN_DATA = "
    if not text.startswith(prefix):
        raise ValueError("Unexpected data.js format; refusing to execute JavaScript")
    data = json.loads(text[len(prefix):].strip().removesuffix(";"))
    registry = []
    for person in data["people"]:
        registry.append({
            **{key: person.get(key, "") for key in ("id", "name", "place", "incident", "died", "heritage")},
            "aliases": config.get("aliases", {}).get(person["id"], []),
            "ready": person.get("ready", False),
            "known_updates": person.get("updates", []),
            "known_sources": person.get("media", []),
        })
    ids = {p["id"] for p in registry}
    # Never filter an existing record on ethnicity or publication readiness.
    for person in config.get("watchlist", []) + list(state.get("candidates", {}).values()):
        if person["id"] not in ids:
            # A prior model run may have saved a known victim under a new lead ID.
            duplicate = known_person_match(person.get("name", ""), person.get("incident", ""),
                                           person.get("place", ""), registry)
            if duplicate:
                continue
            registry.append(dict(person))
            ids.add(person["id"])
    if len(ids) != len(registry):
        raise ValueError("Duplicate registry IDs")
    return registry


def search_start(today, last_success, initial_days, overlap):
    initial = today - timedelta(days=initial_days)
    start = date.fromisoformat(last_success) - timedelta(days=overlap) if last_success else initial
    if start > today:
        raise ValueError("Last success is in the future")
    return start


def plan_tasks(registry, config, state, today, monthly=False):
    """Failed tasks keep their watermark so the next run covers the missed interval."""
    tasks = []
    watermarks = state.get("last_success", {})
    recent_days = config.get("recent_case_days", 90)
    if not isinstance(recent_days, int) or recent_days < 1:
        raise ValueError("recent_case_days must be positive")
    recent, older = [], []
    for person in registry:
        incident = person.get("incident") or person.get("died") or ""
        try:
            age = (today - date.fromisoformat(incident)).days
        except ValueError:
            age = 0  # Undated leads need prompt follow-up.
        (recent if age <= recent_days else older).append(person)
    for spec in config["discovery_tasks"]:
        start = search_start(today, watermarks.get(spec["id"]), config["initial_lookback_days"], config["overlap_days"])
        start = min(start, today - timedelta(days=config.get("discovery_rolling_days", 14)))
        if today.weekday() == 0:
            start = min(start, today - timedelta(days=30))
        tasks.append({**spec, "since": start.isoformat(), "until": today.isoformat(), "people": [],
                      "known_people": [{"id": p["id"], "name": p["name"], "place": p["place"]} for p in recent]})
    # Older cases run on the first day of each month, or on an explicit monthly run.
    people = recent + (older if monthly or today.day == 1 else [])
    people = sorted(people, key=lambda p: (watermarks.get(p["id"], ""), p["id"]))
    batch_size = config["batch_size"] if monthly or today.day == 1 else config.get("recent_batch_size", config["batch_size"])
    if not isinstance(batch_size, int) or batch_size < 1:
        raise ValueError("batch_size must be positive")
    for i in range(0, len(people), batch_size):
        batch = people[i:i + batch_size]
        start = min(search_start(today, watermarks.get(p["id"]),
                                 config.get("monthly_lookback_days", 35) if p in older else config["initial_lookback_days"],
                                 config["overlap_days"]) for p in batch)
        tasks.append({"id": f"followup-{i // batch_size + 1:02d}", "since": start.isoformat(), "until": today.isoformat(),
                      "instruction": "Search each supplied person by exact name and one combined alias query, then use event/location terms as needed. Cover legal developments, family statements, memorials, rallies, protests and vigils. Compare against known updates and prior findings. Include an undated search to catch older missed developments. This case check is complete once the exact-name and alias/event searches are attempted; list blocked or unsearched sources as limitations.",
                      "people": batch})
    return tasks


def incomplete_tasks(tasks, state, today):
    """Retry only tasks without a successful watermark for this date."""
    marks = state.get("last_success", {})
    day = today.isoformat()
    pending = []
    for task in tasks:
        keys = [task["id"]] if not task["people"] else [person["id"] for person in task["people"]]
        if any(marks.get(key) != day for key in keys):
            pending.append(task)
    return pending


def object_schema(properties):
    return {"type": "object", "properties": properties, "required": list(properties), "additionalProperties": False}


STRING = {"type": "string"}
STRINGS = {"type": "array", "items": STRING}
SOURCE_SCHEMA = object_schema({
    "url": STRING, "title": STRING, "outlet": STRING, "published_date": STRING,
    "type": {"type": "string", "enum": ["independent_news", "official", "social", "fundraiser", "other"]},
    "access": {"type": "string", "enum": ["read", "snippet", "blocked"]}, "evidence": STRING,
})
FINDING_SCHEMA = object_schema({
    "kind": {"type": "string", "enum": ["new_case", "update", "coverage_only", "excluded_lead"]},
    "case_id": STRING, "name": STRING, "place": STRING, "incident_date": STRING, "event_date": STRING,
    "event_key": STRING, "summary": STRING,
    "scope": {"type": "string", "enum": ["in_scope", "needs_human", "out_of_scope", "parked_injury"]},
    "scope_reason": STRING, "conflicts": STRINGS, "sources": {"type": "array", "items": SOURCE_SCHEMA},
})
RESULT_SCHEMA = object_schema({
    "task_complete": {"type": "boolean"}, "checked_case_ids": STRINGS,
    "limitations": STRINGS, "findings": {"type": "array", "items": FINDING_SCHEMA},
})


def validate_shape(value, schema, path="result"):
    """Small validator for this closed schema; also used for non-structured providers."""
    typ = schema["type"]
    expected = {"string": str, "boolean": bool, "object": dict, "array": list}[typ]
    if not isinstance(value, expected):
        raise ValueError(f"{path}: expected {typ}")
    if "enum" in schema and value not in schema["enum"]:
        raise ValueError(f"{path}: invalid value")
    if typ == "object":
        if set(value) != set(schema["properties"]):
            raise ValueError(f"{path}: missing or unexpected fields")
        for key, item in value.items():
            validate_shape(item, schema["properties"][key], path + "." + key)
    if typ == "array":
        for i, item in enumerate(value):
            validate_shape(item, schema["items"], f"{path}[{i}]")


def valid_date(value):
    if value and (not re.fullmatch(r"\d{4}-\d{2}-\d{2}", value) or date.fromisoformat(value).isoformat() != value):
        raise ValueError("Invalid ISO date")


def candidate_id(finding):
    identity = "|".join(finding[k].strip().casefold() for k in ("name", "place", "incident_date"))
    return "lead-" + hashlib.sha256(identity.encode()).hexdigest()[:16]


def finding_key(finding):
    identity = "|".join((finding["case_id"], finding["event_date"], finding["event_key"].strip().lower()))
    return hashlib.sha256(identity.encode()).hexdigest()


def validate_result(result, task, registry, observed_urls, read_urls):
    """Tool-provided URLs gate citations; model-only URLs can never enter reports."""
    validate_shape(result, RESULT_SCHEMA)
    known = {p["id"]: p for p in registry}
    allowed = {p["id"] for p in task["people"]}
    if not set(result["checked_case_ids"]).issubset(allowed):
        raise ValueError("Provider claimed to check IDs outside this task")
    if task["people"] and set(result["checked_case_ids"]) != allowed:
        result["task_complete"] = False
        result["limitations"].append("Some assigned people were not checked.")
    observed = {canonical_url(u) for u in observed_urls}
    opened = {canonical_url(u) for u in read_urls}
    clean = []
    for item in result["findings"]:
        for key in ("event_date", "incident_date"):
            valid_date(item[key])
        if not item["name"].strip() or not item["event_key"].strip() or not item["summary"].strip():
            raise ValueError("Finding missing identity, event key or summary")
        if item["case_id"] and item["case_id"] not in known:
            match = known_person_match(item["name"], item["incident_date"], item["place"], registry)
            if item["case_id"].startswith("lead-") and match:
                item["case_id"] = match["id"]
            else:
                raise ValueError("Unknown case_id")
        if not item["case_id"]:
            # Resolve distinctive exact names even if a model varies the city wording.
            match = known_person_match(item["name"], item["incident_date"], item["place"], registry)
            if match:
                item["case_id"] = match["id"]
            else:
                item["case_id"] = candidate_id(item)
        sources = []
        for source in item["sources"]:
            url = canonical_url(source["url"])
            valid_date(source["published_date"])
            if url not in observed:
                result["limitations"].append("Dropped a citation not present in retrieval evidence.")
                continue
            source["url"] = url
            if source["access"] == "read" and url not in opened:
                source["access"] = "snippet"
            sources.append(source)
        if not sources:
            result["limitations"].append("Dropped a finding with no retrievable source URL.")
            result["task_complete"] = False
            continue
        item["sources"] = sources
        # This labels evidence availability only, never independent verification.
        item["evidence_status"] = ("page_supported_draft" if any(
            s["access"] == "read" and s["type"] in ("independent_news", "official") and s["evidence"].strip()
            for s in sources) else "lead_only")
        item["review_status"] = "needs_human"
        item["fingerprint"] = finding_key(item)
        clean.append(item)
    result["findings"] = clean
    return result


def apply_result(state, result, task, today):
    """Persist only completed task watermarks; retain incomplete work for catch-up."""
    seen = state.setdefault("seen", {})
    fresh = []
    for item in result["findings"]:
        previous = seen.get(item["fingerprint"])
        signature = hashlib.sha256(json.dumps({k: item[k] for k in ("scope", "evidence_status", "conflicts")}, sort_keys=True, ensure_ascii=False).encode()).hexdigest()
        if previous and previous.get("signature") == signature:
            previous["last_seen"] = today.isoformat()
            continue
        fresh.append(item)
        seen[item["fingerprint"]] = {"case_id": item["case_id"], "event_date": item["event_date"],
            "event_key": item["event_key"], "summary": item["summary"], "signature": signature,
            "first_seen": previous["first_seen"] if previous else today.isoformat(), "last_seen": today.isoformat()}
        if item["case_id"].startswith("lead-") and item["scope"] != "out_of_scope":
            state.setdefault("candidates", {})[item["case_id"]] = {
                "id": item["case_id"], "name": item["name"], "place": item["place"],
                "incident": item["incident_date"], "died": "", "heritage": "", "aliases": [],
                "scope_note": item["scope_reason"], "seed_urls": [s["url"] for s in item["sources"]],
            }
    if result["task_complete"]:
        marks = state.setdefault("last_success", {})
        for key in ([task["id"]] if not task["people"] else result["checked_case_ids"]):
            marks[key] = today.isoformat()
    return fresh


def markdown_text(value):
    # Prevent HTML, accidental mentions and Markdown link injection in public reports.
    value = str(value).replace("<", "&lt;").replace(">", "&gt;").replace("@", "＠")
    return re.sub(r"([\\`*\[\]_])", r"\\\1", value).replace("\n", " ")


def render_report(run):
    out = [f"# 案件检索 · {run['date']}", "", f"运行状态：{run['status']}。已完成 {run['completed_tasks']}/{run['planned_tasks']} 个检索任务。",
           "", "以下为待核验研究材料，不自动写入纪念网站。公开社媒检索不涵盖私密、登录限定或未被索引的内容。", ""]
    for kind, title in (("new_case", "新案件线索"), ("update", "已有案件新进展"), ("coverage_only", "新增报道（无新进展）"), ("excluded_lead", "范围外／暂存线索")):
        out += [f"## {title}", ""]
        if kind == "new_case":
            items = [f for f in run["findings"] if f["kind"] in ("new_case", "update")
                     and f["case_id"].startswith("lead-")]
        elif kind == "update":
            items = [f for f in run["findings"] if f["kind"] in ("new_case", "update")
                     and not f["case_id"].startswith("lead-")]
        else:
            items = [f for f in run["findings"] if f["kind"] == kind]
        if not items:
            out += ["本轮覆盖范围内未发现新的可报告条目；不代表没有事件或进展。", ""]
        for f in items:
            out += [f"### {markdown_text(f['name'])} · {markdown_text(f['case_id'])}", "",
                    markdown_text(f["summary"]), "",
                    f"事件日期：{f['event_date'] or '待核实'}；范围：{f['scope']}；证据：{f['evidence_status']}；待人工核验。",
                    markdown_text(f["scope_reason"]), ""]
            for s in f["sources"]:
                safe_url = s['url'].replace('(', '%28').replace(')', '%29').replace(' ', '%20')
                out.append(f"- [{markdown_text(s['outlet'])} · {markdown_text(s['title'])}]({safe_url}) — {s['published_date'] or '日期不明'} / {s['access']}")
            if f["conflicts"]:
                out += ["", "待核实：" + "；".join(markdown_text(c) for c in f["conflicts"])]
            out.append("")
    out += ["## 持续待核线索", ""]
    if not run.get("unresolved_candidates"):
        out += ["暂无未归并的线索。", ""]
    for person in run.get("unresolved_candidates", []):
        out += [f"- {markdown_text(person['name'])} · {markdown_text(person['id'])}："
                f"{markdown_text(person.get('scope_note', '尚待核实。'))}"]
        for url in person.get("seed_urls", []):
            out.append(f"  - {canonical_url(url)}")
    out.append("")
    out += ["## 覆盖与失败记录", ""]
    for task in run["tasks"]:
        out.append(f"- {task['id']}: {task['status']}；{markdown_text(task.get('detail', ''))}")
        for limitation in task.get("limitations", []):
            out.append(f"  - {markdown_text(limitation)}")
    return "\n".join(out) + "\n"


def local_today(config):
    return datetime.now(ZoneInfo(config["timezone"])).date()
