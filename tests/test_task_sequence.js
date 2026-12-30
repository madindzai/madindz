/* Task sequence guard (owner 30 Dec): composite work follows a silent
   perception->learning order, external acts stay approval-gated, and
   simple chat is never burdened with the internal template. */
const fs = require('fs'), path = require('path'), assert = require('assert');
const root = path.join(__dirname, '..');
const w = fs.readFileSync(path.join(root, '_worker.js'), 'utf8');
let n = 0; const ok = (c, m) => { assert(c, m); n++; };
function extract(src, start, end) {
  const a = src.indexOf(start), b = src.indexOf(end, a);
  assert(a >= 0 && b > a, 'extract ' + start); return src.slice(a, b);
}
const seq = new Function(
  extract(w, 'function normalizeText', 'const SKILLS') +
  extract(w, 'function needsSearch', 'async function liveSearch') +
  extract(w, 'const AGENT_EXTERNAL', '// Bridge light tools') +
  '; return {taskSequencePlan, taskSequencePrompt, needsTaskSequence};')();
const { taskSequencePlan, taskSequencePrompt, needsTaskSequence } = seq;

// Long composite task: full nine-step order, review before learning.
const long = taskSequencePlan(
  'عندي صورة منتج، قارن سعر السوق اليوم ثم اكتب إعلاناً وراجعه قبل ما ننشره',
  { image: true, memory: true, tools: ['search_memory'] });
ok(long.sequence.length === 9, 'nine steps');
ok(long.inputs.includes('image'), 'perceives image');
ok(long.needs.includes('memory') && long.needs.includes('live_search'),
  'recall + live search only when needed');
ok(long.sequence[7].includes('مراجعة'), 'review step');
ok(long.sequence[8].includes('بموافقة'), 'consented learning');
ok(long.learning === 'consented_memory_only', 'privacy learning');

// External act: approval gate, honest acceptance, no execution claim.
const ext = taskSequencePlan('اكتب المنشور ثم انشره وابعثه للزبائن');
ok(ext.needsApproval === true && ext.risk === 'external', 'external approval');
ok(ext.acceptance.some(a => a.includes('دون موافقة')), 'approval acceptance');
const high = taskSequencePlan('احذف كل شيء وادفع الآن');
ok(high.risk === 'high' && high.needsApproval, 'high risk gated');

// Internal task: no approval burden, no invented source.
const internal = taskSequencePlan('اشرح لي فكرة بسيطة بمثال');
ok(internal.needsApproval === false && internal.risk === 'internal',
  'internal stays light');
ok(internal.sequence[2].includes('دون اختراع مصدر'), 'no invented source');

// Trigger: complex/orchestrate/long multi-step only, never simple chat.
ok(needsTaskSequence('orchestrate', 'مهمة', { intent: 'chat' }, false),
  'orchestrate triggers');
ok(needsTaskSequence('chat', 'x'.repeat(95) + ' ثم قارن وراجع',
  { intent: 'chat' }, false), 'long composite triggers');
ok(!needsTaskSequence('chat', 'سلام، واش راك؟', { intent: 'simple' }, false),
  'simple chat unburdened');
ok(needsTaskSequence('chat', 'سؤال', { intent: 'chat' }, true),
  'deep triggers');

// Prompt stays silent and bounded; endpoint returns the same plan.
const prompt = taskSequencePrompt(long);
ok(prompt.includes('لا تعرضه') && prompt.includes('<task-sequence>'),
  'silent internal prompt');
ok(w.includes('plan: sequence.sequence, sequence'), 'endpoint same plan');
ok(w.includes('executed: false'), 'no execution claim');
console.log('task_sequence ' + n + '/' + n);
