#!/usr/bin/env python3
"""MADINDZ CLI: same safe read-only core as the local MCP server."""
from __future__ import annotations

import argparse
import json
import sys

from madindz_core import TOOLS, MadindzClient, MadindzError


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(prog="madindz", description="MADINDZ safe CLI (read-only phase 1)")
    sub = parser.add_subparsers(dest="command", required=True)
    sub.add_parser("tools", help="list unified CLI/MCP tools")
    sub.add_parser("health", help="public service health")
    route = sub.add_parser("route", help="classify Darija text without chat")
    route.add_argument("text", nargs="+")
    skills = sub.add_parser("skills", help="list skills or show one")
    skills.add_argument("id", nargs="?")
    feature = sub.add_parser("feature", help="fetch a signed lazy feature pack")
    feature.add_argument("id")
    sub.add_parser("mcp", help="run the local stdio MCP server")
    args = parser.parse_args(argv)

    try:
        if args.command == "mcp":
            from madindz_mcp import serve
            return serve()
        if args.command == "tools":
            result = {"tools": TOOLS}
        else:
            client = MadindzClient()
            if args.command == "health":
                name, arguments = "madindz_health", {}
            elif args.command == "route":
                name, arguments = "madindz_route", {"text": " ".join(args.text)}
            elif args.command == "skills":
                name, arguments = "madindz_skills", {"id": args.id} if args.id else {}
            else:
                name, arguments = "madindz_feature", {"id": args.id}
            result = client.call(name, arguments)
    except MadindzError as exc:
        print(json.dumps({"ok": False, "error": str(exc)}, ensure_ascii=False), file=sys.stderr)
        return 1
    print(json.dumps(result, ensure_ascii=False, indent=2))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
