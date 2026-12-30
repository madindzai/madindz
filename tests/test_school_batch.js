/* School batch (owner 30 Dec): «وجدلي اختبارات/فروض/نموذج لأي درس أو
   فرض أو فصل أو سنة دراسية يحضرو كامل» + screenshot «درس سنة اول
   ثانوية فصل 1 2026» answered with a generic summary (no subject, no
   lesson, no exam). Measured before: most asks routed chat/fast/280
   tokens, searched nothing, teacher stole «حضر فرض…درس».
   Rule: enough detail -> complete ready result; missing subject/level
   -> ONE short question, never a generic summary. No bac marketing. */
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
  ex('const CITY_STOP', 'async function geocode') +
  ex('const PLACE_ACTIVITY', 'const PLACE_TYPE_AR') +
  ex('function decodeEntities', 'async function toolsContext') +
  ';return { schoolIntent, schoolQuestion, schoolContract,' +
  ' schoolFollowUp, needsSearch, searchQuery, wantsLinks, placeIntent,' +
  ' resolveSkill, replyQualityBad, genParams, intentRoute };')();
let n = 0; const fails = [];
function ok(c, label) { n++; if (!c) fails.push(label); }
function eq(got, want, label) { n++;
  if (got !== want) fails.push(label + ' -> ' + got + ' (want ' + want + ')'); }

/* Complete asks: subject+level (or named lesson) -> bac, strong, room */
for (const q of [
  'وجدلي فرض رياضيات سنة رابعة متوسط الفصل الأول مع الحل',
  'حضرلي اختبار علوم طبيعية ثالثة ثانوي الفصل الثاني',
  'اعطيني نموذج فرض فرنسية أولى متوسط',
  'نحب فروض فيزياء ثانية ثانوي شعبة علوم تجريبية',
  'وجدلي اختبارات لغة عربية سنة خامسة ابتدائي الفصل الثالث',
  'حضر نموذج اختبار تاريخ وجغرافيا رابعة متوسط 2025',
  'اعطيني فرض محروس رياضيات أولى ثانوي جذع مشترك علوم',
  'وجدلي موضوع اختبار إنجليزية ثالثة متوسط مع التصحيح',
  'وجدلي نموذج امتحان فلسفة ثالثة ثانوي آداب',
  'اعطيني اختبار تربية إسلامية أولى متوسط',
  'حضر فرض رياضيات درس الدوال سنة ثانية ثانوي',
  'نموذج فرض علوم فيزيائية رابعة متوسط الفصل الأول بالحل',
  'وجدلي اختبار لغة فرنسية ثانية متوسط',
  'حضرلي تقويم تشخيصي رياضيات خامسة ابتدائي',
  'اعطيني تمارين وفرض في درس الكسور سنة خامسة',
  'حضر اختبار قصير في درس الاشتقاق',
  'وجدلي فرض إعلام آلي أولى ثانوي',
  'اعطيني نموذج اختبار تربية مدنية ثالثة متوسط',
  'حضرلي فرض محاسبة ثالثة ثانوي تسيير واقتصاد',
  'وجدلي اختبارات الفصل الثاني سنة أولى ابتدائي لغة عربية',
  'اشرح درس الدوال ثانية ثانوي',
  'اعطيني درس وتمرين في الكسور',
  'وجدلي فرض رياضيات رابعة متوسط بلا حل',
  'حضر نموذج اختبار رياضيات سنة رابعة متوسط الفصل الأول 2024 2025',
  'je veux un devoir de mathématiques 4ème année moyenne avec correction',
  'find me a math test for grade 9 with answers',
  'وجدلي اختبارات سنة ثالثة ثانوي رياضيات شعبة علوم تجريبية الفصل الأول مع الحل',
  'وجدلي دروس سنة رابعة متوسط الفصل الأول رياضيات',
  'حضرلي فروض الفصل الأول كاملة سنة ثانية ابتدائي',
  'وجدلي فرض رياضيات خامسة ابتدائي الفصل الأول مع الحل',
  'حضر درس علوم طبيعية ثانية متوسط الفصل الثاني',
  'نموذج اختبار فيزياء ثالثة ثانوي مع التصحيح',
  'حضر محاضرة قانون دستوري سنة أولى جامعة',
  'وجدلي بحث جامعي في الاقتصاد سنة ثانية جامعة',
  'اعطيني مذكرة تخرج في الإعلام الآلي',
  'حضر فرض محاسبة سنة ثالثة جامعة مع الحل',
  'وجدلي فروض واختبارات سنة دراسية كاملة رابعة متوسط',
]) {
  const sc = api.schoolIntent(q);
  ok(sc && sc.complete, 'complete: ' + q + ' ' + JSON.stringify(sc));
  eq(api.resolveSkill(q), 'bac', 'skill bac: ' + q);
  eq(api.intentRoute('bac', q).tier, 'complex', 'strong tier: ' + q);
  ok(api.genParams('bac', q, false, false).max_tokens >= 1800,
    'room for exam+correction: ' + q);
  ok(!api.placeIntent(q), 'not a place: ' + q);
}

/* Find asks search + owe links; prepare asks generate, no search */
for (const q of [
  'وجدلي فرض رياضيات سنة رابعة متوسط الفصل الأول مع الحل',
  'وجدلي مواضيع اختبارات رياضيات مع الحلول PDF',
  'حضر نموذج اختبار تاريخ وجغرافيا رابعة متوسط 2025',
  'find me a math test for grade 9 with answers',
]) {
  ok(api.needsSearch(q), 'search: ' + q);
  ok(api.wantsLinks(q), 'links owed: ' + q);
}
for (const q of [
  'حضرلي اختبار علوم طبيعية ثالثة ثانوي الفصل الثاني',
  'اعطيني نموذج فرض فرنسية أولى متوسط',
  'اشرح درس الدوال ثانية ثانوي',
]) ok(!api.needsSearch(q), 'generate, no search: ' + q);
ok(api.searchQuery('وجدلي فرض رياضيات رابعة متوسط').includes('الجزائر'),
  'school query shaped');

/* Missing detail: ONE short question, never a generic summary */
const missingCases = [
  ['درس سنة اول ثانوية فصل 1 2026', ['subject'], 'في أي مادة؟'],
  ['درس سنة أولى ثانوي الفصل الأول', ['subject'], 'في أي مادة؟'],
  ['وجدلي درس سنة أولى ثانوي فصل 1', ['subject'], 'في أي مادة؟'],
  ['حضرلي دروس الفصل الأول أولى ثانوي', ['subject'], 'في أي مادة؟'],
  ['وجدلي فروض رياضيات', ['level'], 'لأي سنة؟'],
  ['حضرلي اختبار', ['subject', 'level'], 'في أي مادة ولأي سنة؟'],
  ['اعطيني نموذج فرض', ['subject', 'level'], 'في أي مادة ولأي سنة؟'],
  ['وجدلي اختبارات فروض او نموذج لاي درس او فرض او فصل وعام او سنة دراسية يحضرو كامل',
    ['level'], 'لأي سنة؟'],
];
for (const [q, missing, question] of missingCases) {
  const sc = api.schoolIntent(q);
  ok(sc && !sc.complete, 'incomplete: ' + q);
  eq(JSON.stringify(sc.missing), JSON.stringify(missing), 'missing: ' + q);
  eq(api.schoolQuestion(sc, 'ar'), question, 'one question: ' + q);
  eq(api.resolveSkill(q), 'bac', 'still school skill: ' + q);
}

/* Answer to the one question completes the previous ask */
eq(api.schoolFollowUp([
  { role: 'user', content: 'درس سنة اول ثانوية فصل 1 2026' },
  { role: 'assistant', content: 'في أي مادة؟' },
  { role: 'user', content: 'رياضيات' },
]), 'درس سنة اول ثانوية فصل 1 2026 رياضيات', 'subject follow-up');
ok(api.schoolIntent(api.schoolFollowUp([
  { role: 'user', content: 'وجدلي فروض رياضيات' },
  { role: 'assistant', content: 'لأي سنة؟' },
  { role: 'user', content: 'رابعة متوسط' },
])).complete, 'level follow-up completes');
eq(api.schoolFollowUp([
  { role: 'user', content: 'سلام' },
  { role: 'user', content: 'رياضيات' },
]), '', 'no school context, no follow-up');

/* Controls: object verbs and places never steal / are not stolen */
eq(api.resolveSkill('ترجم كلمة فرض للفرنسية'), 'translate', 'translate object');
eq(api.resolveSkill('لخص درس الحرب العالمية الثانية'), 'summarize', 'summarize object');
eq(api.resolveSkill('اكتب قصة عن تلميذ في الاختبار'), 'write', 'write object');
eq(api.schoolIntent('وجدلي أقرب مدرسة'), null, 'school building is not a lesson');
eq(api.resolveSkill('وجدلي أقرب مدرسة'), 'maps', 'nearest school is maps');
eq(api.resolveSkill('حضر مذكرة درس رياضيات للأستاذ رابعة متوسط'), 'teacher',
  'teacher memo stays teacher');
eq(api.resolveSkill('اشرح درس الفيزياء للتلاميذ'), 'teacher', 'for pupils is teacher');
ok(!api.needsSearch('ترجم كلمة فرض للفرنسية'), 'translate never searches');

/* Contract + quality gate: complete, correction separate, honest */
const exam = api.schoolIntent('وجدلي فرض رياضيات رابعة متوسط مع الحل');
ok(api.schoolContract(exam, 'ar').includes('تنقيط مجموعه 20'), 'exam contract scoring');
ok(api.schoolContract(exam, 'ar').includes('التصحيح'), 'exam contract correction');
ok(api.schoolContract(exam, 'ar').includes('لا تدّعِ أنه موضوع رسمي'),
  'exam contract honesty');
const noSol = api.schoolIntent('وجدلي فرض رياضيات رابعة متوسط بلا حل');
ok(noSol.noSolution && !noSol.solution, 'no-solution respected');
ok(api.schoolContract(noSol, 'ar').includes('بلا حل'), 'no-solution contract');
const lesson = api.schoolIntent('درس رياضيات سنة أولى ثانوي الفصل الأول');
ok(lesson.complete && lesson.kind === 'lesson', 'lesson with subject+level complete');
ok(api.schoolContract(lesson, 'ar').includes('أهداف'), 'lesson contract goals');
const generic = 'هذا ملخص عام عن دروس السنة الأولى ثانوي في الفصل الأول، ' +
  'حيث يتعلم التلاميذ أشياء كثيرة ومفيدة في مختلف المواد الدراسية المهمة.';
ok(api.replyQualityBad(generic, 'fusha',
  { school: true, schoolSolution: true, schoolKind: 'exam' }),
  'generic summary is bad');
const complete = 'فرض رياضيات — رابعة متوسط، الفصل الأول. المدة: ساعة. ' +
  'التمرين الأول (5 نقاط): احسب ما يلي مع إظهار الخطوات كاملة. ' +
  'التمرين الثاني (7 نقاط): حل المعادلة التالية وبرر كل خطوة. ' +
  'الوضعية الإدماجية (8 نقاط): اقرأ النص ثم أجب عن الأسئلة الثلاثة مع التعليل. ' +
  'يُمنع استعمال الآلة الحاسبة، وتُكتب الإجابات بخط واضح ومنظم على ورقة الإجابة. ' +
  'راجع حساباتك قبل التسليم، وانتبه إلى وحدات القياس وإشارات الأعداد النسبية. ' +
  'كل إجابة بلا تعليل لا تأخذ العلامة كاملة، والتنظيم وحسن العرض جزء من التقويم. ' +
  '\nالتصحيح: التمرين الأول حله كذا بخطواته، والثاني حله كذا، والوضعية حلها كذا.';
ok(!api.replyQualityBad(complete, 'fusha',
  { school: true, schoolSolution: true, schoolKind: 'exam' }),
  'complete exam+correction is good');
ok(api.replyQualityBad(complete.replace('التصحيح', 'النهاية'), 'fusha',
  { school: true, schoolSolution: true, schoolKind: 'exam' }),
  'missing correction is bad');

/* Wiring: deterministic question + contract + gate in chat */
ok(w.includes('schoolQuestion(school, uiLang)'), 'one question wired');
ok(w.includes('schoolContract(school, uiLang)'), 'contract wired');
ok(w.includes('...schoolOpts'), 'quality gate wired');
ok(w.includes('schoolFollowUp(cleaned)'), 'follow-up wired');
ok(!/بكالوريا بالفصحى|ميزة البكالوريا/.test(w), 'no bac marketing');

if (fails.length) { console.error('FAIL ' + fails.length + '/' + n);
  fails.forEach(f => console.error(' - ' + f)); process.exit(1); }
console.log('test_school_batch: ' + n + '/' + n);
