#!/usr/bin/env python3
"""Capsule placement tests — python engine + JS parity via node."""
import copy
import json
import subprocess
import sys
sys.path.insert(0, __file__.rsplit("/", 1)[0])
from madz_capsule import fingerprint, pack, place, plan, validate

BASE = {"format": "madz-capsule/1", "id": "t", "title": "اختبار",
        "version": 1, "tier": "safe", "data_class": "public",
        "needs": {}, "resources": {},
        "placements": {"browser": {"kind": "x"}, "server": {"kind": "x"},
                       "bridge": {"kind": "x"}},
        "policy": {}, "payload": {}}


def cap(**kw):
    c = copy.deepcopy(BASE)
    c.update(kw)
    return pack(c)


CASES = [
    # (capsule, ctx, expected_runtime_or_None, expected_confirm)
    (cap(), {}, "browser", "auto"),                                  # lightest
    (cap(data_class="private"), {}, "browser", "auto"),              # never server
    (cap(data_class="secret"), {"bridge_connected": True}, "bridge", "auto"),
    (cap(data_class="secret"), {}, None, "auto"),                    # no safe place
    (cap(needs={"local_files": True}, tier="medium"),
     {"bridge_connected": True}, "bridge", "once"),
    (cap(needs={"local_files": True}), {}, None, "auto"),            # bridge off
    (cap(needs={"ai": True, "search": True}), {}, "server", "auto"),
    (cap(needs={"ai": True}), {"online": False}, None, "auto"),      # offline
    (cap(needs={"heavy_compute": True}), {"bridge_connected": True},
     "bridge", "auto"),                                              # heavy -> own PC first
    (cap(needs={"heavy_compute": True}, data_class="private"),
     {"bridge_connected": True}, "bridge", "auto"),                  # heavy+private
    (cap(tier="critical"), {"bridge_connected": True}, "bridge", "double"),
    (cap(tier="critical"), {}, None, "double"),
    (cap(resources={"input_mb": 400}, needs={"large_media": True}),
     {"bridge_connected": True, "device_mem_gb": 4}, "bridge", "auto"),
    (cap(resources={"input_mb": 80}, needs={"large_media": True}, data_class="private"),
     {"device_mem_gb": 2}, "browser", "auto"),  # 80>60 weak cap? no: see below
    (cap(policy={"allowed": ["server"]}), {}, "server", "auto"),
    (cap(needs={"offline": True}), {"bridge_connected": True},
     "browser", "auto"),
]
# Fix the weak-phone expectation honestly: 80MB > 60MB cap, no bridge -> none.
CASES[13] = (CASES[13][0], CASES[13][1], None, "auto")

fails = 0
for i, (c, ctx, want, confirm) in enumerate(CASES):
    r = place(c, ctx)
    got = r.get("runtime") if r["ok"] else None
    ok = got == want and r.get("confirm") == confirm
    fails += not ok
    print(("PASS" if ok else "FAIL"), i, "want", want, "got", got,
          r.get("why") or r.get("reason"))

# Tamper + forbidden + invalid
c = cap()
c["title"] = "مبدّل"
assert place(c, {})["ok"] is False, "tamper must refuse"
fb = copy.deepcopy(BASE); fb["needs"] = {"powershell": True}
assert validate(fb), "forbidden must flag"
bad = copy.deepcopy(BASE); bad["format"] = "x"
assert validate(bad), "bad format must flag"
print("PASS tamper/forbidden/invalid")

# JS parity on the same cases
js_cases = [{"capsule": c, "ctx": ctx} for c, ctx, _, _ in CASES]
node_src = """
const {mdzPlaceCapsule} = require(process.argv[1]);
let data = ""; process.stdin.on("data", d => data += d);
process.stdin.on("end", () => {
  const out = JSON.parse(data).map(({capsule, ctx}) => {
    global.navigator = {deviceMemory: ctx.device_mem_gb ?? 4};
    const r = mdzPlaceCapsule(capsule, ctx);
    return r.ok ? r.runtime : null; });
  console.log(JSON.stringify(out)); });"""
here = __file__.rsplit("/", 1)[0]
res = subprocess.run(["node", "-e", node_src, here + "/capsule.js"],
                     input=json.dumps(js_cases), capture_output=True,
                     text=True)
js_got = json.loads(res.stdout)
want = [w for _, _, w, _ in CASES]
assert js_got == want, f"JS parity: {js_got} != {want}"
print("PASS JS parity", len(want), "cases")

# --- Multi-step bundle (حزمة مهام ذكية) ---
bundle = json.load(open(here + "/examples/lecture-to-short.mdz"))
r = plan(bundle, {"bridge_connected": True})
assert r["ok"] and [s["runtime"] for s in r["steps"]] == \
    ["browser", "server", "server", "bridge"], r
assert r["confirm"] == "once" and r["rollback"][0]["id"] == "save"
r2 = plan(bundle, {})  # optional save skipped, bundle still ok
assert r2["ok"] and r2["skipped"][0]["id"] == "save"
cyc = copy.deepcopy(bundle)
cyc["steps"][0]["depends_on"] = ["save"]; cyc["sha256"] = fingerprint(cyc)
assert plan(cyc, {})["ok"] is False, "cycle must refuse"
req = copy.deepcopy(bundle); req["steps"][3].pop("optional"); req = pack(req)
assert plan(req, {})["failed_step"] == "save", "required step must refuse"
print("PASS bundle plan/optional/cycle/required")

# JS parity for plan
node_plan = """
const {mdzPlanCapsule} = require(process.argv[1]);
let d=""; process.stdin.on("data",x=>d+=x); process.stdin.on("end",()=>{
  const {capsule,ctx}=JSON.parse(d); global.navigator={deviceMemory:4};
  const r=mdzPlanCapsule(capsule,ctx);
  console.log(JSON.stringify({ok:r.ok,rt:(r.steps||[]).map(s=>s.runtime),
    confirm:r.confirm,total:r.total_cost,skip:(r.skipped||[]).map(s=>s.id)}));});"""
for ctx in ({"bridge_connected": True}, {}):
    res = subprocess.run(["node", "-e", node_plan, here + "/capsule.js"],
                         input=json.dumps({"capsule": bundle, "ctx": ctx}),
                         capture_output=True, text=True)
    js = json.loads(res.stdout); py = plan(bundle, ctx)
    assert js == {"ok": True, "rt": [s["runtime"] for s in py["steps"]],
                  "confirm": py["confirm"], "total": py["total_cost"],
                  "skip": [s["id"] for s in py["skipped"]]}, (js, py)
print("PASS JS plan parity")
print("TOTAL", len(CASES) + 2, "groups, fails", fails)
sys.exit(1 if fails else 0)
