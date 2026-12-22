#!/usr/bin/env python3
"""Research runner. --dry-run plans coverage without credentials or network."""
import argparse
import json
import os
import sys
from pathlib import Path

from core import (apply_result, incomplete_tasks, known_person_match, load_registry, local_today, plan_tasks, read_json,
                  render_report, validate_result, write_json)
from provider import ProviderConfigurationError, ProviderResponseError


def main(argv=None, research=None):
    parser = argparse.ArgumentParser()
    parser.add_argument("--repo", type=Path, default=Path(__file__).resolve().parent.parent)
    parser.add_argument("--state", type=Path)
    parser.add_argument("--output", type=Path)
    parser.add_argument("--dry-run", action="store_true")
    parser.add_argument("--smoke", action="store_true", help="Check live search for one watchlist case; use isolated state")
    parser.add_argument("--monthly", action="store_true", help="Include older cases outside the first of the month")
    parser.add_argument("--retry-incomplete", action="store_true", help="Retry only tasks not completed today")
    args = parser.parse_args(argv)
    repo = args.repo.resolve()
    config = read_json(repo / "research-agent/config.json")
    today = local_today(config)
    state_path = args.state or repo / ("research-agent/local/smoke-state.json" if args.smoke else "research-agent/local/state.json")
    output = args.output or repo / "research-agent/local/reports" / today.isoformat()
    state = read_json(state_path) if state_path.exists() else {"version": 1}
    if state.get("version") != 1:
        raise ValueError("Unsupported state version")
    registry = load_registry(repo, config, state)
    published = [person for person in registry if not person["id"].startswith("lead-")]
    unresolved = [person for person in state.get("candidates", {}).values()
                  if not known_person_match(person.get("name", ""),
                      person.get("incident", ""), person.get("place", ""), published)]
    tasks = plan_tasks(registry, config, state, today, monthly=args.monthly)
    if not args.smoke:
        tasks = incomplete_tasks(tasks, state, today)
    if args.smoke:
        person = next((p for p in registry if p["id"] == "watch-olivia-kim-quinn"), registry[0])
        tasks = [{"id": "smoke-live-search", "since": (today.replace(day=1)).isoformat(),
                  "until": today.isoformat(), "people": [person],
                  "instruction": "Search this person's exact name for the latest news; open at least one independent or official source. Return supported facts or clearly marked leads. This tests actual live search, not recall."}]
        config = {**config, "max_tool_calls_per_request": 4, "max_output_tokens": 12000}
    if args.dry_run:
        plan = {"date": today.isoformat(), "people": len(registry), "tasks": tasks,
                "request_limit": config["max_requests"], "provider": config["provider"],
                "network_requests": 0, "note": "Plan only; nothing has been searched."}
        write_json(output / "plan.json", plan)
        print(f"Dry run: {len(registry)} people, {len(tasks)} tasks, no API calls. Plan: {output / 'plan.json'}")
        return 0

    if research is None:
        from provider import research
    policy = (repo / "research-agent/policy.md").read_text(encoding="utf-8")
    run = {"date": today.isoformat(), "status": "partial", "planned_tasks": len(tasks),
           "completed_tasks": 0, "findings": [], "tasks": [], "usage": [],
           "unresolved_candidates": unresolved}

    def persist():
        write_json(output / "report.json", run)
        (output / "report.md").write_text(render_report(run), encoding="utf-8")
        write_json(state_path, state)

    for index, task in enumerate(tasks):
        entry = {"id": task["id"], "status": "not_run", "since": task["since"],
                 "assigned_ids": [p["id"] for p in task["people"]], "limitations": []}
        run["tasks"].append(entry)
        if index >= config["max_requests"]:
            entry["detail"] = "Request limit reached; coverage will be retried on its next scheduled run."
            persist()
            continue
        prior = list(state.get("seen", {}).values())
        if task["people"]:
            assigned = set(entry["assigned_ids"])
            prior = [p for p in prior if p["case_id"] in assigned]
        else:
            prior = sorted(prior, key=lambda p: p.get("last_seen", ""), reverse=True)[:25]
        try:
            response = research(task=task, policy=policy, previously_reported=prior, config=config)
            result = validate_result(response["result"], task, registry,
                                     response["observed_urls"], response["read_urls"])
            if not response.get("queries"):
                raise ValueError("No retrieval queries recorded; cannot count as searched")
            # Keep factual evidence and retrieval metadata only, never raw model reasoning.
            write_json(output / "evidence" / (task["id"] + ".json"), {
                "result": result, "queries": response["queries"],
                "observed_urls": response["observed_urls"], "read_urls": response["read_urls"],
                "usage": response.get("usage", {}),
            })
            fresh = apply_result(state, result, task, today)
            run["findings"].extend(fresh)
            entry.update(status="complete" if result["task_complete"] else "partial",
                         checked_case_ids=result["checked_case_ids"], limitations=result["limitations"],
                         detail=f"{len(fresh)} new report entries")
            run["completed_tasks"] += int(result["task_complete"])
            run["usage"].append(response.get("usage", {}))
        except Exception as exc:
            # Never print provider response bodies, headers or credentials.
            if isinstance(exc, (ProviderConfigurationError, ProviderResponseError)):
                detail = str(exc)
            elif isinstance(exc, ValueError):
                known = ("Provider claimed to check IDs outside this task", "Invalid ISO date",
                         "Finding missing identity, event key or summary", "Unknown case_id",
                         "Source must be a public HTTP(S) URL without credentials")
                reason = next((item for item in known if str(exc).startswith(item)), "Result validation error")
                detail = f"{reason}; task failed and watermark unchanged."
            else:
                detail = f"{type(exc).__name__}: task failed; watermark unchanged. Check provider configuration, credentials, quota or response schema."
            entry.update(status="failed", detail=detail)
            print(f"{task['id']}: {entry['detail']}", file=sys.stderr)
            if isinstance(exc, (ImportError, NotImplementedError, ProviderConfigurationError)):
                # A missing adapter is global, not a transient per-case failure.
                for rest in tasks[index + 1:]:
                    run["tasks"].append({"id": rest["id"], "status": "not_run", "detail": "Provider is not configured.", "limitations": []})
                persist()
                break
        persist()

    run["status"] = "complete" if run["completed_tasks"] == len(tasks) else "partial"
    persist()
    summary = os.environ.get("GITHUB_STEP_SUMMARY")
    if summary:
        with open(summary, "a", encoding="utf-8") as handle:
            handle.write(render_report(run))
    print(f"Research {run['status']}: {run['completed_tasks']}/{len(tasks)} tasks. Report: {output / 'report.md'}")
    return 0 if run["status"] == "complete" else 1


if __name__ == "__main__":
    sys.exit(main())
