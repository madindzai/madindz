/* Owner 28 Dec screenshot: «واش ندير باش أكثر» (نبيع) was hijacked into
   تجارة حية Poster instead of chat advice. Advice/question stays chat
   strong; Poster/pipeline only on explicit create/design/publish. */
const fs = require('fs'), path = require('path'), assert = require('assert');
const root = path.join(__dirname, '..'), read = f => fs.readFileSync(path.join(root, f), 'utf8');
let n = 0; const ok = (c, m) => { assert(c, m); n++; };
function extract(src, start, end) {
  const a = src.indexOf(start), b = src.indexOf(end, a);
  assert(a >= 0 && b > a, 'extract ' + start); return src.slice(a, b);
}
const js = read('madindz.js');
const adaptive = new Function(
  extract(js, 'const ADAPTIVE_INTENTS=', 'function adaptiveEsc') +
  '; return {adaptiveDetect, adaptiveIsPipeline, adaptiveAdviceOnly};')();
// Exact owner phrases: advice, never merchant/media/pipeline.
for (const q of ['واش ندير باش نبيع أكثر', 'واش ندير باش أكثر',
  'كيفاش نبيع أكثر؟', 'علاش ما نبيعش؟', 'واش رايك في التجارة؟',
  'نصيحة باش نزيد المبيعات', 'kifech nbi3 aktar, wach ndir']) {
  ok(adaptive.adaptiveDetect(q) === 'general', 'advice stays general: ' + q);
  ok(!adaptive.adaptiveIsPipeline(q, []), 'advice no pipeline: ' + q);
}
// Explicit poster/product-image requests still enter Poster pipeline.
for (const q of ['ديرلي بوستر للعسل للبيع', 'اصنع صورة منتج للسلعة',
  'حاب صورة منتج وفيديو إعلان للسلعة', 'انشر منشور للمنتج',
  'كيفاش نصنع بوستر؟ ديرلي بوستر للعسل']) {
  ok(adaptive.adaptiveIsPipeline(q, []), 'explicit poster pipeline: ' + q);
}
// Plain merchant listing unchanged.
ok(adaptive.adaptiveDetect('عندي سلعة للبيع') === 'merchant', 'merchant listing');
ok(adaptive.adaptiveIsPipeline('عندي سلعة للبيع', []), 'merchant pipeline');
// Proactive detector: advice null, explicit poster sell.
const pro = read('proactive.js');
const detect = new Function(extract(pro, 'function detect(q)', 'async function orchestrate') + '; return detect;')();
ok(detect('واش ندير باش نبيع أكثر') === null, 'proactive advice null');
ok(detect('كيفاش ننشر في فيسبوك؟') === null, 'proactive how-publish advice null');
ok(detect('ديرلي بوستر للعسل') === 'sell', 'proactive explicit poster sell');
// Server: advice = explain skill + strong tier escalation, poster gate explicit.
const w = read('_worker.js');
ok(w.includes('واش ندير|واش رايك|نصيحه|انصحني'), 'worker explain advice intent');
ok(/Quality escalation[\s\S]{0,300}واش ندير/.test(w), 'advice strong-tier escalation');
const gate = extract(w, 'function workflowGate', 'let system = SYSTEM');
ok(gate.includes('advice questions'), 'poster gate advice guard');
ok(!/if \(\/poster\|بوستر\|منشور\|انشر/.test(gate), 'poster gate not bare keyword');
console.log('test_advice_routing', n, 'checks');
