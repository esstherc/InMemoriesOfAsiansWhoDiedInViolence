import contextlib
import io
import json
import os
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

from run import main
from test_core import finding


class RunnerTests(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.addCleanup(self.tmp.cleanup)
        self.repo = Path(self.tmp.name)
        (self.repo / "research-agent").mkdir()
        config = {"provider": "test", "timezone": "Asia/Shanghai", "batch_size": 1,
                  "max_requests": 2, "initial_lookback_days": 7, "overlap_days": 3,
                  "discovery_tasks": [{"id": "discovery-news", "instruction": "Search"}]}
        (self.repo / "research-agent/config.json").write_text(json.dumps(config))
        (self.repo / "research-agent/policy.md").write_text("Research policy")
        person = {"id": "case-1", "name": "Example Person", "place": "Example, CA", "ready": False}
        self.original = "window.ASIAN_DATA = " + json.dumps({"people": [person]}) + ";"
        (self.repo / "data.js").write_text(self.original)
        self.state = self.repo / "state.json"
        self.out = self.repo / "reports"
        self.args = ["--repo", str(self.repo), "--state", str(self.state), "--output", str(self.out)]

    def execute(self, fn, extra=None):
        with patch.dict(os.environ, {"GITHUB_STEP_SUMMARY": ""}), contextlib.redirect_stdout(io.StringIO()), contextlib.redirect_stderr(io.StringIO()):
            return main(self.args + (extra or []), research=fn)

    @staticmethod
    def provider(**kwargs):
        task = kwargs["task"]
        return {"result": {"task_complete": True, "checked_case_ids": [p["id"] for p in task["people"]],
                    "limitations": [], "findings": [finding()] if task["people"] else []},
                "observed_urls": ["https://example.org/story"], "read_urls": ["https://example.org/story"],
                "queries": ["Example Person court update"], "usage": {"requests": 1}}

    def test_dry_run_never_calls_provider_or_changes_state(self):
        def forbidden(**kwargs): raise AssertionError("Must not call API")
        self.assertEqual(self.execute(forbidden, ["--dry-run"]), 0)
        self.assertFalse(self.state.exists())
        self.assertEqual(json.loads((self.out / "plan.json").read_text())["network_requests"], 0)

    def test_success_saves_report_without_touching_site(self):
        self.assertEqual(self.execute(self.provider), 0)
        report = json.loads((self.out / "report.json").read_text())
        self.assertEqual(report["status"], "complete")
        self.assertEqual(len(report["findings"]), 1)
        self.assertEqual((self.repo / "data.js").read_text(), self.original)
        # A rerun reports no duplicate development.
        self.assertEqual(self.execute(self.provider), 0)
        self.assertEqual(json.loads((self.out / "report.json").read_text())["findings"], [])

    def test_partial_failure_keeps_successes_and_redacts_exception(self):
        def partial(**kwargs):
            if kwargs["task"]["people"]:
                raise RuntimeError("SECRET_MUST_NOT_APPEAR")
            return self.provider(**kwargs)
        self.assertEqual(self.execute(partial), 1)
        state = json.loads(self.state.read_text())
        self.assertIn("discovery-news", state["last_success"])
        self.assertNotIn("case-1", state["last_success"])
        report = (self.out / "report.json").read_text()
        self.assertNotIn("SECRET_MUST_NOT_APPEAR", report)
        self.assertEqual(json.loads(report)["status"], "partial")

    def test_no_search_trace_fails_even_if_model_claims_success(self):
        def fabricated(**kwargs):
            result = self.provider(**kwargs)
            result["queries"] = []
            return result
        self.assertEqual(self.execute(fabricated), 1)
        self.assertEqual(json.loads(self.state.read_text()).get("last_success", {}), {})


if __name__ == "__main__":
    unittest.main()
