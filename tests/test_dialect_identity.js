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
ok(sys.includes('ممنوع الدارجة في جوابك نهائياً'), 'SYSTEM fusha-only, Darija banned');
for (const word of ['افهم الدارجة','الفصحى البسيطة فقط'])
  ok(sys.includes(word), 'SYSTEM Algerian marker ' + word);
for (const bad of ['ممنوع الدارجة في جوابك نهائياً'])
  ok(sys.includes(bad), 'SYSTEM bans marker ' + bad);
ok(sys.includes('ممنوع خلط'), 'no dialect mixing');
ok(sys.includes('لا تدّعِ أنك إنسان أو من بلد'), 'never claim person/country origin');
ok(sys.includes('أنا MADINDZ، مساعد ذكاء اصطناعي جزائري'), 'origin answer fixed');

// Anti-hallucination: unknown stated, one clarifying question, plain correction.
ok(sys.includes('لا أعرف/غير مؤكد'), 'unknown stated honestly in fusha');
ok(sys.includes('سؤالاً واحداً'), 'one clarifying question');
ok(sys.includes('لا تخترع اسماً أو تاريخاً أو سعراً أو رقماً'),
   'never invent names/dates/prices/facts');
ok(sys.includes('فاعترف وصحح'), 'correct own error plainly');

// Personas/skills that ride on SYSTEM carry the same default.
ok(w.includes('في العربية أجب بالفصحى البسيطة فقط'), 'general persona fusha-only');
ok(w.includes('أفكار مشاريع أصلية: مشكلة حقيقية'), 'projectideas fusha');
ok(w.includes('لا تقل إنك من المغرب') && w.includes('لا تقل إنك من مصر'),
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


// Owner 28 Dec late: lexicon list + canned few-shot caused gibberish echo.
// Prompt must ban lists/templates, not contain them.
ok(!sys.includes('كونيكسيون نافيكاتور') && !sys.includes('علاش؟→والو'),
   'no lexicon list / canned replies in prompt');
ok(sys.includes('لا قوائم كلمات') && sys.includes('لا على كلمة مفتاحية'),
   'context over keyword instruction');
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
ok(w.includes('reply = fixDialect(sanitizeReply(reply, lastUser.content), replyDialect)'), 'vision reply filtered');
ok(w.includes('emitFiltered') && w.includes('fixed.length - 32'),
   'stream filtered with split-token holdback');


// Owner leak 28 Dec 12:06 exact sentence must come out Algerian.
const leak = fix('دي مشكلتك في حاجة معينة أو مشكلة تقنية؟ ودي هتكوني هنا باش أساعدك، هتفضل', 'dz');
ok(!/(^|\s)دي(\s|$)|هتكون|هتفضل|أساعدك/.test(leak) && leak.includes('نعاونك') && leak.includes('هذي'),
  'exact Egyptian leak sentence filtered: ' + leak);
ok(fix('حاجة مليحة', 'dz') === 'حاجة مليحة', 'حاجة kept (Algerian too)');

console.log('DIALECT_IDENTITY_OK checks=' + n);
