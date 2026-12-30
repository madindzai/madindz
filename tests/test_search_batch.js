/* Search batch (owner 30 Dec): high-demand search examples tried
   live first — games/Play Store links, prices, news, weather, jobs,
   products. Measured defects: most asks searched nothing, digital
   asks went to OSM maps, «التحميل» routed to medical via «حمي»,
   answers had no links and stray English (develop/reading) inside
   fusha. One organized root fix, proven here on the same examples. */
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
  ';return { needsSearch, searchQuery, wantsLinks, placeIntent,' +
  ' detectTools, resolveSkill, replyQualityBad, fixDialect };')();
let n = 0; const fails = [];
function ok(c, label) { n++; if (!c) fails.push(label); }
function eq(got, want, label) { n++;
  if (got !== want) fails.push(label + ' -> ' + got + ' (want ' + want + ')'); }

/* Search intent: the tried examples must search */
for (const q of [
  'أبحث عن أفضل العاب اندرويد وروابط play store',
  'حوسلي على أفضل ألعاب أندرويد مجانية وروابط التحميل',
  'اعطيني روابط تحميل أفضل التطبيقات',
  'شحال سعر هاتف سامسونج A55 في الجزائر؟',
  'واش هو ثمن الذهب اليوم؟',
  'أفضل هاتف تحت 5 ملاين في الجزائر 2026',
  'قارن بين آيفون 16 وسامسونج S25 واعطيني الأسعار',
  'آخر أخبار الجزائر اليوم',
  'واش صرا اليوم في وهران؟',
  'طقس الجزائر غداً',
  'كيفاش راح يكون الطقس في قسنطينة غدوة؟',
  'ابحث عن وظائف شاغرة في الجزائر',
  'كاين خدمة للشباب في وهران؟ عروض عمل',
  'عروض عمل في الجزائر 2026',
  'وين نشري لابتوب رخيص في الجزائر؟ روابط الشراء',
  'أفضل منتجات العناية بالبشرة وروابط شرائها',
  'ابحث عن سيارات للبيع في الجزائر وأسعارها',
  'رابط تحميل واتساب الرسمي',
  'اعطيني موقع التسجيل في مسابقة الأساتذة',
  'متى تبدأ التسجيلات الجامعية 2026؟',
  'نتائج البكالوريا 2026',
  'شكون ربح الماتش البارح؟',
  'سعر صرف اليورو اليوم في السوق السوداء',
  'أفضل أفلام 2026 وروابط المشاهدة',
  'أفضل تطبيق لتعلم الإنجليزية',
  'وين نلقى خدمة في الجزائر؟',
  'شحال يدير الدولار اليوم؟',
  'أحسن سيارة عائلية في 2026',
  'موعد مباراة الجزائر القادمة',
  'نتيجة مباراة مولودية الجزائر اليوم',
  'chercher les meilleures applications android avec liens',
  'best android games with play store links',
  "prix du dollar aujourd'hui en algérie",
  "offres d'emploi en algérie",
  'météo à Alger demain',
  'latest news in Algeria',
  'jobs in Algeria 2026',
  'weather in Algiers tomorrow',
]) ok(api.needsSearch(q), 'search: ' + q);

/* No-search controls: objects of translate/summarize/explain/write */
for (const q of [
  'اشرح التضخم ببساطة',
  'اكتب مقالا عن سنة 2026',
  'لخص هاد النص تاع البارح',
  'اكتب منشور عن ألعاب أندرويد',
  'ترجم كلمة سعر إلى الفرنسية',
  'درك راني مليح',
  'آخر مرة شفتك',
]) ok(!api.needsSearch(q), 'no search: ' + q);
/* Writing about the news still fetches real news first */
ok(api.needsSearch('اكتب منشور عن آخر الأخبار'), 'post about news searches');

/* Maps only for places, never digital/product/job asks */
for (const q of [
  'أبحث عن أفضل العاب اندرويد وروابط play store',
  'ابحث عن وظائف شاغرة في الجزائر',
  'وين نشري لابتوب رخيص في الجزائر؟ روابط الشراء',
  'أفضل منتجات العناية بالبشرة وروابط شرائها',
  'ابحث عن سيارات للبيع في الجزائر وأسعارها',
  'وين نلقى خدمة في الجزائر؟',
]) {
  eq(api.placeIntent(q), null, 'not a place: ' + q);
  ok(!api.detectTools(q).includes('osm'), 'no osm tool: ' + q);
}
ok(api.placeIntent('ابحث عن مطعم مليح في العاصمة'), 'restaurant is a place');
ok(api.detectTools('ابحث عن مطعم مليح في العاصمة').includes('osm'),
  'restaurant osm tool');
ok(api.placeIntent('ابحث عن عنوان مديرية التربية في سطيف'),
  'address ask is a place');
ok(api.detectTools('طقس الجزائر غداً').includes('weather'), 'weather tool');
ok(api.detectTools('آخر أخبار الجزائر اليوم').includes('news'), 'news tool');

/* «التحميل» is not fever: download asks never route to medical */
for (const q of [
  'حوسلي على أفضل ألعاب أندرويد مجانية وروابط التحميل',
  'اعطيني روابط تحميل أفضل التطبيقات',
  'رابط تحميل واتساب الرسمي',
]) ok(api.resolveSkill(q) !== 'medical', 'not medical: ' + q);
eq(api.resolveSkill('عندي حمى وصداع'), 'medical', 'real fever is medical');
eq(api.resolveSkill('عروض عمل في الجزائر 2026'), 'jobs', 'jobs plural');
eq(api.resolveSkill('ابحث عن وظائف شاغرة في الجزائر'), 'jobs', 'jobs search');

/* Query shaping + links intent */
ok(api.searchQuery('أفضل ألعاب أندرويد وروابط play store')
  .includes('site:play.google.com'), 'play store query shaped');
ok(api.searchQuery('عروض عمل').includes('الجزائر'), 'jobs query shaped');
ok(api.wantsLinks('اعطيني روابط تحميل أفضل التطبيقات'), 'wants links');
ok(!api.wantsLinks('شحال سعر الدولار؟'), 'price wants no links');

/* One complete language: stray English fixed, names untouched */
eq(api.fixDialect('تبني قرية وتdevelop جيشاً للهجوم على قرى أخرى.', 'fusha')
  .includes('develop'), false, 'develop leak fixed');
eq(api.fixDialect('تأكد دائماً منreading تقييمات المستخدمين وقراءة الوصف.', 'fusha')
  .includes('reading'), false, 'reading leak fixed');
ok(api.fixDialect('لعبة Free Fire مشهورة، رابطها https://play.google.com/store/apps/details?id=com.dts.freefireth', 'fusha')
  .includes('Free Fire'), 'game name untouched');
ok(api.fixDialect('رابطها https://example.com/download', 'fusha')
  .includes('https://example.com/download'), 'url untouched');
ok(api.replyQualityBad(
  'كلاش أوف كلانس لعبة استراتيجية حيث تبني قرية وتdevelop جيشاً للهجوم على قرى أخرى في كل مرة.',
  'fusha', {}), 'stray english is bad');
ok(!api.replyQualityBad(
  'كلاش أوف كلانس لعبة استراتيجية تبني فيها قرية وتطوّر جيشاً للهجوم على قرى أخرى، وهي على Play Store.',
  'fusha', {}), 'clean fusha with brand is good');

/* Links asked, links owed */
ok(api.replyQualityBad(
  'هذه أفضل الألعاب: ببجي موبايل وفورت نايت وروبلوكس، ويمكنك العثور عليها في متجر جوجل بلاي بسهولة كبيرة.',
  'fusha', { needsLinks: true }), 'no links is bad');
ok(!api.replyQualityBad(
  'هذه أفضل الألعاب: ببجي موبايل، رابطها https://play.google.com/store/apps/details?id=com.tencent.ig وهو الرابط الرسمي.',
  'fusha', { needsLinks: true }), 'real link is good');

/* Forums in every category: search + real links owed */
for (const q of [
  'وجدلي منتديات سيارات جزائرية',
  'منتديات طبخ وحلويات',
  'أفضل منتديات تقنية وهواتف',
  'روابط منتديات رياضة وكرة قدم',
  'منتديات دراسة وفروض للطلبة',
  'منتديات صحة وجمال للنساء',
  'منتديات ألعاب وقيمنق',
  'منتديات عقارات وكراء في الجزائر',
  'best car forums with links',
  'forums de cuisine algérienne',
]) {
  ok(api.needsSearch(q), 'forum search: ' + q);
  ok(api.wantsLinks(q), 'forum links owed: ' + q);
}
ok(api.searchQuery('منتديات طبخ وحلويات').includes('جزائرية'),
  'forum query shaped Algerian first');
ok(!api.needsSearch('ترجم كلمة منتدى'), 'translate forum word no search');

/* Wiring: contract + deterministic links guarantee in the stream */
ok(w.includes('عقد جواب البحث'), 'search answer contract wired');
ok(w.includes('ensureLinks'), 'links guarantee wired');
ok(w.includes('searchQuery(workText)'), 'shaped query wired');

if (fails.length) { console.error('FAIL ' + fails.length + '/' + n);
  fails.forEach(f => console.error(' - ' + f)); process.exit(1); }
console.log('test_search_batch: ' + n + '/' + n);
