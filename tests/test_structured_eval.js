"use strict";
/* Structured-output layer + eval gate: one repair or safe reject,
   no model HTML, signed capsules never repaired. */
const fs = require("fs"), assert = require("assert"), path = require("path");
const { execFileSync } = require("child_process");
const app = fs.readFileSync(path.join(__dirname, "..", "app.js"), "utf8");
function grab(name) {
  const i = app.indexOf("function " + name);
  assert(i >= 0, "missing " + name);
  let d = 0; const j = app.indexOf("{", i);
  for (let k = j; k < app.length; k++) {
    if (app[k] === "{") d++;
    if (app[k] === "}" && --d === 0) return app.slice(i, k + 1);
  }
  throw new Error("unbalanced " + name);
}
global.GENUI_DO = ["ask", "studio", "places", "mesh", "copy"];
global.LOOP_TIER = { browser_open: "medium", open_url: "medium",
  screenshot: "safe" };
for (const n of ["structText", "structJson", "structValidate", "genuiSanitize"])
  (0, eval)(grab(n));

let n = 0; const ok = (c, m) => { assert(c, m); n++; };
// GenUI: evil action dropped, HTML stripped, prose JSON repaired once
let r = structValidate("genui", { kind: "genui", v: 1, id: "x",
  title: "<img src=x onerror=alert(1)>اختر", fields: [],
  actions: [{ label: "x", do: "eval", template: "alert(1)" },
            { label: "اكتب", do: "ask", template: "hi" }] });
ok(r.ok && r.value.actions.length === 1 && !/<[a-z]/i.test(r.value.title),
   "genui allowlist + no html");
r = structValidate("genui", "هذا النص قبل {\"title\":\"بطاقة\",\"actions\":[{\"label\":\"روح\",\"do\":\"ask\",\"template\":\"سلام\"}]} وبعده");
ok(r.ok && r.repaired, "genui prose json one repair");
ok(!structValidate("genui", { kind: "genui", v: 2, actions: [] }).ok,
   "genui version gate");
// Result card: headlines repaired, js: source rejected, html stripped
r = structValidate("result", { headlines: ["<b>عنوان</b>"],
  url: "https://example.com", at: "20:00" });
ok(r.ok && r.value.items[0] === "عنوان" && r.repaired, "result repair");
ok(!structValidate("result",
  { items: ["x"], source: "javascript:alert(1)" }).ok, "result js url reject");
ok(!structValidate("result", { items: [] }).ok, "result empty reject");
// Loop: arguments string repaired, unknown/critical tool rejected
r = structValidate("loop", { tool: "browser_open",
  arguments: "{\"url\":\"https://example.com\"}" });
ok(r.ok && r.value.arguments.url === "https://example.com", "loop repair");
ok(!structValidate("loop", { tool: "shell", arguments: {} }).ok,
   "loop non-allowlist reject");
ok(!structValidate("loop", { done: true }).ok, "loop done needs summary");
// Capsule: strict, never repaired
r = structValidate("capsule", { format: "madz-capsule/1", id: "x",
  title: "t", tier: "safe", data_class: "public",
  placements: { browser: {} } });
ok(!r.ok && r.repaired === false, "capsule unsigned reject, no repair");
// Eval gate itself passes against the recorded baseline
const out = execFileSync("node",
  [path.join(__dirname, "..", "eval", "run_eval.js"), "--check"],
  { encoding: "utf8" });
ok(out.includes("EVAL GATE OK"), "eval gate");
console.log("structured+eval:", n, "checks passed");
