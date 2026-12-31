/* Owner screenshots 31 Dec: phone in water -> generic paragraph with
   rice myth + «băng» contamination; «درتو لكن مكاش نتيجة» -> same;
   «جوابك نفس جواب» -> same again. Root: follow-up inheritance knew
   only exact «تحسينات/كمل»; tried/no-result fell to generic chat.
   Fix is universal: every domain, not maintenance only. */
const fs = require('fs'); let n = 0, f = 0;
const ok = (c, m) => { n++; if (!c) { f++; console.log('FAIL', m); } };
const w = fs.readFileSync('_worker.js', 'utf8');
const seg = (a, b) => w.slice(w.indexOf(a), w.indexOf(b));
eval(seg('function normalizeText', '/* Expansion') +
  seg('function sanitizeReply', 'const SECURITY_HEADERS'));
expandIntent = () => null;
const U = c => ({ role: 'user', content: c });
const A = c => ({ role: 'assistant', content: c });
// Owner chain exactly.
let d = deepFollowUp([U('سلام عليكم عندي مشكل هاتف طاح في الماء'),
  A('أطفئ الهاتف وضعه في الأرز'), U('درتو لكن مكاش نتيجة')]);
ok(d && d.combined.includes('طاح في الماء'), 'tried/no-result reattaches: ' + JSON.stringify(d));
d = deepFollowUp([U('سلام عليكم عندي مشكل هاتف طاح في الماء'),
  A('جواب عام'), U('درتو لكن مكاش نتيجة'), A('نفس الجواب العام'),
  U('جوابك نفس جواب')]);
ok(d && d.prev.includes('طاح في الماء'), 'same-answer skips signal to original ask');
// Every domain, not maintenance only.
ok(deepFollowUp([U('حضرلي درس رياضيات رابعة متوسط في الدوال'),
  A('درس'), U('ما فهمتش زيد شرح وعمق أكثر')]), 'school deepen');
ok(deepFollowUp([U('واش هي حقوق المستأجر كي يخرجو مول الدار'),
  A('حقوق'), U('جربت لكن مكاش نتيجة')]), 'law tried/no-result');
ok(deepFollowUp([U('عندي مشروع محل قهوة واش ندير في التسويق'),
  A('خطة'), U('مازال المشكل، فصل أكثر')]), 'business still-broken');
ok(deepFollowUp([U('اكتبلي كود بايثون يحسب المجموع'),
  A('كود'), U('جربتو ما خدمش')]), 'code tried/failed');
ok(!deepFollowUp([U('سلام'), A('سلام'), U('واش هي عاصمة اليابان')]),
  'new topic not a follow-up');
ok(!deepFollowUp([U('عندي مشكل هاتف طاح في الماء')]), 'single turn none');
// Depth contract shape, three languages.
const dc = depthContract('ar', true);
ok(dc.includes('ممنوع منعاً باتاً إعادة') && dc.includes('فحوص فاصلة') &&
   dc.includes('خرافات') && dc.includes('خطوة تالية واحدة حاسمة'),
  'ar depth+advance contract');
ok(depthContract('fr', true).includes('Ne répète JAMAIS'), 'fr advance');
ok(depthContract('en', false).includes('Depth contract'), 'en depth');
// Owner generic paragraph is now bad for maintenance.
const generic = 'أهلاً بك، آسف لأن هاتفك سقط في الماء. أطفئ الهاتف على الفور، ' +
  'ثم أزل الغطاء الخلفي والبطارية إن أمكن. استخدم مناشف ماصة لامتصاص الماء، ' +
  'ويمكنك وضع الهاتف في وعاء مليء بأرز băng لمدة 24-48 ساعة. تذكر أن تتجنب ' +
  'تشغيل الهاتف حتى بعد التجفيف لأن ذلك قد يسبب ضرراً كهربائياً. إذا استمرت ' +
  'المشكلة، قد تحتاج إلى مركز صيانة محترف. أتمنى لك التوفيق في إصلاح هاتفك.';
ok(replyQualityBad(generic, 'fusha', { maint: true }), 'owner generic maint rejected');
ok(replyQualityBad(generic.replace(' băng', ''), 'fusha', { maint: true }),
  'unstructured maint rejected even clean');
ok(replyQualityBad('ضع الهاتف في أرز băng وجففه جيداً ثم جرب تشغيله بعد يومين كاملين بهدوء تام.', 'fusha', {}),
  'latin-extended contamination rejected');
// Structured complete diagnosis passes.
const good = [
  '**الآن بأمان**', '1. أوقف الهاتف ولا تشحنه ولا تشغله للتجربة، فالسلامة أولاً وافصل أي مصدر كهرباء قريب.',
  '2. جفف الخارج بقطعة قماش ناعمة، وأخرج الشريحة والبطاقة إن أمكن دون فتح الجهاز بالقوة أبداً.',
  '**لماذا يتطور العطل**', 'الماء مع التيار يسبب تآكلاً في المسارات والموصلات، وقد يعمل الهاتف اليوم ثم يتعطل بعد أيام.',
  '**فحوص فاصلة**', '- إن ظهرت رطوبة في عدسة الكاميرا فالماء دخل الداخل، والخطوة هي مختص يفتح وينظف اللوحة.',
  '- إن لم تظهر رطوبة وبقي الشاشة سوداء فاحتمال البطارية أو دائرة الطاقة أكبر من احتمال الشاشة وحدها.',
  '- إن اهتز الهاتف عند محاولة واحدة حذرة بعد التجفيف فاللوحة حية جزئياً، وإن لم يهتز فلا تكرر المحاولة.',
  '**خرافة**', 'الأرز لا يسحب الماء من الداخل بفعالية، والهواء الجاف أو أكياس السيليكا أفضل، والحرارة ممنوعة.',
  '**التحقق والحد**', 'بعد التجفيف الكامل جرّب مرة واحدة: إن اشتغل فانسخ بياناتك فوراً قبل أي استعمال آخر.',
  'إن لم يشتغل أو ظهر انتفاخ أو حرارة فتوقف واذهب إلى مختص، لأن فتح اللوحة وتنظيف التآكل عمل ورشة.',
].join('\n');
ok(good.length > 600 && !replyQualityBad(good, 'fusha', { maint: true }),
  'structured diagnosis passes: ' + good.length);
// Deep follow-up gate: repeat of previous answer rejected, advance passes.
ok(replyQualityBad(generic, 'fusha',
  { deepFollow: true, prevAssistant: generic }), 'repeated follow-up rejected');
ok(!replyQualityBad(good, 'fusha',
  { deepFollow: true, prevAssistant: generic }), 'advancing follow-up passes');
// Wiring on the real path.
ok(w.includes('const deepFollow = deepFollowUp(cleaned)'), 'wired askText');
ok(w.includes('depthContract(uiLang, Boolean(deepFollow))'), 'wired contract');
ok(w.includes('deepFollow: Boolean(deepFollow)'), 'wired gate');
ok(w.includes('gen.max_tokens = Math.max(gen.max_tokens, 1600)'), 'follow tokens');
ok(w.includes('لا الاعتماد على الأرز'), 'rice myth in maint contract');
console.log(`deep_followup_all ${n - f}/${n}`); process.exit(f ? 1 : 0);
