/* MADINDZ Capsule Protocol (.mdz) — browser placement engine.
   Same hard filters + costs as capsule/madz_capsule.py (parity-tested).
   Picks lightest+safest runtime: browser < bridge < server by default,
   privacy/capability/resource filters always win over cost. */
"use strict";
const MDZ_RUNTIMES = ["browser", "server", "bridge"];
const MDZ_FORBIDDEN = ["registry", "powershell", "cmd_shell",
  "delete_outside_workspace", "read_credentials", "disable_security"];

function mdzValidateCapsule(c) {
  const p = [];
  if (!c || typeof c !== "object") return ["الكبسولة ماشي كائن JSON"];
  if (c.format !== "madz-capsule/1") p.push("format لازم يكون madz-capsule/1");
  if (!/^[a-z0-9_-]{1,40}$/.test(c.id || "")) p.push("id غير صالح");
  if (!String(c.title || "").trim()) p.push("title ناقص");
  if (!["safe", "medium", "critical"].includes(c.tier))
    p.push("tier لازم safe|medium|critical");
  if (!["public", "internal", "private", "secret"].includes(c.data_class))
    p.push("data_class لازم public|internal|private|secret");
  const needs = c.needs || {};
  for (const cap of MDZ_FORBIDDEN)
    if (needs[cap]) p.push("قدرة ممنوعة دائماً: " + cap);
  const placements = c.placements || {};
  if (!Object.keys(placements).length)
    p.push("placements فارغة — ما كاين حتى مكان تنفيذ");
  for (const rt of Object.keys(placements))
    if (!MDZ_RUNTIMES.includes(rt)) p.push("مكان تنفيذ مجهول: " + rt);
  const code = String((c.payload || {}).code || "");
  if (code && /powershell|subprocess|os\.system|winreg|socket\.|urllib|requests\./i.test(code))
    p.push("payload.code فيه نمط ممنوع (powershell/subprocess/شبكة…)");
  return p;
}

async function mdzFingerprint(c) {
  const body = { ...c }; delete body.sha256;
  const canon = "madz-capsule-v1\n" + mdzCanonical(body);
  const d = await crypto.subtle.digest("SHA-256",
    new TextEncoder().encode(canon));
  return [...new Uint8Array(d)].map(x => x.toString(16).padStart(2, "0")).join("");
}
function mdzCanonical(v) {
  if (Array.isArray(v)) return "[" + v.map(mdzCanonical).join(",") + "]";
  if (v && typeof v === "object")
    return "{" + Object.keys(v).sort().map(k =>
      JSON.stringify(k) + ":" + mdzCanonical(v[k])).join(",") + "}";
  return JSON.stringify(v);
}

function mdzConfirmFor(c) {
  return { safe: "auto", medium: "once", critical: "double" }[c.tier];
}

/* ctx: {bridge_connected, online, device_mem_gb, input_mb,
         battery_low, server_quota_ok} — fingerprint checked by caller
   with mdzFingerprint before place (async), like skill import. */
function mdzPlaceCapsule(c, ctx = {}) {
  const problems = mdzValidateCapsule(c);
  if (problems.length)
    return { ok: false, reason: "كبسولة غير صالحة", problems };
  const needs = c.needs || {}, policy = c.policy || {};
  const allowed = policy.allowed || MDZ_RUNTIMES;
  const variants = c.placements || {};
  const inputMb = +(ctx.input_mb ?? (c.resources || {}).input_mb ?? 0);
  const memGb = +(ctx.device_mem_gb ?? navigator.deviceMemory ?? 4);
  const browserCap = memGb <= 2 ? 60 : memGb <= 4 ? 150 : 300;
  const rejected = {}, scored = [];
  for (const rt of MDZ_RUNTIMES) {
    const why = [];
    if (!variants[rt]) why.push("ما عندها حتى نسخة لهذا المكان");
    if (!allowed.includes(rt)) why.push("سياسة الكبسولة ما تسمحش");
    if (c.tier === "critical" && rt !== "bridge")
      why.push("الحرج يتنفذ غير على الحاسوب بتأكيد مزدوج");
    if (["private", "secret"].includes(c.data_class) && rt === "server")
      why.push("بيانات خاصة ما تخرجش للخادم");
    if (c.data_class === "secret" && rt === "browser")
      why.push("السر ما يتخزنش في المتصفح");
    if ((needs.local_files || needs.gui || needs.os) && rt !== "bridge")
      why.push("يحتاج ملفات/واجهة/نظام الحاسوب");
    if ((needs.ai || needs.search) && rt !== "server")
      why.push("يحتاج عقل/بحث الخادم");
    if (rt === "bridge" && !ctx.bridge_connected) why.push("الجسر ماشي مربوط");
    if (rt === "server" && (needs.offline || ctx.online === false))
      why.push("بلا اتصال / مطلوب offline");
    if (rt === "server" && ctx.server_quota_ok === false)
      why.push("حصة الخادم اليومية خلصت");
    if (rt === "browser" && inputMb > browserCap)
      why.push("الملف أكبر من ذاكرة هذا الجهاز للمتصفح");
    if (why.length) { rejected[rt] = why; continue; }
    let cost = { browser: 10, bridge: 30, server: 50 }[rt];
    const reasons = { browser: "الأخف: في جهازك، بلا خروج بيانات",
      bridge: "على حاسوبك: قوة محلية وبيانات ما تخرجش",
      server: "على خادم MADINDZ: عقل/بحث وحصة يومية" }[rt];
    if (needs.heavy_compute)
      cost += { browser: 35, bridge: -10, server: -25 }[rt];
    if (needs.large_media)
      cost += { browser: 15, bridge: -5, server: 10 }[rt];
    if (memGb <= 2 && rt === "browser") cost += 20;
    if (ctx.battery_low && rt === "server") cost -= 15;
    if (policy.prefer === rt) cost -= 5;
    scored.push({ cost, rt, why: reasons });
  }
  if (!scored.length)
    return { ok: false, reason: "ما كاين حتى مكان آمن متاح درك",
             rejected, confirm: mdzConfirmFor(c) };
  scored.sort((a, b) => a.cost - b.cost ||
    MDZ_RUNTIMES.indexOf(a.rt) - MDZ_RUNTIMES.indexOf(b.rt));
  const top = scored[0];
  return { ok: true, runtime: top.rt, variant: variants[top.rt],
           confirm: mdzConfirmFor(c), cost: top.cost, why: top.why,
           fallback: scored.slice(1).map(s => s.rt), rejected };
}
if (typeof module !== "undefined")
  module.exports = { mdzValidateCapsule, mdzPlaceCapsule, mdzConfirmFor,
                     mdzCanonical };

/* Multi-step bundle (.mdz حزمة مهام): DAG of steps, placement per step.
   Mirrors plan() in madz_capsule.py. Nothing executes here. */
const MDZ_TIER_RANK = { safe: 0, medium: 1, critical: 2 };
const MDZ_DATA_RANK = { public: 0, internal: 1, private: 2, secret: 3 };
function mdzStepCapsule(c, s) {
  const sub = { format: "madz-capsule/1", id: s.id || "", title: s.title || "",
    tier: s.tier || c.tier, data_class: s.data_class || c.data_class,
    needs: s.needs || {}, resources: s.resources || {},
    placements: s.placements || {}, policy: s.policy || {},
    payload: s.payload || {} };
  if (MDZ_TIER_RANK[sub.tier] < MDZ_TIER_RANK[c.tier]) sub.tier = c.tier;
  if (MDZ_DATA_RANK[sub.data_class] < MDZ_DATA_RANK[c.data_class])
    sub.data_class = c.data_class;
  return sub;
}
function mdzValidateSteps(c) {
  const p = [], steps = c.steps;
  if (!Array.isArray(steps) || steps.length < 1 || steps.length > 12)
    return ["steps لازم قائمة 1-12 خطوة"];
  const ids = steps.map(s => s && s.id);
  if (ids.some(x => !x) || new Set(ids).size !== ids.length)
    p.push("steps: ids ناقصة ولا مكررة");
  for (const s of steps) {
    for (const dep of s.depends_on || [])
      if (!ids.includes(dep)) p.push(`خطوة ${s.id}: اعتماد مجهول ${dep}`);
    for (const prob of mdzValidateCapsule(mdzStepCapsule(c, s)))
      if (!prob.includes("placements فارغة") || !s.optional)
        p.push(`خطوة ${s.id}: ${prob}`);
    if (s.undo != null && !(s.undo && s.undo.tool))
      p.push(`خطوة ${s.id}: undo لازم {tool} ولا null`);
  }
  const indeg = Object.fromEntries(ids.map(i => [i, 0]));
  for (const s of steps) for (const d of s.depends_on || [])
    if (d in indeg) indeg[s.id]++;
  const q = ids.filter(i => indeg[i] === 0); let seen = 0;
  while (q.length) { const n = q.pop(); seen++;
    for (const s of steps) if ((s.depends_on || []).includes(n))
      if (--indeg[s.id] === 0) q.push(s.id); }
  if (seen !== ids.length) p.push("steps: دورة اعتماد ممنوعة");
  return p;
}
function mdzPlanCapsule(c, ctx = {}) {
  const problems = mdzValidateCapsule(c).concat(
    c.steps ? mdzValidateSteps(c) : []);
  if (problems.length)
    return { ok: false, reason: "كبسولة غير صالحة", problems };
  const steps = c.steps || [];
  if (!steps.length) { const r = mdzPlaceCapsule(c, ctx); r.steps = []; return r; }
  const order = [], done = new Set();
  while (order.length < steps.length)
    for (const s of steps)
      if (!done.has(s.id) && (s.depends_on || []).every(d => done.has(d))) {
        order.push(s); done.add(s.id); }
  const planned = [], skipped = []; let total = 0;
  for (const s of order) {
    const r = mdzPlaceCapsule(mdzStepCapsule(c, s), ctx);
    if (r.ok) { total += r.cost;
      planned.push({ id: s.id, title: s.title || "", runtime: r.runtime,
        variant: r.variant, confirm: r.confirm, cost: r.cost, why: r.why,
        fallback: r.fallback, depends_on: s.depends_on || [], undo: s.undo || null });
    } else if (s.optional)
      skipped.push({ id: s.id, reason: r.reason, rejected: r.rejected || {} });
    else return { ok: false, reason: `خطوة ${s.id} ما عندهاش مكان آمن`,
                  failed_step: s.id, rejected: r.rejected || {},
                  planned_before: planned };
  }
  const worst = Math.max(MDZ_TIER_RANK[c.tier],
    ...order.map(s => MDZ_TIER_RANK[s.tier || c.tier]));
  return { ok: true, steps: planned, skipped,
    confirm: { 0: "auto", 1: "once", 2: "double" }[worst],
    total_cost: total, runtimes: [...new Set(planned.map(s => s.runtime))].sort(),
    rollback: planned.filter(s => s.undo).reverse()
      .map(s => ({ id: s.id, undo: s.undo })) };
}
if (typeof module !== "undefined")
  module.exports.mdzPlanCapsule = mdzPlanCapsule;
