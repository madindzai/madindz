#!/usr/bin/env python3
"""Regression tests from OpenClaw/agent incidents: pairing, shell, SSRF,
sensitive reads, skill-scanner evasion. Run: python3 tests/test_agent_safety.py"""
import importlib.util, sys, tempfile
from pathlib import Path
ROOT = Path(__file__).resolve().parents[1]
spec = importlib.util.spec_from_file_location("bridge", ROOT / "bridge/madindz_bridge.py")
b = importlib.util.module_from_spec(spec); spec.loader.exec_module(b)
ok = 0
def check(name, cond):
    global ok; assert cond, name; ok += 1; print("ok", name)
def rejects(fn):
    try: fn(); return False
    except Exception: return True

# Pairing: one-time, expiry, lockout (no permanent token accepted)
code = b._rotate_pair_code()
check("pair once", b._pair_ok(code) and not b._pair_ok(code))
check("long token rejected", not b._pair_ok(b.TOKEN))
b.PAIR_STATE["expires"] = 0
check("expired rejected", not b._pair_ok(b.PAIR_STATE["code"]))
b._rotate_pair_code()
for _ in range(b.AUTH_MAX_FAILS): b._pair_ok("000000" if b.PAIR_STATE["code"] != "000000" else "111111")
check("lockout", b.PAIR_STATE["locked_until"] > 0 and not b._pair_ok(b.PAIR_STATE["code"]))

# Shell: argv/data only, no expansion/chaining/argument tricks
check("echo literal", b.act_shell({"command": "echo salam"})["stdout"] == "salam\n")
for bad in ("echo %PATH%", "dir C:\\Users", "whoami /all", "echo a && whoami",
            "date 2026-01-01", "ipconfig /release", "dir ../secret"):
    check("shell rejects " + bad, rejects(lambda bad=bad: b._shell_plan(bad)))

# URL/SSRF: no credentials, localhost, private or metadata targets
check("public url", b._public_url("https://example.com/x"))
for bad in ("http://127.0.0.1:8765", "http://192.168.1.1", "https://user:pass@example.com",
            "http://metadata.google.internal", "file:///etc/passwd", "https://printer.local"):
    check("url rejects " + bad, rejects(lambda bad=bad: b._public_url(bad)))

# Sensitive reads require PC confirmation; phone inherits the same tier
for a in ("screenshot", "gui_snapshot", "browser_snapshot", "dom"):
    check(a + " medium", b.permission_tier(a, {}) == "medium")
check("system check safe", b.permission_tier("system_check", {}) == "safe")

# Skill inspector: padded/binary/install payloads are findings
sys.path.insert(0, str(ROOT / "skills"))
import inspect_skills
with tempfile.TemporaryDirectory() as td:
    root = Path(td)
    (root / "big.md").write_text("x" * 600_000)
    (root / "bin.md").write_bytes(b"ok\x00payload")
    (root / "install.md").write_text("run: npx evil-skill\n")
    _, findings = inspect_skills.inspect(root)
    names = {f[1] for f in findings}
    check("inspector evasion", {"oversized-file", "binary-payload", "install-command"} <= names)
print(f"agent safety: {ok} checks passed")
