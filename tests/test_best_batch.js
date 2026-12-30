/* Best batch (owner 30 Dec): trap shapes measured 10/25 before,
   permission matrix, backpressure slot release, KV write quota,
   memory-wipe undo button. Behavioral, not textual. */
const fs = require('fs'), path = require('path'), assert = require('assert');
const root = path.join(__dirname, '..');
const w = fs.readFileSync(path.join(root, '_worker.js'), 'utf8');
function ex(a, b) { const i = w.indexOf(a), j = w.indexOf(b, i);
  assert(i >= 0 && j > i, 'extract ' + a); return w.slice(i, j); }
const api = new Function(
  'const platformIntent=()=>false,detectTools=()=>[],needsSearch=()=>false,' +
  'autopilotPlan=()=>({action:"answer"}),kvPut=(e,k,v,o)=>e.CACHE.put(k,v,o),' +
  'sha256=async s=>s;' +
  ex('function normalizeText', 'function dynamicPrompt') +
  ex('function historySummary', '// Anti-gibberish gate') +
  ex('const TECH_LEXICON', '/* Backpressure') +
  ex('const AGENT_TOOLS', '/* Task sequence') +
  ex('const IN_FLIGHT', '// CSRF/abuse guard') +
  ex('const LOCAL_RATE', '/* Detailed verdict') +
  ';return { resolveSkill, compoundSteps, validateAgentToolCall,' +
  ' agentPlan, holdSlotUntilBodyDone, rateLimit, IN_FLIGHT,' +
  ' replyQualityBad, followUpSkill, historySummary };')();
let n = 0;
const cases = [
  ['no summary, just explain', 'explain'],
  ['no translation, just summarize', 'summarize'],
  ['not a summary, explain it', 'explain'],
  ['pas de traduction, explique', 'explain'],
  ['sans traduction, résume', 'summarize'],
  ['كلمة studio واش معناها؟', 'explain'],
  ['شنو معنى poster؟', 'explain'],
  ['what does poster mean?', 'explain'],
  ['que veut dire studio ?', 'explain'],
  ['اشرح ولخص', 'summarize'],
  ['اكتب وترجم', 'translate'],
  ['لخصها واشرحها', 'explain'],
  ['لخص واشرح', 'explain'],
  ['بلا كتابة، غير صحح', 'code'],
  ['غير لخص، ما تترجمش', 'summarize'],
  ['just summarize, do not translate', 'summarize'],
  ['صلح الكود واشرح وين كان الخطأ', 'code'],
  ['دير لي منشور لمحل هواتف', 'poster'],
];
for (const [text, expected] of cases) {
  assert.strictEqual(api.resolveSkill(text), expected, text); n++;
}
assert.deepStrictEqual(api.compoundSteps('اشرح ولخص'),
  ['explain', 'summarize']); n++;
// Permission matrix: safe auto, external approval, forbidden never.
assert.strictEqual(api.validateAgentToolCall({ name: 'answer' }).allowed, true); n++;
for (const name of ['publish', 'send', 'pay', 'delete', 'device', 'schedule']) {
  const v = api.validateAgentToolCall({ name });
  assert.strictEqual(v.allowed, false, name);
  assert.strictEqual(v.needsApproval, true, name); n++;
}
for (const name of ['shell', 'secrets', 'mass_delete', 'spam', 'click']) {
  const v = api.validateAgentToolCall({ name });
  assert.strictEqual(v.allowed, false, name);
  assert.strictEqual(v.needsApproval, false, name + ' forbidden, no confirmation unlocks');
  assert.strictEqual(v.reason, 'forbidden', name); n++;
}
assert.strictEqual(api.validateAgentToolCall({ name: 'nope' }).allowed, false); n++;
// External action is named truthfully, not generic publish.
const plan = api.agentPlan('احذف كل شيء');
assert.ok(plan.some(c => c.name === 'delete' && c.needsApproval), 'delete named'); n++;
// Citation gate accepts every form the system orders; prefix defers.
const long = 'هذه نتيجة موثقة من المصادر الحديثة مع تفاصيل كافية للمراجعة والتحقق قبل الاعتماد عليها في القرار النهائي اليوم. ';
for (const cite of ['[1]', '[ذاكرة 1]', '[منصة 2]', '(مصدر: Aladhan)', 'https://example.com']) {
  assert.strictEqual(api.replyQualityBad(long + cite, 'fusha', { grounded: true }),
    false, 'citation accepted ' + cite); n++;
}
assert.strictEqual(api.replyQualityBad(long, 'fusha', { grounded: true }), true,
  'uncited grounded rejected'); n++;
assert.strictEqual(api.replyQualityBad(long, 'fusha', { grounded: true, prefix: true }),
  false, 'prefix defers citation'); n++;
// Follow-up inherits previous skill; history summary follows window.
const hist = [{ role: 'user', content: 'اكتب إعلان لمحل هواتف' },
  { role: 'assistant', content: 'إعلان' },
  { role: 'user', content: 'نفسها بالفرنسية' }];
assert.strictEqual(api.followUpSkill('نفسها بالفرنسية', hist), 'write'); n++;
assert.strictEqual(api.followUpSkill('قصّرها للنصف',
  [{ role: 'user', content: 'لخص هذا المقال الطويل' },
   { role: 'assistant', content: 'ملخص' },
   { role: 'user', content: 'قصّرها للنصف' }]), 'summarize'); n++;
const many = Array.from({ length: 8 }, (_, i) =>
  ({ role: i % 2 ? 'assistant' : 'user', content: 'موضوع' + i }));
assert.ok(api.historySummary(many, 4).includes('موضوع2'),
  'fast window topic survives in summary'); n++;
(async () => {
  // Backpressure: cancel and error both release the slot.
  for (const mode of ['cancel', 'error']) {
    let released = 0;
    const src = new ReadableStream({
      start(c) { c.enqueue(new TextEncoder().encode('x'));
        if (mode === 'error') setTimeout(() => c.error(new Error('boom')), 5); },
    });
    const res = api.holdSlotUntilBodyDone(new Response(src), () => released++);
    if (mode === 'cancel') await res.body.cancel();
    else await res.text().catch(() => {});
    await new Promise(r => setTimeout(r, 20));
    assert.strictEqual(released, 1, mode + ' releases slot'); n++;
  }
  // Rate limit: 30 requests cost at most 3 KV writes, limit still held.
  let puts = 0; const store = new Map();
  const env = { CACHE: { get: async k => store.get(k) ?? null,
    put: async (k, v) => { puts++; store.set(k, v); } } };
  const req = { headers: { get: () => '1.2.3.4' } };
  for (let i = 0; i < 30; i++) await api.rateLimit(req, env, 'chat', 100);
  assert.ok(puts <= 3, 'kv puts ' + puts); n++;
  let allowed = 0;
  for (let i = 0; i < 15; i++)
    if (await api.rateLimit(req, env, 'small', 10)) allowed++;
  assert.strictEqual(allowed, 10, 'local limit held'); n++;
  // Wipe undo resets busy state (dead-button regression).
  const client = fs.readFileSync(path.join(root, 'madindz.js'), 'utf8');
  assert.ok(client.includes('wipeSnapshot=null;wipeDoneUntil=0;wipeBusy=false'),
    'wipe undo resets'); n++;
  console.log('best_batch ' + n + '/' + n);
})().catch(e => { console.error(e); process.exit(1); });
