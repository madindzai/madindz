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
const adaptive = new Function(adaptiveCode + '; return {adaptiveDetect, adaptiveIsPipeline, adaptiveToneFor, ADAPTIVE_INTENTS};')();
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
// PR35 retest natural intents
ok(adaptive.adaptiveDetect('هاتفي يطفى وحدو والبطارية تخلص بعد التحديث')==='developer','phone issue is technical not writing');
ok(adaptive.adaptiveDetect('عاونني في تنظيم النهار')==='home','day planning is general/home not admin');
ok(adaptive.adaptiveDetect('حاب صورة منتج وفيديو إعلان للسلعة')==='media','product visual is media with commerce context');
ok(adaptive.adaptiveIsPipeline('حاب صورة منتج وفيديو إعلان للسلعة',[]),'media commerce enters result pipeline');
ok(adaptive.adaptiveDetect('اكتبلي رسالة رسمية للإدارة')==='writing','formal letter writing');
ok(adaptive.adaptiveToneFor('اكتبلي رسالة رسمية للإدارة')==='رسمي','formal letter formal tone');
ok(adaptive.adaptiveToneFor('عندي ألم في راسي','health')==='ودي','health never marketing tone');
ok(adaptive.adaptiveIsPipeline('عندي سلعة للبيع', []), 'merchant action enters pipeline');
ok(!adaptive.adaptiveIsPipeline('واش هي التجارة؟', []), 'merchant question does not force pipeline');
ok(!adaptive.adaptiveIsPipeline('راجع الكود', []), 'developer does not enter commerce pipeline');

const captionCode = extract(integrated, 'const ocValidWhatsApp=', 'function ocClearResultState') +
 extract(integrated, 'function ocLocalCaption', 'async function ocOrchestrate');
const ocLocalCaption = new Function('window','$','MADINDZStore','ocDraft', captionCode + '; return ocLocalCaption;')({__tone:'ودي'},()=>null,{state:{idea:''}},null);
ok(ocLocalCaption('عسل حر', 'ودي').caption.startsWith('أهلاً بيكم'), 'friendly local caption');
ok(ocLocalCaption('عسل حر', 'تسويقي').caption.startsWith('وصل الجديد'), 'marketing local caption');
ok(ocLocalCaption('عسل حر', 'رسمي').caption.startsWith('يسرّنا'), 'formal local caption');
ok(ocLocalCaption('عسل حر', 'ودي').source === 'local', 'caption source stays local');
const cap=ocLocalCaption('عندي عسل حر للبيع في سطيف 1500 دج','ودي');
ok(cap.price==='1500 دج'&&cap.place==='سطيف'&&cap.caption.includes('السعر: 1500 دج')&&
   !cap.caption.includes('عندي عسل'),'caption extracts product place price');
ok(cap.hashtags.split(' ').length<=5&&cap.hashtags.includes('#سطيف'),'useful limited hashtags');
const olive=ocLocalCaption('اكتبلي إعلان عندي زيت زيتون في سطيف قرعة لتر 1200 دج توصيل داخل الولاية','ودي');
ok(olive.product==='زيت زيتون'&&olive.unit==='قرعة لتر'&&olive.price==='1200 دج'&&olive.place==='سطيف',
 'olive product unit price place extracted');
ok(olive.caption.includes('زيت زيتون')&&olive.caption.includes('السعر: 1200 دج')&&
   olive.caption.includes('توصيل داخل الولاية')&&!olive.caption.includes('اكتبلي')&&
   !olive.caption.includes('عندي')&&!olive.caption.includes('واتساب'),
 'olive caption ready, no request copy, no WhatsApp claim without number');
ok(olive.hashtags.includes('#زيت_زيتون'),'compound hashtag');
ok(integrated.includes('cap?.price')&&integrated.includes('cap?.product')&&
   !integrated.includes('اطلب في واتساب المحل'),'poster price/product, no WhatsApp CTA claim');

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

ok(js.includes("host.dataset.resultReady==='1'")&&js.includes("scrollIntoView({behavior:'smooth',block:'nearest'})")&&
   js.includes("$('moreIdeas')?.addEventListener('toggle'"),'general keeps result, adaptive/tools scroll safe');
ok(css.includes('scroll-margin-bottom:220px')&&css.includes('.passbar .navLbl')&&
   css.includes('#sheetSettings{padding-bottom:calc(var(--bottom-nav-space)'),
 'narrow nav/settings not clipped');
ok(html.includes('preload="metadata"')&&html.includes('0:18')&&js.includes('صوت مصطفى · 0:18'),
 'fixed voice duration visible before play');
console.log('adaptive OK', n, 'checks');
