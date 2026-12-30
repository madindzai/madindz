/* Maintenance every category (owner 30 Dec): «بما فيهم كل فئات
   صيانة وغيرها كثير» + «صيانة إلكترونيات وهواتف وحاسوب ومعدات
   وغيرهم، التكوين فيه كلهم». Measured before: most fault asks fell
   to short generic chat, no safety/diagnosis contract. Safety
   research first: gas = leave, no switch/phone, call from outside;
   swollen lithium battery = stop use/charge, isolate, professional. */
const fs = require("fs"), path = require("path");
const root = path.join(__dirname, "..");
const w = fs.readFileSync(path.join(root, "_worker.js"), "utf8");
function ex(a, b) { const i = w.indexOf(a), j = w.indexOf(b, i);
  if (!(i >= 0 && j > i)) throw new Error("extract " + a);
  return w.slice(i, j); }
const api = new Function(
  "const platformIntent=()=>false;" +
  ex("function normalizeText", "function dynamicPrompt") +
  ex("function dynamicPrompt", "const SECURITY_HEADERS") +
  ex("function needsSearch", "async function liveSearch") +
  ";return { maintIntent, maintContract, maintQuestion, maintFollowUp," +
  " resolveSkill, needsSearch, promptIntent, promptContract," +
  " promptExecuteIntent, promptExecuteContract," +
  " complexityScore, genParams, replyQualityBad };")();
let n = 0; const fails = [];
function ok(c, label) { n++; if (!c) fails.push(label); }
function eq(got, want, label) { n++;
  if (got !== want) fails.push(label + " -> " + got); }

const cases = [
  ["هاتفي ما يشعلش واش ندير", "phone"],
  ["شاشة الهاتف تكسرت كيفاش نصلحها", "phone"],
  ["بطارية الهاتف تنتفخ", "phone"],
  ["الهاتف طاح في الماء", "phone"],
  ["الحاسوب بطيء بزاف واش الحل", "computer"],
  ["الويندوز ما يقلعش", "computer"],
  ["الشاشة الزرقاء في الحاسوب", "computer"],
  ["الطابعة ما تطبعش", "computer"],
  ["الواي فاي يقطع كل شوية", "network"],
  ["الراوتر ما يتصلش", "network"],
  ["تصليح تلفاز ما فيهش صورة", "electronics"],
  ["الكاميرا تاع المراقبة ما تخدمش", "electronics"],
  ["السيارة ما تدورش في الصباح", "car"],
  ["المحرك يسخن", "car"],
  ["الفرامل تصفر", "car"],
  ["الدراجة النارية ما تدورش", "car"],
  ["المكيف ما يبردش", "cooling"],
  ["الثلاجة ما تبردش وتسيل الماء", "cooling"],
  ["الغسالة ما تعصرش", "appliance"],
  ["الفرن ما يشعلش", "appliance"],
  ["آلة الخياطة تقطع الخيط", "appliance"],
  ["الحنفية تسيل كيفاش نصلحها", "plumbing"],
  ["انسداد المجاري", "plumbing"],
  ["تسرب الماء في الحائط", "plumbing"],
  ["الكهرباء تقطع كي نشعل الفرن", "electrical"],
  ["القاطع يفصل كل مرة", "electrical"],
  ["مقبس كهربائي يحرق", "electrical"],
  ["تسرب غاز في المطبخ واش ندير", "gas"],
  ["الآلة في الورشة توقفت", "industrial"],
  ["صيانة المصعد", "home"],
  ["باب الدار ما يتغلقش", "home"],
  ["المثقاب ما يدورش", "tools"],
  ["repair my washing machine not draining", "appliance"],
  ["réparer un climatiseur qui ne refroidit plus", "cooling"],
];
for (const [q, cat] of cases) {
  const m = api.maintIntent(q);
  ok(m && m.complete && m.category === cat,
    "category " + cat + ": " + q + " " + JSON.stringify(m));
  eq(api.resolveSkill(q), "explain", "skill: " + q);
  eq(api.needsSearch(q), false, "no search: " + q);
  const c = api.maintContract(m, "ar");
  ok(/السلامة أولاً|خطر حاضر/.test(c) && /أسباب محتملة مرتبة/.test(c) &&
     /فحوص آمنة/.test(c) && /اختبار بعد الإصلاح/.test(c) &&
     /حد التوقف/.test(c) && /مختص/.test(c), "contract: " + q);
  ok(/ممنوع اختراع موديل أو رقم قطعة أو سعر/.test(c),
    "no invention: " + q);
  ok(/التكوين المهني/.test(c) && /هواتف وإلكترونيات وحاسوب/.test(c),
    "vocational all: " + q);
  eq(api.complexityScore("explain", q, false).band, "complex",
    "strong tier: " + q);
  ok(api.genParams("explain", q, false, false).max_tokens >= 1400,
    "budget: " + q);
}
/* Preventive maintenance complete too */
for (const q of ["صيانة دورية للمكيف", "جدول صيانة للسيارة",
  "تنظيف فلتر المكيف", "كيفاش نبدل زيت السيارة"]) {
  const m = api.maintIntent(q);
  ok(m && m.complete && m.preventive, "preventive: " + q);
}
/* Danger stops DIY */
for (const q of ["تسرب غاز في المطبخ واش ندير", "بطارية الهاتف تنتفخ",
  "ريحة حريق من المقبس", "الماء يقطر من السقف فوق الكهرباء"]) {
  const m = api.maintIntent(q);
  ok(m && m.danger, "danger: " + q);
  const c = api.maintContract(m, "ar");
  ok(/خطر حاضر/.test(c) && /لا خطوات إصلاح ذاتي في الخطر/.test(c),
    "danger contract: " + q);
}
ok(/اخرج فوراً ولا تلمس مفتاحاً أو هاتفاً/.test(
  api.maintContract(api.maintIntent("تسرب غاز في المطبخ"), "ar")),
  "gas leave no switch");
/* Bare ask: one device question, answer completes it */
for (const q of ["صلحلي", "عندي عطل", "تصليح"]) {
  const m = api.maintIntent(q);
  ok(m && !m.complete && m.missing === "device", "bare: " + q);
}
eq(api.maintQuestion("ar"), "في أي جهاز أو شيء، وما العطل؟", "question");
eq(api.maintFollowUp([{ role: "user", content: "صلحلي" },
  { role: "assistant", content: "في أي جهاز؟" },
  { role: "user", content: "الثلاجة ما تبردش" }]),
  "صلحلي الثلاجة ما تبردش", "follow-up completes");
/* Other paths keep their result, never stolen */
eq(api.resolveSkill("درس صيانة صناعية مستوى 5"), "bac", "school lesson");
eq(api.resolveSkill("أستاذ صيانة سيارات يحضر درس للمتربصين مستوى 4"),
  "bac", "vocational teacher");
eq(api.resolveSkill("فرض صيانة كهربائية تقني سامي"), "bac", "voc exam");
eq(api.resolveSkill("وجدلي برومبت واجد نتع صيانة هاتف"), "explain",
  "prompt executes repair diagnosis");
eq(api.resolveSkill("اكتب إعلان صيانة هواتف"), "write", "ad writing");
eq(api.resolveSkill("ترجم كلمة صيانة"), "translate", "translate word");
ok(!api.maintIntent("حاب نفتح محل صيانة هواتف في الحي"),
  "shop project not fault");
ok(!api.maintIntent("الهاتف ما يعجبنيش"), "opinion not fault");
ok(!api.maintIntent("اشرح كيف يعمل المكيف"), "how it works explain");
/* Price / parts / repairer: live search, trusted links */
for (const q of ["ابحث عن مصلح ثلاجات في وهران",
  "شحال سعر تصليح شاشة هاتف", "وين نلقى قطع غيار غسالة"])
  eq(api.needsSearch(q), true, "search: " + q);
/* Maintenance prompt executes diagnosis with safety, never a prompt */
for (const q of ["وجدلي برومبت واجد نتع صيانة هاتف",
  "برومبت تشخيص عطل سيارة",
  "وجدلي برومبت واجد نتع صيانة إلكترونيات ومعدات"]) {
  eq(api.promptIntent(q), null, "not prompt text: " + q);
  const e = api.promptExecuteIntent(q);
  ok(e && e.complete, "executes: " + q);
  const c = api.promptExecuteContract("ar", e.underlying) +
    api.maintContract(api.maintIntent(e.underlying), "ar");
  ok(/ممنوع عرض البرومبت/.test(c) && /سلامة أولاً/.test(c) &&
     /حد التوقف/.test(c) && /ممنوع اختراع موديل/.test(c),
    "execute contract: " + q);
}
/* Quality gate catches generic / unsafe answers */
eq(api.replyQualityBad(
  "جرّب إعادة التشغيل وربما يتصلح الأمر قريباً إن شاء الله تعالى.",
  "fusha", { maint: true }), true, "gate generic");
eq(api.replyQualityBad(
  "افتح النافذة وابحث عن مصدر التسرب بنفسك ثم أصلح الأنبوب بأدوات المنزل العادية.",
  "fusha", { maint: true, maintDanger: true }), true, "gate danger DIY");
/* Skill prompts synced worker + skills.json + md, training has all */
const sj = JSON.parse(fs.readFileSync(path.join(root, "skills.json"), "utf8"));
const skills = sj.skills || sj;
for (const id of ["explain", "training"]) {
  const sk = skills.find(x => x.id === id);
  ok(sk && /هواتف/.test(sk.prompt) && /إلكترونيات/.test(sk.prompt) &&
     /حاسوب/.test(sk.prompt) && /معدات/.test(sk.prompt),
    "skills.json all categories: " + id);
  const md = fs.readFileSync(
    path.join(root, "skills/site/" + id + ".md"), "utf8");
  ok(md.includes(sk.prompt), "md synced: " + id);
  ok(w.includes(sk.prompt), "worker synced: " + id);
}
ok(/التكوين فيه كل فئات الصيانة/.test(
  skills.find(x => x.id === "training").prompt), "training has all");

if (fails.length) {
  console.error("maintenance_batch FAIL " + fails.length + "/" + n);
  for (const f of fails) console.error(" - " + f);
  process.exit(1);
}
console.log("maintenance_batch " + n + "/" + n);
