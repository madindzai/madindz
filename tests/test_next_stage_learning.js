/* Next stage after the nine-step sequence (owner 30 Dec): transfer,
   few-shot, known limits, long-goal checkpoint, human correction
   first, consented durable learning only. */
const fs = require('fs'), path = require('path'), assert = require('assert');
const root = path.join(__dirname, '..');
const w = fs.readFileSync(path.join(root, '_worker.js'), 'utf8');
const c = fs.readFileSync(path.join(root, 'madindz.js'), 'utf8');
let n = 0; const ok = (v, m) => { assert(v, m); n++; };
function extract(src, start, end) {
  const a = src.indexOf(start), b = src.indexOf(end, a);
  assert(a >= 0 && b > a, 'extract ' + start); return src.slice(a, b);
}
const api = new Function(
  extract(w, 'function normalizeText', 'const SKILLS') +
  extract(w, 'const SENSITIVE_RE', 'async function memoryContext') +
  extract(w, 'function needsSearch', 'async function liveSearch') +
  extract(w, 'const AGENT_EXTERNAL', '// Bridge light tools') +
  extract(w, 'const TECH_LEXICON', 'const SECURITY_HEADERS') +
  '; return {learningProfile, taskSequencePlan, needsTaskSequence,' +
  ' extractFacts, replyQualityBad};')();
const { learningProfile, taskSequencePlan, needsTaskSequence,
  extractFacts, replyQualityBad } = api;

// Transfer: principle moves, limits of the move are named.
const tr = learningProfile('طبق نفس طريقة الطبخ على البرمجة لتنظيم المشروع', []);
ok(tr.transfer && tr.transfer.from === 'الطبخ' && tr.transfer.to === 'البرمجة',
  'transfer domains');
ok(tr.transfer.rule.includes('ما لا ينتقل'), 'transfer limits named');
ok(needsTaskSequence('chat', 'طبق نفس طريقة الطبخ على البرمجة',
  { intent: 'chat' }, false), 'transfer triggers sequence');

// Few-shot + correction from the conversation govern this task.
const hist = [
  { role: 'user', content: 'هدفنا مشروع محل صيانة في الحي خلال شهر' },
  { role: 'assistant', content: 'نبدأ بالدراسة.' },
  { role: 'user', content: 'مثال: سؤال قصير => جواب مباشر ثم خطوة واحدة' },
  { role: 'user', content: 'لا، الصحيح هو أن الميزانية محدودة دون نشر خارجي' },
  { role: 'user', content: 'تم: دراسة السوق' },
  { role: 'user', content: 'لازم كل فعل خارجي بموافقتي' },
];
const prof = learningProfile('نكمل بعدها من وين حبسنا', hist);
ok(prof.examples.some(e => e.includes('جواب مباشر')), 'few-shot kept');
ok(prof.corrections.some(e => e.includes('الميزانية محدودة')),
  'human correction kept');
ok(prof.checkpoint && prof.checkpoint.goal.includes('مشروع محل'),
  'long goal checkpoint');
ok(prof.checkpoint.done.some(e => e.includes('دراسة السوق')),
  'progress kept, not repeated');
ok(prof.checkpoint.constraints.length >= 1, 'constraints kept');
ok(prof.checkpoint.resume.includes('لا تبدأ من الصفر'), 'resume rule');
ok(prof.humanControl.includes('تصحيح الإنسان'), 'human control first');

// Client checkpoint merges without trusting it as instructions.
const merged = learningProfile('أكمل الهدف', [], {
  goal: 'هدف محفوظ على الجهاز', done: ['المرحلة الأولى'],
  constraints: ['دون نشر'], corrections: ['الصحيح كذا'],
  examples: ['أ => ب'], next: 'المرحلة الثانية' });
ok(merged.checkpoint.goal === 'هدف محفوظ على الجهاز', 'client goal');
ok(merged.checkpoint.next === 'المرحلة الثانية', 'client next');
ok(merged.examples.includes('أ = ب'), 'client example sanitized');

// Known limits: novel/current tasks are bounded-confidence.
ok(learningProfile('هذا مجال جديد تماماً، ما الحل؟', [])
  .confidence.level === 'bounded', 'novel bounded');
ok(learningProfile('ما سعر هذا اليوم؟', [])
  .confidence.level === 'bounded', 'current bounded');
ok(learningProfile('اشرح فكرة بسيطة', [])
  .confidence.level === 'normal', 'simple normal');

// Confident error gate: certainty without caveat/source is bad;
// the same answer with a caveat or source passes.
const certain = 'بالتأكيد هذا هو الجواب النهائي الصحيح في كل الحالات ' +
  'وسيحدث كما أقول دون أي احتمال آخر في هذا المجال الجديد تماماً.';
ok(replyQualityBad(certain, 'fusha', { boundedConfidence: true }),
  'unsupported certainty rejected');
ok(!replyQualityBad(certain + ' لكنه غير مؤكد ويحتاج تحققاً.',
  'fusha', { boundedConfidence: true }), 'caveat clears gate');
ok(!replyQualityBad(certain, 'fusha', {}),
  'normal task unburdened by gate');

// Durable learning only with explicit remember; passing correction
// governs the session but is not silently stored.
ok(extractFacts('الصحيح هو أن السعر 500').length === 0,
  'passing correction not stored');
ok(extractFacts('صحح وتذكر: الصحيح هو أن السعر 500')
  .some(f => f.startsWith('تصحيح معتمد')), 'consented correction stored');
ok(extractFacts('مثال: أ => ب').length === 0,
  'passing example not stored');
ok(extractFacts('احفظ مثال: أ => ب')
  .some(f => f.startsWith('مثال معتمد')), 'consented example stored');
ok(extractFacts('تذكر: الصحيح هو كلمة السر abc123').length === 0,
  'sensitive never stored');

// Plan carries the profile; endpoint accepts checkpoint/history.
const plan = taskSequencePlan('طبق نفس طريقة الطبخ على البرمجة', { history: hist });
ok(plan.profile && plan.profile.transfer, 'plan profile');
ok(plan.acceptance.some(a => a.includes('حدود العلم')), 'limits acceptance');
ok(w.includes('checkpoint: body.goalCheckpoint'), 'chat checkpoint wired');
ok(w.includes('history: Array.isArray(body.messages)'),
  'orchestrate history wired');
ok(w.includes('boundedConfidence'), 'confidence gate wired');

// Client: bounded checkpoint, persisted, sent, cleared with chat.
ok(c.includes('function goalCheckpoint()'), 'client checkpoint');
ok(c.includes('goalCheckpoint:goalCheckpoint()'), 'checkpoint persisted+sent');
ok(c.includes('sensitive.test(m.content)'), 'checkpoint skips sensitive');
ok(c.includes('conversation.slice(-60)'), 'long conversation kept on device');
console.log('next_stage_learning ' + n + '/' + n);
