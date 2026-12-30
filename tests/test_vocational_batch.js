/* Vocational batch (owner 30 Dec): «أساتذة التكوين المهني جميع
   المستويات 5 أو أكثر» + «أستاذ تكوين مهني يحضر درساً أو اختباراً
   من الكتب الموجودة التابعة للتكوين: بحث موثوق أولاً، نتيجة كاملة،
   لا اختراع». Before: zero vocational mentions in code; level-5
   teacher lesson routed bac, programme/project/memo-search routed
   generic training (800 tokens). Now: specialty+level complete,
   missing -> ONE specialty/level question, books -> trusted search
   first, practical competency contract. */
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
  ";return { schoolIntent, schoolQuestion, schoolContract," +
  " schoolFollowUp, needsSearch, searchQuery, resolveSkill," +
  " genParams, intentRoute };")();
let n = 0; const fails = [];
function ok(c, label) { n++; if (!c) fails.push(label); }
function eq(got, want, label) { n++;
  if (got !== want) fails.push(label + " -> " + got + " (want " + want + ")"); }

/* Complete vocational asks: teacher docs -> teacher, trainee -> bac */
for (const [q, skill] of [
  ["أنا أستاذ تكوين مهني مستوى 5 حضرلي درس في الكهرباء", "teacher"],
  ["مذكرة أستاذ التكوين المهني تخصص إعلام آلي مستوى خامس", "teacher"],
  ["أستاذ متخصص في التكوين والتعليم المهنيين حضرلي مذكرة درس تخصص شبكات مستوى 5", "teacher"],
  ["برنامج التكوين المهني مستوى 5 تخصص تسويق", "teacher"],
  ["توزيع سنوي أستاذ التكوين المهني مستوى 5 تخصص محاسبة", "teacher"],
  ["fiche de cours formateur formation professionnelle niveau 5 electricite", "teacher"],
  ["وجدلي فرض تكوين مهني تقني سامي BTS محاسبة", "bac"],
  ["حضرلي فرض للمتربصين مستوى 5 صيانة صناعية", "bac"],
  ["درس للمتربصين تقني سامي شبكات", "bac"],
  ["حضرلي درس تكوين مهني مستوى 3 ميكانيك", "bac"],
  ["حضرلي درس تكوين مهني مستوى 1 حلاقة", "bac"],
  ["تقني سامي في الإعلام الآلي حضرلي مشروع نهاية التكوين", "bac"],
]) {
  const sc = api.schoolIntent(q);
  ok(sc && sc.vocational && sc.complete,
    "voc complete: " + q + " " + JSON.stringify(sc));
  eq(api.resolveSkill(q), skill, "skill: " + q);
  eq(api.intentRoute(skill, q).tier, "complex", "strong: " + q);
  ok(api.genParams(skill, q, false, false).max_tokens >= 1600,
    "room: " + q);
}

/* From the training books: trusted search FIRST, no invented book */
for (const q of [
  "أستاذ تكوين مهني حضرلي درس من كتب التكوين الموجودة تخصص كهرباء مستوى 5",
  "أستاذ تكوين مهني حضرلي اختبار من الكتاب تخصص محاسبة مستوى خامس",
  "حضرلي درس للمتربصين من مرجع التكوين المهني تخصص شبكات تقني سامي",
  "وجدلي مذكرات أساتذة التكوين المهني تخصص إعلام آلي مستوى 5",
]) {
  const sc = api.schoolIntent(q);
  ok(sc && sc.complete && sc.find, "book find: " + q);
  ok(api.needsSearch(q), "search first: " + q);
  const c = api.schoolContract(sc, "ar");
  ok(/موثوقة/.test(c), "trusted links: " + q);
  ok(/لا تخترع عنوان كتاب/.test(c), "no invented book: " + q);
  ok(/كفاءة مستهدفة|وضعيات مهنية|تقويم كفاءات/.test(c),
    "practical contract: " + q);
}
ok(api.searchQuery("أستاذ تكوين مهني حضرلي درس من كتب التكوين تخصص كهرباء مستوى 5")
  .includes("كتاب مرجع برنامج رسمي"), "book query shaped official");

/* Missing specialty/level: ONE short question, never generic summary */
for (const [q, want] of [
  ["مذكرة درس أستاذ تكوين مهني", "في أي تخصص ولأي مستوى؟"],
  ["امتحان نهاية التكوين تقني سامي", "في أي تخصص؟"],
  ["حضرلي درس تكوين مهني من المرجع الرسمي", "في أي تخصص ولأي مستوى؟"],
  ["توزيع سنوي أستاذ التكوين المهني مستوى 5", "في أي تخصص؟"],
]) {
  const sc = api.schoolIntent(q);
  ok(sc && sc.vocational && !sc.complete, "incomplete: " + q);
  eq(api.schoolQuestion(sc, "ar"), want, "question: " + q);
}
/* The one-word answer completes the original ask */
eq(api.schoolFollowUp([
  { role: "user", content: "مذكرة درس أستاذ تكوين مهني" },
  { role: "user", content: "كهرباء مستوى 5" }]),
  "مذكرة درس أستاذ تكوين مهني كهرباء مستوى 5", "follow-up completes");

/* No theft: school/university/fitness stay themselves */
eq(api.resolveSkill("درس سنة أولى ثانوي رياضيات"), "bac", "school stays");
eq(api.resolveSkill("مذكرة أستاذ رياضيات رابعة متوسط"), "teacher",
  "school teacher stays");
eq(api.resolveSkill("تمارين في الدار بلا معدات"), "chat", "fitness stays");
eq(api.resolveSkill("حاب نتعلم الإنجليزية في شهر، ديرلي خطة تكوين"),
  "training", "generic training stays");
ok(!api.needsSearch("أنا أستاذ تكوين مهني مستوى 5 حضرلي درس في الكهرباء"),
  "prepare ask does not search");

if (fails.length) { console.error(fails.join("\n")); process.exit(1); }
console.log("vocational_batch " + n + "/" + n);
