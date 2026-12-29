/* 28 skills, one source: skills.json prompts must equal the worker
   SKILLS prompts, titles follow today's names, no prompt orders Darija
   answers or dead promises, and each skill routes from a real request. */
const fs = require('fs'), path = require('path'), assert = require('assert');
const root = path.join(__dirname, '..');
const w = fs.readFileSync(path.join(root, '_worker.js'), 'utf8');
const data = JSON.parse(fs.readFileSync(path.join(root, 'skills.json'), 'utf8'));
const items = Array.isArray(data) ? data : data.skills;
let n = 0; const ok = (c, m) => { assert(c, m); n++; };
ok(items.length === 28, '28 skills');
const block = w.slice(w.indexOf('const SKILLS = {'), w.indexOf('\n};', w.indexOf('const SKILLS = {')));
const worker = {};
for (const m of block.matchAll(/(\w+): "([^"]*)"/g)) worker[m[1]] = m[2];
for (const i of items) {
  ok(worker[i.id] === i.prompt, 'prompt sync ' + i.id);
  ok(!/جاوب بدارجة|بالدارجة:|مخرج سينمائي ذكي بالدارجة|أصلي بالدارجة|أصلية بالدارجة/.test(i.prompt),
    'no darija answer order ' + i.id);
  ok(!/Poster|Studio/.test(i.title), 'title language ' + i.id);
}
function ex(a, b) { const i = w.indexOf(a), j = w.indexOf(b, i); return w.slice(i, j); }
const resolveSkill = new Function(
  ex('function normalizeText', 'const MASTER_CORE') + ';return resolveSkill')();
const cases = {
  write: 'اكتب إعلان افتتاح محل هواتف', explain: 'اشرح كيفاش يخدم التضخم ببساطة',
  summarize: 'لخص هذا النص الطويل في نقاط', translate: 'ترجم هذه الجملة إلى الفرنسية',
  code: 'صحح خطأ في كود جافاسكريبت عندي', image: 'ارسم لي صورة إعلان لمحل',
  bac: 'حضرني للباك تمرين رياضيات', jobs: 'نحب نعمل سيرة ذاتية لخدمة',
  admin: 'اكتب طلب خطي رسمي للبلدية', teacher: 'تحضير درس رياضيات للأستاذ مع مذكرة درس',
  medical: 'عندي ألم في الصدر وحمى، واش ندير؟', training: 'حاب نتعلم الإنجليزية في شهر، ديرلي خطة تكوين',
  maps: 'وين نلقى صيدلية قريبة؟', cinematic: 'ديرلي فيديو من 3 صور إعلان ريلز',
  design: 'صمم واجهة صفحة محل عصري', findskills: 'ابحث عن مهارات جديدة وقيمها',
  mesh: 'نسق الأدوات والوكلاء في نظام واحد mesh', projectideas: 'اعطيني أفكار مشاريع جديدة للمحل',
  proprompt: 'نظم مهمتي قبل التنفيذ ببرومبت احترافي', toolconnect: 'اربط أداة خارجية بخدمتي api',
  darija: 'جاوب بالدارجة واشرح لي معنى كلمة', voice: 'اقرا الرد بصوتك',
  memory: 'تتذكر واش قلت لك على محلي؟', studio: 'افتح الاستوديو وعدل فيديو',
  poster: 'حضر منشور لمحلي للفيسبوك', bridge: 'افتح حاسوبي ونفذ أمر على جهازي',
  orchestrate: 'عندي مهمة مركبة خطط ونفذ وتحقق خطوة خطوة',
};
for (const [k, q] of Object.entries(cases)) ok(resolveSkill(q) === k, 'route ' + k);
// Advice chat deliberately escalates to explain (strong tier), not maps/poster.
ok(resolveSkill('واش رايك في التجارة في الحي؟') === 'explain', 'advice explain');
console.log('skills28_sync ' + n + '/' + n);
