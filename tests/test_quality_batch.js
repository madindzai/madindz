"use strict";
/* Quality batch (owner screenshots 30 Dec, «طبّق الجودة وادفع الآن»):
   شرح دورة الماء fell to the fast tier (score 0) and mixed Chinese
   words into Arabic; a prompt ask got 4 clarifying questions; an
   attachment sat at «وصل طلبك». Root: quality gate checked only a
   320-char prefix and never the final text, retry was Workers-only.
   Before/after measured on the same requests below. */
const fs = require("fs"), path = require("path"), assert = require("assert");
const root = path.join(__dirname, "..");
const w = fs.readFileSync(path.join(root, "_worker.js"), "utf8");
const client = fs.readFileSync(path.join(root, "madindz.js"), "utf8");
const studio = fs.readFileSync(path.join(root, "studio/studio.js"), "utf8");
let n = 0; const ok = (c, m) => { assert(c, m); n++; };
function ex(a, b) { const i = w.indexOf(a), j = w.indexOf(b, i);
  assert(i >= 0 && j > i, a); return w.slice(i, j); }
const api = new Function(
  "const platformIntent=()=>false;" +
  ex("function normalizeText", "function dynamicPrompt") +
  ex("function dynamicPrompt", "const SECURITY_HEADERS") +
  ex("function needsSearch", "async function liveSearch") +
  ";return {resolveSkill, complexityScore, modelPlan, replyQualityBad};")();
const plan = t => api.modelPlan(api.resolveSkill(t), t, "dz", false);

// Same requests, before -> after routing.
for (const t of ["اشرح لي دورة الماء", "اشرح دورة الماء في الطبيعة",
                 "اكتبلي برومبت احترافي لكتابة إعلان بيع هاتف",
                 "وجدلي برومبت واجد لاختبار رياضيات رابعة متوسط",
                 "اكتب لي CV لعامل صيانة هواتف",
                 "لخص هذا الدرس في 5 نقاط", "اكتب إعلان بيع هاتف"]) {
  const p = plan(t);
  ok(p.tier === "complex", t + " complex tier");
  ok(p.qualityFirst === true, t + " qualityFirst");
  ok(p.chain[0] === "groq" && p.chain[1] === "openrouter" &&
     p.chain[2] === "workers-70b", t + " strongest free first");
}
ok(api.complexityScore("explain", "اشرح لي دورة الماء", false).score >= 35,
   "explain never scores 0");
// Guards: ordinary chat stays fast, complex chat keeps 70B primary.
ok(plan("سلام").tier === "fast" && !plan("سلام").qualityFirst,
   "greeting stays fast");
const chatPlan = api.modelPlan("chat", "واش ندير باش نبيع أكثر؟", "dz", false);
ok(chatPlan.tier === "complex" && chatPlan.chain[0] === "workers-70b",
   "complex chat keeps Workers-70B primary");

// Contamination gate: owner's exact defect shape.
const waterBad = "دورة الماء عملية طبيعية تتكرر في الطبيعة، يتبخر الماء من البحار والأنهار بفعل حرارة الشمس ثم يتكاثف في الجو مكوّناً السحب، ويمكن أن يحدث التبخر 发生 حيث يتحول الماء السائل إلى بخار، ثم يهطل مطراً ويعود إلى الأرض، وهذه الدورة 自然 ضرورية للحياة على كوكبنا كله.";
ok(api.replyQualityBad(waterBad, "fusha",
  { explain: true, userText: "اشرح لي دورة الماء" }),
  "CJK inside Arabic explanation is bad");
ok(api.replyQualityBad(waterBad, "fr", { userText: "explique le cycle" }),
  "CJK inside French answer is bad");
const waterClean = "دورة الماء عملية طبيعية: يتبخر الماء من البحار والأنهار بفعل حرارة الشمس، ثم يتكاثف في الجو مكوّناً السحب، ثم يهطل مطراً على الأرض ويتجمع في الأنهار والمياه الجوفية، وتتكرر الدورة باستمرار فتوزع الماء العذب على الكائنات الحية في كل مكان.";
ok(!api.replyQualityBad(waterClean, "fusha",
  { explain: true, userText: "اشرح لي دورة الماء" }),
  "clean explanation passes");
ok(!api.replyQualityBad("كلمة «水» تعني الماء في الصينية، وهي مثال واحد فقط داخل شرح عربي طويل وواضح ومفهوم لكل قارئ يريد أن يتعلم كلمة جديدة اليوم بهدوء.",
  "fusha", { userText: "ترجم الماء إلى الصينية" }),
  "asked-for Chinese passes");
ok(api.replyQualityBad("شرح قصير جداً.", "fusha", { explain: true }),
   "stub explanation is bad");

// Result gate: owner's exact interrogation shape, prefix and final.
const promptBad = "أهلاً! يسعدني مساعدتك في صياغة أو تحسين الأوامر. لكي أقدم أفضل نتيجة، يرجى توضيح ما تحتاجه بالضبط: 1. هل لديك أمر جاهز تريد تحسينه؟ 2. أم تريد إنشاء أمر جديد من الصفر؟ 3. ما هو الهدف من الأمر؟ 4. هل هناك سياق محدد؟ بانتظار تفاصيلك لنبدأ العمل!";
ok(api.replyQualityBad(promptBad.slice(0, 320), "fusha",
  { prefix: true, promptDeliver: true }), "interrogation bad at prefix");
ok(api.replyQualityBad(promptBad, "fusha", { promptDeliver: true }),
   "interrogation bad at final");
ok(api.replyQualityBad("وصفة قصيرة؟ ما عندك؟ واش تحب؟ قل لي أولاً حتى أكمل لك الوصفة كاملة بعد ذلك في وقت آخر قريب.",
  "fusha", { expand: true }), "expand interrogation is bad");

// Wiring: final gate always, quality hold, retry chain, attachment.
ok(w.includes("Final gate, always"), "final gate not prefix-exempt");
ok(!w.includes("if (filtering && !gateChecked && replyDialect"),
   "old prefix-only final gate gone");
ok(w.includes("contractHold") && w.includes("!contractHold"),
   "contract replies held, quality streams after prefix gate");
ok(w.includes("retryAttempts") && w.includes("collectStreamText"),
   "retry tries a different strong free provider");
ok(w.includes('plan.tier === "fast" || plan.qualityFirst'),
   "quality-first primary wired");
ok(client.includes("نقرأ المرفق"), "attachment wait says what happens");
ok(client.includes("catch(e){extra+=") && client.includes("مرفق محتواه ما تقراش هنا"),
   "attachment read failure is honest, not silent");
ok(client.includes("phaseDeadline(readAttachments(files),20000"),
   "attachment reading stays bounded at 20s");
// Studio reframe quality (owner 8s vertical video works; hunt defects):
// muted captureStream recorded silence while claiming original sound,
// recorder started on a blank canvas (black intro), fixed bitrate.
ok(studio.includes("createMediaElementSource(v)"),
   "reframe audio via MediaElementSource, not muted capture");
ok(!studio.includes("createMediaStreamSource(v.captureStream())"),
   "muted captureStream silence path gone");
ok(studio.includes("silencer.gain.value = 0"),
   "speakers silenced by gain, recorder full volume");
ok(studio.includes("if (withAudio) v.muted = false"),
   "unmute into graph after play starts");
ok(studio.indexOf("drawFrame(); /* first frame") <
   studio.indexOf("rec.start(250)"), "first frame drawn before record");
ok(studio.includes("outW * outH * 8"), "bitrate scaled to output pixels");
ok(studio.includes('imageSmoothingQuality = "high"'),
   "crop scale smoothing high");
console.log("test_quality_batch " + n + "/" + n);
