/* Licensed stock + ready templates + pro voice recording. */
const fs = require('fs'), path = require('path'), assert = require('assert');
const root = path.join(__dirname, '..');
const js = fs.readFileSync(path.join(root, 'studio/studio.js'), 'utf8');
const html = fs.readFileSync(path.join(root, 'studio/index.html'), 'utf8');
const css = fs.readFileSync(path.join(root, 'studio/studio.css'), 'utf8');
const stockJs = fs.readFileSync(path.join(root, 'studio/stock.js'), 'utf8');
const worker = fs.readFileSync(path.join(root, '_worker.js'), 'utf8');
let n = 0; const ok = (c, m) => { assert(c, m); n++; };
function slice(src, a, b) {
  const i = src.indexOf(a), j = src.indexOf(b, i);
  assert(i >= 0 && j > i, a); return src.slice(i, j);
}
const pure = slice(js, '/*textgen-start*/', '/*textgen-end*/');
const lazyPure = slice(stockJs, 'const VIDEO_TEMPLATES',
    'function stockStatus') +
  slice(stockJs, 'function enhanceVoicePCM', 'window.MDZ_STOCK');
const api = new Function(pure + lazyPure +
  ';return {VIDEO_TEMPLATES,videoTemplate,stockCreditLine,' +
  'stockCaptionCredits,voiceLevelState,enhanceVoicePCM,trimSilencePCM};')();
const stockPure = slice(worker, '/*stock-start*/', '/*stock-end*/')
  .replace(/async function handleStockImages[\s\S]*$/, '');
const stock = new Function(
  'const fetchTimeout=async()=>{throw new Error("x")};' +
  'const twoTierCache=async(k,t,fn)=>fn(); const sha256=async()=>"x";' +
  stockPure + ';return {stockQuery,stockAllowedLicense,STOCK_LICENSES};')();

// Templates: complete original scripts, one tap, visual query attached
ok(Object.keys(api.VIDEO_TEMPLATES).length === 8, '8 ready templates');
for (const [key, t] of Object.entries(api.VIDEO_TEMPLATES)) {
  ok(t.text.split(/[.!؟]/).filter(Boolean).length >= 3,
    key + ' hook/tension/payoff script');
  ok(/^[A-Za-z ]+$/.test(t.query), key + ' English visual query');
  ok(html.includes('data-template="' + key + '"'), key + ' button in UI');
}
ok(api.videoTemplate('nope') === null, 'unknown template rejected');
ok(stockJs.includes('stockState.query = t.query'), 'template drives image search');

// Stock query mapping + licence gate (commercial + modification only)
ok(stock.stockQuery('نصيحة للمشاريع والبيع').includes('business'),
  'Darija business maps to visual query');
ok(stock.stockQuery('سفر في الجزائر').includes('Algeria'),
  'Algeria travel maps');
ok(stock.stockQuery('').includes('Algeria'), 'empty falls back safely');
for (const good of ['cc0', 'pdm', 'by', 'by-sa'])
  ok(stock.stockAllowedLicense(good), good + ' allowed');
for (const bad of ['by-nc', 'by-nd', 'by-nc-sa', 'by-nc-nd', '', 'all-rights'])
  ok(!stock.stockAllowedLicense(bad), (bad || 'empty') + ' rejected');

// Server: trusted sources, no browser key, bounded proxy, attribution
ok(worker.includes('https://api.openverse.org/v1/images/') &&
   worker.includes('license_type=commercial'), 'Openverse commercial filter');
ok(worker.includes('env.PEXELS_API_KEY') &&
   worker.includes('authorization: env.PEXELS_API_KEY'),
  'Pexels key server-side only');
ok(!js.includes('PEXELS_API_KEY') && !stockJs.includes('PEXELS_API_KEY') && !html.includes('PEXELS_API_KEY'),
  'no stock key in browser');
ok(worker.includes('total > 1_900_000'), 'image bytes bounded');
ok(worker.includes('Made with Openverse') &&
   worker.includes('Photos provided by Pexels'), 'provider credit kept');
ok(worker.includes('"/api/stock-images": handleStockImages') &&
   worker.includes('verifyTurnstile(request, env, body.turnstile)'),
  'stock endpoint routed + Turnstile');
ok(worker.includes('request.headers.get("origin") !== "https://studio.madindz.eu.org"'),
  'stock endpoint studio origin only');
ok(js.includes('stockCaptionCredits(stockState.images, stockState.madeWith)'),
  'share caption carries attribution');
ok(api.stockCreditLine({ creator: 'Amina', license: 'CC BY 4.0',
  provider: 'Openverse' }) === 'Amina · CC BY 4.0 · Openverse',
  'frame credit line');
ok(api.stockCaptionCredits([{ attribution: 'Photo by Amina',
  sourceUrl: 'https://example.org/p' }], 'Made with Openverse')
  .includes('https://example.org/p'), 'caption source link');
ok(js.includes('stockImages: stockState.bitmaps') &&
   js.includes('stockBuffers.map(b => b.buf)'),
  'preview + worker export share stock images');
ok(html.includes('id="stockBtn"') && html.includes('aria-pressed="true"'),
  'licensed images on by default, one toggle');
ok(stockJs.includes('الصور المرخصة ما وصلتش درك، الفيديو المرسوم يكمل عادي'),
  'stock failure honest, drawn video continues');

// Pro recording: capture settings, opus, meter, chain
ok(stockJs.includes('sampleRate: { ideal: 48000 }') &&
   stockJs.includes('channelCount: { ideal: 1 }'), '48kHz mono capture');
ok(stockJs.includes('autoGainControl: { ideal: false }'),
  'browser AGC off, no pumping');
ok(stockJs.includes('audio/webm;codecs=opus') &&
   stockJs.includes('audioBitsPerSecond: 128000'), 'opus 128k voice');
ok(html.includes('id="voiceMeter"') && css.includes('.voiceMeter'),
  'live level meter UI');
ok(stockJs.includes('createAnalyser') && stockJs.includes('no speaker feedback'),
  'analyser meter without feedback');
ok(api.voiceLevelState(-50, .01) === 'quiet', 'quiet detected');
ok(api.voiceLevelState(-18, .4) === 'good', 'good level detected');
ok(api.voiceLevelState(-5, .8) === 'loud', 'loud detected');
ok(api.voiceLevelState(-2, .99) === 'clip', 'clipping detected');

const sr = 44100;
const quiet = new Float32Array(sr);
for (let i = 0; i < sr; i++) quiet[i] = .02 * Math.sin(i / 15);
const enh = api.enhanceVoicePCM(quiet, sr);
let peak = 0, sum = 0;
for (const v of enh) { peak = Math.max(peak, Math.abs(v)); sum += v * v; }
const rms = Math.sqrt(sum / enh.length);
ok(peak > .2 && peak <= .95, 'quiet voice lifted, peak safe ' + peak.toFixed(2));
ok(rms > .08 && rms < .3, 'loudness near target rms ' + rms.toFixed(3));

const loud = new Float32Array(sr);
for (let i = 0; i < sr; i++) loud[i] = .95 * Math.sin(i / 15);
const enhLoud = api.enhanceVoicePCM(loud, sr);
ok(Math.max(...[...enhLoud].map(Math.abs)) <= .95,
  'loud voice compressed, no clipping');

const noisy = new Float32Array(sr * 2);
for (let i = 0; i < noisy.length; i++)
  noisy[i] = .012 * Math.sin(i / 3) +
    (i > sr * .7 && i < sr * 1.4 ? .3 * Math.sin(i / 15) : 0);
const enhNoisy = api.enhanceVoicePCM(noisy, sr);
const noiseRms = Math.sqrt([...enhNoisy.slice(0, sr * .5)]
  .reduce((a, v) => a + v * v, 0) / (sr * .5));
const voiceRms = Math.sqrt([...enhNoisy.slice(sr * .8, sr * 1.3)]
  .reduce((a, v) => a + v * v, 0) / (sr * .5));
ok(voiceRms > noiseRms * 4,
  'noise gate separates room from voice ' +
  noiseRms.toFixed(3) + '/' + voiceRms.toFixed(3));
ok(api.enhanceVoicePCM(new Float32Array(sr), sr)
  .every(v => v === 0), 'silence stays silence');

console.log('stock pro voice OK', n, 'checks');
