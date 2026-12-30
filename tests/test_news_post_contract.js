/* News/post contract (owner screenshots 30 Dec): mixed raw French
   headlines, no source/time/link, post explained instead of delivered.
   Rules apply to every answer when needed, not news only.
   Before: 3/7 probe (poster-about-that fetched no news, no translate
   instruction, no source/time format, no ready post). */
const fs = require('fs'), path = require('path'), assert = require('assert');
const root = path.join(__dirname, '..');
const w = fs.readFileSync(path.join(root, '_worker.js'), 'utf8');
function ex(a, b) { const i = w.indexOf(a), j = w.indexOf(b, i);
  assert(i >= 0 && j > i, 'extract ' + a); return w.slice(i, j); }

const RSS = '<rss><channel>' +
  '<item><title>Cheb El Hindi, figure emblématique du raï, n\'est plus</title>' +
  '<link>https://www.tsa-algerie.com/cheb-el-hindi/</link>' +
  '<pubDate>Wed, 30 Dec 2026 04:00:00 +0100</pubDate></item>' +
  '<item><title>Sans lien ni date</title></item>' +
  '</channel></rss>';
let cacheValue = { xml: RSS };

const api2 = new Function(
  'const placeIntent=()=>null, geocode=async()=>null,' +
  'searchPlaces=async()=>null;' +
  'let __cache={xml:' + JSON.stringify(RSS) + '};' +
  'const cachedJson=async()=>__cache;' +
  ex('function normalizeText', 'function dynamicPrompt') +
  ex('function dynamicPrompt', 'const SECURITY_HEADERS') +
  ex('function decodeEntities', '/*segment-start*/') +
  ';return { detectTools, toolContextOne, replyQualityBad,' +
  ' setCache: v => { __cache = v; } };')();

let n = 0; const fails = [];
function ok(c, label) { n++; if (!c) fails.push(label); }

(async () => {
  /* Routing: poster about that fetches real news first */
  ok(api2.detectTools('شوفلي آخر الأخبار في الجزائر').includes('news'),
    'news request');
  ok(api2.detectTools('وجدلي منشور حول ذالك نشرو الان').includes('news'),
    'poster about that fetches news');
  ok(api2.detectTools('دير منشور من آخر الأخبار').includes('news'),
    'poster from news');

  /* News contract: translate, source+time+link, direct, next step */
  const news = await api2.toolContextOne({}, 'آخر الأخبار في الجزائر', 'news', null, 'ar');
  ok(/عقد جواب الأخبار/.test(news), 'news contract present');
  ok(/ترجم كل عنوان/.test(news) && /ممنوع نسخ عنوان فرنسي خام/.test(news),
    'translate titles, no raw French');
  ok(/📌 المصدر: TSA Algérie/.test(news) && /🕒/.test(news) && /🔗/.test(news),
    'source time link format');
  ok(/بلا «حسناً»/.test(news), 'direct first, no filler');
  ok(/الخطوة التالية/.test(news), 'related next step');
  ok(/tsa-algerie\.com\/cheb-el-hindi/.test(news), 'real link in data');
  ok(!/Sans lien ni date/.test(news), 'item without link/date dropped');

  /* Post contract: one ready post, strong few icons, professional */
  const post = await api2.toolContextOne({},
    'وجدلي منشور حول ذالك نشرو الان', 'news', null, 'ar');
  ok(/عقد منشور الأخبار/.test(post), 'post contract present');
  ok(/🔴 آخر الأخبار في الجزائر/.test(post) && /📰/.test(post) &&
     /#الجزائر #أخبار/.test(post), 'ready post format with icons');
  ok(/بلا شرح عن المنشور/.test(post), 'no explanation about post');

  /* No source: admission, never invention */
  api2.setCache(null);
  const none = await api2.toolContextOne({}, 'آخر الأخبار', 'news', null, 'ar');
  ok(/اعترف بصراحة/.test(none) && /لا تخترع/.test(none),
    'no source = admission');

  /* Quality gate: owner-screenshot shapes are bad, good answer passes */
  const badFr = 'حسناً! شوفلي آخر الأخبار في الجزائر.\n' +
    '• Cheb El Hindi, figure emblématique du raï, n\'est plus.\n' +
    'يمكنك قراءة التفاصيل من خلال الروابط المرفقة.';
  ok(api2.replyQualityBad(badFr, 'fusha', { news: true }),
    'raw French headline rejected');
  const badPost = 'حسناً! هنا بعض الأفكار حول المنشور الذي يمكننا نشره الآن:\n' +
    'عنوان: آخر الأخبار في الجزائر\nالمضمون: نشير إلى أحداث مهمة حدثت.';
  ok(api2.replyQualityBad(badPost, 'fusha',
    { news: true, posterNews: true, readyResult: true }),
    'post explained instead of delivered rejected');
  const good = '🔴 آخر الأخبار في الجزائر\n\n' +
    '📰 وفاة الشاب الهندي، أحد رموز الراي\n' +
    'توفي الفنان الشاب الهندي، أحد أبرز رموز موسيقى الراي.\n\n' +
    '🕒 30 ديسمبر، 04:00 · 📌 المصدر: TSA Algérie\n' +
    '🔗 https://www.tsa-algerie.com/cheb-el-hindi/\n\n' +
    'الخطوة التالية: قل «دير منشور» لأحوّل خبراً واحداً إلى منشور جاهز.';
  ok(!api2.replyQualityBad(good, 'fusha', { news: true }),
    'good news answer passes');

  /* General rule for every answer when needed (owner follow-up) */
  ok(/كل جواب عند الحاجة/.test(w) && /لغة واحدة كاملة/.test(w) &&
     /نتيجة جاهزة لا شرح عنها/.test(w) &&
     /خبر أو حقيقة متغيرة بمصدر ووقت ورابط/.test(w) &&
     /نبرة تناسب المهمة/.test(w), 'general answer contract');

  /* Poster skill one source: worker prompt == skills.json prompt */
  const skills = JSON.parse(fs.readFileSync(
    path.join(root, 'skills.json'), 'utf8')).skills;
  const poster = skills.find(s => s.id === 'poster');
  ok(poster && /جاهز للنسخ مباشرة/.test(poster.prompt) &&
     w.includes(poster.prompt), 'poster prompt sync ready post');

  if (fails.length) {
    console.error('FAIL ' + fails.length + '/' + n + '\n' + fails.join('\n'));
    process.exit(1);
  }
  console.log('test_news_post_contract ' + n + '/' + n);
})().catch(e => { console.error(e); process.exit(1); });
