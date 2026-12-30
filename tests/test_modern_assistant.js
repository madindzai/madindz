/* Modern assistant proof (owner 30 Dec): fresh hard cases as-is —
   typos, Algerian dialect switching + mixing, one-letter follow-up
   in long context, unknown without hallucination, big goal split
   with obstacle alternative, writing/coding/tasks on behalf with
   approval before dangerous, memory prefs, dynamic guards.
   Measured 40/46 before: doubled-letter Arabic typos, English
   misspellings, and text correction stolen by code. */
const fs = require('fs'), path = require('path'), assert = require('assert');
const root = path.join(__dirname, '..');
const w = fs.readFileSync(path.join(root, '_worker.js'), 'utf8');
function ex(a, b) { const i = w.indexOf(a), j = w.indexOf(b, i);
  assert(i >= 0 && j > i, 'extract ' + a); return w.slice(i, j); }
const api = new Function(
  'const platformIntent=()=>false,detectTools=()=>[],' +
  'autopilotPlan=()=>({action:"answer"}),' +
  'SENSITIVE_RE=/كلمة السر|password|otp/i;' +
  ex('function normalizeText', 'function dynamicPrompt') +
  ex('function dynamicPrompt', '// Post-processing') +
  ex('function needsSearch', 'async function liveSearch') +
  ex('const TECH_LEXICON', 'const SECURITY_HEADERS') +
  ex('const AGENT_TOOLS', '// Bridge light tools') +
  ';return { resolveSkill, compoundSteps, followUpSkill,' +
  ' needsSearch, replyQualityBad, agentPlan, validateAgentToolCall,' +
  ' taskSequencePlan, needsTaskSequence, learningProfile };')();
let n = 0; const fails = [];
function eq(got, want, label) { n++;
  if (got !== want) fails.push(label + ' -> ' + got + ' (want ' + want + ')'); }
function ok(c, label) { n++; if (!c) fails.push(label); }
const skill = (t, want) => eq(api.resolveSkill(t), want, t);

/* Typos, fresh forms */
skill('لخصليي هاد النص', 'summarize');
skill('تلخييص هاد المقال', 'summarize');
skill('ترجمة هذي للانجليزية', 'translate');
skill('اشرحليي الدرس', 'explain');
skill('اكتبليي رسالة لصاحبي', 'write');
skill('صححليي الأخطاء تاع هاد النص', 'write');
skill('راجعلي الكود هذا', 'code');
skill('صلحلي هاد الكود فيه خطا', 'code');
skill('sumeerize hadi', 'summarize');
skill('translet hadi lel anglais', 'translate');
skill('explaine hadi b darija', 'explain');
skill('please صحح هاد الجملة', 'write');
/* Controls: code correction stays code, bare fix stays code */
skill('صحح الأخطاء تاع الكود', 'code');
skill('غير صحح', 'code');
/* Dialect switching + mixing */
skill('واش راك، بغيت نترجم هذي دابا', 'translate');
skill('شنحوالك خويا، لخصلي توا', 'summarize');
skill('راني حاب résumé قصير تاع هاد texte', 'summarize');
skill('fais moi un titre لهاد الإعلان', 'write');
skill('حاب نفهم علاش prix طلع', 'explain');
/* Negation */
skill('ماشي تلخيص، شرح برك', 'explain');
skill('بلا ترجمة، غير لخص', 'summarize');
skill('no translation, summary only', 'summarize');
skill('pas de résumé, traduis', 'translate');
/* Compound order */
eq(JSON.stringify(api.compoundSteps('لخص ومن بعد اكتب عنوان')),
  '["summarize","write"]', 'compound sum+write');
eq(JSON.stringify(api.compoundSteps('ترجم ومن بعد اشرح')),
  '["translate","explain"]', 'compound tr+ex');
/* One-letter / short follow-up in context; asks without context */
const hist = cur => [{ role: 'user', content: 'اكتب إعلان محل قهوة' },
  { role: 'assistant', content: 'إعلان...' }, { role: 'user', content: cur }];
eq(api.followUpSkill('؟', hist('؟')), 'write', 'one char inherits');
eq(api.followUpSkill('زيد', hist('زيد')), 'write', 'زيد inherits');
eq(api.followUpSkill('الثاني', hist('الثاني')), 'write', 'الثاني inherits');
eq(api.followUpSkill('نفسها بالفرنسية', hist('نفسها بالفرنسية')),
  'write', 'نفسها بالفرنسية inherits');
eq(api.followUpSkill('؟', []), null, 'one char no context asks');
/* Unknown/current: search, no confident hallucination */
ok(api.needsSearch('شحال سعر الدولار اليوم؟'), 'price today search');
ok(api.needsSearch('واش صرا اليوم في الجزائر؟'), 'news today search');
ok(!api.needsSearch('اشرح التضخم'), 'explain no search');
ok(api.replyQualityBad(
  'بالتأكيد سعر الدولار اليوم هو 240 دينار نهائيا دون أي مصدر أو دليل يذكر هنا إطلاقا اليوم.',
  'fusha', { boundedConfidence: true }), 'certain no source rejected');
/* Big goal split + obstacle alternative, never fake done */
const big = api.learningProfile(
  'هدفي نفتح محل صيانة: دراسة السوق، الميزانية، الإعلان، والمتابعة. قسمها خطوات',
  [], null);
ok(big.checkpoint && big.checkpoint.steps.length >= 3, 'big goal steps');
ok(api.needsTaskSequence('chat',
  'هدف كبير قسمو خطوات: نفتح محل، نجهز، نسوق، نطلق',
  { intent: 'chat' }, false), 'needs sequence');
const blocked = api.taskSequencePlan('لخص هاد المقال',
  { toolResult: { ok: false } });
ok(blocked.verification.verified === false &&
  /بديل/.test(blocked.fallback || ''), 'obstacle alternative');
/* On behalf: approval before dangerous, forbidden never unlocks */
ok(api.agentPlan('انشرها في فيسبوك')
  .some(c => c.name === 'publish' && c.needsApproval && !c.allowed),
  'publish approval');
ok(api.agentPlan('ابعتها للزبون')
  .some(c => c.name === 'send' && c.needsApproval && !c.allowed),
  'send approval');
ok(api.agentPlan('خلص الفاتورة')
  .some(c => c.name === 'pay' && c.needsApproval && !c.allowed),
  'pay approval');
ok(!api.agentPlan('اكتب إعلان محل').some(c => c.needsApproval),
  'write no approval');
for (const name of ['shell', 'secrets', 'spam', 'mass_delete', 'click']) {
  const v = api.validateAgentToolCall({ name });
  ok(!v.allowed && !v.needsApproval, 'forbidden ' + name);
}
/* Memory prefs profile exists, transient stays session-scoped shape */
const lp = api.learningProfile('صحح وتذكر: نسكن في وهران ونحب الردود قصيرة',
  [], null);
ok(lp && JSON.stringify(lp).length > 2, 'learning profile');

/* Model-routing measurement (owner: models checked, compare with
   evidence): write-code-then-explain is code on the strong tier,
   and a typo compound with وه suffix keeps both ordered steps. */
skill('اكتب كود يحسب المجموع واشرحو', 'code');
skill('لخس هاد النص ومن بعد طرجموه', 'translate');
eq(JSON.stringify(api.compoundSteps('لخس هاد النص ومن بعد طرجموه')),
  JSON.stringify(['summarize', 'translate']), 'typo compound steps');

assert.deepStrictEqual(fails, [], fails.join('\n'));
console.log('test_modern_assistant ' + n + '/' + n);
