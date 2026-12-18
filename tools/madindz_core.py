#!/usr/bin/env python3
"""Shared, read-only MADINDZ API core for the CLI and local MCP server.

Phase 1 deliberately exposes only public, low-cost endpoints. Chat, memory,
places, uploads and every local-bridge tool stay out until authenticated,
scoped access exists. Standard library only: no install, no card, no secret.
"""
from __future__ import annotations

import http.client
import json
import os
import re
import time
import urllib.error
import urllib.parse
import urllib.request
from typing import Any, Callable

DEFAULT_BASE = "https://madindz.eu.org"
MAX_RESPONSE = 262_144
TIMEOUT = 15
FEATURE_ID = re.compile(r"^[a-z0-9][a-z0-9-]{0,63}$")
SKILL_ID = re.compile(r"^[a-z0-9][a-z0-9_-]{0,63}$")

TOOLS: list[dict[str, Any]] = [
    {
        "name": "madindz_health",
        "description": "Check MADINDZ public service health and capabilities. Read-only, no secret.",
        "inputSchema": {"type": "object", "properties": {}, "additionalProperties": False},
        "annotations": {"readOnlyHint": True, "destructiveHint": False, "openWorldHint": True},
    },
    {
        "name": "madindz_route",
        "description": "Classify a Darija/Arabic request into MADINDZ persona, skill and model plan without running chat.",
        "inputSchema": {
            "type": "object",
            "properties": {"text": {"type": "string", "minLength": 1, "maxLength": 1000}},
            "required": ["text"],
            "additionalProperties": False,
        },
        "annotations": {"readOnlyHint": True, "destructiveHint": False, "openWorldHint": True},
    },
    {
        "name": "madindz_skills",
        "description": "List official MADINDZ skills, or return one skill by id. Read-only.",
        "inputSchema": {
            "type": "object",
            "properties": {"id": {"type": "string", "pattern": "^[a-z0-9][a-z0-9_-]{0,63}$"}},
            "additionalProperties": False,
        },
        "annotations": {"readOnlyHint": True, "destructiveHint": False, "openWorldHint": True},
    },
    {
        "name": "madindz_feature",
        "description": "Fetch one signed lazy feature pack by id. Data only, never executable code.",
        "inputSchema": {
            "type": "object",
            "properties": {"id": {"type": "string", "pattern": "^[a-z0-9][a-z0-9-]{0,63}$"}},
            "required": ["id"],
            "additionalProperties": False,
        },
        "annotations": {"readOnlyHint": True, "destructiveHint": False, "openWorldHint": True},
    },
]


class MadindzError(RuntimeError):
    """Safe, user-facing error without upstream body or secret details."""


def validated_base(value: str | None = None) -> str:
    base = (value or os.environ.get("MADINDZ_API_BASE") or DEFAULT_BASE).rstrip("/")
    parsed = urllib.parse.urlparse(base)
    official = base == DEFAULT_BASE
    local_dev = (
        parsed.scheme == "http"
        and parsed.hostname in {"127.0.0.1", "localhost"}
        and parsed.path in {"", "/"}
        and not parsed.username and not parsed.password and not parsed.query and not parsed.fragment
    )
    if not (official or local_dev):
        raise MadindzError("MADINDZ_API_BASE must be https://madindz.eu.org or a local dev origin")
    return base


class _NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):  # noqa: ANN001
        return None


Transport = Callable[[str, str, dict[str, Any] | None], Any]


class MadindzClient:
    def __init__(self, base: str | None = None, transport: Transport | None = None):
        self.base = validated_base(base)
        self.transport = transport or self._http

    @staticmethod
    def _read_capped(stream: Any) -> bytes:
        chunks: list[bytes] = []
        total = 0
        while total <= MAX_RESPONSE:
            chunk = stream.read(min(65_536, MAX_RESPONSE + 1 - total))
            if not chunk:
                break
            chunks.append(chunk)
            total += len(chunk)
        return b"".join(chunks)

    def _http(self, method: str, path: str, body: dict[str, Any] | None,
              _retries: int = 0) -> Any:
        data = None if body is None else json.dumps(body, ensure_ascii=False).encode("utf-8")
        request = urllib.request.Request(
            self.base + path,
            data=data,
            method=method,
            headers={
                "Accept": "application/json",
                "Content-Type": "application/json; charset=utf-8",
                "User-Agent": "MADINDZ-CLI-MCP/1",
            },
        )
        opener = urllib.request.build_opener(_NoRedirect)
        attempts = 2 if method == "GET" else 1
        raw, status = b"", 0
        for attempt in range(attempts):
            try:
                with opener.open(request, timeout=TIMEOUT) as response:
                    raw = self._read_capped(response)
                    status = response.status
                break
            except urllib.error.HTTPError as exc:
                raw = self._read_capped(exc)
                status = exc.code
                break
            except (OSError, urllib.error.URLError, http.client.HTTPException) as exc:
                if attempt + 1 == attempts:
                    raise MadindzError("MADINDZ API unreachable") from exc
        if len(raw) > MAX_RESPONSE:
            raise MadindzError("MADINDZ API response too large")
        try:
            payload = json.loads(raw.decode("utf-8"))
        except (UnicodeDecodeError, json.JSONDecodeError) as exc:
            if method == "GET" and status == 200 and _retries < 4:
                time.sleep(0.2 * (_retries + 1))
                return self._http(method, path, body, _retries=_retries + 1)
            raise MadindzError(f"MADINDZ API returned invalid JSON ({status})") from exc
        if status >= 400:
            code = payload.get("error") if isinstance(payload, dict) else None
            raise MadindzError(f"MADINDZ API error {status}: {code or 'request_failed'}")
        return payload

    def call(self, name: str, arguments: dict[str, Any] | None = None) -> Any:
        args = arguments or {}
        if not isinstance(args, dict):
            raise MadindzError("arguments must be an object")
        if name == "madindz_health":
            self._only(args, set())
            return self.transport("GET", "/api/health", None)
        if name == "madindz_route":
            self._only(args, {"text"})
            text = args.get("text")
            if not isinstance(text, str) or not text.strip() or len(text) > 1000:
                raise MadindzError("text must contain 1..1000 characters")
            return self.transport("POST", "/api/route", {"text": text.strip()})
        if name == "madindz_skills":
            self._only(args, {"id"})
            skill_id = args.get("id")
            if skill_id is not None and (not isinstance(skill_id, str) or not SKILL_ID.fullmatch(skill_id)):
                raise MadindzError("invalid skill id")
            payload = self.transport("GET", "/api/skills", None)
            if skill_id is None:
                return payload
            skills = payload.get("skills", []) if isinstance(payload, dict) else []
            match = next((s for s in skills if isinstance(s, dict) and s.get("id") == skill_id), None)
            if match is None:
                raise MadindzError(f"skill not found: {skill_id}")
            return {"source": payload.get("source"), "skill": match}
        if name == "madindz_feature":
            self._only(args, {"id"})
            feature_id = args.get("id")
            if not isinstance(feature_id, str) or not FEATURE_ID.fullmatch(feature_id):
                raise MadindzError("invalid feature id")
            query = urllib.parse.urlencode({"id": feature_id})
            return self.transport("GET", f"/api/feature?{query}", None)
        raise MadindzError(f"unknown tool: {name}")

    @staticmethod
    def _only(args: dict[str, Any], allowed: set[str]) -> None:
        extra = sorted(set(args) - allowed)
        if extra:
            raise MadindzError("unexpected argument: " + ", ".join(extra))
