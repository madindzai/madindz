/* Vocational prompt composition (owner 30 Dec, research first):
   «واش من مستوى واش دور ولكن تكوين ناقص» + «التكوين المهني منين
   يتكون وواش فيه بشكل كامل». Official composition (decree 16-282,
   ministry mvet.gov.dz, nomenclature 2019): five levels
   CFPS/CAP/CMP/BT/BTS, branches/specialties, modes
   حضوري/تمهين/عن بعد, CFPA/INSFP, teacher roles. Owner correction:
   a prompt for a vocational specialty EXECUTES it internally and
   delivers the result with that composition; only an explicit ask
   for the prompt text delivers the labelled prompt itself. */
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
  ";return { promptIntent, promptExecuteIntent, promptExecuteContract," +
  " promptContract, needsSearch, resolveSkill, schoolIntent," +
  " schoolContract };")();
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
  eq(api.promptIntent(q), null, "executes not prompt text: " + q);
  const e = api.promptExecuteIntent(q);
  ok(e && e.complete, "execute: " + q);
  ok(["bac", "teacher"].includes(api.resolveSkill(q)),
    "specialty skill: " + q + " -> " + api.resolveSkill(q));
  eq(api.needsSearch(q), false, "no search: " + q);
  const c = api.promptExecuteContract("ar", e.underlying);
  ok(/ونفّذه بنفسك داخلياً/.test(c) && /ممنوع عرض البرومبت/.test(c),
    "internal execution: " + q);
  ok(/أستاذ التكوين المهني/.test(c) && /درجة 1 أو 2/.test(c) &&
     /الهندسة البيداغوجية/.test(c), "roles in result: " + q);
  ok(/الشعبة المهنية والتخصص/.test(c), "branch+specialty: " + q);
  for (const d of ["CFPS", "CAP", "CMP", "BT", "BTS"])
    ok(c.includes(d), "diploma " + d + ": " + q);
  ok(/حضوري\/تمهين\/عن بعد/.test(c), "modes: " + q);
  ok(/CFPA/.test(c) && /INSFP/.test(c), "institutions: " + q);
  ok(/سلامة ورشة/.test(c) && /شبكة تقويم/.test(c),
    "workshop+grid: " + q);
  ok(/منع اختراع برنامج رسمي/.test(c), "no invention: " + q);
}
/* Explicit prompt-text ask still delivers the full composition */
const explicitQ = "اكتبلي برومبت اختبار تكوين مهني للنسخ";
const explicitA = api.promptIntent(explicitQ);
ok(explicitA && explicitA.kind === "deliver", "explicit text delivers");
const explicitC = api.promptContract(explicitA, "ar", explicitQ);
ok(/\[الدور: أستاذ التكوين المهني/.test(explicitC) &&
   /\[الشعبة المهنية:/.test(explicitC) &&
   /كهرباء وإلكترونيك وطاقة/.test(explicitC) &&
   /نسيج وألبسة\] \[التخصص\]/.test(explicitC) &&
   /1 شهادة التكوين المهني المتخصص/.test(explicitC) &&
   /5 شهادة تقني سامي/.test(explicitC) &&
   /حضوري \/ تمهين \/ عن بعد/.test(explicitC),
  "explicit prompt full composition");
/* Non-vocational prompt unchanged: no vocational clause */
const plain = api.promptContract(
  api.promptIntent("اكتبلي برومبت اختبار للنسخ"), "ar",
  "اكتبلي برومبت اختبار للنسخ");
ok(!/CFPS/.test(plain) && /\[المادة\/التخصص\]/.test(plain),
  "plain explicit exam prompt untouched");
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
