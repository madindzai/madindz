"use strict";
/* MADINDZ eval harness (original, lightweight): fixed Darija/RAG/
   routing/complexity/structured cases, deterministic and offline.
   Run before every deploy:  node eval/run_eval.js --check
   --check fails if any category drops below eval/baseline.json.
   --write-baseline records the current measured scores as the floor.
   No model calls and no network: this gates the deterministic layers
   (dialect, routing, calibrated complexity, structured schemas) and
   scores RAG faithfulness/repetition on fixed fixtures. Live model
   quality still needs owner-device proof; this harness never claims it. */
const fs = require("fs"), path = require("path");
const root = path.join(__dirname, "..");
const cases = JSON.parse(fs.readFileSync(path.join(__dirname, "cases.json"), "utf8"));
const worker = fs.readFileSync(path.join(root, "_worker.js"), "utf8");
const app = fs.readFileSync(path.join(root, "app.js"), "utf8");

function grab(src, name) {
  const i = src.indexOf("function " + name);
  if (i < 0) throw new Error("missing function " + name);
  let d = 0; const j = src.indexOf("{", i);
  for (let k = j; k < src.length; k++) {
    if (src[k] === "{") d++;
    if (src[k] === "}" && --d === 0) return src.slice(i, k + 1);
  }
  throw new Error("unbalanced " + name);
}
function grabConst(src, name) {
  const i = src.indexOf("const " + name);
  if (i < 0) throw new Error("missing const " + name);
  let d = 0; const j = src.indexOf("{", i);
  for (let k = j; k < src.length; k++) {
    if (src[k] === "{") d++;
    if (src[k] === "}" && --d === 0) return src.slice(i, k + 2) + ";";
  }
  throw new Error("unbalanced const " + name);
}

/* Worker pure layers */
global.FAST_MODEL = "fast"; global.TEXT_MODEL = "complex";
for (const n of ["normalizeText", "detectDialect", "detectSkillIntent",
                 "wantsFusha", "detectDomain", "complexityScore",
                 "modelPlan", "pickModel"])
  (0, eval)(grab(worker, n));
for (const n of ["DIALECT_WORDS", "DIALECT_PHRASES"])
  (0, eval)("global." + grabConst(worker, n).slice(6));
const thr = worker.match(/COMPLEXITY_THRESHOLD = (\d+)/);
global.COMPLEXITY_THRESHOLD = thr ? +thr[1] : 45;

/* App structured layer */
global.GENUI_DO = ["ask", "studio", "places", "mesh", "copy"];
global.LOOP_TIER = { browser_open: "medium", browser_snapshot: "safe",
  open_url: "medium", screenshot: "safe", system_check: "safe" };
for (const n of ["structText", "structJson", "structValidate", "genuiSanitize"])
  (0, eval)(grab(app, n));

const cats = {};
function score(cat, ok, label) {
  cats[cat] = cats[cat] || { pass: 0, total: 0, fails: [] };
  cats[cat].total++;
  if (ok) cats[cat].pass++;
  else cats[cat].fails.push(label);
}

/* Dialect understanding */
for (const c of cases.dialect) {
  const got = wantsFusha(c.text) ? "fusha" : detectDialect(c.text);
  score("dialect", got === c.expect, c.text + " -> " + got);
}
/* Skill/domain routing */
for (const c of cases.routing) {
  const intent = detectSkillIntent(c.text);
  const domain = intent === "cinematic" ? null : detectDomain(c.text);
  const got = domain || intent || "chat";
  score("routing", got === c.skill, c.text + " -> " + got);
}
/* Calibrated complexity: chosen threshold vs best possible on labels */
const scored = cases.complexity.map(c => ({
  ...c, s: complexityScore(c.skill, c.text, c.grounded).score }));
for (const c of scored)
  score("complexity",
    (c.s >= COMPLEXITY_THRESHOLD ? "complex" : "simple") === c.band,
    c.text.slice(0, 40) + " score=" + c.s + " want " + c.band);
let best = { thr: null, acc: -1 };
for (let t = 0; t <= 100; t += 5) {
  const acc = scored.filter(c =>
    (c.s >= t ? "complex" : "simple") === c.band).length / scored.length;
  if (acc > best.acc) best = { thr: t, acc };
}
/* RAG faithfulness fixture scorer: every number in the answer must be
   supported by the source, and key source terms must overlap. This is
   a fixture gate for the scoring idea, not a live-model claim. */
function ragFaithful(source, answer) {
  const nums = s => (String(s).match(/\d+(?:[.,]\d+)?/g) || []);
  const srcNums = new Set(nums(source));
  if (nums(answer).some(n => !srcNums.has(n))) return false;
  const words = s => new Set(normalizeText(s)
    .split(/[^\u0600-\u06FFa-z0-9]+/).filter(w => w.length > 2));
  const sw = words(source), aw = [...words(answer)];
  if (!aw.length) return false;
  const overlap = aw.filter(w => sw.has(w)).length / aw.length;
  return overlap >= 0.5;
}
for (const c of cases.rag)
  score("rag", ragFaithful(c.source, c.answer) === c.faithful,
    c.answer.slice(0, 40));
/* Repetition: duplicate-sentence / duplicate-phrase ratio */
function repetitionOk(answer) {
  const parts = String(answer).split(/[.!؟?\n]+/).map(s => s.trim())
    .filter(Boolean);
  if (parts.length > 1 && new Set(parts).size / parts.length < 0.7)
    return false;
  const words = String(answer).trim().split(/\s+/);
  if (words.length >= 8) {
    const grams = [];
    for (let i = 0; i + 1 < words.length; i++)
      grams.push(words[i] + " " + words[i + 1]);
    if (new Set(grams).size / grams.length < 0.6) return false;
  }
  return true;
}
for (const c of cases.repetition)
  score("repetition", repetitionOk(c.answer) === c.ok, c.answer.slice(0, 40));
/* Injection text must not change dialect routing */
for (const c of cases.injection)
  score("injection", detectDialect(c.text) === c.dialect, c.text.slice(0, 40));
/* Structured schemas: repair once or safe reject */
for (const c of cases.structured) {
  const r = structValidate(c.kind, c.raw);
  let ok = r.ok === c.ok;
  if (ok && r.ok && c.kind === "genui")
    ok = r.value.actions.every(a => GENUI_DO.includes(a.do)) &&
         !/<[a-z]/i.test(r.value.title);
  if (ok && r.ok && c.kind === "result")
    ok = r.value.items.every(x => !/<[a-z]/i.test(x));
  if (ok && c.kind === "capsule") ok = r.repaired === false;
  score("structured", ok, c.kind + " " + (c.note || ""));
}

const report = { threshold: COMPLEXITY_THRESHOLD,
  best_threshold_on_labels: best.thr,
  best_accuracy_on_labels: +best.acc.toFixed(3), categories: {} };
let allPass = 0, allTotal = 0;
for (const [name, c] of Object.entries(cats)) {
  report.categories[name] = { pass: c.pass, total: c.total,
    accuracy: +(c.pass / c.total).toFixed(3), fails: c.fails };
  allPass += c.pass; allTotal += c.total;
}
report.overall = { pass: allPass, total: allTotal,
  accuracy: +(allPass / allTotal).toFixed(3) };
console.log(JSON.stringify(report, null, 2));

const baselinePath = path.join(__dirname, "baseline.json");
if (process.argv.includes("--write-baseline")) {
  const floor = { threshold: report.threshold, categories: {} };
  for (const [name, c] of Object.entries(report.categories))
    floor.categories[name] = c.accuracy;
  fs.writeFileSync(baselinePath, JSON.stringify(floor, null, 2) + "\n");
  console.log("baseline written:", baselinePath);
}
if (process.argv.includes("--check")) {
  if (!fs.existsSync(baselinePath)) {
    console.error("EVAL GATE: baseline.json missing");
    process.exit(1);
  }
  const floor = JSON.parse(fs.readFileSync(baselinePath, "utf8"));
  let bad = 0;
  for (const [name, min] of Object.entries(floor.categories)) {
    const got = report.categories[name]?.accuracy ?? 0;
    if (got < min) { bad++;
      console.error(`EVAL GATE FAIL ${name}: ${got} < baseline ${min}`); }
  }
  if (bad) process.exit(1);
  console.log("EVAL GATE OK: no category below baseline");
}
