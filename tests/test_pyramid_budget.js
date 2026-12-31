/* Budget-gated inverted pyramid (owner 31 Dec): local/cache first,
   measured free-model cascade, quota ledger switches before 85%,
   conditional hedged race, first useful sentence streaming. */
const fs = require('fs'), path = require('path'), assert = require('assert'), vm = require('vm');
const root = path.join(__dirname, '..');
const w = fs.readFileSync(path.join(root, '_worker.js'), 'utf8');
const main = fs.readFileSync(path.join(root, 'madindz.js'), 'utf8');
let n = 0; const ok = (c, m) => { assert(c, m); n++; };

function grabFn(name) {
  const i = w.indexOf('function ' + name + '(');
  assert(i >= 0, name + ' exists');
  let depth = 0;
  for (let j = w.indexOf('{', i); j < w.length; j++) {
    if (w[j] === '{') depth++;
    else if (w[j] === '}' && --depth === 0) return w.slice(i, j + 1);
  }
  throw new Error(name + ' unbalanced');
}
const ctx = vm.createContext({ console, setTimeout, clearTimeout,
  AbortController, Date, Map, Set, Promise, Object, Math, Number, String,
  Array, Boolean, Error });
const block = w.slice(w.indexOf('const PYRAMID_TARGET_LOCAL'),
  w.indexOf('// Last-resort local reply:'));
assert(block.length > 1000, 'pyramid block found');
vm.runInContext(block, ctx);
for (const name of ['normalizeText', 'isGreetingOnly', 'localSimpleAnswer',
  'compressContextText', 'prepareHistory', 'searchCacheTtl'])
  vm.runInContext(grabFn(name), ctx);
const api = vm.runInContext(`({ quotaEstimateTokens, quotaLedgerPressure,
  quotaLedgerReserve, quotaLedgerRecord, quotaOrder, pyramidRecord,
  pyramidOutcome, pyramidPercentile, pyramidSnapshot,
  firstUsefulGateReady, hedgedProviderRace, localSimpleAnswer,
  prepareHistory, searchCacheTtl })`, ctx);

/* Ledger: switch before 85%, never wait for the 429. */
const t0 = 1000000;
for (let i = 0; i < 20; i++)
  ok(api.quotaLedgerReserve('groq', 10, t0).allowed, 'reserve under 85% ' + i);
ok(api.quotaLedgerPressure('groq', 10, t0) >= 0.85, 'pressure crosses 85%');
ok(!api.quotaLedgerReserve('groq', 10, t0).allowed, 'reserve denied at 85%');
ok(api.quotaOrder(['groq', 'gemini'], 10, t0)[0] === 'gemini',
  'cascade moves to calm provider first');
ok(api.quotaOrder(['gemini', 'groq'], 10, t0)[0] === 'gemini',
  'quality order preserved inside calm bucket');
ok(!api.quotaLedgerReserve('gemini', 200000, t0).allowed,
  'TPM projection denied before burn');
ok(api.quotaEstimateTokens([{ content: 'x'.repeat(300) }],
  { max_tokens: 100 }) === 200, 'token estimate input+output cap');

/* Measurement: percentiles + measured local share, no content. */
for (const ms of [100, 200, 300, 400, 1000])
  api.pyramidRecord('first_useful', ms);
ok(api.pyramidPercentile([100, 200, 300, 400, 1000], 0.5) === 300, 'p50');
ok(api.pyramidPercentile([100, 200, 300, 400, 1000], 0.95) === 1000, 'p95');
api.pyramidOutcome('local'); api.pyramidOutcome('cache');
api.pyramidOutcome('model');
const snap = api.pyramidSnapshot();
ok(snap.targetLocalShare === 0.7 && snap.localShare === 0.667,
  'local share measured against 70% target');
ok(snap.stages.first_useful.n === 5 && snap.contentStored === false,
  'stage samples aggregate only');
ok(!JSON.stringify(snap).includes('سلام'), 'snapshot carries no content');

/* First useful sentence gate. */
ok(!api.firstUsefulGateReady('جواب قصير'), 'short fragment held');
ok(api.firstUsefulGateReady('هذا جواب مباشر ومفيد يصل المستخدم من أول جملة كاملة. ثم تأتي التفاصيل'),
  'complete useful sentence streams');
ok(api.firstUsefulGateReady('x'.repeat(120)), '120-char cap still releases');

/* Local base of the pyramid. */
ok(api.localSimpleAnswer('سلام', 'ar').includes('وعليكم السلام'), 'greeting local');
ok(api.localSimpleAnswer('شكرا بزاف', 'ar').includes('العفو'), 'thanks local');
ok(api.localSimpleAnswer('bonjour', 'fr').includes('Bonjour'), 'fr greeting local');
ok(api.localSimpleAnswer('سلام، اشرح دورة الماء', 'ar') === '',
  'real request never stolen by local greeting');

/* Context compression preserves the current ask exactly. */
const kept = api.prepareHistory([
  { role: 'user', content: 'سطر\nسطر\n\n\nسطر آخر' },
  { role: 'assistant', content: 'جواب\nجواب\n\nخلاصة' },
  { role: 'user', content: 'طلب  حالي\n\nكما هو' },
], false);
ok(kept[0].content === 'سطر\n\nسطر آخر', 'duplicate context lines compressed');
ok(kept[2].content === 'طلب  حالي\n\nكما هو', 'current ask preserved');

/* Cache honesty: fresh short, stable long. */
ok(api.searchCacheTtl('أخبار الجزائر اليوم') === 600, 'news cache 10m');
ok(api.searchCacheTtl('سعر الهاتف') === 600, 'price cache 10m');
ok(api.searchCacheTtl('تاريخ تأسيس جامعة الجزائر') === 21600,
  'stable search cache 6h');

/* Wiring in the real path. */
ok(w.includes('hedgedProviderRace([groqAttempt') &&
   w.includes('plan.qualityFirst ? 3500 : 2500'), 'conditional hedge wired');
ok(w.includes('quotaLedgerPressure("groq", estTokens) < 0.5'),
  'hedge only when ledgers calm');
ok(w.includes('workers_quota_pressure'), 'workers pressure cascades');
ok(w.includes('firstUsefulGateReady(cleanText)') &&
   w.includes('!contractHold'), 'first sentence streams, contracts held');
ok(w.includes('pyramid: pyramidSnapshot()'), 'owner usage sees pyramid');
ok(w.includes('cacheStoreTtl = kind === "exact" ? 86400 : 21600'),
  'exact cache 24h, semantic 6h');
ok(!block.includes('env.CACHE') && !block.includes('kvPut'),
  'ledger spends no KV writes');
ok(main.includes('function pyramidStatus(q,files)') &&
   main.includes('نبحث في مصادر موثوقة…') &&
   main.includes('Searching trusted sources…'),
  'specific instant status ar/fr/en');
ok(main.includes("add('bot','MADINDZ',L3('وصل طلبك…'"),
  'instant acknowledgement kept');

(async () => {
  /* Hedged: slow first, second wins after hedge delay, loser aborted. */
  let loserAborted = false;
  const slow = { id: 'a', run: signal => new Promise(res => {
    signal.addEventListener('abort', () => { loserAborted = true; res(null); });
    setTimeout(() => res({ stream: new Response('slow').body, provider: 'a' }), 120);
  }) };
  const fast = { id: 'b', run: async () =>
    ({ stream: new Response('fast').body, provider: 'b' }) };
  const won = await api.hedgedProviderRace([slow, fast], 20, null);
  ok(won && won.provider === 'b' && loserAborted, 'hedge winner aborts loser');

  /* Fast first: second never starts, no double quota burn. */
  let secondStarted = false;
  const first = { id: 'a', run: async () =>
    ({ stream: new Response('a').body, provider: 'a' }) };
  const second = { id: 'b', run: async () => { secondStarted = true; return null; } };
  const keptFirst = await api.hedgedProviderRace([first, second], 30, null);
  ok(keptFirst.provider === 'a' && !secondStarted, 'fast primary spends once');

  /* Fast failure: fallback starts immediately, not after hedge delay. */
  const started = Date.now();
  const fallback = await api.hedgedProviderRace([
    { id: 'a', run: async () => null },
    { id: 'b', run: async () =>
      ({ stream: new Response('b').body, provider: 'b' }) },
  ], 5000, null);
  ok(fallback.provider === 'b' && Date.now() - started < 1000,
    'fast failure cascades at once');

  console.log('test_pyramid_budget ' + n + '/' + n);
})().catch(e => { console.error(e); process.exit(1); });
