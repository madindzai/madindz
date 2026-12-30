"use strict";
/* Google AI lessons batch: few-shot shape examples, calibrated trust
   (PAIR: no raw confidence %, high-stakes bounded), fairness wording,
   and the feedback loop wired to its existing endpoint. */
const fs = require("fs"), assert = require("assert"), path = require("path");
const root = path.join(__dirname, "..");
const w = fs.readFileSync(path.join(root, "_worker.js"), "utf8");
const client = fs.readFileSync(path.join(root, "madindz.js"), "utf8") +
  fs.readFileSync(path.join(root, "extras.js"), "utf8");
let n = 0; const ok = (c, m) => { assert(c, m); n++; };
function ex(a, b) { const i = w.indexOf(a), j = w.indexOf(b, i);
  assert(i >= 0 && j > i, a); return w.slice(i, j); }
const api = new Function("needsSearch",
  ex("function normalizeText", "function dynamicPrompt") +
  ex("function dynamicPrompt", "const SECURITY_HEADERS") +
  ex("const TRANSFER_DOMAINS", "function taskSequencePlan") +
  ";return {dynamicPrompt, replyQualityBad, learningProfile};")(() => false);
// few-shot: full prompt carries 3 consistent shape examples, small does not
const full = api.dynamicPrompt({ prompt: "full", intent: "chat" }, "SKILL", "", "dz");
ok(full.includes("<examples>") && full.includes("</examples>"), "examples section");
ok((full.match(/مثال:/g) || []).length >= 3, "three shape examples");
ok(full.includes("لا أملك معلومة مؤكدة الآن"), "honest-unknown example");
ok(full.includes("[1]"), "grounded citation example");
ok(full.indexOf("<examples>") > full.indexOf("</system>"), "examples after system");
const small = api.dynamicPrompt({ prompt: "small", intent: "greeting" }, "", "", "dz");
ok(!small.includes("<examples>"), "greeting stays small");
// fairness + calibrated wording in truth rules
ok(w.includes("بلا تمييز بين اللهجات والفئات"), "fairness rule");
ok(w.includes("لا نسبة ثقة مخترعة"), "no invented confidence %");
// calibrated trust gate
const long = "هذا الجواب طويل بما يكفي لتجاوز حد البوابة ويفحص اليقين الزائد في النص المعروض على المستخدم هنا تماما.";
ok(api.replyQualityBad(long + " بالتأكيد هذا مضمون.", "fusha",
  { boundedConfidence: true }), "certain bounded rejected");
ok(api.replyQualityBad(long + " sans aucun doute, c'est garanti.", null,
  { boundedConfidence: true }), "fr certain bounded rejected");
ok(api.replyQualityBad(long + " ثقة: 87%", "fusha",
  { boundedConfidence: true }), "raw confidence % rejected");
ok(api.replyQualityBad(long + " confidence: 90%", null,
  { grounded: true }), "grounded raw confidence % rejected");
ok(!api.replyQualityBad(long + " غير مؤكد، والأقرب كذا مع مصدر [1].", "fusha",
  { boundedConfidence: true }), "caveat + source accepted");
// high-stakes topics calibrate even without current-fact words
for (const t of ["عندي مرض ونحب نعرف العلاج", "عقد كراء ومحكمة",
                 "قرض وزكاة المال", "traitement maladie",
                 "contract loan court"])
  ok(api.learningProfile(t, [], null).confidence.level === "bounded",
     "high-stakes bounded: " + t);
ok(api.learningProfile("اكتب إعلان قصير لمحل قهوة", [], null)
  .confidence.level === "normal", "ordinary stays normal");
// feedback loop wired, vote only (privacy: no content leaves)
ok(client.includes("'/api/feedback'"), "feedback endpoint called");
ok(client.includes("JSON.stringify({vote:v})"), "vote only, no content");
ok(client.includes("data-vote") && client.includes("aria-pressed"),
   "vote once state");
ok(client.includes("voteAct") && client.includes("actLbl"), "vote word visible beside thumb, not icon alone");
const css = fs.readFileSync(path.join(root, "madindz.css"), "utf8");
ok(css.includes("button.iconAct.voteAct{width:auto"), "vote pill sizes to its word");
ok(client.includes("const btn=ev&&ev.currentTarget") && client.includes("__mdzVote(v,btn)"),
  "vote button captured before async extras load (currentTarget dies after dispatch)");
ok(client.includes("classList.toggle('voted'"), "vote changes visibly on touch at once");
ok(client.includes("ICO.up") && client.includes("ICO.down"), "thumb icons");
ok(w.includes('"/api/feedback": handleFeedback'), "server endpoint exists");
for (const f of ["dict-main.js", "i18n-dict.js"]) {
  const d = fs.readFileSync(path.join(root, f), "utf8");
  ok(d.includes('"نفعني":"Utile"') && d.includes('"نفعني":"Helpful"'),
     f + " fr/en vote labels");
}
console.log("google-ai-lessons " + n + "/" + n);
