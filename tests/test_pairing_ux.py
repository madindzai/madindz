#!/usr/bin/env python3
"""Pairing race regression: auto-pair consumes code, manual reuse,
duplicate tab, expiry, lockout, session resume. No real codes printed."""
import importlib.util, time
from pathlib import Path
ROOT = Path(__file__).resolve().parents[1]
spec = importlib.util.spec_from_file_location("bridge", ROOT / "bridge/madindz_bridge.py")
b = importlib.util.module_from_spec(spec); spec.loader.exec_module(b)
ok = 0
def check(name, cond):
    global ok
    assert cond, name; ok += 1; print("PASS", name)

# auto-pair consumes once; manual reuse of same code fails; window code rotated
code = b._rotate_pair_code()
check("auto-pair consumes", b._pair_ok(code))
check("manual reuse rejected", not b._pair_ok(code))
check("window shows rotated code", b.PAIR_STATE["code"] != code)
check("current code is live code", b._current_pair_code() == b.PAIR_STATE["code"])

# session resume: issue, single use, rotation, expiry, revoke
r1 = b._issue_resume()
check("resume stored hashed only", r1 not in str(b.RESUME_STATE))
check("resume reconnect ok", b._resume_ok(r1))
check("resume single use", not b._resume_ok(r1))
r2 = b._issue_resume(); b.RESUME_STATE["expires"] = time.monotonic() - 1
check("resume expired rejected", not b._resume_ok(r2))
r3 = b._issue_resume(); b._revoke_resume()
check("resume revoked on kill", not b._resume_ok(r3))
check("resume wrong rejected", not b._resume_ok("x" * 40))

# expiry: displayed code rotates instead of staying dead
b.PAIR_STATE["expires"] = time.monotonic() - 1
dead = b.PAIR_STATE["code"]
fresh = b._current_pair_code()
check("expired display rotates", fresh != dead and b._pair_ok(fresh))

# lockout still enforced
b._rotate_pair_code()
for _ in range(b.AUTH_MAX_FAILS):
    b._pair_ok("000000" if b.PAIR_STATE["code"] != "000000" else "111111")
check("lockout after fails", b.PAIR_STATE["locked_until"] > time.monotonic()
      and not b._pair_ok(b.PAIR_STATE["code"]))

# audit redaction: resume/token never logged raw
s = b._params_summary({"token": "123456", "resume": "secretvalue"})
check("audit redacts token+resume", s == {"token": "***", "resume": "***"})

# site UX wiring (static): already-authed, clear field, resume memory-only
src = (ROOT / "app.js").read_text()
for needle in ["راك مربوط أصلاً", "الرمز يخدم مرة وحدة برك",
               "bridgeResume", "resumeRetried", "memory-only session resume"]:
    check("site: " + needle[:24], needle in src)
check("resume not in localStorage", "localStorage" not in src.split("bridgeResume")[0][-200:]
      and 'setItem("mdzBridgeResume"' not in src and "mdzResume" not in src)
print(f"pairing UX OK: {ok} checks")

# --- No-code confirm pairing (owner 2026-12-18) ---
b.CONFIRM_PAIR_STATE.update(declines=0, locked_until=0.0, cooldown_until=0.0)
b._dialog = lambda *a, **k: True
check("confirm-pair approve", b._confirm_pair_ok())
b._dialog = lambda *a, **k: False
check("confirm-pair decline", not b._confirm_pair_ok())
check("decline cooldown blocks prompt", not b._confirm_pair_ok())
b.CONFIRM_PAIR_STATE.update(declines=2, cooldown_until=0.0)
check("third decline locks", not b._confirm_pair_ok()
      and b.CONFIRM_PAIR_STATE["locked_until"] > time.monotonic())
b._dialog = lambda *a, **k: True
check("locked even if would approve", not b._confirm_pair_ok())
src2 = (ROOT / "app.js").read_text(); html = (ROOT / "index.html").read_text()
for needle in ['mode: "confirm"', "ربط حاسوبي"]:
    check("site no-code: " + needle[:20], needle in src2 or needle in html)
check("live bridge demo is guarded",
      'id="bridgeCard"' in html and 'id="bridgePlanBtn"' in html
      and 'id="bridgeKill"' in html and "كل فعل وحدو" in html)
check("live settings expose no pairing token field",
      'id="pcToken"' not in html and 'id="pcMore"' not in html)
check("bridge opens site without code in URL",
      '#pair=" + _current_pair_code' not in (ROOT / "bridge/madindz_bridge.py").read_text())
print(f"pairing UX total OK: {ok} checks")
