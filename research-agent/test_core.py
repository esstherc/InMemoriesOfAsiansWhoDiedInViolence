import copy
import json
import tempfile
import unittest
from datetime import date
from pathlib import Path

from core import (RESULT_SCHEMA, apply_result, canonical_url, incomplete_tasks, load_registry,
                  plan_tasks, render_report, validate_result, validate_shape)


def finding(**changes):
    item = {
        "kind": "update", "case_id": "case-1", "name": "Example Person", "place": "Example, CA",
        "incident_date": "2026-12-01", "event_date": "2026-12-14", "event_key": "indictment",
        "summary": "检方公布新进展。", "scope": "in_scope", "scope_reason": "测试资料",
        "conflicts": [], "sources": [{"url": "https://example.org/story?utm_source=test",
            "title": "Court update", "outlet": "Example News", "published_date": "2026-12-14",
            "type": "independent_news", "access": "read", "evidence": "An indictment was announced."}],
    }
    item.update(changes)
    return item


class CoreTests(unittest.TestCase):
    def setUp(self):
        self.today = date(2026, 12, 15)
        self.person = {"id": "case-1", "name": "Example Person", "place": "Example, CA", "incident": "2026-12-01"}
        self.task = {"id": "followup-01", "people": [self.person]}
        self.result = {"task_complete": True, "checked_case_ids": ["case-1"], "limitations": [], "findings": [finding()]}
        self.config = {"batch_size": 1, "initial_lookback_days": 7, "overlap_days": 3,
                       "discovery_tasks": [{"id": "discovery-news", "instruction": "Search"}]}

    def clean(self, result=None, observed=None, read=None):
        return validate_result(result or copy.deepcopy(self.result), self.task, [self.person],
            observed if observed is not None else ["https://example.org/story"],
            read if read is not None else ["https://example.org/story"])

    def test_url_dedupe_preserves_document_id(self):
        self.assertEqual(canonical_url("https://example.org/story?id=4&utm_source=x#top"), "https://example.org/story?id=4")
        self.assertNotEqual(canonical_url("https://example.org/?id=4"), canonical_url("https://example.org/?id=5"))
        for url in ("javascript:alert(1)", "https://user:secret@example.org/"):
            with self.assertRaises(ValueError): canonical_url(url)

    def test_model_invented_url_cannot_be_published(self):
        result = self.clean(observed=[])
        self.assertEqual(result["findings"], [])
        self.assertFalse(result["task_complete"])

    def test_snippet_is_never_upgraded_to_page_evidence(self):
        result = self.clean(read=[])
        self.assertEqual(result["findings"][0]["sources"][0]["access"], "snippet")
        self.assertEqual(result["findings"][0]["evidence_status"], "lead_only")

    def test_social_page_alone_is_only_a_lead(self):
        self.result["findings"][0]["sources"][0]["type"] = "social"
        self.assertEqual(self.clean()["findings"][0]["evidence_status"], "lead_only")

    def test_repeat_does_not_reappear_but_new_event_on_same_url_does(self):
        state = {}
        clean = self.clean()
        self.assertEqual(len(apply_result(state, clean, self.task, self.today)), 1)
        self.assertEqual(len(apply_result(state, clean, self.task, self.today)), 0)
        newer = copy.deepcopy(self.result)
        newer["findings"][0].update(event_key="sentencing", event_date="2026-12-15")
        self.assertEqual(len(apply_result(state, self.clean(newer), self.task, self.today)), 1)

    def test_new_page_evidence_resurfaces_old_lead(self):
        state = {}
        apply_result(state, self.clean(read=[]), self.task, self.today)
        self.assertEqual(len(apply_result(state, self.clean(), self.task, self.today)), 1)

    def test_incomplete_task_never_advances_watermark(self):
        self.result["checked_case_ids"] = []
        result = self.clean()
        state = {"last_success": {"case-1": "2026-12-01"}}
        apply_result(state, result, self.task, self.today)
        self.assertEqual(state["last_success"]["case-1"], "2026-12-01")
        planned = plan_tasks([self.person], self.config, state, self.today)
        self.assertEqual(planned[1]["since"], "2026-11-28")

    def test_unknown_checked_id_rejected(self):
        self.result["checked_case_ids"] = ["invented"]
        with self.assertRaises(ValueError): self.clean()

    def test_invalid_date_rejected(self):
        self.result["findings"][0]["event_date"] = "2026-02-30"
        with self.assertRaises(ValueError): self.clean()

    def test_shape_rejects_string_boolean_and_extra_fields(self):
        self.result["task_complete"] = "true"
        with self.assertRaises(ValueError): validate_shape(self.result, RESULT_SCHEMA)
        self.result["task_complete"] = True
        self.result["unexpected"] = "value"
        with self.assertRaises(ValueError): validate_shape(self.result, RESULT_SCHEMA)

    def test_registry_keeps_all_readiness_and_heritage_values(self):
        with tempfile.TemporaryDirectory() as directory:
            data = {"people": [{**self.person, "ready": False, "heritage": "Filipino"}]}
            Path(directory, "data.js").write_text("window.ASIAN_DATA = " + json.dumps(data) + ";")
            cfg = {"watchlist": [{"id": "olivia", "name": "Olivia Kim Quinn", "place": "San Francisco, CA"}]}
            people = load_registry(directory, cfg, {})
            self.assertEqual(len(people), 2)
            self.assertFalse(people[0]["ready"])
            self.assertEqual(people[1]["name"], "Olivia Kim Quinn")

    def test_registry_omits_duplicate_candidate_with_known_name_and_incident(self):
        with tempfile.TemporaryDirectory() as directory:
            known = {"id": "jacky", "name": "Jacky Jie Cai Liang", "place": "Brooklyn, NY",
                     "incident": "2026-11-25"}
            Path(directory, "data.js").write_text("window.ASIAN_DATA = " + json.dumps({"people": [known]}) + ";")
            state = {"candidates": {"lead-1": {"id": "lead-1", "name": "Jacky Jie Cai Liang (Liang Jie Cai)",
                      "place": "Brooklyn, NY (D train station)", "incident": "2026-11-25"}}}
            self.assertEqual(len(load_registry(directory, {}, state)), 1)

    def test_registry_omits_renamed_lead_with_parenthetical_neighborhood(self):
        with tempfile.TemporaryDirectory() as directory:
            known = {"id": "2026-019", "name": "Min Hong-gi (민홍기)", "place": "Los Angeles, CA",
                     "incident": "2026-11-28"}
            Path(directory, "data.js").write_text("window.ASIAN_DATA = " + json.dumps({"people": [known]}) + ";")
            state = {"candidates": {"lead-1": {"id": "lead-1", "name": "Hong Min（姓名次序待核）",
                     "place": "Los Angeles (Koreatown), CA", "incident": "2026-11-28"}}}
            config = {"aliases": {"2026-019": ["Hong Min"]}}
            self.assertEqual(len(load_registry(directory, config, state)), 1)

    def test_renamed_lead_finding_resolves_to_known_person(self):
        known = {"id": "2026-019", "name": "Min Hong-gi (민홍기)", "place": "Los Angeles, CA",
                 "incident": "2026-11-28", "aliases": ["Hong Min"]}
        task = {"id": "discovery-news", "people": []}
        result = {"task_complete": True, "checked_case_ids": [], "limitations": [], "findings": [
            finding(case_id="", name="Hong Min（旧记录）", place="Los Angeles (Koreatown), CA",
                    incident_date="2026-11-28") ]}
        clean = validate_result(result, task, [known], ["https://example.org/story"], [])
        self.assertEqual(clean["findings"][0]["case_id"], "2026-019")

    def test_exact_name_matches_known_case_despite_location_wording(self):
        known = {"id": "2026-006", "name": "Bang Cho", "place": "Los Angeles, CA",
                 "incident": "2026-04-19", "aliases": []}
        task = {"id": "discovery-news", "people": []}
        result = {"task_complete": True, "checked_case_ids": [], "limitations": [], "findings": [
            finding(case_id="", name="Bang Cho", place="Downtown Los Angeles, CA",
                    incident_date="2026-04-19") ]}
        clean = validate_result(result, task, [known], ["https://example.org/story"], [])
        self.assertEqual(clean["findings"][0]["case_id"], "2026-006")

    def test_exact_name_with_conflicting_date_does_not_merge(self):
        known = {"id": "2026-006", "name": "Bang Cho", "place": "Los Angeles, CA",
                 "incident": "2026-04-19", "aliases": []}
        task = {"id": "discovery-news", "people": []}
        result = {"task_complete": True, "checked_case_ids": [], "limitations": [], "findings": [
            finding(case_id="", name="Bang Cho", place="Downtown Los Angeles, CA",
                    incident_date="2025-04-19") ]}
        clean = validate_result(result, task, [known], ["https://example.org/story"], [])
        self.assertTrue(clean["findings"][0]["case_id"].startswith("lead-"))

    def test_previous_lead_id_resolves_after_person_is_published(self):
        known = {"id": "2026-020", "name": "Eugene Wong", "place": "San Francisco, CA",
                 "incident": "2026-12-11", "aliases": []}
        task = {"id": "discovery-community", "people": []}
        result = {"task_complete": True, "checked_case_ids": [], "limitations": [], "findings": [
            finding(case_id="lead-previous", name="Eugene Wong（黃尤金，据世界日报）",
                    place="San Francisco (Haight-Ashbury), CA", incident_date="2026-12-11") ]}
        clean = validate_result(result, task, [known], ["https://example.org/story"], [])
        self.assertEqual(clean["findings"][0]["case_id"], "2026-020")

    def test_recent_daily_and_older_monthly(self):
        people = [{"id": str(i), "name": f"Person {i}", "place": "US", "incident": "2021-03-16"} for i in range(43)]
        people.append(self.person)
        self.config["batch_size"] = 5
        tasks = plan_tasks(people, self.config, {}, self.today)
        self.assertEqual({p["id"] for t in tasks for p in t["people"]}, {"case-1"})
        self.assertEqual(len(tasks[0]["known_people"]), 1)
        monthly = plan_tasks(people, self.config, {}, date(2027, 1, 1))
        self.assertEqual({p["id"] for t in monthly for p in t["people"]}, {p["id"] for p in people})
        self.assertEqual(plan_tasks(people, self.config, {}, self.today, monthly=True)[1]["since"], "2026-11-10")

    def test_monday_discovery_backfill(self):
        monday = date(2026, 12, 14)
        tasks = plan_tasks([self.person], self.config, {}, monday)
        self.assertEqual(tasks[0]["since"], "2026-11-14")

    def test_retry_skips_only_successfully_completed_tasks_today(self):
        tasks = plan_tasks([self.person], self.config, {}, self.today)
        state = {"last_success": {"discovery-news": "2026-12-15", "case-1": "2026-12-14"}}
        self.assertEqual([task["id"] for task in incomplete_tasks(tasks, state, self.today)], ["followup-01"])

    def test_report_has_separate_objectives_and_no_html_or_mentions(self):
        f = self.clean()["findings"][0]
        f["summary"] = "<script>bad</script> @someone [link](javascript:bad)"
        report = render_report({"date": "2026-12-15", "status": "partial", "completed_tasks": 0,
            "planned_tasks": 1, "findings": [f], "tasks": [{"id": "test", "status": "partial"}]})
        self.assertIn("## 新案件线索", report)
        self.assertIn("## 已有案件新进展", report)
        self.assertNotIn("<script>", report)
        self.assertNotIn("@someone", report)

    def test_report_keeps_unpublished_candidate_visible_as_new_case_lead(self):
        lead = self.clean()["findings"][0]
        lead.update(kind="update", case_id="lead-example", name="Unpublished Person")
        known = {**lead, "kind": "new_case", "case_id": "case-1", "name": "Published Person"}
        report = render_report({"date": "2026-12-15", "status": "complete", "completed_tasks": 1,
            "planned_tasks": 1, "findings": [lead, known], "tasks": [],
            "unresolved_candidates": [{"id": "lead-example", "name": "Unpublished Person",
                "scope_note": "Identity needs review", "seed_urls": ["https://example.org/story"]}]})
        new_cases = report.split("## 新案件线索", 1)[1].split("## 已有案件新进展", 1)[0]
        updates = report.split("## 已有案件新进展", 1)[1].split("## 新增报道", 1)[0]
        self.assertIn("Unpublished Person", new_cases)
        self.assertNotIn("Published Person", new_cases)
        self.assertIn("Published Person", updates)
        self.assertIn("持续待核线索", report)


if __name__ == "__main__":
    unittest.main()
