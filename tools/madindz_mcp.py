#!/usr/bin/env python3
"""Local stdio MCP server for MADINDZ phase 1.

Transport is newline-delimited JSON-RPC 2.0 on stdin/stdout. Logs never go
to stdout. Only the shared read-only catalog is exposed; no bridge, shell,
memory, chat or upload tool exists here.
"""
from __future__ import annotations

import json
import sys
from typing import Any, TextIO

from madindz_core import TOOLS, MadindzClient, MadindzError

SERVER_INFO = {"name": "madindz", "title": "MADINDZ", "version": "1.0.0"}


def handle(message: Any, client: MadindzClient) -> dict[str, Any] | None:
    if not isinstance(message, dict) or message.get("jsonrpc") != "2.0":
        return _error(None, -32600, "Invalid Request")
    method = message.get("method")
    request_id = message.get("id")
    params = message.get("params") or {}
    if not isinstance(params, dict):
        return _error(request_id, -32602, "Invalid params")
    if method == "notifications/initialized":
        return None
    if method == "initialize":
        requested = params.get("protocolVersion")
        version = requested if isinstance(requested, str) and requested else "2024-11-05"
        return _result(request_id, {
            "protocolVersion": version,
            "capabilities": {"tools": {"listChanged": False}},
            "serverInfo": SERVER_INFO,
            "instructions": "Read-only MADINDZ health, Darija routing, skills and signed feature packs. No local computer control.",
        })
    if method == "ping":
        return _result(request_id, {})
    if method == "tools/list":
        return _result(request_id, {"tools": TOOLS})
    if method == "tools/call":
        name = params.get("name")
        arguments = params.get("arguments") or {}
        if not isinstance(name, str) or not isinstance(arguments, dict):
            return _error(request_id, -32602, "Invalid params")
        try:
            value = client.call(name, arguments)
        except MadindzError as exc:
            return _result(request_id, {
                "content": [{"type": "text", "text": str(exc)}],
                "isError": True,
            })
        return _result(request_id, {
            "content": [{"type": "text", "text": json.dumps(value, ensure_ascii=False)}],
            "structuredContent": value if isinstance(value, dict) else {"value": value},
            "isError": False,
        })
    if request_id is None:
        return None
    return _error(request_id, -32601, "Method not found")


def _result(request_id: Any, result: Any) -> dict[str, Any]:
    return {"jsonrpc": "2.0", "id": request_id, "result": result}


def _error(request_id: Any, code: int, message: str) -> dict[str, Any]:
    return {"jsonrpc": "2.0", "id": request_id, "error": {"code": code, "message": message}}


def serve(stdin: TextIO = sys.stdin, stdout: TextIO = sys.stdout,
          client: MadindzClient | None = None) -> int:
    active = client or MadindzClient()
    for line in stdin:
        if not line.strip():
            continue
        try:
            message = json.loads(line)
        except json.JSONDecodeError:
            response = _error(None, -32700, "Parse error")
        else:
            response = handle(message, active)
        if response is not None:
            stdout.write(json.dumps(response, ensure_ascii=False, separators=(",", ":")) + "\n")
            stdout.flush()
    return 0


if __name__ == "__main__":
    raise SystemExit(serve())
