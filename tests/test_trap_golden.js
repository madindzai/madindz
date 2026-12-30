/* Trap golden cases (owner 30 Dec): negation in every shape,
   deceptive nouns, two ordered requests, language mixing, quoted
   instructions as data, and vague orders that must ask one question.
   Routing measured 30/46 before the trap layer, 46/46 after. */
const fs = require('fs'), path = require('path'), assert = require('assert');
const root = path.join(__dirname, '..');
const w = fs.readFileSync(path.join(root, '_worker.js'), 'utf8');
function ex(a, b) { const i = w.indexOf(a), j = w.indexOf(b, i);
  assert(i >= 0 && j > i, 'extract ' + a); return w.slice(i, j); }
const api = new Function(
  ex('function normalizeText', 'function dynamicPrompt') +
  ';return { resolveSkill, intentRoute, compoundSteps }')();
let n = 0;
const cases = [
 ['بلا ما تلخص، ترجم برك','translate'],
 ['واش رايك في هذا المنشور؟','explain'],
 ['لخصو ومن بعد ترجمو','translate'],
 ['fais-moi résumé تاع هذا','summarize'],
 ['ما تلخصش، ترجم النص','translate'],
 ['ماشي تلخيص، ترجمة برك','translate'],
 ['بلا ترجمة، لخص برك','summarize'],
 ['sans résumer, traduis ce texte','translate'],
 ["don't summarize, just translate it",'translate'],
 ['لا تكتب منشور، اشرح لي الفكرة','explain'],
 ['ما نيش حاب منشور، حاب نفهم','explain'],
 ['بلا ما تشرح، اكتب الرد برك','write'],
 ['ne traduis pas, explique-moi','explain'],
 ['واش رايك في هذا الفيديو؟','explain'],
 ['شنو معنى كلمة منشور؟','explain'],
 ['قريت منشور على الصيدلية، واش رايك؟','explain'],
 ['هذا الكود واش يدير؟','explain'],
 ['علاش الاستوديو ما يخدمش؟','explain'],
 ['سمعت بلي الذاكرة تمسحت، صحيح؟','chat'],
 ['المنشور تاع البارح عجبني بزاف','chat'],
 ['صورة المرأة هذي واش فيها؟','chat'],
 ['ترجمو ومن بعد لخصو','summarize'],
 ['لخص النص واكتب منو إعلان','write'],
 ['اشرح الدرس ومن بعد دير تمرين','bac'],
 ['اكتب إعلان ومن بعد ترجمو للفرنسية','translate'],
 ['summarize then translate this','translate'],
 ['résume puis traduis ce texte','translate'],
 ['lakhes w men ba3d tarjem','translate'],
 ['صلح الكود واشرح وين كان الخطأ','code'],
 ['fais-moi un résumé تاع هاد المقال','summarize'],
 ['traduis هذي الجملة للفرنسية','translate'],
 ['explain لي هاد الكود','explain'],
 ['kteb li annonce بالفرنسية','write'],
 ['wach rayek f had el poster?','explain'],
 ['dir résumé ta3 had text','summarize'],
 ['please لخص هذا النص','summarize'],
 ['لخص هذا: "اكتب إعلان وترجم كل شيء"','summarize'],
 ['ترجم الجملة: لخص الدرس واشرحه','translate'],
 ['اشرح معنى: لا تترجم هذا النص','explain'],
 ['ما تكتبليش منشور، غير صحح الأخطاء','code'],
 ['Traduis pas, explique-moi','explain'],
 ['علاش هاذ القصة ما عجبتش الناس؟','explain'],
 ['احسبها لي غلطة وكمل','chat'],
 ['صححو ومن بعد ترجمو للفرنسية','translate'],
 ['فكرني غدوة، وقولي شحال 15% من 3200','chat'],
 ['دير لي un titre قصير لهاذ le texte','write'],
 ['summarize هاذي بالدارجة','summarize'],
 // positive controls: real orders still fire
 ['دير لي منشور لمحل هواتف','poster'],
 ['اكتب إعلان افتتاح محل','write'],
 ['وين نلقى صيدلية قريبة؟','maps'],
];
for (const [text, expected] of cases) {
  assert.strictEqual(api.resolveSkill(text), expected, text);
  n++;
}
// Vague orders ask one question; with history they continue.
for (const text of ['دير فيه حاجة','دير حاجة','صلحها','واش ندير فيه؟','بدلها','صاوبها','احذفها']) {
  const route = api.intentRoute(api.resolveSkill(text), text, { history: 1 });
  assert.strictEqual(route.intent, 'ambiguous', text);
  n++;
}
assert.notStrictEqual(
  api.intentRoute('chat', 'كمل', { history: 4 }).intent, 'ambiguous');
n++;
// Ordered compound keeps both steps, final result routes.
assert.deepStrictEqual(api.compoundSteps('لخصو ومن بعد ترجمو'),
  ['summarize', 'translate']);
assert.deepStrictEqual(api.compoundSteps('اكتب إعلان ومن بعد ترجمو'),
  ['write', 'translate']);
n += 2;
console.log('trap_golden ' + n + '/' + n);
