/* Viral by calculation: hook, role timing, payoff, loop, CTA, safe zone. */
const fs = require('fs'), path = require('path'), assert = require('assert');
const root = path.join(__dirname, '..');
const js = fs.readFileSync(path.join(root, 'studio/studio.js'), 'utf8');
const explain = fs.readFileSync(path.join(root, 'studio/explain.js'), 'utf8');
let n = 0; const ok = (c, m) => { assert(c, m); n++; };
function slice(a, b) {
  const i = js.indexOf(a), j = js.indexOf(b, i);
  assert(i >= 0 && j > i, a); return js.slice(i, j);
}
const pure = slice('/*textgen-start*/', '/*textgen-end*/');
const api = new Function(pure +
  ';return {viralCTA,viralCaption,viralBeat,viralTiming,viralScore,' +
  'sceneTiming,captionMusicCues,sceneBodyWords};')();

const scenes = [
  'علاش أغلب الناس تحبس قبل خطوة؟',
  'لأن التعب يبان قبل النتيجة بقليل',
  'كمّل خطوة وحدة، راك أقرب للهدف'];
const timing = api.viralTiming(scenes, 0, .3);
ok(timing.durations[0] < timing.durations[1] &&
   timing.durations[1] < timing.durations[2],
  'role timing hook < tension < payoff ' + timing.durations.join(','));
ok(timing.total >= 7 && timing.total <= 12,
  'short completion-first total ' + timing.total.toFixed(2));
ok(Math.abs(timing.starts[2] -
  (timing.durations[0] + timing.durations[1] - .6)) < 1e-9,
  'starts follow real crossfade clock');
const voiceTiming = api.viralTiming(scenes, 18.257, .3);
ok(Math.abs(voiceTiming.total - 18.957) < .001,
  'recorded voice clock unchanged, never stretched');
const score = api.viralScore(scenes, timing);
ok(score.score >= 80, 'strong calculated readiness ' + score.score);
ok(score.hook === 25 && score.loop >= 12 && score.cta === 10,
  'hook/loop/cta measured separately');
const weak = api.viralScore(
  ['هذا كلام طويل بلا بداية واضحة ولا سؤال ولا نتيجة محددة في أول مشهد من الفيديو كاملا',
   'نفس الكلام يتكرر', 'نفس الكلام يتكرر'],
  api.viralTiming(['x'], 0, .3));
ok(weak.score < score.score, 'weak structure scores lower, no fake promise');
ok(api.viralCTA(['لغز سريع: شكون أنا؟']) ===
  'جاوب في التعليقات وشاركه', 'riddle CTA asks for comments');
ok(api.viralCTA(['اشرح خطوات الدرس']) ===
  'احفظه وشاركه مع من يحتاج إليه', 'learning CTA asks save + share');
ok(api.viralCTA(['نصيحة لصاحب مشروع يبيع منتج']) ===
  'شاركه مع صاحب مشروع', 'business CTA targets the right share');
const caption = api.viralCaption(scenes);
ok(caption.includes(scenes[0]) && caption.includes('#MADINDZ'),
  'share caption ready from user words');
ok(api.viralBeat(0) === 1 && api.viralBeat(.75) < .1 &&
   api.viralBeat(1.5) === 1, 'pattern interrupt every 1.5s, then calm');
const cues = api.captionMusicCues(scenes, timing);
ok(cues.some(c => c.loop && Math.abs(c.t - (timing.total - .45)) < 1e-9),
  'music accent lands on visual loop point');
ok(js.includes('(t + .14 - at * .45)'),
  'first frame already shows the hook words');
ok(js.includes('idx === 0 ? 98 : 88'),
  'hook scene type larger than body scenes');
ok(js.includes('t>=totalDur-.45') &&
   js.includes('drawTextScene(blend,scenes[0]'),
  'last .45s melts back into frame one');
ok(js.includes('const ctaY = split ? 318 : 1548') &&
   !js.includes('1648, cw, 92'),
  'CTA moved out of platform bottom UI zone');
ok(js.includes('roundRect(540 - w / 2, 1619, w, 58, 29)') &&
   !js.includes('1786, w, 58'),
  'account identity moved out of bottom caption zone');
ok(js.includes('viralBeat, splitLayout') &&
   js.includes('beat: viralBeat(t)'),
  'worker and main renderer share the same beat');
ok(js.includes('resultState.caption = viralCaption(scenes)') &&
   js.includes('text: resultState.caption'),
  'share sheet receives ready caption');
ok(js.includes('قوة الانتشار "+viral.score+"/100'),
  'readiness score shown honestly after export');
ok(explain.includes('dur: 2.2') && explain.includes('dur: 3.4'),
  'explain hook shorter, summary payoff longer');
ok(explain.includes('x.fillRect(64, 18, W - 128, 8)') &&
   !explain.includes('H - 44'),
  'explain progress moved out of bottom UI zone');
ok(explain.includes('t >= total - .45') &&
   explain.includes('explainDrawFrame(bx, W, H, 0, scenes)'),
  'explain video loops back to its first frame');
ok(explain.includes('احفظه وشاركه مع من يحتاج إليه'),
  'explain ending asks save + share');
console.log('viral calculated OK', n, 'checks', 'score=' + score.score,
  'total=' + timing.total.toFixed(2) + 's');
