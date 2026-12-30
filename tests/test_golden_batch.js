/* Golden rule (owner 30 Dec): user writes or speaks -> ready answer
   immediately, no extra steps. Sweep showed admin files, budget,
   zakat/inheritance, finance, lab results, fraud, trip, contracts
   falling to short generic chat, plus ready misroutes (طلب خطي من
   أجل طلب عمل -> cover, رسالة تحفيز/تظلم missed, وصف بيع missed).
   Each defect pinned here. */
const fs = require("fs"), path = require("path");
const root = path.join(__dirname, "..");
const wsrc = fs.readFileSync(path.join(root, "_worker.js"), "utf8");
function ex(a, b) { const i = wsrc.indexOf(a), j = wsrc.indexOf(b, i);
  if (!(i >= 0 && j > i)) throw new Error("extract " + a);
  return wsrc.slice(i, j); }
const api = new Function(
  "const platformIntent=()=>false;" +
  ex("function normalizeText", "function dynamicPrompt") +
  ex("function dynamicPrompt", "const SECURITY_HEADERS") +
  ex("function needsSearch", "async function liveSearch") +
  ";return { expandIntent, expandContract, readyIntent, readyContract," +
  " resolveSkill, needsSearch, complexityScore, genParams, maintIntent };")();
let n = 0; const fails = [];
const ok = (c, l) => { n++; if (!c) fails.push(l); };
const eq = (g, w, l) => { n++; if (g !== w) fails.push(l + " -> " + g); };

const ready = [
  ["اكتب لي طلب خطي باللغة الفرنسية موجه إلى مدير المؤسسة من أجل طلب عمل", "adminfr"],
  ["اكتب لي رسالة تظلم إدارية رسمية بخصوص تأخر في معالجة ملف", "admin"],
  ["اكتب لي رسالة تحفيز بالفرنسية للتقديم على وظيفة محاسب", "cover"],
  ["صحح الأخطاء في هذا النص الفرنسي واجعله احترافياً: je suis tres content", "correct"],
  ["سأكتب مشكلتي بالدارجة حولها إلى رسالة إدارية رسمية بالفرنسية: البلدية ما ردتش", "adminfr"],
  ["مشكلتي مع الإدارة حولها رسالة فرنسية", "adminfr"],
  ["لخص لي هذا الدرس في 5 نقاط ذهبية ثم اطرح 3 أسئلة لاختبار فهمي", "quizsummary"],
  ["لخص لي هذا الفيديو", "quizsummary"],
  ["اكتب وصفاً جذاباً لبيع هاتف سامسونج بسعر 30000", "daily"],
  ["رسالة تهنئة زواج", "daily"],
  ["إعلان بيع شقة في العاصمة", "daily"],
];
for (const [t, k] of ready) {
  const r = api.readyIntent(t);
  ok(r && r.kind === k && r.complete, t + " ready=" + (r && r.kind));
  ok(api.complexityScore(api.resolveSkill(t), t, false).band === "complex", t + " strong");
  ok(api.genParams(api.resolveSkill(t), t, false, false).max_tokens >= 1000, t + " budget");
  ok(api.readyContract(r, "ar").includes("النتيجة كاملة"), t + " contract");
  ok(!api.needsSearch(t), t + " no search");
}
ok(api.readyContract(api.readyIntent(ready[0][0]), "ar").includes("الفرنسية وحدها"),
  "adminfr French only");
ok(api.readyContract(api.readyIntent(ready[6][0]), "ar").includes("5 نقاط ذهبية"),
  "quizsummary contract");

const expand = [
  ["ما هي الوثائق المطلوبة لاستخراج جواز السفر البيومتري في الجزائر", "docs", true],
  ["وثائق بطاقة المقاول الذاتي", "docs", true],
  ["وثائق السجل التجاري", "docs", true],
  ["وثائق منحة البطالة", "docs", true],
  ["وثائق استخراج بطاقة التعريف الوطنية", "docs", true],
  ["تجديد رخصة السياقة واش يلزم", "docs", true],
  ["قسيمة السيارة واش هي الوثائق", "docs", true],
  ["منحة الطالب الجامعي شروطها", "docs", true],
  ["السكن الاجتماعي ملف واش يلزم", "docs", true],
  ["راتبي 80000 دينار وعائلة من 5 أفراد أريد تقسيماً للميزانية", "budget", false],
  ["تقسيم مصروف الشهر", "budget", false],
  ["حساب الراتب الصافي من الإجمالي", "budget", false],
  ["عندي 200 مليون سنتيم حال عليه الحول كم الزكاة", "zakat", false],
  ["حساب المواريث توفي أبي وترك زوجة وابنين وبنتاً", "zakat", false],
  ["اشرح لي شروط القرض المصغر والوثائق المطلوبة", "finance", true],
  ["شروط تمويل ANADE", "finance", true],
  ["الصيرفة الإسلامية في البنوك الجزائرية", "finance", true],
  ["اشرح لي نتائج هذه التحاليل الطبية: السكر 1.40", "medicalx", false],
  ["وصفة طبية شرح الدواء", "medicalx", false],
  ["وصلتني رسالة تطلب معلومات البطاقة الذهبية هل هذا احتيال", "fraud", true],
  ["اقترح برنامج رحلة 3 أيام إلى بجاية لعائلة", "travel", false],
  ["أماكن سياحية في جيجل", "travel", false],
  ["اكتب نموذج عقد كراء شقة وفق القانون الجزائري", "law", true],
  ["نموذج عقد بيع سيارة بالتقسيط", "law", true],
  ["نموذج اعتراف بدين", "law", true],
  ["عقد عمل نموذج", "law", false],
];
for (const [t, k, search] of expand) {
  const e = api.expandIntent(t);
  ok(e && e.kind === k && e.complete, t + " expand=" + (e && e.kind));
  ok(api.complexityScore(api.resolveSkill(t), t, false).band === "complex", t + " strong");
  ok(api.genParams(api.resolveSkill(t), t, false, false).max_tokens >= 1400, t + " budget");
  ok(api.expandContract(e, "ar").includes("نتيجة كاملة"), t + " contract");
  eq(api.needsSearch(t), search, t + " search");
}
// Maintenance: car sound is a fault, complete diagnosis.
ok(api.maintIntent("سيارتي سامبول يظهر فيها صوت طقطقة ما الأسباب المحتملة")?.complete,
  "car sound maintenance");
// Guards: verb-objects and statements keep their paths.
eq(api.readyIntent("ترجم كلمة سعر"), null, "translate object");
eq(api.expandIntent("ترجم كلمة وصفة"), null, "translate recipe object");
eq(api.readyIntent("لخص الدرس"), null, "plain summarize not quiz");
eq(api.expandIntent("الوصفة عجبتني بزاف"), null, "statement not order");
eq(api.expandIntent("فرض رياضيات رابعة متوسط"), null, "school keeps path");

if (fails.length) { console.error("FAIL " + fails.length + "/" + n);
  fails.forEach(f => console.error(" - " + f)); process.exit(1); }
console.log("test_golden_batch " + n + "/" + n);
