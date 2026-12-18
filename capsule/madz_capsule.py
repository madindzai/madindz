#!/usr/bin/env python3
"""MADINDZ Capsule Protocol (.mdz) — reference implementation.

A capsule is a portable skill/task. It does not say WHERE it runs;
it declares what it needs, how private its data is, and one variant
per runtime. The placement engine picks the lightest, safest runtime
that can actually do it: browser (on-device), server (MADINDZ edge),
or local bridge (user PC). Original MADINDZ design, stdlib only.

CLI:
  madz_capsule.py pack    capsule.json   # add/refresh sha256 fingerprint
  madz_capsule.py verify  file.mdz       # validate + fingerprint check
  madz_capsule.py place   file.mdz [--bridge] [--offline] [--mem-gb 4]
                                   [--input-mb 120] [--battery-low]
"""
import hashlib
import json
import re
import sys

FORMAT = "madz-capsule/1"
RUNTIMES = ("browser", "server", "bridge")
TIERS = ("safe", "medium", "critical")
DATA_CLASSES = ("public", "internal", "private", "secret")
# Capabilities a capsule may never request, on any runtime, ever.
FORBIDDEN = ("registry", "powershell", "cmd_shell", "delete_outside_workspace",
             "read_credentials", "disable_security")
FORBIDDEN_CODE = re.compile(
    r"powershell|subprocess|os\.system|winreg|socket\.|urllib|requests\.",
    re.I)


def canonical(capsule):
    body = {k: v for k, v in capsule.items() if k != "sha256"}
    return "madz-capsule-v1\n" + json.dumps(
        body, sort_keys=True, ensure_ascii=False, separators=(",", ":"))


def fingerprint(capsule):
    return hashlib.sha256(canonical(capsule).encode("utf-8")).hexdigest()


def validate(capsule):
    """Return list of problems (empty = valid). Never raises on bad input."""
    p = []
    if not isinstance(capsule, dict):
        return ["الكبسولة ماشي كائن JSON"]
    if capsule.get("format") != FORMAT:
        p.append("format لازم يكون " + FORMAT)
    if not re.fullmatch(r"[a-z0-9_-]{1,40}", str(capsule.get("id", ""))):
        p.append("id غير صالح")
    if not str(capsule.get("title", "")).strip():
        p.append("title ناقص")
    if capsule.get("tier") not in TIERS:
        p.append("tier لازم safe|medium|critical")
    if capsule.get("data_class") not in DATA_CLASSES:
        p.append("data_class لازم public|internal|private|secret")
    needs = capsule.get("needs") or {}
    for cap in FORBIDDEN:
        if needs.get(cap):
            p.append("قدرة ممنوعة دائماً: " + cap)
    placements = capsule.get("placements") or {}
    if not placements:
        p.append("placements فارغة — ما كاين حتى مكان تنفيذ")
    for rt in placements:
        if rt not in RUNTIMES:
            p.append("مكان تنفيذ مجهول: " + str(rt))
    policy = capsule.get("policy") or {}
    for rt in policy.get("allowed") or []:
        if rt not in RUNTIMES:
            p.append("policy.allowed فيه مكان مجهول: " + str(rt))
    code = str((capsule.get("payload") or {}).get("code", ""))
    if code and FORBIDDEN_CODE.search(code):
        p.append("payload.code فيه نمط ممنوع (powershell/subprocess/شبكة…)")
    steps = capsule.get("steps")
    if steps is not None:
        p += _validate_steps(capsule, steps)
    if len(json.dumps(capsule, ensure_ascii=False)) > 262144:
        p.append("الكبسولة كبيرة بزاف (>256KB)")
    return p


def confirm_for(capsule):
    """Confirmation gate by tier. Import always confirms separately."""
    return {"safe": "auto", "medium": "once",
            "critical": "double"}[capsule["tier"]]


def place(capsule, ctx=None):
    """Pick lightest+safest runtime. Returns dict with choice or refusal.

    ctx: bridge_connected, online, device_mem_gb, cores, input_mb,
         battery_low, server_quota_ok (all optional, sensible defaults).
    Hard filters first (privacy/capability/resources), then lowest cost.
    """
    ctx = ctx or {}
    problems = validate(capsule)
    if problems:
        return {"ok": False, "reason": "كبسولة غير صالحة", "problems": problems}
    if capsule.get("sha256") and capsule["sha256"] != fingerprint(capsule):
        return {"ok": False, "reason": "البصمة ما تطابقش — عبث ولا نسخة قديمة"}

    needs = capsule.get("needs") or {}
    policy = capsule.get("policy") or {}
    allowed = policy.get("allowed") or list(RUNTIMES)
    variants = capsule.get("placements") or {}
    input_mb = float(ctx.get("input_mb",
                             (capsule.get("resources") or {}).get("input_mb", 0)))
    mem_gb = float(ctx.get("device_mem_gb", 4))
    # Browser RAM guard, same spirit as the studio tiers.
    browser_cap_mb = 60 if mem_gb <= 2 else 150 if mem_gb <= 4 else 300

    rejected, scored = {}, []
    for rt in RUNTIMES:
        why = []
        if rt not in variants:
            why.append("ما عندها حتى نسخة لهذا المكان")
        if rt not in allowed:
            why.append("سياسة الكبسولة ما تسمحش")
        if capsule["tier"] == "critical" and rt != "bridge":
            why.append("الحرج يتنفذ غير على الحاسوب بتأكيد مزدوج")
        if capsule["data_class"] in ("private", "secret") and rt == "server":
            why.append("بيانات خاصة ما تخرجش للخادم")
        if capsule["data_class"] == "secret" and rt == "browser":
            why.append("السر ما يتخزنش في المتصفح")
        if (needs.get("local_files") or needs.get("gui")
                or needs.get("os")) and rt != "bridge":
            why.append("يحتاج ملفات/واجهة/نظام الحاسوب")
        if (needs.get("ai") or needs.get("search")) and rt != "server":
            why.append("يحتاج عقل/بحث الخادم")
        if rt == "bridge" and not ctx.get("bridge_connected"):
            why.append("الجسر ماشي مربوط")
        if rt == "server" and (needs.get("offline") or not ctx.get("online", True)):
            why.append("بلا اتصال / مطلوب offline")
        if rt == "server" and not ctx.get("server_quota_ok", True):
            why.append("حصة الخادم اليومية خلصت")
        if rt == "browser" and input_mb > browser_cap_mb:
            why.append("الملف أكبر من ذاكرة هذا الجهاز للمتصفح")
        if why:
            rejected[rt] = why
            continue
        # Cost: lighter + safer = lower. Browser is lightest (on-device,
        # zero egress), bridge next (own PC), server last (egress+quota).
        cost = {"browser": 10, "bridge": 30, "server": 50}[rt]
        reasons = {"browser": "الأخف: في جهازك، بلا خروج بيانات",
                   "bridge": "على حاسوبك: قوة محلية وبيانات ما تخرجش",
                   "server": "على خادم MADINDZ: عقل/بحث وحصة يومية"}[rt]
        if needs.get("heavy_compute"):
            cost += {"browser": 35, "bridge": -10, "server": -25}[rt]
        if needs.get("large_media"):
            cost += {"browser": 15, "bridge": -5, "server": 10}[rt]
        if mem_gb <= 2 and rt == "browser":
            cost += 20
        if ctx.get("battery_low") and rt == "server":
            cost -= 15
        if policy.get("prefer") == rt:
            cost -= 5
        scored.append((cost, RUNTIMES.index(rt), rt, reasons))

    if not scored:
        return {"ok": False, "reason": "ما كاين حتى مكان آمن متاح درك",
                "rejected": rejected, "confirm": confirm_for(capsule)}
    scored.sort()
    cost, _, rt, reasons = scored[0]
    return {"ok": True, "runtime": rt, "variant": variants[rt],
            "confirm": confirm_for(capsule), "cost": cost,
            "why": reasons,
            "fallback": [s[2] for s in scored[1:]],
            "rejected": rejected}


TIER_RANK = {"safe": 0, "medium": 1, "critical": 2}
DATA_RANK = {"public": 0, "internal": 1, "private": 2, "secret": 3}


def _step_capsule(capsule, step):
    """A step as a single capsule: inherits tier/data floor from parent."""
    sub = {"format": FORMAT, "id": step.get("id", ""), "title": step.get("title", ""),
           "tier": step.get("tier", capsule.get("tier")),
           "data_class": step.get("data_class", capsule.get("data_class")),
           "needs": step.get("needs") or {}, "resources": step.get("resources") or {},
           "placements": step.get("placements") or {},
           "policy": step.get("policy") or {}, "payload": step.get("payload") or {}}
    # A step may raise protection, never lower it below the bundle floor.
    if TIER_RANK.get(sub["tier"], 0) < TIER_RANK.get(capsule.get("tier"), 0):
        sub["tier"] = capsule["tier"]
    if DATA_RANK.get(sub["data_class"], 0) < DATA_RANK.get(capsule.get("data_class"), 0):
        sub["data_class"] = capsule["data_class"]
    return sub


def _validate_steps(capsule, steps):
    p = []
    if not isinstance(steps, list) or not (1 <= len(steps) <= 12):
        return ["steps لازم قائمة 1-12 خطوة"]
    ids = [s.get("id") for s in steps if isinstance(s, dict)]
    if len(ids) != len(steps) or len(set(ids)) != len(ids):
        p.append("steps: ids ناقصة ولا مكررة")
    for s in steps:
        if not isinstance(s, dict):
            continue
        for dep in s.get("depends_on") or []:
            if dep not in ids:
                p.append(f"خطوة {s.get('id')}: اعتماد مجهول {dep}")
        for prob in validate(_step_capsule(capsule, s)):
            if "placements فارغة" not in prob or not s.get("optional"):
                p.append(f"خطوة {s.get('id')}: {prob}")
        undo = s.get("undo")
        if undo is not None and not (isinstance(undo, dict) and undo.get("tool")):
            p.append(f"خطوة {s.get('id')}: undo لازم {{tool}} ولا null")
    # Cycle check (Kahn)
    indeg = {i: 0 for i in ids}
    for s in steps:
        if isinstance(s, dict):
            for dep in s.get("depends_on") or []:
                if dep in indeg:
                    indeg[s["id"]] += 1
    queue = [i for i, d in indeg.items() if d == 0]
    seen = 0
    while queue:
        n = queue.pop(); seen += 1
        for s in steps:
            if isinstance(s, dict) and n in (s.get("depends_on") or []):
                indeg[s["id"]] -= 1
                if indeg[s["id"]] == 0:
                    queue.append(s["id"])
    if seen != len(ids):
        p.append("steps: دورة اعتماد ممنوعة")
    return p


def plan(capsule, ctx=None):
    """Multi-step bundle: lightest+safest placement PER STEP (DAG order).

    Returns ordered step placements, overall confirm (max tier), total
    cost, and a rollback list (reverse order, steps declaring undo).
    A required step with no safe runtime refuses the whole bundle;
    an optional step is skipped with its reason. Nothing executes here.
    """
    ctx = ctx or {}
    problems = validate(capsule)
    if problems:
        return {"ok": False, "reason": "كبسولة غير صالحة", "problems": problems}
    if capsule.get("sha256") and capsule["sha256"] != fingerprint(capsule):
        return {"ok": False, "reason": "البصمة ما تطابقش — عبث ولا نسخة قديمة"}
    steps = capsule.get("steps") or []
    if not steps:
        r = place(capsule, ctx)
        r["steps"] = []
        return r
    by_id = {s["id"]: s for s in steps}
    order, done = [], set()
    while len(order) < len(steps):
        for s in steps:
            if s["id"] not in done and all(
                    d in done for d in (s.get("depends_on") or [])):
                order.append(s); done.add(s["id"])
    planned, skipped, total = [], [], 0
    for s in order:
        r = place(_step_capsule(capsule, s), ctx)
        if r["ok"]:
            total += r["cost"]
            planned.append({"id": s["id"], "title": s.get("title", ""),
                            "runtime": r["runtime"], "variant": r["variant"],
                            "confirm": r["confirm"], "cost": r["cost"],
                            "why": r["why"], "fallback": r["fallback"],
                            "depends_on": s.get("depends_on") or [],
                            "undo": s.get("undo")})
        elif s.get("optional"):
            skipped.append({"id": s["id"], "reason": r["reason"],
                            "rejected": r.get("rejected", {})})
        else:
            return {"ok": False, "reason": f"خطوة {s['id']} ما عندهاش مكان آمن",
                    "failed_step": s["id"], "rejected": r.get("rejected", {}),
                    "planned_before": planned}
    worst = max((TIER_RANK[by_id[s["id"]].get("tier", capsule["tier"])]
                 for s in order), default=0)
    worst = max(worst, TIER_RANK[capsule["tier"]])
    return {"ok": True, "steps": planned, "skipped": skipped,
            "confirm": {0: "auto", 1: "once", 2: "double"}[worst],
            "total_cost": total,
            "runtimes": sorted({s["runtime"] for s in planned}),
            "rollback": [{"id": s["id"], "undo": s["undo"]}
                         for s in reversed(planned) if s.get("undo")]}


def pack(capsule):
    problems = validate(capsule)
    if problems:
        raise ValueError("; ".join(problems))
    capsule = dict(capsule)
    capsule["sha256"] = fingerprint(capsule)
    return capsule


def main(argv):
    if len(argv) < 3 or argv[1] not in ("pack", "verify", "place", "plan"):
        print(__doc__)
        return 2
    with open(argv[2], encoding="utf-8") as f:
        capsule = json.load(f)
    if argv[1] == "pack":
        print(json.dumps(pack(capsule), ensure_ascii=False, indent=2))
        return 0
    if argv[1] == "verify":
        problems = validate(capsule)
        fp_ok = capsule.get("sha256") == fingerprint(capsule)
        print(json.dumps({"valid": not problems, "problems": problems,
                          "fingerprint_ok": fp_ok}, ensure_ascii=False))
        return 0 if not problems and fp_ok else 1
    ctx = {"bridge_connected": "--bridge" in argv,
           "online": "--offline" not in argv,
           "battery_low": "--battery-low" in argv}
    for flag, key in (("--mem-gb", "device_mem_gb"), ("--input-mb", "input_mb")):
        if flag in argv:
            ctx[key] = float(argv[argv.index(flag) + 1])
    fn = plan if argv[1] == "plan" else place
    print(json.dumps(fn(capsule, ctx), ensure_ascii=False, indent=2))
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv))
