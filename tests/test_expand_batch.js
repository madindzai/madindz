/* Expansion (owner 30 Dec «توسع»): 100-example sweep of every daily
   category showed whole families in short generic chat — cooking,
   diet/fitness, business, agriculture, pets, travel/visa, law,
   religion/zakat, family, security, calculation, comparison — plus
   bare recipe/poem/congrats/list, bare image/title, learning plans
   stolen by code, maintenance variants, and ئ never matching after
   NFD decomposition. Each defect pinned here. */
const fs = require("fs"), path = require("path");
const { pathToFileURL } = require("url");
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
  ";return { expandIntent, expandContract, resolveSkill, needsSearch," +
  " complexityScore, genParams, replyQualityBad, maintIntent };")();
let n = 0; const fails = [];
const ok = (c, l) => { n++; if (!c) fails.push(l); };
const eq = (g, w, l) => { n++; if (g !== w) fails.push(l + " -> " + g); };

const kinds = [
  ["وصفة كسكس جزائري", "cooking"], ["كيفاش نطيب البغرير", "cooking"],
  ["أفكار عشاء سريع", "cooking"], ["برنامج غذائي صحي", "healthplan"],
  ["نصيحة لإنقاص الوزن", "healthplan"], ["تمارين كارديو في الدار", "healthplan"],
  ["دراسة جدوى مشروع مقهى", "business"], ["خطة تسويق لمحل ملابس", "business"],
  ["نحب نفتح محل حلويات", "business"], ["زراعة الطماطم في الدار", "agriculture"],
  ["تربية الدجاج في الحوش", "agriculture"], ["قطي مريض ما ياكلش", "pets"],
  ["كلبي يحتاج تطعيم", "pets"], ["سفر لتركيا واش يلزم فيزا", "travel"],
  ["حقيبة سفر واش نحط فيها", "travel"], ["قانون العمل الجزائري", "law"],
  ["حقوق المستأجر في الجزائر", "law"], ["عقد كراء نموذج", "law"],
  ["حديث عن الصدقة", "religion"], ["حساب الزكاة على المال", "religion"],
  ["طفلي ما يحبش يقرا واش ندير", "family"], ["ألعاب تعليمية للأطفال", "family"],
  ["واش نلبس في عرس", "family"], ["أمن حسابي من الاختراق", "security"],
  ["نسيت كلمة السر واش ندير", "security"], ["احسب 15% من 2000", "calc"],
  ["حوّل 5 كيلوغرام لغرام", "calc"], ["قارن بين آيفون وسامسونج", "compare"],
];
for (const [t, k] of kinds) {
  const e = api.expandIntent(t);
  ok(e && e.kind === k && e.complete, t + " expand=" + (e && e.kind));
  ok(api.complexityScore(api.resolveSkill(t), t, false).band === "complex",
    t + " strong tier");
  ok(api.genParams(api.resolveSkill(t), t, false, false).max_tokens >= 1400,
    t + " budget");
  ok(api.expandContract(e, "ar").includes("نتيجة كاملة"), t + " contract");
}
// Changing facts search trusted first; stable ones do not.
ok(api.needsSearch("سفر لتركيا واش يلزم فيزا"), "visa searches");
ok(api.needsSearch("قانون العمل الجزائري العطلة"), "law searches");
ok(!api.needsSearch("وصفة كسكس جزائري"), "recipe no search");
ok(!api.needsSearch("حساب الزكاة على المال"), "zakat no search");
// Guards: object verbs, statements, school/ready/maint keep paths.
eq(api.expandIntent("ترجم كلمة وصفة"), null, "translate object");
eq(api.expandIntent("الوصفة عجبتني بزاف"), null, "statement not order");
eq(api.expandIntent("فرض رياضيات رابعة متوسط"), null, "school keeps path");
eq(api.expandIntent("الهاتف ما يشحنش"), null, "maintenance keeps path");
eq(api.resolveSkill("فرض رياضيات رابعة متوسط"), "bac", "school skill");
eq(api.resolveSkill("جدول مراجعة للباك"), "bac", "revision table bac");
// Bare deliverables + learning + image/title + maintenance variants.
eq(api.resolveSkill("قصيدة عن الجزائر"), "write", "bare poem");
eq(api.resolveSkill("تهنئة زواج"), "write", "bare congrats (ئ matches)");
eq(api.resolveSkill("قائمة مشتريات الأسبوع"), "write", "bare list (ئ matches)");
eq(api.resolveSkill("خطة لتعلم البرمجة"), "training", "learning plan");
eq(api.resolveSkill("صورة شعار لمحل قهوة"), "image", "bare image");
eq(api.resolveSkill("عنوان فيديو طبخ"), "write", "bare title");
eq(api.resolveSkill("عدّل صورتي"), "studio", "image edit studio");
ok(api.maintIntent("السيارة تستهلك بزاف بنزين"), "car fuel maint");
ok(api.maintIntent("الغسالة تهتز"), "washer vibrates maint");
ok(api.maintIntent("الإنترنت بطيء في الدار"), "internet slow maint");
ok(api.maintIntent("شاشة الهاتف سوداء"), "phone black screen maint");
// Short generic reply to an expansion ask is quality-bad.
ok(api.replyQualityBad("نصيحة عامة قصيرة.", "fusha", { expand: true }),
  "short expand reply bad");

(async () => {
  const w = (await import(pathToFileURL(
    path.join(root, "_worker.js")))).default;
  const route = async text => (await w.fetch(
    new Request("https://madindz.eu.org/api/route", { method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ text }) }), {}, { waitUntil() {} })).json();
  eq((await route("وصفة كسكس جزائري")).domain, "explain", "route cooking");
  eq((await route("دراسة جدوى مشروع مقهى")).domain, "projectideas", "route business");
  eq((await route("سفر لتركيا واش يلزم فيزا")).needs_search, true, "route visa search");
  eq((await route("سلام")).domain, "chat", "greeting stays chat");
  if (fails.length) { console.error("FAIL " + fails.length + "/" + n);
    fails.forEach(f => console.error(" - " + f)); process.exit(1); }
  console.log("test_expand_batch OK " + n + "/" + n);
})().catch(e => { console.error(e); process.exit(1); });
