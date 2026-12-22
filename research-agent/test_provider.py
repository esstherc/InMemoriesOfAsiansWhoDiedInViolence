import copy
import io
import json
import os
import unittest
from unittest.mock import patch
from urllib.error import HTTPError

from provider import (NoRedirect, ProviderConfigurationError, ProviderResponseError,
                      build_claude_payload, build_payload, configuration,
                      parse_claude_response, parse_response, request_json)
from test_core import finding


class ProviderTests(unittest.TestCase):
    def setUp(self):
        self.task = {"id": "followup-1", "people": [{"id": "case-1", "name": "Example Person"}]}
        self.config = {"provider": "newapi", "base_url": "https://example.org/v1", "model": "gpt-5.4",
                       "web_search_tool": "web_search", "max_tool_calls_per_request": 6, "max_output_tokens": 5000}
        self.result = {"task_complete": True, "checked_case_ids": ["case-1"], "limitations": [], "findings": [finding()]}
        self.response = {"status": "completed", "output": [
            {"type": "reasoning", "summary": [{"text": "PRIVATE_REASONING_DO_NOT_PERSIST"}]},
            {"type": "web_search_call", "status": "completed", "action": {
                "type": "search", "queries": ['"Example Person" court update'],
                "sources": [{"type": "url", "url": "https://example.org/story"}]}},
            {"type": "web_search_call", "status": "completed", "action": {
                "type": "open_page", "url": "https://example.org/story"}},
            {"type": "message", "content": [{"type": "output_text", "text": json.dumps(self.result)}]},
        ], "usage": {"input_tokens": 100, "output_tokens": 50, "private_metadata": "do not save"}}

    def test_only_tool_evidence_returned_and_reasoning_discarded(self):
        parsed = parse_response(self.response, self.task)
        self.assertEqual(parsed["observed_urls"], ["https://example.org/story"])
        self.assertEqual(parsed["read_urls"], ["https://example.org/story"])
        self.assertNotIn("PRIVATE_REASONING", json.dumps(parsed))
        self.assertNotIn("private_metadata", parsed["usage"])

    def test_model_answer_alone_cannot_claim_web_search(self):
        self.response["output"] = [self.response["output"][-1]]
        with self.assertRaises(ProviderConfigurationError): parse_response(self.response, self.task)

    def test_no_query_trace_fails_closed(self):
        del self.response["output"][1]["action"]["queries"]
        with self.assertRaises(ProviderConfigurationError): parse_response(self.response, self.task)

    def test_unsearched_person_not_marked_checked(self):
        self.response["output"][1]["action"]["queries"] = ["unrelated news"]
        result = parse_response(self.response, self.task)["result"]
        self.assertFalse(result["task_complete"])
        self.assertEqual(result["checked_case_ids"], [])

    def test_partial_name_does_not_match_other_person(self):
        self.response["output"][1]["action"]["queries"] = ["Example Personson court update"]
        self.assertEqual(parse_response(self.response, self.task)["result"]["checked_case_ids"], [])

    def test_documented_alias_counts_as_search(self):
        self.task["people"][0]["aliases"] = ["Example Alias"]
        self.response["output"][1]["action"]["queries"] = ['"Example Alias" court']
        self.assertTrue(parse_response(self.response, self.task)["result"]["task_complete"])

    def test_lead_parenthetical_attribution_is_not_part_of_search_name(self):
        self.task["people"][0]["name"] = "Eugene Wong（黃尤金，据世界日报）"
        self.response["output"][1]["action"]["queries"] = ['"Eugene Wong" San Francisco']
        self.assertEqual(parse_response(self.response, self.task)["result"]["checked_case_ids"], ["case-1"])

    def test_multi_victim_legacy_lead_requires_both_names_in_query(self):
        self.task["people"][0]["name"] = "Yan Lin 与 Grace Lin（母女）"
        self.response["output"][1]["action"]["queries"] = ['"Yan Lin" "Grace Lin" Levittown']
        self.assertEqual(parse_response(self.response, self.task)["result"]["checked_case_ids"], ["case-1"])

    def test_discovery_claims_do_not_mark_people_checked_or_fail_scan(self):
        task = {"id": "discovery-social", "people": []}
        result = {**self.result, "checked_case_ids": ["case-1"], "findings": []}
        self.response["output"][1]["action"]["queries"] = ["one", "two", "three", "four"]
        self.response["output"][-1]["content"][0]["text"] = json.dumps(result)
        parsed = parse_response(self.response, task)["result"]
        self.assertEqual(parsed["checked_case_ids"], [])
        self.assertTrue(parsed["task_complete"])

    def test_discovery_requires_multiple_distinct_queries(self):
        task = {"id": "discovery-news", "people": []}
        self.result["checked_case_ids"] = []
        self.response["output"][-1]["content"][0]["text"] = json.dumps(self.result)
        self.assertFalse(parse_response(self.response, task)["result"]["task_complete"])

    def test_incomplete_or_refused_response_rejected(self):
        self.response["status"] = "incomplete"
        with self.assertRaises(ProviderResponseError): parse_response(self.response, self.task)
        self.response["status"] = "completed"
        self.response["output"][-1]["content"] = [{"type": "refusal", "refusal": "Refused"}]
        with self.assertRaises(ProviderResponseError): parse_response(self.response, self.task)

    def test_unopened_page_cannot_be_read(self):
        self.response["output"][2]["status"] = "failed"
        self.assertEqual(parse_response(self.response, self.task)["read_urls"], [])

    def test_request_requires_real_search_and_disables_storage(self):
        payload = build_payload(self.task, "policy", [], self.config)
        self.assertFalse(payload["store"])
        self.assertEqual(payload["tool_choice"], "required")
        self.assertTrue(payload["tools"][0]["external_web_access"])
        self.assertIn("web_search_call.action.sources", payload["include"])

    def test_missing_key_has_actionable_safe_error(self):
        with patch.dict(os.environ, {"MODEL_API_KEY": ""}):
            with self.assertRaisesRegex(ProviderConfigurationError, "Repository secrets"):
                configuration(self.config)

    def test_credentials_never_forwarded_to_redirect(self):
        with self.assertRaises(ProviderConfigurationError):
            NoRedirect().redirect_request(None, None, 302, "", {}, "https://elsewhere.invalid")

    def test_http_error_body_is_not_logged(self):
        error = HTTPError("https://example.org/v1/responses", 401, "SECRET_VALUE", {}, None)
        with patch.dict(os.environ, {"MODEL_API_KEY": "SECRET_VALUE"}), patch("provider.build_opener") as opener:
            opener.return_value.open.side_effect = error
            with self.assertRaises(ProviderConfigurationError) as caught:
                request_json(self.config, {})
            self.assertNotIn("SECRET_VALUE", str(caught.exception))
            self.assertEqual(opener.return_value.open.call_count, 1)

    def test_insecure_url_rejected(self):
        self.config["base_url"] = "http://example.org/v1"
        with self.assertRaises(ProviderConfigurationError): configuration(self.config)

    def test_claude_messages_search_and_fetch_evidence(self):
        config = {**self.config, "api_style": "anthropic_messages",
                  "model": "claude-sonnet-5-5", "web_search_tool": "web_search_20250305",
                  "web_fetch_tool": "web_fetch_20250910"}
        payload = build_claude_payload(self.task, "policy", [], config)
        self.assertEqual(payload["model"], "claude-sonnet-5-5")
        self.assertEqual(payload["tools"][0]["type"], "web_search_20250305")
        self.assertEqual(payload["tools"][1]["type"], "web_fetch_20250910")
        self.assertEqual(payload["tools"][1]["max_content_tokens"], 3000)
        response = {"stop_reason": "end_turn", "content": [
            {"type": "server_tool_use", "id": "search-1", "name": "web_search",
             "input": {"query": '"Example Person" court update'}},
            {"type": "web_search_tool_result", "tool_use_id": "search-1", "content": [
                {"type": "web_search_result", "url": "https://example.org/story"}]},
            {"type": "server_tool_use", "id": "fetch-1", "name": "web_fetch",
             "input": {"url": "https://example.org/story"}},
            {"type": "web_fetch_tool_result", "tool_use_id": "fetch-1", "content": [
                {"type": "web_fetch_result", "content": "Article text"}]},
            {"type": "text", "text": json.dumps(self.result)}],
            "usage": {"input_tokens": 100, "output_tokens": 50,
                      "server_tool_use": {"web_search_requests": 1}}}
        parsed = parse_claude_response(response, self.task)
        self.assertEqual(parsed["read_urls"], ["https://example.org/story"])
        self.assertEqual(parsed["queries"], ['"Example Person" court update'])
        response["content"][3]["content"] = {"type": "web_fetch_tool_result_error", "error_code": "blocked"}
        self.assertEqual(parse_claude_response(response, self.task)["read_urls"], [])

    def test_claude_requires_real_tool_results(self):
        response = {"stop_reason": "end_turn", "content": [{"type": "text", "text": json.dumps(self.result)}]}
        with self.assertRaises(ProviderConfigurationError):
            parse_claude_response(response, self.task)

    def test_claude_discovery_drops_unverified_checked_people(self):
        task = {"id": "discovery-social", "people": []}
        result = {**self.result, "checked_case_ids": ["case-1"], "findings": []}
        content = []
        for index in range(4):
            key = f"search-{index}"
            content.extend([
                {"type": "server_tool_use", "id": key, "name": "web_search", "input": {"query": f"site:example.org case {index}"}},
                {"type": "web_search_tool_result", "tool_use_id": key, "content": []},
            ])
        content.append({"type": "text", "text": json.dumps(result)})
        parsed = parse_claude_response({"stop_reason": "end_turn", "content": content}, task)["result"]
        self.assertEqual(parsed["checked_case_ids"], [])
        self.assertTrue(parsed["task_complete"])

    def test_claude_audits_both_names_in_composite_lead(self):
        task = {"id": "followup-01", "people": [{"id": "lead-1", "name": "Yan Lin 与 Grace Lin（母女）"}]}
        result = {**self.result, "checked_case_ids": ["lead-1"], "findings": []}
        response = {"stop_reason": "end_turn", "content": [
            {"type": "server_tool_use", "id": "search-1", "name": "web_search", "input": {"query": '"Yan Lin" "Grace Lin" Levittown'}},
            {"type": "web_search_tool_result", "tool_use_id": "search-1", "content": []},
            {"type": "text", "text": json.dumps(result)},
        ]}
        parsed = parse_claude_response(response, task)["result"]
        self.assertEqual(parsed["checked_case_ids"], ["lead-1"])
        self.assertTrue(parsed["task_complete"])

    def test_html_error_is_distinguished_from_model_permission(self):
        error = HTTPError("https://example.org/v1/responses", 403, "Forbidden",
                          {"Content-Type": "text/html"}, io.BytesIO(b"<html>SECRET_VALUE</html>"))
        with patch.dict(os.environ, {"MODEL_API_KEY": "SECRET_VALUE"}), patch("provider.build_opener") as opener:
            opener.return_value.open.side_effect = error
            with self.assertRaisesRegex(ProviderConfigurationError, "HTML error") as caught:
                request_json(self.config, {})
            self.assertNotIn("SECRET_VALUE", str(caught.exception))


if __name__ == "__main__":
    unittest.main()
