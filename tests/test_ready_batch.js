/* Ready-result batch (owner screenshots 30 Dec): CV with full details
   answered with praise + questions + invented email + cut reply;
   «تحسينات» fell to generic chat. Plus owner additions: consultation,
   handwritten-request template, daily asks, full CV sections ready to
   copy/download. Rule: complete ready result from given facts only,
   […] for missing, one short question only for the one essential gap. */
const fs = require('fs'), path = require('path'), assert = require('assert');
const root = path.join(__dirname, '..');
const w = fs.readFileSync(path.join(root, '_worker.js'), 'utf8');
function ex(a, b) { const i = w.indexOf(a), j = w.indexOf(b, i);
  assert(i >= 0 && j > i, 'extract ' + a); return w.slice(i, j); }
const api = new Function(
  'const platformIntent=()=>false;' +
  ex('function normalizeText', 'function dynamicPrompt') +
  ex('function dynamicPrompt', 'const SECURITY_HEADERS') +
  ex('function needsSearch', 'async function liveSearch') +
  ';return { readyIntent, readyQuestion, readyContract, readyFollowUp,' +
  ' needsSearch, resolveSkill, replyQualityBad, genParams, intentRoute };')();
let n = 0; const fails = [];
function ok(c, label) { n++; if (!c) fails.push(label); }
function eq(got, want, label) { n++;
  if (got !== want) fails.push(label + ' -> ' + got + ' (want ' + want + ')'); }

const OWNER_CV = 'اسمي حكيم درست برمجة كمبيتر عمري 30سنة رقم هاتفي 075151111 خبرتي 10 سنوات مستوى دراسة جامعي وجدلي CV';
const cases = [
  // [ask, kind, skill]
  [OWNER_CV, 'cv', 'jobs'],
  ['نعم تضبط لي CV', 'cv', 'jobs'],
  ['وجدلي CV', 'cv', 'jobs'],
  ['حضرلي سيرة ذاتية، اسمي سارة ممرضة خبرتي 3 سنوات', 'cv', 'jobs'],
  ['prepare my CV, name Sara, nurse, 3 years experience', 'cv', 'jobs'],
  ['اكتب لي رسالة طلب عمل في شركة اتصالات اسمي أمين خبرتي 5 سنوات في المبيعات', 'cover', 'jobs'],
  ['حضر رسالة تحفيزية لمنصب محاسب', 'cover', 'jobs'],
  ['rédige une lettre de motivation pour un poste de comptable', 'cover', 'jobs'],
  ['اكتب طلب خطي للبلدية لاستخراج شهادة إقامة', 'admin', 'admin'],
  ['نموذج طلب خطي لطلب سكن اجتماعي', 'admin', 'admin'],
  ['وجدلي نموذج طلب منحة جامعية', 'admin', 'admin'],
  ['حضر تصريح شرفي بعدم العمل', 'admin', 'admin'],
  ['رسالة استقالة من منصبي كمعلم', 'letter', 'admin'],
  ['اكتب شكوى لشركة الماء عن انقطاع متكرر', 'letter', 'admin'],
  ['استشارة: حاب نفتح محل قهوة في حي شعبي، راس المال محدود', 'consult', 'explain'],
  ['نصيحتك في مشروع بيع الملابس أونلاين', 'consult', 'explain'],
  ['كيفاش نكتب CV مليح؟', 'consult', 'explain'],
  ['اكتب رد مهذب لزبون غاضب تأخر طلبه', 'daily', 'write'],
  ['حضر إعلان بيع هاتف مستعمل بحالة جيدة', 'daily', 'write'],
  ['وجدلي وصف منتج لعطر رجالي', 'daily', 'write'],
  ['اكتب دعوة لحفل زفاف أخي يوم الجمعة', 'daily', 'write'],
  ['حضر جدول يومي للمذاكرة ساعتين', 'daily', 'write'],
];
for (const [q, kind, skill] of cases) {
  const r = api.readyIntent(q);
  ok(r && r.kind === kind && r.complete, 'kind ' + kind + ': ' + q + ' ' + JSON.stringify(r));
  eq(api.resolveSkill(q), skill, 'skill: ' + q);
  eq(api.intentRoute(skill, q).tier, 'complex', 'strong tier: ' + q);
  ok(api.genParams(skill, q, false, false).max_tokens >=
     (kind === 'daily' ? 1000 : 1600), 'room, no cut: ' + q);
  if (kind !== 'consult')
    ok(!api.needsSearch(q), 'document never searches: ' + q);
  const c = api.readyContract(r, 'ar');
  ok(/بلا قائمة أسئلة/.test(c) && /ممنوع اختراع بريد/.test(c) &&
     /\[\u2026\]/.test(c), 'contract: ' + q);
}
/* Full CV: every section named in the contract, copy/download ready */
const cvC = api.readyContract(api.readyIntent(OWNER_CV), 'ar');
for (const sec of ['الملخص المهني', 'الخبرة العملية', 'التعليم', 'المهارات',
    'اللغات', 'الشهادات', 'المشاريع', 'للنسخ والتنزيل'])
  ok(cvC.includes(sec), 'CV section: ' + sec);

/* One essential gap -> one short question, never interrogation */
for (const [q, missing] of [['اكتب رسالة', 'purpose'],
    ['حضرلي طلب', 'purpose'], ['استشارة', 'topic']]) {
  const r = api.readyIntent(q);
  ok(r && !r.complete && r.missing === missing, 'missing: ' + q);
  ok(api.readyQuestion(r, 'ar').length <= 30, 'one short question: ' + q);
}
/* Not deliverables: listings search, translate/summarize objects */
for (const q of ['وجدلي وظائف في الجزائر', 'عروض عمل للشباب',
    'ترجم كلمة سيرة ذاتية', 'لخص هذا الطلب الخطي']) {
  ok(!api.readyIntent(q), 'not ready: ' + q);
}
ok(api.needsSearch('وجدلي وظائف في الجزائر'), 'listings still search');

/* Follow-up improves the same CV with its facts */
const hist = [
  { role: 'user', content: OWNER_CV },
  { role: 'assistant', content: 'مرحبا حكيم' },
  { role: 'user', content: 'تحسينات' }];
const combined = api.readyFollowUp(hist);
ok(combined.includes('حكيم') && api.readyIntent(combined).kind === 'cv',
  'تحسينات inherits CV: ' + combined);

/* Quality gate: owner-screenshot shapes are bad, a real CV is good */
const bad = [
  'أهلاً حكيم! يسعدني مساعدتك. لكن قبل أن أبدأ، أحتاج منك بعض المعلومات الأساسية. أرجو أن تزودني بالتفاصيل التالية: ما هي اللغة البرمجية المفضلة لديك؟ هل لديك خبرة في الويب؟',
  'حكيم\nمطور برامج\n075151111 حكيم@gmail.com\nملخص: مطور محترف مع 10 سنوات من الخبرة في تصميم وتطوير البرامج. حاصل على درجة جامعية في علوم الحاسوب. مهارات قوية في البرمجة والتحليل والتصميم. التعليم: درجة جامعية في علوم الحاسوب. الخبرة: 10 سنوات في تطوير البرامج. المهارات: برمجة وتحليل وتصميم وتطوير تطبيقات حديثة.',
  'سيرة قصيرة عامة بلا أقسام.',
];
for (const t of bad)
  ok(api.replyQualityBad(t, 'fusha', { ready: 'cv', userText: OWNER_CV }),
    'bad CV rejected: ' + t.slice(0, 40));
const good = 'حكيم\nمطور برامج\nالهاتف: 075151111\nالبريد: […]\n\nالملخص المهني\nمطور برامج بخبرة 10 سنوات ودراسة جامعية في برمجة الحاسوب.\n\nالخبرة العملية\n- 10 سنوات في تطوير البرامج: […]\n\nالتعليم\n- دراسة جامعية في برمجة الحاسوب: […]\n\nالمهارات\n- تطوير البرامج وتحليلها\n\nاللغات\n- العربية\n- […]\n\nالشهادات والدورات\n- […]\n\nالمشاريع\n- […]';
ok(!api.replyQualityBad(good, 'fusha', { ready: 'cv', userText: OWNER_CV }),
  'good CV passes');
/* Given email/phone pass; invented ones fail */
ok(!api.replyQualityBad(good.replace('البريد: […]', 'البريد: hakim@mail.dz'),
  'fusha', { ready: 'cv', userText: OWNER_CV + ' hakim@mail.dz' }),
  'given email passes');

if (fails.length) { console.error('FAIL ' + fails.length + '/' + n);
  fails.forEach(f => console.error(' - ' + f)); process.exit(1); }
console.log('test_ready_batch OK ' + n + '/' + n);
