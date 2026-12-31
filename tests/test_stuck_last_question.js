/* Owner 31 Dec: «آخر سؤال تبلوكا / جامي جواب / طول في اجابة» — deep
   follow-up held whole (contractHold) + up to 3 silent full retries =
   empty bubble for minutes. Also rice myth + Korean 추가 returned. */
const fs = require('fs'); let n = 0, f = 0;
const ok = (c, m) => { n++; if (!c) { f++; console.log('FAIL', m); } };
const w = fs.readFileSync('_worker.js', 'utf8');
const client = fs.readFileSync('madindz.js', 'utf8');
const seg = (a, b) => w.slice(w.indexOf(a), w.indexOf(b));
eval(seg('function normalizeText', '/* Expansion') +
  seg('function sanitizeReply', 'const SECURITY_HEADERS'));
expandIntent = () => null;
// Root wiring: deep follow-up no longer held whole; streams progressively.
ok(!/const contractHold = Boolean\(deepFollow\)/.test(w), 'deepFollow not contract-held');
ok(w.includes('madindz_status'), 'server status events');
ok(w.includes('gateOpts.deepFollow ? 1 : 3'), 'one retry max deepFollow');
ok(w.includes('budget.remaining() < 18000'), 'retry skipped when budget spent');
ok(client.includes('j.madindz_status'), 'client renders status, never blank');
ok(client.includes('مكاش نتيجة'), 'deep status text');
// Rice myth as advice rejected; negated correction passes.
const rice = '1. أوقف الهاتف ولا تشحنه، السلامة أولاً وافصل الكهرباء.\n' +
  '2. التجفيف العميق: ضع الهاتف في وعاء مليء بحبيبات الأرز الجاف لمدة 48 ساعة على الأقل، فالأرز يمتص الرطوبة من داخل الهاتف.\n' +
  '3. إن لم يعمل فاذهب إلى مختص صيانة، وإن اشتغل فانسخ بياناتك فوراً قبل أي استعمال آخر للهاتف.';
ok(replyQualityBad(rice, 'fusha', { maint: true }), 'rice advice rejected');
ok(!replyQualityBad(rice.replace('التجفيف العميق: ضع الهاتف في وعاء مليء بحبيبات الأرز الجاف لمدة 48 ساعة على الأقل، فالأرز يمتص الرطوبة من داخل الهاتف.',
  'لا تعتمد على الأرز، فهو خرافة؛ الهواء الجاف أو أكياس السيليكا أفضل والحرارة ممنوعة تماماً.'),
  'fusha', {}), 'rice correction passes');
// Korean contamination stripped by sanitizer, never reaches screen.
ok(!/[\\uAC00-\\uD7AF]/.test(sanitizeReply('قد يسبب ضرراً كهربائياً추가. لا تشحنه.', 'هاتف طاح في الماء')),
  'korean stripped');
// Prefix near-copy rejected before streaming; advancing opening passes.
const prev = 'أهلاً بك، آسف لأن هاتفك سقط في الماء. أطفئ الهاتف على الفور ثم أزل الغطاء والبطارية واستخدم مناشف ماصة.';
ok(replyQualityBad(prev.slice(0, 140), 'fusha',
  { deepFollow: true, prefix: true, prevAssistant: prev }), 'prefix copy rejected');
ok(!replyQualityBad('**ما تستبعده نتيجتك** فحصت البطارية والمكونات نظيفة، فالمشكل غالباً في دائرة الطاقة أو تآكل الموصلات، وهذه فحوص فاصلة مرتبة.',
  'fusha', { deepFollow: true, prefix: true, prevAssistant: prev }), 'advancing prefix streams');
console.log(`stuck_last_question ${n - f}/${n}`); process.exit(f ? 1 : 0);
