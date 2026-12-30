/* Confirm the nine-step gaps (owner 30 Dec): perception honesty,
   ambiguity question, search/memory relevance, saved plan step
   status, approval before dangerous acts, bridge locked, verify
   before done, corrections become regression cases. */
const fs = require('fs'), path = require('path'), assert = require('assert');
const root = path.join(__dirname, '..');
const w = fs.readFileSync(path.join(root, '_worker.js'), 'utf8');
const c = fs.readFileSync(path.join(root, 'madindz.js'), 'utf8');
const idx = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
let n = 0; const ok = (v, m) => { assert(v, m); n++; };
function extract(src, start, end) {
  const a = src.indexOf(start), b = src.indexOf(end, a);
  assert(a >= 0 && b > a, 'extract ' + start); return src.slice(a, b);
}
const api = new Function(
  extract(w, 'function normalizeText', 'const SKILLS') +
  extract(w, 'const SENSITIVE_RE', 'async function memoryContext') +
  extract(w, 'function needsSearch', 'async function liveSearch') +
  extract(w, 'const AGENT_TOOLS', '// Bridge light tools') +
  extract(w, 'const TECH_LEXICON', 'const SECURITY_HEADERS') +
  '; return {learningProfile, taskSequencePlan, verifyToolResult,' +
  ' planSteps, regressionCases, validateAgentToolCall};')();
const { learningProfile, taskSequencePlan, verifyToolResult,
  planSteps, regressionCases, validateAgentToolCall } = api;

// Perception: device-voice reply reading + fixed sample labelled,
// no clone claim; vision path exists with honest failure.
ok(c.includes('speechSynthesis') && c.includes('voice-madindz.mp3'),
  'device voice + fixed sample');
ok(idx.includes('عينة صوت مصطفى المعتمدة'), 'sample labelled a sample');
ok(!/استنساخ صوت|صوت مستنسخ/.test(idx + c), 'no voice clone claim');
ok(w.includes('story-vision') && w.includes('vision_unparsed'),
  'image/video vision with honest failure');

// Understanding: one clarifying question when ambiguous.
ok(w.includes('سؤالاً واحداً فقط لتحديد هدفه'), 'ambiguity asks one');

// Knowledge: search with sources, memory relevance gate.
ok(w.includes('api.tavily.com/search'), 'live search exists');
ok(w.includes('m.score > 0.62'), 'memory relevance gate');
ok(w.includes('[ذاكرة ') && w.includes('(المصدر: '), 'sources labelled');

// Planning: saved plan with a status per step.
const steps = planSteps(['دراسة السوق'], 'المرحلة الثانية',
  [{ text: 'النشر', status: 'blocked' }, { text: 'x', status: 'bogus' }]);
ok(steps[0].status === 'done' && steps.some(s =>
  s.text === 'النشر' && s.status === 'blocked'), 'step statuses kept');
ok(steps.some(s => s.text === 'المرحلة الثانية' &&
  s.status === 'pending'), 'next step pending');
const prof = learningProfile('نكمل بعدها', [
  { role: 'user', content: 'هدفنا مشروع محل صيانة في الحي خلال شهر' },
  { role: 'user', content: 'تم: دراسة السوق' },
  { role: 'user', content: 'لا، الصحيح هو أن الميزانية محدودة' },
]);
ok(prof.checkpoint.steps.some(s => s.status === 'done'),
  'checkpoint carries step status');
ok(c.includes("status:'pending'") && c.includes("status:'done'"),
  'client checkpoint persists step status');

// Decision: dangerous/external acts need human approval.
for (const name of ['publish', 'send', 'pay', 'delete', 'device'])
  ok(validateAgentToolCall({ name }).needsApproval === true,
    name + ' needs approval');
ok(taskSequencePlan('انشرها الآن').needsApproval === true,
  'external plan needs approval');

// Execution: bridge stays locked honestly.
ok(w.includes('remote_bridge: false') &&
  w.includes('bridge_disabled'), 'bridge locked honest');

// Review: no done without tool-result evidence.
ok(verifyToolResult({ ok: true }).verified === false,
  'bare ok is not done');
ok(verifyToolResult({ ok: true, output: 'نتيجة' }).verified === true,
  'evidence verifies');
ok(verifyToolResult(null).verified === false, 'no result, not done');
ok(taskSequencePlan('مشروع طويل خطوة خطوة').verification.verified ===
  false, 'plan starts unverified');

// Learning: corrections/examples become regression cases, consented.
const cases = regressionCases(['الميزانية محدودة'], ['جواب مباشر'],
  ['الصحيح هو الميزانية محدودة']);
ok(cases.length === 2 && cases[0].consent === 'session_only',
  'session-only cases by default');
ok(regressionCases(['كذا'], [], ['تذكر الصحيح هو كذا'])[0].consent ===
  'explicit_remember', 'durable only with explicit remember');
ok(regressionCases(['كلمة السر هي x'], [], []).length === 0,
  'sensitive never becomes a case');
ok(prof.regressionCases.some(x => x.expectIncludes.includes('الميزانية')),
  'profile emits regression cases');

console.log('confirm_steps ' + n + '/' + n);
