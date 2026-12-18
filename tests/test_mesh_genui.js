"use strict";
/* Unified harness: loop (agentic) + graph (mesh DAG) + GenUI cards.
   Pure-function extraction from app.js — no DOM, no network, no bridge.
   Safety boundaries asserted: critical never in loop/mesh, GenUI action
   allowlist, no invented ratings, DAG compose depends on all nodes. */
const fs = require("fs"), assert = require("assert"), path = require("path");
const s = fs.readFileSync(path.join(__dirname, "..", "app.js"), "utf8");
function grab(name) {
  const i = s.indexOf("function " + name);
  assert(i >= 0, "missing " + name);
  let d = 0; const j = s.indexOf("{", i);
  for (let k = j; k < s.length; k++) {
    if (s[k] === "{") d++;
    if (s[k] === "}" && --d === 0) return s.slice(i, k + 1);
  }
  throw new Error("unbalanced " + name);
}
global.GENUI_DO = ["ask", "studio", "places", "mesh", "copy"];
(0,eval)(grab("placeIntentClient")); (0,eval)(grab("genuiSanitize"));
(0,eval)(grab("genuiFill")); (0,eval)(grab("genuiIntent"));
(0,eval)(grab("meshPlan")); (0,eval)(grab("meshIntent")); (0,eval)(grab("meshCreative"));
global.loopTrunc=(x,n)=>String(x||"").slice(0,n);
global.LOOP_TIER = { open_url: "medium", screenshot: "safe", shell: "safe" };
(0,eval)(grab("structText")); (0,eval)(grab("structJson"));
(0,eval)(grab("structValidate"));
(0,eval)(s.slice(s.indexOf("function loopJsonCandidates"),
             s.indexOf("async function loopAskModelOnce")));

let n = 0; const ok = (c, m) => { assert(c, m); n++; };
// GenUI: cards for short asks, allowlist drops evil actions
ok(genuiIntent("اكتب لي"), "write card");
ok(genuiIntent("ديرلي فيديو"), "video card");
ok(genuiIntent("ابحث عن مكان"), "place card");
ok(!genuiIntent("اكتب لي طلب خطي للبلدية"), "long ask stays chat");
const evil = genuiSanitize({ kind: "genui", v: 1, id: "x", title: "t",
  fields: [], actions: [{ label: "x", do: "eval", template: "alert(1)" },
    { label: "y", do: "ask", template: "hi" }] });
ok(evil.actions.length === 1 && evil.actions[0].do === "ask", "allowlist");
ok(genuiSanitize({ kind: "genui", v: 2, actions: [] }) === null, "version gate");
ok(genuiFill("hi {a}", { a: "DZ" }) === "hi DZ", "fill");
// Graph: DAG teams, tiers, condition, compose last
const plan = meshPlan("حوسلي على ورشات سكانير في برج الكيفان، فلتر الملاح تقييم >= 4.5، وديرلهم فيديو إعلاني وفحص الحاسوب");
ok(plan.some(x => x.id === "scout" && x.tier === "safe"), "scout safe");
ok(plan.some(x => x.id === "creative"), "creative node");
ok(plan.some(x => x.id === "sysadmin" && x.tier === "medium"), "sysadmin medium gate");
ok(!plan.some(x => x.tier === "critical"), "critical never in mesh");
ok(plan.find(x => x.id === "filter").rating === 4.5, "rating condition");
ok(plan.at(-1).id === "compose" &&
   plan.at(-1).depends.length === plan.length - 1, "compose depends all");
ok(meshIntent("حوسلي على ورشات في وهران وديرلهم فيديو إعلاني"), "composite intent");
ok(!meshIntent("اشرح الفائدة المركبة"), "simple stays chat");
ok(meshCreative("هدف", null).includes("3 مشاهد"), "creative draft");
// Loop: tolerant parse, forbidden tool rejected, prose done after success
ok(loopParseDecision('{"say":"افتح","tool":"open_url","arguments":{"url":"https://example.com"}}', [])
  .tool === "open_url", "loop json");
ok(loopParseDecision('{"tool":"delete_file","arguments":{}}', []) === null,
  "forbidden tool rejected");
ok(loopParseDecision("تم، فتحت الموقع", ["1. open_url -> ok"]).done === true,
  "prose done");
console.log("PASS mesh/genui/loop harness:", n, "assertions");
