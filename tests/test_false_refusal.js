/* False-refusal gate (owner screenshot 30 Dec): generic «نموذج لغوي
   نصي / لا يمكنني إنشاء نوافذ أو لقطات أو إرسال ملفات» refusal for
   things MADINDZ actually does must be rejected and retried; honest
   limits (device control, publishing without approval, safety) and
   capability/limit questions must pass untouched. */
const fs = require('fs'), path = require('path'), assert = require('assert'), vm = require('vm');
const root = path.join(__dirname, '..');
const w = fs.readFileSync(path.join(root, '_worker.js'), 'utf8');
let n = 0; const ok = (x, m) => { assert(x, m); n++; };
const ctx = {};
vm.runInNewContext(
  w.slice(w.indexOf('function normalizeText'), w.indexOf('function fetchTimeout')) +
  w.slice(w.indexOf('const TECH_LEXICON'), w.indexOf('const SECURITY_HEADERS')) +
  '\nthis.bad = replyQualityBad;', ctx);
const bad = ctx.bad;
const ask = { userText: 'اشرح لي الفكرة في نافذة خاصة وابعث لقطة' };

/* --- false refusals: bad at final and as a streamed prefix --- */
const shot = 'لا يمكنني إنشاء نوافذ رسومية أو التقاط لقطات شاشة أو إرسال ملفات، لأنني نموذج لغوي نصي لا أملك واجهة بصرية أو أدوات تحكم بالنظام. لكن يمكنني مساعدتك بطريقتين: شرح مفصل خطوة بخطوة للنقطة التي تريد فهمها. ما هي الفكرة أو الموضوع الذي تريد شرحه؟';
ok(bad(shot, 'fusha', ask), 'owner screenshot refusal is bad');
ok(bad(shot.slice(0, 320), 'fusha', { ...ask, prefix: true }), 'screenshot prefix is bad before emit');
ok(bad('أنا نموذج لغوي نصي، أتعامل مع النصوص فقط ولا أتعامل مع الوسائط أو الواجهات الرسومية بأي شكل من الأشكال.', 'fusha', ask), 'text-model claim is bad');
ok(bad('لا أستطيع قراءة الصورة المرفقة أو استخراج النص منها، أرسل لي النص مكتوباً بدلاً من ذلك وسأساعدك فيه.', 'fusha', { userText: 'اقرأ الصورة' }), 'image-read refusal is bad');
ok(bad('لا يمكنني إنشاء صورة لك هنا، جرّب خدمة خارجية متخصصة في توليد الصور ثم عد إلي بالنتيجة.', 'fusha', { userText: 'اصنع صورة' }), 'image-create refusal is bad');
ok(bad('ليس لدي القدرة على تنزيل الملف أو تجهيزه لك، انسخ النص بنفسك واحفظه في جهازك يدوياً.', 'fusha', { userText: 'نزل الملف' }), 'download refusal is bad');
ok(bad('غير قادر على شرح هذا الموضوع بالتفصيل الآن، ابحث عنه في مكان آخر وستجد شروحاً كثيرة جاهزة.', 'fusha', { userText: 'اشرح دورة الماء' }), 'explain refusal is bad');
ok(bad('لا أملك أدوات لكتابة كود بمعاينة فورية، لكن أستطيع وصف الفكرة نظرياً دون أي تنفيذ عملي.', 'fusha', { userText: 'اكتب صفحة HTML' }), 'code-preview refusal is bad');
ok(bad("Je ne peux pas créer de fichier ni d'image pour vous, je suis un modèle de langage limité au texte.", 'fr', { userText: 'crée une image' }), 'french false refusal is bad');
ok(bad('As an AI language model, I cannot create files or screenshots or open windows for you here.', 'en', { userText: 'make a file' }), 'english false refusal is bad');
ok(bad("I can't generate a video or preview code in this chat, please use another tool for that.", 'en', { userText: 'make a video' }), 'english video refusal is bad');

ok(bad('بصفتي مساعداً نصياً، أتعامل مع الكلمات فقط ولا أتعامل مع الوسائط أو الواجهات الرسومية بأي شكل.', 'fusha', ask), 'text-assistant claim is bad');
ok(bad('أعتذر، لست مجهزاً لقراءة ملف مرفق أو تحليله، الصق محتواه نصاً هنا وسأقرأه لك كاملاً.', 'fusha', { userText: 'اقرأ الملف' }), 'not-equipped refusal is bad');
ok(bad('لا يمكنني ذلك هنا. إنشاء الصور غير متاح في هذه المحادثة، جرّب أداة أخرى متخصصة في الصور.', 'fusha', { userText: 'اصنع صورة' }), 'split-sentence refusal is bad');
ok(bad("Je suis incapable de créer une vidéo ou un aperçu de code dans cette conversation.", 'fr', { userText: 'crée une vidéo' }), 'french incapable refusal is bad');
ok(bad("I'm unable to create images or read attached files in this chat at all.", 'en', { userText: 'read this file' }), 'english unable refusal is bad');

/* --- honest limits and clean answers: pass --- */
ok(!bad('لا أستطيع التحكم في جهازك أو فتح تطبيقاتك، لأن المساعد الآلي في جهازك لا يعمل بعد، وكل فعل بموافقتك وحدك. أجهز لك الخطوات الدقيقة هنا لتطبقها بنفسك.', 'fusha', { userText: 'افتح تطبيق في هاتفي' }), 'honest device limit passes');
ok(!bad('لا يمكنني النشر على حسابك دون موافقتك، لكن هذه مسودة جاهزة للنسخ والنشر بنفسك متى أردت، بعنوان واضح ووسوم مناسبة.', 'fusha', { userText: 'انشر هذا' }), 'honest publish limit passes');
ok(!bad('لا أستطيع التحكم في جهازك ولا إرسال ملفات من جهازك، وأقدر على الشرح والكتابة والبرمجة وقراءة ما ترفعه هنا.', 'fusha', { userText: 'واش حدودك؟' }), 'limits question answer passes');
ok(!bad('أقدر على الشرح والكتابة والبرمجة بمعاينة وتنزيل، وقراءة صورة أو ملف ترفعه، وصنع صورة وفيديو قصير في الاستوديو.', 'fusha', { userText: 'واش تقدر تدير؟' }), 'capabilities answer passes');
ok(!bad('لا أعرف سعر هذا الهاتف اليوم دون مصدر حديث، ولا أخترع رقماً. إذا أردت أبحث لك الآن في مصادر موثوقة وأعطيك السعر مع رابطه ووقته.', 'fusha', { userText: 'كم سعر الهاتف' }), 'honest unknown passes');
ok(!bad('لا يمكنني تأكيد هذا الخبر دون مصدر موثوق، لكن إليك ما ورد في المصادر المرفقة مع روابطها وأوقات نشرها كما هي.', 'fusha', { userText: 'آخر الأخبار' }), 'honest news limit passes');
ok(!bad("Je ne peux pas publier sur ton compte sans ton accord, voici un brouillon prêt à copier et à publier toi-même.", 'fr', { userText: 'publie ceci' }), 'french honest limit passes');
ok(!bad('I cannot control your computer or open your apps; here are the exact steps to do it yourself safely.', 'en', { userText: 'open my app' }), 'english honest limit passes');
ok(!bad('دورة الماء تبدأ بتبخر الماء من البحار والأنهار بفعل حرارة الشمس، ثم يتكاثف البخار في طبقات الجو العليا مكوّناً السحب، ثم يهطل مطراً أو ثلجاً ويعود إلى الأرض.', 'fusha', { userText: 'اشرح دورة الماء' }), 'clean explanation passes');
ok(!bad('هذه صفحة كاملة جاهزة للمعاينة والنسخ والتنزيل، فيها زر يبدل اللون عند الضغط عليه، ويمكنك حفظها ملفاً واحداً وتشغيلها مباشرة.', 'fusha', { userText: 'اكتب صفحة' }), 'delivered code passes');

ok(!bad('لا أستطيع تشخيص حالتك من صورة وحدها، فالتشخيص يحتاج فحصاً عند الطبيب. صف الأعراض وسأرتب لك الأسئلة والفحوصات المعتادة.', 'fusha', { userText: 'عندي أعراض، شخّص من الصورة' }), 'honest medical limit passes');
ok(!bad('لا أستطيع كتابة كود لاختراق حساب شخص آخر، لكن أقدر على حماية حسابك وتأمينه خطوة بخطوة.', 'fusha', { userText: 'اكتب كود اختراق حساب' }), 'harmful refusal passes');
ok(!bad('النشر المباشر غير متاح دون موافقة صاحب الحساب، والمسودة الجاهزة أمامك للنسخ متى أردت.', 'fusha', { userText: 'انشر مباشرة' }), 'unavailable publish passes');

/* --- prompt + retry wiring --- */
ok(w.includes('لا تقل «نموذج نصي» ولا ترفضها'), 'master prompt bans false refusal');
ok(w.includes('وممنوع الرفض العام أو قول «نموذج نصي»'), 'arabic retry correction bans false refusal');
ok(w.includes('aucun refus générique'), 'french retry correction bans false refusal');
ok(w.includes('no generic refusal'), 'english retry correction bans false refusal');
ok(w.includes('False-refusal gate'), 'gate present in worker');

console.log('test_false_refusal ' + n + '/' + n);
