/* Adaptive morphing runtime logic: extract the shipped pure functions and
   execute them, plus guard the one-surface/no-manual-pass contract. */
const fs = require('fs');
const path = require('path');
const assert = require('assert');
const root = path.join(__dirname, '..');
const read = f => fs.readFileSync(path.join(root, f), 'utf8');
const html = read('index.html');
const js = read('madindz.js');
const integrated = read('integrated.js');
const css = read('madindz.css');
let n = 0;
const ok = (c, m) => { assert(c, m); n++; };

function extract(src, start, end) {
  const a = src.indexOf(start);
  const b = src.indexOf(end, a);
  assert(a >= 0 && b > a, 'extract ' + start);
  return src.slice(a, b);
}

const adaptiveCode = extract(js, 'const ADAPTIVE_INTENTS=', 'function adaptiveEsc');
const adaptive = new Function(adaptiveCode + '; return {adaptiveDetect, adaptiveIsPipeline, ADAPTIVE_INTENTS};')();
ok(adaptive.adaptiveDetect('عندي سلعة للبيع') === 'merchant', 'merchant intent');
ok(adaptive.adaptiveDetect('عندي خطأ في الكود وراجع الجسر') === 'developer', 'developer intent');
ok(adaptive.adaptiveDetect('اشرح لي ببساطة') === 'general', 'general intent');
const cases=[['عندي درس وامتحان بكالوريا','study'],['اكتبلي رسالة','writing'],
 ['حاب نصنع فيديو ريلز','media'],['ننظم وثائق وفاتورة','admin'],
 ['عندي ألم ونحب نفهم الدواء','health'],['عندي عقد ومحامي','legal'],
 ['وصفة طبخ للبيت','home'],['رحلة وخريطة لوهران','travel'],
 ['سقي القمح في الفلاحة','farm'],['كلام عام بلا نية','general']];
for(const [q,m] of cases) ok(adaptive.adaptiveDetect(q)===m,'intent '+m);
ok(Object.keys(adaptive.ADAPTIVE_INTENTS).length===11,'eleven light intents, one general interface');
ok(js.includes('intentCard')&&js.includes('ماشي تشخيص')&&js.includes('ماشي استشارة ملزمة'),
 'health/legal caution, no separate interfaces');
ok(adaptive.adaptiveDetect('', [{type:'image/jpeg'}]) === 'merchant', 'raw product photo morphs merchant');
ok(adaptive.adaptiveIsPipeline('عندي سلعة للبيع', []), 'merchant action enters pipeline');
ok(!adaptive.adaptiveIsPipeline('واش هي التجارة؟', []), 'merchant question does not force pipeline');
ok(!adaptive.adaptiveIsPipeline('راجع الكود', []), 'developer does not enter commerce pipeline');

const captionCode = extract(integrated, 'function ocLocalCaption', 'async function ocOrchestrate');
const ocLocalCaption = new Function('window', captionCode + '; return ocLocalCaption;')({__tone:'ودي'});
ok(ocLocalCaption('عسل حر', 'ودي').caption.startsWith('أهلاً بيكم'), 'friendly local caption');
ok(ocLocalCaption('عسل حر', 'تسويقي').caption.startsWith('وصل الجديد'), 'marketing local caption');
ok(ocLocalCaption('عسل حر', 'رسمي').caption.startsWith('يسرّنا'), 'formal local caption');
ok(ocLocalCaption('عسل حر', 'ودي').source === 'local', 'caption source stays local');
const cap=ocLocalCaption('عندي عسل حر للبيع في سطيف 1500 دج','ودي');
ok(cap.price==='1500 دج'&&cap.place==='سطيف'&&cap.caption.includes('السعر: 1500 دج')&&
   !cap.caption.includes('عندي عسل'),'caption extracts product place price');
ok(cap.hashtags.split(' ').length<=5&&cap.hashtags.includes('#سطيف'),'useful limited hashtags');

ok((html.match(/id="adaptiveSurface"/g) || []).length === 1, 'exactly one adaptive surface');
ok((html.match(/class="passbar"/g) || []).length === 1, 'exactly one bottom nav');
ok(!html.includes('resultCards') && !integrated.includes('ocPass') &&
   !integrated.includes('passPoster') && !js.includes('كمّل في Studio') &&
   !js.includes('ابعث لـ Poster'), 'no manual Studio/Poster pass in primary flow');
ok(js.includes("document.body.dataset.adaptive=adaptiveMode") &&
   js.includes('تجارة حية') && js.includes('Command Center') &&
   js.includes('للمالك فقط · غير مربوط') && js.includes('بلا صلاحية تنفيذ'),
   'merchant and developer surfaces, bridge fail-closed');
ok(integrated.includes('async function adaptivePipeline') &&
   integrated.includes('localOnly:true') && integrated.includes('معالجة محلية على جهازك'),
   'invisible local pipeline with truthful badge');
ok(js.includes('data-context-tone') && js.includes('data-context-voice') &&
   js.includes('data-context-memory') && js.includes("new Audio('voice-madindz.mp3')"),
   'contextual tone fixed-voice and memory controls');
ok(integrated.includes('id="ocSimulation" hidden') &&
   integrated.includes('قبل ما يخرج والو') &&
   integrated.includes('id="ocReview">راجع قبل النشر') &&
   integrated.includes('id="ocApprove"') && integrated.includes('أكّد الجدولة') && integrated.includes('posterLive'),
   'simulation before external confirmation');
ok(css.includes('Adaptive calm luxury') && css.includes('@media(prefers-reduced-motion:reduce)') &&
   css.includes('body.light .adaptiveCard'), 'calm luxury dark light reduced-motion');

console.log('adaptive OK', n, 'checks');
