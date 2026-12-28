/* Dialect/identity quality (owner 28 Dec 2026: replies drifted Egyptian,
   hallucinated, claimed «أنا من المغرب»). Algerian Darija is the default;
   another dialect is followed only when the visitor clearly writes it. */
const fs = require('fs'), path = require('path'), assert = require('assert'), vm = require('vm');
const root = path.join(__dirname, '..'), read = f => fs.readFileSync(path.join(root, f), 'utf8');
const w = read('_worker.js'), skills = read('skills.json');
let n = 0; const ok = (c, m) => { assert(c, m); n++; };

// No drift wording anywhere in the worker or the skills mirror.
ok(!w.includes('مغارب') && !skills.includes('مغارب'), 'no مغاربي drift wording');

// SYSTEM: Algerian identity + default Darija + named bans + origin answer.
const sys = w.slice(w.indexOf('const SYSTEM ='), w.indexOf('// Generation budget'));
ok(sys.includes('مساعد ذكاء اصطناعي جزائري'), 'SYSTEM Algerian AI identity');
ok(sys.includes('الأصل تجاوب بالدارجة الجزائرية'), 'SYSTEM Algerian Darija default');
for (const word of ['واش', 'كيفاش', 'بزاف', 'درك', 'صحيت', 'مليح'])
  ok(sys.includes(word), 'SYSTEM Algerian marker ' + word);
for (const bad of ['إزيك', 'عايز', 'كده', 'أوي', 'دابا', 'بغيت', 'مزيان', 'واخا'])
  ok(sys.includes(bad), 'SYSTEM bans marker ' + bad);
ok(sys.includes('إلا إذا كتب المستخدم بوضوح'), 'follow user dialect only on clear signal');
ok(sys.includes('ما تدّعيش أنك إنسان ولا أنك من بلد'), 'never claim person/country origin');
ok(sys.includes('أنا MADINDZ، مساعد ذكاء اصطناعي جزائري'), 'origin answer fixed');

// Anti-hallucination: unknown stated, one clarifying question, plain correction.
ok(sys.includes('ما نعرفش/غير مؤكد'), 'unknown stated honestly');
ok(sys.includes('سؤال توضيح واحد'), 'one clarifying question');
ok(sys.includes('لا تخترع أبداً اسماً أو تاريخاً أو سعراً أو رقماً أو واقعة'),
   'never invent names/dates/prices/facts');
ok(sys.includes('اعترف بالخطأ بصراحة وصلّحو'), 'correct own error plainly');

// Personas/skills that ride on SYSTEM carry the same default.
ok(w.includes('دارجة جزائرية طبيعية افتراضياً'), 'general persona Algerian default');
ok(w.includes('بالدارجة الجزائرية: ادرس المشكلة'), 'projectideas Algerian Darija');
ok(w.includes('ما تقولش أنك من المغرب') && w.includes('ما تقولش أنك من مصر'),
   'ma/eg guides keep Algerian identity');

// Behavioural dialect detection, extracted from the real worker source.
const slice = w.slice(w.indexOf('function normalizeText'),
                      w.indexOf('function detectSkillIntent'));
const ctx = {};
vm.runInNewContext(slice + '\nthis.detectDialect = detectDialect;', ctx);
const d = ctx.detectDialect;
ok(d('سلام، واش راك؟') === 'dz', 'Algerian greeting -> dz');
ok(d('سلام') === 'dz', 'bare Arabic greeting defaults dz (owner case)');
ok(d('منين انت؟') === 'dz', 'origin question defaults dz (owner case)');
ok(d('إزيك عامل ايه؟ عايز أعرف كده') === 'eg', 'clear Egyptian -> eg');
ok(d('شنو دابا؟ بغيت نعرف') === 'ma', 'clear Moroccan -> ma');
ok(d('hello, how are you?') === null, 'non-Arabic -> null, follow that language');
ok(d('') === null, 'empty -> null');

console.log('DIALECT_IDENTITY_OK checks=' + n);
