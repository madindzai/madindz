/* Google agent lessons, deep (owner 30 Dec): one agent first,
   bounded loop plan->one tool->observe->evaluate->continue/stop,
   MCP-shaped internal tool contracts, separated memory layers,
   one human-approval gate. Simple requests never enter the loop;
   forbidden can never be unlocked; done only with evidence. */
const fs = require('fs'), path = require('path'), assert = require('assert');
const root = path.join(__dirname, '..');
const w = fs.readFileSync(path.join(root, '_worker.js'), 'utf8');
function ex(a, b) { const i = w.indexOf(a), j = w.indexOf(b, i);
  assert(i >= 0 && j > i, 'extract ' + a); return w.slice(i, j); }
const api = new Function(
  'const platformIntent=()=>false,detectTools=()=>[],' +
  'autopilotPlan=()=>({action:"answer"}),' +
  'SENSITIVE_RE=/كلمة السر|password|otp|0[567]\\d{8}/i;' +
  ex('function normalizeText', 'function dynamicPrompt') +
  ex('function needsSearch', 'async function liveSearch') +
  ex('const AGENT_TOOLS', '// Bridge light tools') +
  ';return { agentLoopPlan, agentLoopStep, memoryLayers,' +
  ' toolContract, listToolContracts, approvalGate,' +
  ' validateAgentToolCall, taskSequencePlan };')();
let n = 0; const ok = (c, m) => { assert(c, m); n++; };

/* Simplicity: one agent, simple request = direct result, no loop. */
const simple = api.agentLoopPlan('سلام، كيف حالك؟');
ok(simple.mode === 'direct' && simple.cycles === 0, 'simple stays direct');
ok(api.agentLoopPlan('احسب 1234×56').mode === 'direct',
  'calculation stays direct');

/* Composite: bounded loop, one tool per cycle, contracts attached. */
const loop = api.agentLoopPlan(
  'عندي صورة منتج، قارن سعر السوق اليوم ثم اكتب إعلاناً وراجعه',
  { composite: true, memory: true });
ok(loop.mode === 'loop' && loop.maxCycles === 6, 'bounded loop');
ok(loop.steps.length >= 1 && loop.steps.length <= 6, 'steps capped');
ok(loop.steps.every((s, i) => s.cycle === i + 1), 'one tool per cycle');
ok(loop.steps.every(s => s.contract && s.contract.inputSchema &&
  s.contract.inputSchema.additionalProperties === false),
  'every step carries its contract');
ok(loop.stop.includes('repeated_failure') &&
  loop.stop.includes('approval_required'), 'honest stop conditions');

/* Tool contracts: MCP shape internally, typed inputs enforced. */
const contracts = api.listToolContracts();
ok(contracts.length >= 15, 'registry listed');
ok(contracts.every(c => c.name && c.description && c.permission &&
  c.inputSchema.type === 'object' && c.result), 'contract shape');
ok(api.toolContract('nope') === null, 'unknown tool has no contract');
ok(api.validateAgentToolCall({ name: 'explain',
  args: { goal: 'دورة الماء' } }).allowed, 'typed args allowed');
ok(api.validateAgentToolCall({ name: 'explain',
  args: { goal: 42 } }).reason === 'bad_args', 'wrong type rejected');
ok(api.validateAgentToolCall({ name: 'explain',
  args: { goal: 'x', shell: 'rm' } }).reason === 'bad_args',
  'unknown arg rejected whole');
ok(api.validateAgentToolCall({ name: 'explain' }).allowed,
  'planning call without args still allowed');

/* One approval gate: safe / once / twice / never. */
ok(api.approvalGate('explain').level === 'safe', 'safe runs');
ok(api.approvalGate('publish').confirmations === 1, 'sensitive asks once');
ok(api.approvalGate('pay').confirmations === 2, 'critical asks twice');
ok(api.approvalGate('delete').confirmations === 2, 'delete asks twice');
const forb = api.approvalGate('shell');
ok(forb.level === 'forbidden' && !forb.unlockable,
  'forbidden never unlockable');
ok(api.validateAgentToolCall({ name: 'publish' }).gate.confirmations === 1,
  'validation carries the gate');

/* Loop transitions: evidence, replan, no repeated failure, caps. */
const good = api.agentLoopStep({ cycle: 0, failed: [] },
  { call: { name: 'explain', args: { goal: 'x' } },
    result: { ok: true, text: 'شرح كامل' } });
ok(good.action === 'continue' && good.cycle === 1, 'evidence continues');
const bare = api.agentLoopStep({ cycle: 0, failed: [] },
  { call: { name: 'explain', args: { goal: 'x' } },
    result: { ok: true } });
ok(bare.action === 'replan' && bare.failed.length === 1,
  'bare ok replans, never done');
const repeat = api.agentLoopStep(
  { cycle: 1, failed: bare.failed },
  { call: { name: 'explain', args: { goal: 'x' } },
    result: { ok: true, text: 'نفس الفشل' } });
ok(repeat.action === 'replan' && repeat.reason === 'repeated_failure',
  'failed fingerprint never repeats');
const capped = api.agentLoopStep({ cycle: 5, failed: [] },
  { call: { name: 'explain', args: { goal: 'y' } },
    result: { ok: false } });
ok(capped.action === 'stop' && capped.reason === 'max_cycles' &&
  capped.partial === true, 'cap stops with declared partial');
const wait = api.agentLoopStep({ cycle: 0, failed: [] },
  { call: { name: 'publish', args: { target: 'facebook' } },
    result: { ok: true, text: 'x' } });
ok(wait.action === 'wait_approval' && wait.draftFirst === true,
  'external waits, draft first');
const stop = api.agentLoopStep({ cycle: 0, failed: [] },
  { call: { name: 'shell', args: {} }, result: { ok: true, text: 'x' } });
ok(stop.action === 'stop' && stop.reason === 'forbidden',
  'forbidden stops the loop');

/* Separated memory: session / facts / preferences, each erases
   alone, sensitive never enters, facts need consent. */
const layers = api.memoryLayers({
  history: [{ role: 'user', content: 'عندي محل في وهران' },
    { role: 'assistant', content: 'تمام' }],
  facts: ['عندي محل في وهران', 'كلمة السر هي سرية', 'نحب الرد قصير'],
  prefs: { language: 'ar', tone: 'ودي', evil: 'x', voiceRate: '1' },
  consent: true });
ok(layers.session.scope === 'chat_only' &&
  layers.session.count === 1, 'session layer separate');
ok(layers.facts.count === 2 &&
  !layers.facts.items.some(x => x.includes('سرية')),
  'sensitive fact never stored');
ok(layers.preferences.count === 3 && !('evil' in layers.preferences.items),
  'preferences whitelist only');
ok(layers.facts.erase !== layers.session.erase &&
  layers.preferences.erase !== layers.facts.erase,
  'each layer erases alone');
ok(api.memoryLayers({ facts: ['حقيقة'], consent: false })
  .facts.count === 0, 'no consent, no durable facts');

/* One plan: task sequence carries loop + memory counts, no leak. */
const plan = api.taskSequencePlan(
  'قارن سعر السوق اليوم ثم اكتب إعلاناً وراجعه وانشره',
  { memory: true, history: [{ role: 'user', content: 'عندي محل' }],
    facts: ['عندي محل في وهران'], prefs: { language: 'ar' } });
ok(plan.loop && plan.loop.mode === 'loop', 'sequence carries the loop');
ok(plan.memory.facts === 1 && plan.memory.preferences === 1 &&
  plan.memory.session === 1, 'memory counts by layer');
ok(!JSON.stringify(plan.memory).includes('وهران'),
  'plan carries counts, not private content');
ok(plan.needsApproval === true, 'external still approval-gated');

/* Wiring: orchestrate exposes loop/contracts, chat gates facts. */
ok(w.includes('loop: sequence.loop') &&
  w.includes('tools: sequence.loop.steps.map'), 'orchestrate wired');
ok(w.includes('consent: body.memory !== false'),
  'chat facts consent-gated');
ok(w.includes('طبقة الحقائق الدائمة وحدها'), 'layer named in prompt');

console.log('test_google_agent_lessons', n + '/' + n);
