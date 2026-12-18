#!/usr/bin/env python3
import io
import json
import os
import subprocess
import sys
import unittest

sys.path.insert(0, os.path.dirname(__file__))
from madindz_core import MadindzClient, MadindzError, validated_base
from madindz_mcp import handle, serve


def fake_transport(method, path, body):
    if path == "/api/health":
        return {"ok": True}
    if path == "/api/route":
        return {"text": body["text"], "domain": "write"}
    if path == "/api/skills":
        return {"source": "kv", "skills": [{"id": "write", "title": "كتابة"}]}
    if path == "/api/feature?id=story-3-pics":
        return {"id": "story-3-pics", "sha256": "abc"}
    raise AssertionError((method, path, body))


class CoreTests(unittest.TestCase):
    def setUp(self):
        self.client = MadindzClient(transport=fake_transport)

    def test_catalog_calls(self):
        self.assertTrue(self.client.call("madindz_health")["ok"])
        self.assertEqual(self.client.call("madindz_route", {"text": "اكتب لي"})["domain"], "write")
        self.assertEqual(self.client.call("madindz_skills", {"id": "write"})["skill"]["id"], "write")
        self.assertEqual(self.client.call("madindz_feature", {"id": "story-3-pics"})["id"], "story-3-pics")

    def test_rejects_unknown_extra_and_bad_ids(self):
        for name, args in [
            ("shell", {}),
            ("madindz_health", {"secret": "x"}),
            ("madindz_feature", {"id": "../secret"}),
            ("madindz_route", {"text": ""}),
        ]:
            with self.assertRaises(MadindzError):
                self.client.call(name, args)

    def test_base_allowlist(self):
        self.assertEqual(validated_base("https://madindz.eu.org"), "https://madindz.eu.org")
        self.assertEqual(validated_base("http://127.0.0.1:8787"), "http://127.0.0.1:8787")
        with self.assertRaises(MadindzError):
            validated_base("https://example.com")


class McpTests(unittest.TestCase):
    def setUp(self):
        self.client = MadindzClient(transport=fake_transport)

    def test_initialize_list_call(self):
        init = handle({"jsonrpc": "2.0", "id": 1, "method": "initialize",
                       "params": {"protocolVersion": "2025-06-18"}}, self.client)
        self.assertEqual(init["result"]["serverInfo"]["name"], "madindz")
        listed = handle({"jsonrpc": "2.0", "id": 2, "method": "tools/list"}, self.client)
        self.assertEqual(len(listed["result"]["tools"]), 4)
        called = handle({"jsonrpc": "2.0", "id": 3, "method": "tools/call",
                         "params": {"name": "madindz_health", "arguments": {}}}, self.client)
        self.assertFalse(called["result"]["isError"])
        self.assertTrue(called["result"]["structuredContent"]["ok"])

    def test_stdio_and_notification(self):
        source = io.StringIO("\n".join([
            json.dumps({"jsonrpc": "2.0", "method": "notifications/initialized"}),
            json.dumps({"jsonrpc": "2.0", "id": 9, "method": "ping"}),
        ]))
        sink = io.StringIO()
        self.assertEqual(serve(source, sink, self.client), 0)
        self.assertEqual(json.loads(sink.getvalue())["id"], 9)


class CliTests(unittest.TestCase):
    def test_tools_command_is_local(self):
        here = os.path.dirname(__file__)
        done = subprocess.run(
            [sys.executable, os.path.join(here, "madindz_cli.py"), "tools"],
            check=True, capture_output=True, text=True, timeout=10,
        )
        self.assertEqual(len(json.loads(done.stdout)["tools"]), 4)


if __name__ == "__main__":
    unittest.main()
