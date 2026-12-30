/* Master prompt separation (owner 28 Dec): System Prompt split from
   Markdown Parser, auto language detection, anti-hallucination sampling.
   Behavioural: extract and run the real functions. */
const fs = require('fs'), path = require('path'), assert = require('assert'), vm = require('vm');
const root = path.join(__dirname, '..'), read = f => fs.readFileSync(path.join(root, f), 'utf8');
const w = read('_worker.js'), m = read('madindz.js'), c = read('madindz.css'), html = read('index.html');
let n = 0; const ok = (x, msg) => { assert(x, msg); n++; };

// Separation: four named blocks, SYSTEM is only their join.
for (const name of ['MASTER_CORE', 'TRUTH_RULES', 'DIALECT_RULES', 'FORMAT_CONTRACT'])
  ok(w.includes('const ' + name + ' ='), name + ' separated');
ok(w.includes('const SYSTEM = MASTER_CORE + " " + TRUTH_RULES + " " + DIALECT_RULES + " " + FORMAT_CONTRACT;'),
  'SYSTEM joins separated blocks only');
const ctx = {};
vm.runInNewContext(w.slice(w.indexOf('function normalizeText'),
  w.indexOf('function detectSkillIntent')) +
  w.slice(w.indexOf('function wantsFusha'), w.indexOf('function detectDomain')) +
  '\nthis.detectLanguage=detectLanguage;this.languageLine=languageLine;this.fixDialect=fixDialect;', ctx);
vm.runInNewContext(w.slice(w.indexOf('const MASTER_CORE'), w.indexOf('// Trim history')) +
  '\nthis.SYSTEM=SYSTEM;this.GEN=GEN;', ctx);
ok(ctx.SYSTEM.length <= 1400, 'master prompt measured <=1400 chars, got ' + ctx.SYSTEM.length);
ok(ctx.SYSTEM.includes('فرّق معروف/مستنتج/مجهول'), 'truth: known/inferred/unknown split');
ok(ctx.SYSTEM.includes('لا تخترع اسماً أو تاريخاً أو سعراً أو رقماً أو رابطاً أو مصدراً'), 'truth: no invented facts/links/sources');
ok(ctx.SYSTEM.includes('Markdown خفيف') && ctx.SYSTEM.includes('دون HTML'), 'format contract for parser');
ok(!ctx.SYSTEM.includes('<p') && !ctx.SYSTEM.includes('mdHtml'), 'no parser code inside system prompt');

// Auto language detection, exact owner-style cases.
const L = ctx.detectLanguage;
ok(L('سلام، واش راك؟') === 'dz', 'darija arabic -> dz');
ok(L('kifech nkhales bel edahabia?') === 'franco', 'franco -> franco');
ok(L('wach rak sahbi, rani hab nbi3') === 'franco', 'franco mix -> franco');
ok(L('bonjour, comment je peux vendre plus ?') === 'fr', 'french -> fr');
ok(L('merci beaucoup') === 'fr', 'short french -> fr');
ok(L('hello, how can I sell more please?') === 'en', 'english -> en');
ok(L('جاوبني بالفصحى من فضلك') === 'fusha', 'explicit fusha wins');
ok(L('') === 'fusha', 'empty defaults fusha');
ok(ctx.languageLine('franco').includes('الفصحى البسيطة فقط') && ctx.languageLine('franco').includes('ممنوع الدارجة'), 'franco understood, answered fusha');
ok(ctx.languageLine('fr').includes('français'), 'french line');
ok(ctx.languageLine('en').includes('English'), 'english line');
ok(w.includes('uiLang !== "ar" ? uiLang'),
  'handleChat wires detectLanguage');
ok(w.includes('["fr", "en"].includes(userLang) ? null : "fusha"'), 'arabic/franco replies fusha-filtered');

// Anti-hallucination sampling: cold factual, top_p everywhere.
ok(ctx.GEN.chat.temperature === 0.35 && ctx.GEN.explain.temperature === 0.25 &&
   ctx.GEN.code.temperature === 0.15 && ctx.GEN.medical.temperature === 0.15,
  'factual temps cold');
ok(ctx.GEN.write.temperature > ctx.GEN.chat.temperature, 'creative stays warmer');
const gctx = {};
vm.runInNewContext('const readyIntent=()=>null;' + w.slice(w.indexOf('const MASTER_CORE'), w.indexOf('// Trim history')) +
  '\nthis.genParams=genParams;', gctx);
ok(gctx.genParams('explain', 'x', true, false).top_p === 0.85, 'grounded top_p 0.85');
ok(gctx.genParams('explain', 'x', true, false).temperature <= 0.2, 'grounded temp capped');
ok(gctx.genParams('chat', 'x'.repeat(120), false, false).top_p === 0.9, 'chat top_p 0.9');
ok(gctx.genParams('write', 'x', false, false).top_p === 0.95, 'creative top_p 0.95');
ok(w.includes('topP: gen.top_p') && w.includes('top_p: gen.top_p'),
  'top_p passed gemini + openai-shaped providers');

// Markdown parser: run the real mdHtml.
const mctx = {};
vm.runInNewContext(m.slice(m.indexOf('function mdHtml'), m.indexOf('function setMsgText')) +
  '\nthis.mdHtml=mdHtml;', mctx);
const md = mctx.mdHtml;
ok(md('**مهم** و `code**x**`').includes('<strong>مهم</strong>'), 'bold renders');
ok(md('`code**x**`').includes('<code>code**x**</code>'), 'inline code never re-parsed');
ok(md('```js\nconst a = "<b>";\n```').includes('<pre class="mdPre" dir="ltr"><code>const a = &quot;&lt;b&gt;&quot;;'),
  'fenced code escaped ltr');
ok(md('```\nنص بلا إغلاق').includes('mdPre'), 'unclosed fence streaming-safe');
ok(md('<script>alert(1)</script>').includes('&lt;script&gt;'), 'raw html escaped');
ok(!md('[x](javascript:alert(1))').includes('href="javascript:'), 'javascript link blocked');
ok(md('[موقع](https://madindz.eu.org/)').includes('href="https://madindz.eu.org/"'), 'https link kept');
ok(md('شوف https://madindz.eu.org/ درك').includes('<a href="https://madindz.eu.org/"'), 'bare url autolink');
ok(md('![صورة](https://evil.example/x.png)').includes('صورة') &&
   !md('![صورة](https://evil.example/x.png)').includes('<img'), 'image becomes alt, no external load');
ok(md('> اقتباس').includes('mdQuote'), 'blockquote');
ok(md('---').includes('mdHr'), 'hr');
ok(md('- [x] تم\n- [ ] باقي').includes('type="checkbox" disabled checked'), 'task list');
ok(md('| أ | ب |\n|---|---|\n| 1 | 2 |').includes('mdTable') &&
   md('| أ | ب |\n|---|---|\n| 1 | 2 |').includes('<td>1</td>'), 'table renders');
ok(md('سطر أول\nسطر ثاني').includes('سطر أول<br>سطر ثاني'), 'soft lines join one paragraph');
ok(md('## عنوان').includes('<h3 class="mdH" dir="auto">عنوان</h3>'), 'heading dir auto');
ok(md('~~محذوف~~').includes('<del>محذوف</del>'), 'strikethrough');
for (const cls of ['.mdPre{', '.mdQuote{', '.mdTable{', '.mdHr{'])
  ok(c.includes(cls), 'css ' + cls);
ok(/madindz\.js\?v=[0-9a-f]{12}/.test(html) && /madindz\.css\?v=[0-9a-f]{12}/.test(html),
  'cache bumped u');

console.log('test_master_prompt: ' + n + ' checks passed');
