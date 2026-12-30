/* Vocational prompt composition (owner 30 Dec, research first):
   «واش من مستوى واش دور ولكن تكوين ناقص» + «التكوين المهني منين
   يتكون وواش فيه بشكل كامل». Official composition (decree 16-282,
   ministry mvet.gov.dz, nomenclature 2019): five levels
   CFPS/CAP/CMP/BT/BTS, branches/specialties, modes
   حضوري/تمهين/عن بعد, CFPA/INSFP, teacher roles. The delivered
   prompt contract must carry all of it, explicit or labelled. */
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
  ";return { promptIntent, promptContract, needsSearch," +
  " resolveSkill, schoolIntent, schoolContract };")();
let n = 0; const fails = [];
function ok(c, label) { n++; if (!c) fails.push(label); }
function eq(got, want, label) { n++;
  if (got !== want) fails.push(label + " -> " + got); }

const vocAsks = [
  "وجدلي برومبت واجد نتع اختبار تكوين مهني",
  "برومبت اختبار تكوين مهني مستوى 5 تقني سامي",
  "حضرلي برومبت درس تكوين مهني تخصص كهرباء مستوى 4",
  "اعطيني برومبت احترافي لفرض متربصين BTS",
  "خصني برومبت واجد نتع مذكرة أستاذ متخصص تكوين مهني",
  "donne-moi un prompt pour un examen de formation professionnelle",
  "برومبت اختبار CFPA تمهين",
  "برومبت درس INSFP مستوى خامس",
];
for (const q of vocAsks) {
  const a = api.promptIntent(q);
  ok(a && a.complete && a.kind === "deliver", "complete: " + q);
  eq(api.resolveSkill(q), "proprompt", "skill: " + q);
  eq(api.needsSearch(q), false, "no search: " + q);
  const c = api.promptContract(a, "ar", q);
  ok(/\[الدور: أستاذ التكوين المهني/.test(c) &&
     /أستاذ متخصص في التكوين والتعليم المهنيين درجة 1/.test(c) &&
     /درجة 2/.test(c) && /الهندسة البيداغوجية/.test(c),
     "role explicit: " + q);
  ok(/\[الشعبة المهنية:/.test(c) && /كهرباء وإلكترونيك وطاقة/.test(c) &&
     /نسيج وألبسة\] \[التخصص\]/.test(c), "23 branches+specialty: " + q);
  for (const d of ["CFPS", "CAP", "CMP", "BT", "BTS"])
    ok(c.includes(d), "diploma " + d + ": " + q);
  ok(/1 شهادة التكوين المهني المتخصص/.test(c) &&
     /5 شهادة تقني سامي/.test(c), "levels 1-5 named: " + q);
  ok(/حضوري \/ تمهين \/ عن بعد/.test(c), "modes: " + q);
  ok(/CFPA/.test(c) && /INSFP/.test(c), "institutions: " + q);
  ok(/سلامة الورشة/.test(c) && /شبكة تقويم كفاءات/.test(c) &&
     /وضعيات مهنية تطبيقية/.test(c), "workshop+grid: " + q);
  ok(/يُكتب كما هو ولا يصير فراغاً/.test(c), "given kept: " + q);
  ok(/منع اختراع برنامج رسمي/.test(c), "no invention: " + q);
}
/* Non-vocational prompt unchanged: no vocational clause */
const plain = api.promptContract(
  api.promptIntent("وجدلي برومبت واجد نتع اختبار"), "ar",
  "وجدلي برومبت واجد نتع اختبار");
ok(!/CFPS/.test(plain) && /\[المادة\/التخصص\]/.test(plain),
  "plain exam prompt untouched");
/* Vocational exam itself still executes as exam, not prompt */
eq(api.resolveSkill("وجدلي فرض تكوين مهني مستوى 5"), "bac",
  "voc exam executes");
/* Skill prompt synced in worker + skills.json + md */
const sj = JSON.parse(fs.readFileSync(path.join(root, "skills.json"), "utf8"));
const sk = (sj.skills || sj).find(x => x.id === "proprompt");
ok(sk && /CFPS\/CAP\/CMP\/BT\/BTS/.test(sk.prompt) &&
   /CFPA\/INSFP/.test(sk.prompt), "skills.json composition");
const md = fs.readFileSync(
  path.join(root, "skills/site/proprompt.md"), "utf8");
ok(md.includes(sk.prompt), "md synced with skills.json");


/* Previous edits same completeness: school contract + detection */
for (const q of ["وجدلي فرض تكوين مهني تخصص كهرباء مستوى 4",
  "حضرلي درس متربصين CAP تخصص حلاقة",
  "مذكرة أستاذ متخصص تكوين مهني مستوى 5 تخصص إعلام آلي",
  "برنامج تكوين مهني تخصص ميكانيك مستوى 3"]) {
  const sc = api.schoolIntent(q);
  ok(sc && sc.vocational && sc.complete, "school voc complete: " + q +
     " " + JSON.stringify(sc));
  const c = api.schoolContract(sc, "ar");
  ok(/الشعبة المهنية والتخصص/.test(c) && /CFPS \/ 2 CAP/.test(c) &&
     /حضوري\/تمهين\/عن بعد/.test(c) && /CFPA\/INSFP/.test(c) &&
     /الهندسة البيداغوجية/.test(c), "school composition: " + q);
}
ok(!api.schoolIntent("وجدلي فرض رياضيات رابعة متوسط").vocational,
  "school plain untouched");

if (fails.length) {
  console.error("prompt_vocational FAIL " + fails.length + "/" + n);
  for (const f of fails) console.error(" - " + f);
  process.exit(1);
}
console.log("prompt_vocational " + n + "/" + n);
