/* Owner 31 Dec: pasted professional prompt «اختبار من الملفات المرفقة»
   as a REAL example applying to everything similar after it, without
   errors. Before: pasted prompt -> school question «في أي مادة؟»;
   unlabelled 6000-char file cut inside 8000-char message; unread
   PDF/Word could be invented from; image lesson -> generic describe. */
const fs = require('fs'); let n = 0, f = 0;
const ok = (c, m) => { n++; if (!c) { f++; console.log('FAIL', m); } };
const w = fs.readFileSync('_worker.js', 'utf8');
const client = fs.readFileSync('madindz.js', 'utf8');
const seg = (a, b) => w.slice(w.indexOf(a), w.indexOf(b));
eval(seg('function normalizeText', '/* Expansion') +
  seg('function sanitizeReply', 'const SECURITY_HEADERS') +
  seg('// MDZ_MULTIMODAL_PURE_START', '// MDZ_MULTIMODAL_PURE_END'));
expandIntent = () => null;

const pasted = 'برومبت احترافي لإنشاء اختبار من الملفات المرفقة\n' +
  'أنت خبير تربوي. المهمة: أنشئ اختباراً احترافياً اعتماداً حصرياً على محتوى الملفات المرفقة، دون أي معلومات خارجية.\n' +
  'بيانات الاختبار: المادة: [اسم المادة] الصف/المستوى: [المستوى الدراسي] عدد الأسئلة: [مثلاً 20] درجة الصعوبة: [متدرج]\n' +
  'أنواع الأسئلة: اختيار من متعدد، صح أو خطأ، أكمل الفراغ، أسئلة قصيرة، أسئلة مقالية، مطابقة\n' +
  'شروط إلزامية: 1. جميع الأسئلة من الملفات فقط. 10. أرفق مفتاح الإجابة في نهاية الاختبار.';
// Pasted prompt alone: recognised, count/types parsed, NOT complete
// (no attachment yet) -> honest ask, never school question/invention.
let at = attachTestIntent(pasted, false);
ok(at && at.count === 20, 'pasted prompt count 20');
ok(at && at.types.length === 6, 'pasted prompt 6 types');
ok(at && !at.complete, 'no attachment = not complete');
ok(attachTestQuestion('ar', at).includes('أرسل الدرس أولاً'), 'honest ask ar');
ok(attachTestQuestion('fr', at).includes('Envoie'), 'honest ask fr');
ok(attachTestQuestion('en', at).includes('Send the lesson'), 'honest ask en');
// With readable attachment content: complete, contract exclusive.
const lesson = '\n<untrusted-attachment name="درس الماء.txt">\n' +
  'دورة الماء: يتبخر الماء من البحار بفعل حرارة الشمس، ثم يتكاثف بخار الماء في طبقات الجو العليا مكوّناً السحب، ثم يهطل على شكل أمطار أو ثلوج، ويتجمع في الأنهار والمياه الجوفية. النتح هو خروج الماء من أوراق النبات. '.repeat(3) +
  '\n</untrusted-attachment>';
at = attachTestIntent(pasted + lesson, false);
ok(at && at.complete && at.files === 1, 'attachment completes');
const contract = attachTestContract('ar', at);
ok(contract.includes('المصدر الوحيد هو محتوى المرفقات'), 'exclusive source');
ok(contract.includes('عدد الأسئلة 20 بالضبط'), 'exact count');
ok(contract.includes('مفتاح الإجابة'), 'answer key');
ok(contract.includes('الاسم:'), 'print header');
ok(contract.includes('مجموعها 20'), 'marking /20');
ok(contract.includes('لا تكفِ') || contract.includes('لم يكفِ'), 'insufficiency rule');
ok(contract.includes('أربعة بدائل'), 'MCQ 4 alternatives');
// Ordinary asks in Darija/fr/en.
at = attachTestIntent('حضرلي اختبار 10 أسئلة من هذا الدرس المرفق' + lesson, false);
ok(at && at.complete && at.count === 10, 'darija ask count 10');
at = attachTestIntent('اختبار من الصورة المرفقة', true);
ok(at && at.complete, 'image lesson complete');
ok(multimodalMode('حضر اختبار من الصورة المرفقة', 1) === 'task', 'vision task mode');
// Unread file: never complete, honest unread ask.
at = attachTestIntent('حضر اختبار من الملفات المرفقة\n[مرفق محتواه ما تقراش هنا — قل ذلك بصراحة وما تخترعش محتواه]', false);
ok(at && !at.complete && at.unread, 'unread not complete');
ok(attachTestQuestion('ar', at).includes('لن أخترع'), 'unread honest');
// No theft: ordinary exam without attachment stays school; describing
// an attachment stays describe; explaining a prompt stays explain.
ok(!attachTestIntent('حضرلي فرض رياضيات رابعة متوسط', false), 'plain exam not stolen');
ok(!attachTestIntent('انظر إلى هذا المرفق وقل ما فيه', true), 'describe not stolen');
ok(!attachTestIntent('اشرح هذا البرومبت', false), 'explain prompt not stolen');
// Gate: header+key+numbered passes; missing key / placeholders fail.
const good = 'اختبار دورة الماء\nالاسم: […] | القسم: […] | التاريخ: […] | المدة: 45 دقيقة | العلامة: /20\n' +
  ['ما التبخر؟','ما التكاثف؟','كيف تتكون السحب؟','ما الهطل؟','أين يتجمع الماء؟','ما النتح؟','ما دور الشمس؟','ما المياه الجوفية؟','رتب مراحل الدورة.','قارن التبخر بالنتح.'].map((q,i)=>(i+1)+'. '+q+' (نقطتان)').join('\n') +
  '\nمفتاح الإجابة\n' + ['تحول الماء إلى بخار.','تحول البخار إلى قطرات.','بتكاثف البخار عالياً.','نزول المطر أو الثلج.','في الأنهار والجوف.','خروج الماء من الأوراق.','تسخين ماء البحار.','ماء تحت الأرض.','تبخر ثم تكاثف ثم هطل.','التبخر من المسطحات والنتح من النبات.'].map((q,i)=>(i+1)+'. '+q).join('\n');
const gateAt = { count: 10, noKey: false };
ok(!replyQualityBad(good, 'fusha', { attachTest: gateAt }), 'good test passes gate');
ok(replyQualityBad(good.replace('مفتاح الإجابة', 'النهاية'), 'fusha', { attachTest: gateAt }), 'missing key rejected');
ok(replyQualityBad(good.replace('الاسم: […]', '[اسم المادة]'), 'fusha', { attachTest: gateAt }), 'placeholder/no header rejected');
ok(!replyQualityBad(good.replace('مفتاح الإجابة', 'النهاية'), 'fusha', { attachTest: { count: 10, noKey: true } }), 'no-key honoured');
// Wiring: precedence, no search, progressive stream, vision tokens.
ok(w.includes('const attachTest = attachTestIntent(lastUser.content'), 'wired parser');
ok(w.includes('if (!attachTest && needsSearch(workText)'), 'no external search');
ok(!/contractHold =[^;]*attachTest/.test(w), 'not held whole (no stuck bubble)');
ok(w.includes('max_tokens: 2000, temperature: 0.2'), 'vision test tokens');
ok(w.includes('شرطاً مرقماً') || w.includes('شرط مرقم'), 'general pasted-task rule');
ok(client.includes('untrusted-attachment name='), 'client labels files');
ok(client.includes('18e3'), 'client balanced budget');
ok(client.includes("+q+att.extra).slice(0,20000)"), 'client keeps attachment');
console.log(`attach_test_prompt ${n - f}/${n}`); process.exit(f ? 1 : 0);
