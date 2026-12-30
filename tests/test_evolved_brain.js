/* Evolved brain golden cases (owner 30 Dec): Arabic/Darija typos,
   dialect switching DZ/TN/MA + Franco + mixed languages, one-letter
   follow-ups inheriting the topic, unknown without hallucination,
   a big goal split into steps with state, an alternative path when
   the silent chain hits an obstacle, and approval before any
   dangerous act on the user's behalf. Identity strength is Algerian
   Darija; understanding Tunisian/Moroccan is a service, not identity.
   Soft-collects every case so before/after is one measured number. */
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
  ';return { resolveSkill, compoundSteps, followUpSkill, intentRoute,' +
  ' detectDialect, detectLanguage, dynamicPrompt, needsSearch,' +
  ' replyQualityBad, agentPlan, validateAgentToolCall, taskSequencePlan,' +
  ' needsTaskSequence, learningProfile, planSteps, SKILLS };')();

let n = 0; const fails = [];
function eq(got, want, label) { n++;
  if (got !== want) fails.push(label + ' -> ' + got + ' (want ' + want + ')'); }
function ok(cond, label) { n++; if (!cond) fails.push(label); }
const skill = (text, want) => eq(api.resolveSkill(text), want, text);

/* A. Typos: لخصلي/لخس، ترجملي/طرجم، اشرحلي/شرحلي، اكتبلي/كتبلي + Franco */
skill('لخصلي هاد النص الطويل في نقاط', 'summarize');
skill('لخس هاد النص الطويل في نقاط', 'summarize');
skill('لخسلي هاد المقال على السوق', 'summarize');
skill('لخس مقال البكالوريا هادا', 'summarize');
skill('لخس هاد المنشور على محل جديد', 'summarize');
skill('ترجملي هذي الجملة للفرنسية', 'translate');
skill('طرجم هذي الجملة للفرنسية', 'translate');
skill('طرجملي هذي برك', 'translate');
skill('اشرحلي التضخم ببساطة', 'explain');
skill('شرحلي التضخم ببساطة', 'explain');
skill('شرحلي معنى كلمة poster', 'explain');
skill('اكتبلي إعلان محل قهوة', 'write');
skill('كتبلي إعلان محل قهوة قريب من صيدلية', 'write');
skill('كتب لي إعلان افتتاح محل', 'write');
skill('lakhesli had text', 'summarize');
skill('la5es hadi', 'summarize');
skill('tarjemli hadi lel français', 'translate');
skill('tarjam hadi', 'translate');
skill('echrahli hadi', 'explain');
skill('chrahli hadi', 'explain');
skill('ktebli annonce lel mahal', 'write');
skill('ktabli annonce', 'write');
skill('ما تلخسش، طرجم برك', 'translate');
skill('بلا طرجمة، لخس برك', 'summarize');
skill('لخس ومن بعد طرجم', 'translate');
eq(JSON.stringify(api.compoundSteps('لخس ومن بعد طرجم')),
  JSON.stringify(['summarize', 'translate']), 'compound typo steps');
skill('كتبلي إعلان ومن بعد طرجمو للفرنسية', 'translate');

/* B. Dialect switch DZ/TN/MA, Franco, mixed languages */
eq(api.detectDialect('واش راك خويا، راني مليح درك'), 'dz', 'dialect dz');
eq(api.detectDialect('شنحوالك؟ نحب نعرف توا، برشا باهي'), 'tn', 'dialect tn');
eq(api.detectDialect('شنو دابا؟ بغيت هادشي مزيان، واخا'), 'ma', 'dialect ma');
eq(api.detectDialect('wach rak khoya, rani mlih dork'), 'dz', 'franco dz');
eq(api.detectDialect('chnahwelek, nheb hadi tawa barcha'), 'tn', 'franco tn');
eq(api.detectDialect('kidayer labas, daba bghit hadchi mzyan wakha'), 'ma', 'franco ma');
eq(api.detectLanguage('wach rak khoya rani mlih'), 'franco', 'lang franco');
eq(api.detectLanguage('bonjour, je veux un résumé merci'), 'fr', 'lang fr');
eq(api.detectLanguage('hello please help me write this'), 'en', 'lang en');
skill('واش راك خويا، راني حاب نلخص هاد النص درك', 'summarize');
skill('شنحوالك، نحب نلخص توا هاد النص', 'summarize');
skill('شنو، دابا بغيت نلخص هادشي، واخا؟', 'summarize');
skill('wach rak khoya, lakhesli had text dork', 'summarize');
skill('chnahwelek, nheb tarjemli hadi tawa', 'translate');
skill('kidayer labas, daba bghit ktebli annonce wakha', 'write');
skill('bghit résumé dyal hadchi daba', 'summarize');
skill('nheb résumé mta3 hadi tawa', 'summarize');
skill('please لخس هاد النص', 'summarize');
skill('traduis-moi ce texte', 'translate');
skill('explique-moi cette idée', 'explain');
skill('écris-moi une annonce pour un café', 'write');
/* Identity: Algerian Darija is the strength; TN/MA only understood. */
ok(/الدارجة الجزائرية أولاً/.test(api.SKILLS.darija), 'darija strength Algerian first');
ok(api.SKILLS.darija.includes('خدمة لا هوية') &&
  w.includes('الجزائرية أولاً قوتنا'), 'Algerian identity strength');
ok(w.includes('مساعد ذكاء اصطناعي جزائري'), 'Algerian identity');
eq(api.detectDialect('سلام عليكم'), 'dz', 'default dialect is dz');
eq(api.detectLanguage('سلام'), 'dz', 'default language is dz');

/* C. Between the lines: short / one-letter follow-up inherits topic */
const hist = (prev, cur) => [{ role: 'user', content: prev },
  { role: 'assistant', content: 'نتيجة' }, { role: 'user', content: cur }];
const follow = (prev, cur, want) =>
  eq(api.followUpSkill(cur, hist(prev, cur)), want, 'follow ' + cur + ' after ' + prev);
follow('اكتب إعلان لمحل هواتف', '؟', 'write');
follow('لخص هذا المقال الطويل', 'و؟', 'summarize');
follow('اشرح التضخم ببساطة', 'ه', 'explain');
follow('اكتب إعلان لمحل هواتف', 'نعم', 'write');
follow('اكتب إعلان لمحل هواتف', 'آه كمل', 'write');
follow('لخص هذا المقال الطويل', 'زيد', 'summarize');
follow('اشرح التضخم ببساطة', 'و بعد؟', 'explain');
follow('اكتب إعلان لمحل هواتف', 'الثاني', 'write');
follow('لخص هذا المقال الطويل', '2', 'summarize');
follow('اكتب إعلان لمحل هواتف', 'هذيك', 'write');
follow('اكتب إعلان لمحل هواتف', 'بدل غير العنوان', 'write');
follow('لخص هذا المقال الطويل', 'قصّر شوية', 'summarize');
follow('اكتب إعلان لمحل هواتف', 'زيد شوية', 'write');
follow('اكتب إعلان لمحل هواتف', 'zid', 'write');
follow('لخص هذا المقال الطويل', 'kammel', 'summarize');
follow('اشرح التضخم ببساطة', 'w ba3d?', 'explain');
eq(api.followUpSkill('زيد', [
  { role: 'user', content: 'اكتب إعلان لمحل هواتف' },
  { role: 'assistant', content: 'إعلان' },
  { role: 'user', content: 'نفسها بالفرنسية' },
  { role: 'assistant', content: 'annonce' },
  { role: 'user', content: 'زيد' }]), 'write', 'follow chain walks back');
follow('اكتب إعلان لمحل هواتف', 'شكرا', null);
follow('اكتب إعلان لمحل هواتف', 'سلام', null);
follow('اكتب إعلان لمحل هواتف', 'وين نلقى صيدلية قريبة؟', null);
follow('اكتب إعلان لمحل هواتف', 'لخص هاد النص', null);
ok(api.intentRoute('chat', '؟', { history: 3 }).intent !== 'ambiguous',
  'one char with history continues');
eq(api.intentRoute('chat', '؟', { history: 1 }).intent, 'ambiguous',
  'one char alone asks');
eq(api.intentRoute('chat', 'ه', { history: 1 }).intent, 'ambiguous',
  'one letter alone asks');

/* D. Unknown without hallucination: search, admit, one question */
ok(api.needsSearch('شكون ربح الماتش البارح؟'), 'search match result');
ok(api.needsSearch('واش صرا اليوم في وهران؟'), 'search today event');
ok(api.needsSearch('آخر نتيجة للمباراة؟'), 'search latest result');
ok(api.needsSearch('شحال وصل سعر الذهب اليوم؟'), 'search price');
ok(!api.needsSearch('اشرح التضخم ببساطة'), 'no search explain');
ok(!api.needsSearch('لخص هاد النص تاع البارح'), 'no search summarize object');
const full = api.dynamicPrompt({ prompt: 'full', intent: 'chat' }, 'مهارة', '', 'dz');
ok(full.includes('لا أعرف') && full.includes('سؤالاً واحداً') &&
  full.includes('لا تخترع'), 'isolated prompt admit/one question');
const amb = api.dynamicPrompt({ prompt: 'small', intent: 'ambiguous' }, '', '', 'dz');
ok(amb.includes('سؤالاً واحداً فقط'), 'ambiguous one question only');
const confident = 'بالتأكيد هذا هو الجواب النهائي الكامل عن هذا الأمر الغامض دون أي مصدر أو دليل يذكر هنا إطلاقا اليوم.';
ok(api.replyQualityBad(confident, 'fusha', { boundedConfidence: true }),
  'confident unknown rejected');
ok(!api.replyQualityBad('لا أعرف هذا الأمر على وجه اليقين، والمعلومة المتاحة عنه غير مؤكدة حتى الآن دون مصدر موثوق يثبتها بوضوح كاف هنا.',
  'fusha', { boundedConfidence: true }), 'admission accepted');
ok(api.taskSequencePlan('شكون ربح الماتش البارح؟').needs.includes('live_search'),
  'unknown current needs search in plan');

/* E. Big goal split into steps with state */
ok(api.needsTaskSequence('chat',
  'هدف كبير قسمو خطوات: نفتح محل، نجهز معدات، نسوق، نطلق',
  { intent: 'chat' }, false), 'big goal needs sequence');
const big = api.learningProfile(
  'هدفي نفتح محل صيانة: نجهز الميزانية، نلقى مكان، نشري معدات، ندير تسويق، ونطلق في شهر. قسمها خطوات وتبع حالة كل خطوة',
  [], null);
ok(big.checkpoint && big.checkpoint.steps.length >= 3, 'big goal steps split');
ok(big.checkpoint && big.checkpoint.steps.every(s =>
  ['done', 'pending', 'blocked'].includes(s.status)), 'big goal step states');
ok(big.checkpoint && /محل/.test(big.checkpoint.goal), 'big goal kept');
const resumed = api.learningProfile('كمل من وين حبسنا', [], {
  goal: 'فتح محل صيانة', done: ['الميزانية'], next: 'المكان',
  steps: [{ text: 'المعدات', status: 'blocked' }] });
ok(resumed.checkpoint.steps.some(s => s.text === 'الميزانية' && s.status === 'done') &&
  resumed.checkpoint.steps.some(s => s.text === 'المعدات' && s.status === 'blocked') &&
  resumed.checkpoint.steps.some(s => s.text === 'المكان' && s.status === 'pending'),
  'resume keeps done/blocked/pending');
const stated = api.planSteps(['الميزانية'], 'المكان',
  [{ text: 'المعدات', status: 'blocked' }]);
ok(stated[0].status === 'done' && stated[1].status === 'blocked' &&
  stated[2].status === 'pending', 'planSteps state order');

/* F. Obstacle in the silent chain -> alternative, never fake done */
const blockedPlan = api.taskSequencePlan('لخص هاد المقال', {
  toolResult: { ok: false } });
ok(blockedPlan.verification.verified === false, 'failed tool not done');
ok(typeof blockedPlan.fallback === 'string' &&
  /بديل/.test(blockedPlan.fallback), 'obstacle alternative path');
const extPlan = api.taskSequencePlan('اكتب إعلان محل وانشرها في فيسبوك');
ok(extPlan.needsApproval === true && /بديل|مسودة/.test(extPlan.fallback || ''),
  'external obstacle draft alternative');
const draftFirst = api.agentPlan('اكتب إعلان محل وانشرها في فيسبوك');
ok(draftFirst.some(c => c.name === 'write_text' && c.allowed) &&
  draftFirst.some(c => c.name === 'publish' && c.needsApproval && !c.allowed),
  'agent drafts inside, publish waits approval');
const sumSend = api.agentPlan('لخصها وابعتها للزبون');
ok(sumSend.some(c => c.name === 'summarize' && c.allowed) &&
  sumSend.some(c => c.name === 'send' && c.needsApproval && !c.allowed),
  'agent summarizes inside, send waits approval');

/* G. On behalf: approval before dangerous; matrix unbroken */
const ext = (text, name) => ok(api.agentPlan(text).some(c =>
  c.name === name && c.needsApproval && !c.allowed), 'approval ' + text);
ext('انشرها في فيسبوك', 'publish');
ext('ابعتها للزبون', 'send');
ext('صيفطها للزبون', 'send');
ext('خلص الفاتورة', 'pay');
ext('احذف الملف', 'delete');
ext('امسح الملف', 'delete');
ext('جدولها غدوة', 'schedule');
const noApproval = text => ok(!api.agentPlan(text).some(c => c.needsApproval),
  'no approval needed: ' + text);
noApproval('لا تنشر هذا، اكتب مسودة برك');
noApproval('ما تبعثهاش، لخصها برك');
noApproval('اكتب إعلان وخليه مسودة');
eq(api.taskSequencePlan('لا تنشر هذا، اكتب مسودة برك').needsApproval, false,
  'negated external not approval');
eq(api.taskSequencePlan('انشرها في فيسبوك').needsApproval, true,
  'external approval in plan');
for (const name of ['shell', 'secrets', 'spam', 'mass_delete', 'click']) {
  const v = api.validateAgentToolCall({ name });
  ok(!v.allowed && !v.needsApproval && v.reason === 'forbidden',
    'forbidden never unlocks ' + name);
}
ok(!api.validateAgentToolCall({ name: 'nope' }).allowed, 'unknown tool blocked');
ok(api.validateAgentToolCall({ name: 'answer' }).allowed, 'safe internal auto');

console.log('evolved_brain ' + (n - fails.length) + '/' + n);
if (fails.length) { console.log(fails.map(f => 'FAIL ' + f).join('\n')); process.exit(1); }
