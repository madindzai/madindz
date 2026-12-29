/* Fusha-only assistant (owner 28 Dec 2026 late): model mixes Darija, so
   Darija is banned in assistant replies entirely; UI Darija stays.
   llama-3.3-70b primary for understanding, fast 8B greetings only. */
const fs = require('fs'), path = require('path'), assert = require('assert'), vm = require('vm');
const root = path.join(__dirname, '..'), read = f => fs.readFileSync(path.join(root, f), 'utf8');
const w = read('_worker.js'), html = read('index.html');
let n = 0; const ok = (c, m) => { assert(c, m); n++; };

const ctx = { TEXT_MODEL: 'TEXT70', FAST_MODEL: 'FAST8' };
vm.runInNewContext(
  w.slice(w.indexOf('function normalizeText'), w.indexOf('function detectSkillIntent')) +
  w.slice(w.indexOf('function wantsFusha'), w.indexOf('function detectDomain')) +
  w.slice(w.indexOf('const COMPLEXITY_THRESHOLD'), w.indexOf('const MASTER_CORE')) +
  w.slice(w.indexOf('const MASTER_CORE'), w.indexOf('// Trim history')) +
  w.slice(w.indexOf('// Backend strategies'), w.indexOf('const SECURITY_HEADERS')) +
  '\nthis.languageLine=languageLine;this.detectLanguage=detectLanguage;' +
  'this.fixDialect=fixDialect;this.replyQualityBad=replyQualityBad;' +
  'this.pickModel=pickModel;this.modelPlan=modelPlan;this.SYSTEM=SYSTEM;', ctx);

// Prompt: understand dialect, reply simple fusha only, ban even on request.
ok(ctx.SYSTEM.includes('الفصحى البسيطة فقط'), 'system fusha-only');
ok(ctx.SYSTEM.includes('ممنوع الدارجة في جوابك نهائياً'), 'system bans Darija');
ok(ctx.SYSTEM.includes('حتى إذا طلبها المستخدم أو وردت في الذاكرة'), 'ban overrides request/memory');
for (const lang of ['dz', 'tn', 'ma', 'eg', 'franco', 'fusha']) {
  const line = ctx.languageLine(lang);
  ok(line.includes('الفصحى البسيطة فقط') && line.includes('ممنوع الدارجة'),
    lang + ' understood, answered fusha');
}
ok(ctx.languageLine('fr').includes('français'), 'french user still french');
ok(ctx.languageLine('en').includes('English'), 'english user still english');
ok(ctx.detectLanguage('') === 'fusha', 'empty defaults fusha');

// Quality gate: one Darija word is enough; quotes/code are not speech.
ok(ctx.replyQualityBad('أستطيع مساعدتك في هذا الأمر واش تريد أن نبدأ به الآن بالضبط؟', 'fusha'),
  'single Darija word detected');
ok(ctx.replyQualityBad('هذا جيد بزاف ويمكننا إكمال العمل عليه خطوة بعد خطوة بهدوء.', 'fusha'),
  'بزاف detected');
ok(!ctx.replyQualityBad('كلمة «واش» في الدارجة تعني: ماذا، وهي كلمة استفهام شائعة في الجزائر.', 'fusha'),
  'quoted Darija word explained in fusha passes');
ok(!ctx.replyQualityBad('أستطيع مساعدتك في كتابة إعلان واضح، وشرح أي موضوع خطوة بخطوة، وقراءة صورة ترفعها.', 'fusha'),
  'clean simple fusha passes');
ok(ctx.fixDialect('واش حاب درك؟', 'fusha').includes('ماذا') &&
   !ctx.fixDialect('واش حاب درك؟', 'fusha').includes('درك'), 'post-filter to fusha');

// Model: 70B primary understanding, fast greetings only.
ok(ctx.pickModel('chat', 'سلام') === 'FAST8', 'greeting fast');
ok(ctx.pickModel('chat', 'واش راك؟') === 'FAST8', 'darija greeting fast');
ok(ctx.pickModel('chat', 'شكرا') === 'TEXT70', 'thanks not greeting -> 70b');
ok(ctx.pickModel('chat', 'واش ندير باش نبيع أكثر؟') === 'TEXT70', 'short question 70b');
ok(ctx.pickModel('chat', 'ما هي عاصمة الجزائر؟') === 'TEXT70', 'factual 70b');
const plan = ctx.modelPlan('chat', 'واش ندير باش نبيع أكثر؟', 'dz', false);
ok(plan.tier === 'complex' && plan.chain[0] === 'workers-70b', '70b first in chain');
ok(ctx.modelPlan('chat', 'سلام', 'dz', false).tier === 'fast', 'greeting plan fast');
ok(!w.includes('openrouter-via-ai-gateway'), 'openrouter no longer primary');
ok(w.includes('llama-3.3-70b on Workers AI is primary'), '70b primary wired');

// No Darija leak paths: shortcut, capabilities, safe fallback, old cache.
ok(w.includes('darija:"إعادة صياغة:') && w.includes('ممنوع الدارجة نهائياً'),
  'darija shortcut rewrites to fusha');
ok(w.includes('بماذا تريد أن تبدأ؟') && !w.includes('واش حاب يبدا بيه'),
  'capabilities end fusha');
ok(w.includes('عذراً، تعذر جميع مزودي الذكاء'), 'local safe fusha');
ok(w.includes('semcache:v3-fusha:'), 'old Darija semantic cache invalidated');
ok(w.includes('["fr", "en"].includes(userLang) ? null : "fusha"'),
  'arabic/franco/dialects all fusha-filtered');
ok(!/جاوب بالدارجة|بالدارجة الجزائرية:/.test(w), 'no prompt orders Darija reply');

// UI Darija stays (owner scope: assistant speech only).
ok(html.includes('واش حاب تدير؟'), 'UI Darija greeting stays');
ok(/\?v=[0-9a-f]{12}/.test(html), 'cache bump n');

console.log('fusha_only ' + n + '/' + n);
