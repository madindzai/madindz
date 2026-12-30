/* Tech owner-phone defect (29 Dec 2026): an HTML page request returned
   JS generating HTML plus separate CSS, and French UI buttons sat over
   Arabic dynamic prose. One page = one .html file; one UI language
   governs buttons, progress, explanation, steps and limits. */
const fs = require('fs');
const path = require('path');
const assert = require('assert');
const vm = require('vm');
const ROOT = path.join(__dirname, '..');
let n = 0;
const ok = (c, name) => { assert(c, name); n++; };
const worker = fs.readFileSync(path.join(ROOT, '_worker.js'), 'utf8');
const client = fs.readFileSync(path.join(ROOT, 'tech.js'), 'utf8');

const start = worker.indexOf('/* tech single-file language start');
const end = worker.indexOf('/* tech single-file language end */');
ok(start >= 0 && end > start, 'pure tech helpers present');
const ctx = {};
vm.createContext(ctx);
vm.runInContext(worker.slice(start, end) +
  '\nthis.api={techNormalize,techDefect,techWantsHtml,techBlocks,TECH_TEXT};', ctx);
const { techNormalize, techDefect, techWantsHtml, techBlocks, TECH_TEXT } = ctx.api;

/* Exact screenshot shape: JS template generating a page + separate CSS,
   garbled repeated Arabic prose, French UI language. */
const screenshotLike = [
  'شرح عربي مخربط ومكرر لا يناسب واجهة فرنسية.',
  'شرح عربي مخربط ومكرر لا يناسب واجهة فرنسية.',
  '```js',
  'function createHtmlPage(pageTitle, pageContent) {',
  '  const htmlPage = `',
  '    <html><head><title>${pageTitle}</title></head>',
  '    <body>${pageContent}</body></html>`;',
  '  return htmlPage;',
  '}',
  'console.log(createHtmlPage());',
  '```',
  '```css',
  'button{background:#4CAF50;color:#fff;padding:10px 20px}',
  '```',
  'حدود غير صحيحة: لا يمكن حفظ الصفحة أو معاينتها.',
].join('\n');
const request = 'اصنع صفحة HTML بسيطة فيها عنوان وزر';
ok(techWantsHtml(request, 'build'), 'HTML page request detected');
ok(techDefect(screenshotLike, request, 'fr', 'build') === 'single-html',
  'separate JS/CSS is a defect, triggers repair');

for (const lang of ['ar', 'fr', 'en']) {
  const out = techNormalize(screenshotLike, request, lang, 'build');
  const blocks = techBlocks(out);
  ok(blocks.length === 1 && blocks[0].lang === 'html',
    lang + ': exactly one html block');
  const code = blocks[0].code;
  ok(/^<!DOCTYPE html>/i.test(code), lang + ': complete document');
  ok(code.includes('lang="' + lang + '"'), lang + ': html lang matches UI');
  ok(code.includes('dir="' + (lang === 'ar' ? 'rtl' : 'ltr') + '"'),
    lang + ': html direction matches UI');
  ok(/<h1[\s>]/.test(code) && /<button[\s>]/.test(code),
    lang + ': heading and button visible in file');
  ok(code.includes('<style>') && code.includes('#4CAF50'),
    lang + ': CSS merged inside the same file');
  ok(!/createHtmlPage|console\.log/.test(code),
    lang + ': no JS generating the page');
  ok(!/```(?:js|javascript|css)/.test(out), lang + ': no separate file blocks');
  const prose = out.replace(/```[\s\S]*?```/g, ' ');
  if (lang === 'ar') ok(/[\u0600-\u06FF]/.test(prose), 'ar: Arabic prose');
  else ok(!/[\u0600-\u06FF]/.test(prose), lang + ': zero Arabic prose');
  ok(!prose.includes('حدود غير صحيحة'), lang + ': false limits removed');
  ok(prose.includes(TECH_TEXT[lang].trial), lang + ': truthful trial step');
  ok(prose.includes(TECH_TEXT[lang].limits), lang + ': truthful limits');
  ok(techDefect(out, request, lang, 'build') === '',
    lang + ': normalized result passes defect gate');
}

/* A model HTML block plus separate CSS/JS also merges into one file. */
const split = 'Intro.\n```html\n<html><body><h1>Hello</h1></body></html>\n```\n' +
  '```css\nh1{color:red}\n```\n```js\ndocument.querySelector("h1").textContent="Hi";\n```';
const merged = techNormalize(split, 'Create an HTML page with a heading and button', 'en', 'build');
const mergedBlocks = techBlocks(merged);
ok(mergedBlocks.length === 1 && mergedBlocks[0].code.includes('h1{color:red}') &&
   mergedBlocks[0].code.includes('<script>') &&
   /<button[\s>]/.test(mergedBlocks[0].code),
  'html+css+js merge into one complete file');

/* Wrong-language prose for a non-HTML task is replaced, code preserved. */
const wrongLang = 'شرح عربي كامل لا يناسب الواجهة الفرنسية هنا.\n\n```js\nconst add=(a,b)=>a+b;\n```';
const fixed = techNormalize(wrongLang, 'fonction addition', 'fr', 'build');
ok(!/[\u0600-\u06FF]/.test(fixed.replace(/```[\s\S]*?```/g, ' ')),
  'fr: dynamic prose has no Arabic');
ok(fixed.includes('const add=(a,b)=>a+b;'), 'fr: code preserved');

/* Client: language is sent, dynamic labels are localized at creation,
   HTML previews immediately, old-language results are not restored,
   raw streaming text is never rendered under translated buttons. */
ok(client.includes('lang:techLang'), 'client sends UI language to /api/tech');
for (const label of ["copy:'Copier'", "download:'Télécharger'", "preview:'Aperçu'",
                     "copy:'Copy'", "download:'Download'", "preview:'Preview'",
                     "copy:'انسخ'", "download:'نزّل'", "preview:'عاين'"])
  ok(client.includes(label), 'localized dynamic label ' + label);
ok(client.includes("card.dataset.autoPreview='1'") &&
   client.includes('autoBtn.click()'), 'HTML preview opens immediately');
ok(client.includes('rows[0].lang===techLang'),
  'stored result restored only in the same language');
ok(client.includes('if(answerText)answerText.textContent=p;'),
  'partial stream shown as plain text while building, never blank');
ok(client.includes("language:techLang"), 'Turnstile follows UI language');
ok(worker.includes('remote_bridge: false'), 'remote_bridge stays false');
console.log(`TECH_HTML_LANGUAGE_OK checks=${n}`);
