/* Autonomous Loop Engine harness: extract pure engine from app.js and
   simulate hard scenarios without a browser or bridge. */
const fs = require("fs");
const assert = require("assert");
const app = fs.readFileSync(__dirname + "/../app.js", "utf8");
const start = app.indexOf("/* LOOP-ENGINE-START");
const end = app.indexOf("/* LOOP-ENGINE-END */");
assert(start > 0 && end > start, "engine markers");
const LOOP_MAX_STEPS = 12;
const loopTrunc = (s, n) => { s = String(s == null ? "" : s).trim();
  return s.length > n ? s.slice(0, n) + "…" : s; };
const window = {};
eval(app.slice(start, end));
const E = window.__mdzLoopEngine;
assert(E && E.loopGoalPlan, "engine exported");
let n = 0;
const ok = (cond, name) => { assert(cond, name); n++; };

/* 1) News goal: deterministic, open_url first, screenshot criterion. */
let plan = E.loopGoalPlan("اتصفح الاخبار");
ok(plan && plan.local && plan.queue[0].tool === "browser_open" &&
   plan.queue[1].tool === "browser_snapshot", "news open+read, never open-only");
ok(/akhbar/.test(plan.queue[0].arguments.url), "news url");
ok(plan.criteria[0].verifyTool === "screenshot", "news verify screenshot");
let st = E.loopStateNew("اتصفح الاخبار", plan);
st.step = 1;
E.loopRecord(st, { step: 1, tool: "browser_open", args: plan.queue[0].arguments,
  ok: true, stdout: "فتح https://www.akhbar-el-yom.com/" });
ok(!E.loopAllMet(st), "opening browser alone is NOT done");
st.step = 2;
E.loopRecord(st, { step: 2, tool: "browser_snapshot", args: {}, ok: true,
  stdout: "عنوان رئيسي كبير عن الاقتصاد الوطني اليوم\nفريق وطني يفوز في مباراة مهمة\nأحوال الطقس تتغير في الولايات الساحلية" });
ok(E.loopAllMet(st), "news evidence met after reading headlines");
ok(E.loopHeadlines(st).length >= 2, "headlines extracted for summary");
st.step = 3;
const vrec = E.loopRecord(st, { step: 2, tool: "screenshot", args: {},
  ok: true, stdout: "لقطة" });
vrec.verified = true;
ok(/كمل الهدف بدليل/.test(E.loopSummary(st, true)), "news verified summary");

/* 2) Multi-step deterministic: organize preview then execute. */
plan = E.loopGoalPlan("نظم التنزيلات ونفذ الترتيب");
ok(plan.queue.length === 2 && plan.queue[0].arguments.mode === "preview" &&
   plan.queue[1].arguments.mode === "execute", "organize preview->execute");

/* 3) Tool failure -> classified + banned + safer alternative, no repeat. */
st = E.loopStateNew("افتح الاخبار", E.loopGoalPlan("افتح الاخبار"));
E.loopRecord(st, { step: 1, tool: "open_app", args: { name: "chrome" },
  ok: false, error: "[WinError 2] Le fichier spécifié est introuvable" });
ok(st.records[0].errorKind === "notfound", "winerror2 classified");
ok(st.banned.includes(E.loopFingerprint("open_app", { name: "chrome" }, "")),
   "failed fingerprint banned");
const alt = E.loopReplan(st, "open_app", { name: "chrome" }, "notfound");
ok(alt && alt.tool === "open_url", "replan open_app->open_url");

/* 4) Misleading result: ok transport, failure text = not evidence. */
st = E.loopStateNew("فحص النظام", E.loopGoalPlan("فحص النظام"));
const mr = E.loopRecord(st, { step: 1, tool: "system_check", args: {},
  ok: true, stdout: "فشل: ما قدرناش نقرا الحالة" });
ok(!mr.ok && mr.misleading, "misleading marked");
ok(!E.loopAllMet(st), "misleading is not evidence");
ok(E.loopReplan(st, "system_check", {}, "tool").tool === "shell",
   "replan system->shell read-only");

/* 5) Cycle detection + budget stops. */
st = E.loopStateNew("هدف", null);
for (let i = 1; i <= 2; i++)
  E.loopRecord(st, { step: i, tool: "screenshot", args: {}, ok: true, stdout: "نفس" });
ok(E.loopCycle(st), "cycle detected");
st.step = 12;
ok(/سقف الخطوات/.test(E.loopBudgetStop(st)), "step budget");
st = E.loopStateNew("هدف", null, Date.now() - 6 * 60 * 1000);
ok(/سقف الوقت/.test(E.loopBudgetStop(st)), "time budget");

/* 6) Disconnect/denied classification + resume state round-trip. */
ok(E.loopClassifyError("الجسر غير متصل").kind === "disconnect", "disconnect kind");
ok(E.loopClassifyError("رفضت التأكيد", -32004).kind === "denied", "denied kind");
st = E.loopStateNew("فحص الشبكة", E.loopGoalPlan("فحص الشبكة"));
st.status = "paused"; st.step = 1;
E.loopRecord(st, { step: 1, tool: "network_check", args: {},
  ok: false, error: "انقطع الاتصال" });
const revived = JSON.parse(JSON.stringify(st));
ok(revived.v === 2 && revived.status === "paused" &&
   revived.records.length === 1 && revived.criteria.length === 1,
   "resume state round-trip");
ok(/استئناف|الخطوة الجاية/.test(E.loopSummary(revived, false)),
   "paused summary has next step");

/* 7) Compound/ambiguous goals go to the model, not local guessing. */
ok(E.loopGoalPlan("افتح الاخبار ثم اكتب ملخص وابعثو") === null,
   "compound -> model");
ok(E.loopGoalPlan("رتبلي حاجة في الحاسوب") === null, "ambiguous -> model");
ok(E.loopGoalPlan("فحص الشبكة").queue[0].tool === "network_check",
   "network local");

/* 7b) Literal open-browser is the only open-only goal. */
plan = E.loopGoalPlan("افتح المتصفح");
ok(plan && plan.kind === "open-browser" && plan.queue.length === 1,
   "literal open browser");
plan = E.loopGoalPlan("افتح واد كنيس");
ok(plan && plan.queue.length === 2 && plan.queue[1].tool === "browser_snapshot",
   "site goal reads content too");

/* 8) Forbidden never replans into a bypass. */
ok(E.loopReplan(st, "shell", { command: "del" }, "forbidden") === null,
   "forbidden no bypass");

ok(E.loopBlocked("Please verify you are human - captcha"), "captcha blocked");
ok(!E.loopBlocked("عناوين الأخبار اليوم"), "normal not blocked");
st = E.loopStateNew("اخبار الاقتصاد", E.loopGoalPlan("اتصفح الاخبار"));
E.loopRecord(st,{step:1,tool:"browser_snapshot",args:{},ok:false,error:"captcha"});
ok(E.loopReplan(st,"browser_snapshot",{},"blocked").tool==="browser_open",
   "blocked switches source immediately");
const gen = E.loopGeneralize({goal:"اخبار الاقتصاد عند test@example.com",
  records:[{ok:true,tool:"read_file",args:{path:"C:\\Users\\amine\\doc.txt"}},
           {ok:true,tool:"search_text",args:{query:"اقتصاد"}}]});
ok(!JSON.stringify(gen).includes("amine") && !JSON.stringify(gen).includes("@"),
   "generalize sanitizes personal");
ok(JSON.stringify(gen).includes("{مسار}") && JSON.stringify(gen).includes("{موضوع}"),
   "generalize vars");
ok(E.loopInspectTemplate(gen).ok, "inspector approves clean");
ok(!E.loopInspectTemplate({steps:[{tool:"shell",arguments:{command:"del x"}}]}).ok,
   "inspector rejects dangerous");
console.log("loop-engine: " + n + " checks passed");

/* Batch: blocked, generalize, inspector (appended checks run on load above) */
