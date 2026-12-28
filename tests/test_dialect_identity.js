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
const sys = w.slice(w.indexOf('const MASTER_CORE'), w.indexOf('// Generation budget'));
ok(sys.includes('مساعد ذكاء اصطناعي جزائري'), 'SYSTEM Algerian AI identity');
ok(sys.includes('دارجة وسطى مهذبة'), 'SYSTEM Algerian Darija default');
for (const word of ['واش', 'كفاش', 'مليح', 'خويا'])
  ok(sys.includes(word), 'SYSTEM Algerian marker ' + word);
for (const bad of ['إزيك', 'عايز', 'كده', 'أوي', 'دابا', 'بغيت', 'مزيان', 'واخا'])
  ok(sys.includes(bad), 'SYSTEM bans marker ' + bad);
ok(sys.includes('إلا كتب بها المستخدم بوضوح'), 'follow user dialect only on clear signal');
ok(sys.includes('لا تدّعِ إنسان/بلد'), 'never claim person/country origin');
ok(sys.includes('أنا MADINDZ، مساعد ذكاء اصطناعي جزائري'), 'origin answer fixed');

// Anti-hallucination: unknown stated, one clarifying question, plain correction.
ok(sys.includes('ما نعرفش/غير مؤكد'), 'unknown stated honestly');
ok(sys.includes('+سؤال واحد'), 'one clarifying question');
ok(sys.includes('لا اختراع اسم/تاريخ/سعر/رقم'),
   'never invent names/dates/prices/facts');
ok(sys.includes('اعترف وصلّح'), 'correct own error plainly');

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


// Owner template 28 Dec 2026 (still said «كويس»): blacklist + replacements,
// few-shot, fuzzy/Franco, tech lexicon — all compact in SYSTEM.
for (const bad of ['كويس','مرة','هيك','شو','شلونك'])
  ok(sys.includes(bad), 'SYSTEM bans ' + bad);
ok(sys.includes('كويس→مليح') && sys.includes('عايز→حاب') && sys.includes('إزاي→كفاش'),
   'replacements named');
for (const ex of ['علاش؟→والو','واش راك؟→لاباس','علاه مقلتليش→سمحلي خويا',
  'kifech ndir→ساهلة'])
  ok(sys.includes(ex), 'few-shot ' + ex);
ok(sys.includes('بلا تصحيح') && sys.includes('بأحرف عربية فقط'),
   'fuzzy spelling + Franco answered in Arabic letters only');
for (const word of ['كونيكسيون','بيسي','بورتابل','مودباس','تيليشارجي','أنسطالي',
  'بلونطا','روديماري','أكتياليزي','فيشي','دوسي','سيت','كونط','كابتور ديكرون',
  'ميزاجور','فليكسي','فورفي','تبيراطا'])
  ok(sys.includes(word), 'tech lexicon ' + word);
ok(sys.includes('بين قوسين'), 'buttons/settings English in parentheses');
ok(w.includes('chat:      { max_tokens: 450, temperature: 0.35 }'),
   'chat temperature in 0.3-0.5 band');
ok(read('index.html').includes('واش حاب تدير؟'), 'first greeting Algerian');

// Post-filter behaviour, extracted from the real worker source.
const fslice = w.slice(w.indexOf('const DIALECT_FIXES_DZ'),
                       w.indexOf('function detectDialect'));
const fctx = {};
vm.runInNewContext(fslice + '\nthis.fixDialect = fixDialect;', fctx);
const fix = fctx.fixDialect;
ok(fix('كلش كويس درك', 'dz') === 'كلش مليح درك', 'filter كويس->مليح (owner case)');
ok(fix('عايز نعرف إزاي', 'dz') === 'حاب نعرف كفاش', 'filter عايز/إزاي');
ok(fix('دابا بغيت مزيان واخا', 'dz') === 'درك حبيت مليح تمام', 'filter Moroccan');
ok(fix('هيك شو شلونك', 'dz') === 'هكا واش واش راك', 'filter Shami/Gulf');
ok(fix('قال «كويس» برك', 'dz') === 'قال «كويس» برك', 'quoted speech untouched');
ok(fix('```كويس``` كويس', 'dz') === '```كويس``` مليح', 'code untouched');
ok(fix('كويس', 'eg') === 'كويس' && fix('كويس', null) === 'كويس',
   'explicit Egyptian / non-Arabic never filtered');
ok(fix('هذا كويس', 'fusha') === 'هذا جيد', 'fusha replacement');
ok(fix('مليح بزاف، صحيت', 'dz') === 'مليح بزاف، صحيت', 'clean Darija unchanged');
ok(d('kifech ndir hada') === 'dz' || d('wach rak') === 'dz', 'Franco understood as dz');
ok(w.includes('reply = fixDialect(reply, replyDialect)'), 'vision reply filtered');
ok(w.includes('emitFiltered') && w.includes('fixed.length - 32'),
   'stream filtered with split-token holdback');


// Owner leak 28 Dec 12:06 exact sentence must come out Algerian.
const leak = fix('دي مشكلتك في حاجة معينة أو مشكلة تقنية؟ ودي هتكوني هنا باش أساعدك، هتفضل', 'dz');
ok(!/(^|\s)دي(\s|$)|هتكون|هتفضل|أساعدك/.test(leak) && leak.includes('نعاونك') && leak.includes('هذي'),
  'exact Egyptian leak sentence filtered: ' + leak);
ok(fix('حاجة مليحة', 'dz') === 'حاجة مليحة', 'حاجة kept (Algerian too)');

console.log('DIALECT_IDENTITY_OK checks=' + n);
