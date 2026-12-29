/* Backend strategies (owner 28 Dec 2026): dynamic small prompt, hidden
   think stripped, post sanitizer, intent routing, sliding window +
   summary, exact/semantic cache, prefix order, circuit breaker,
   observability. Fusha-only replies stay. Golden eval cases below. */
const fs = require('fs'), path = require('path'), assert = require('assert'), vm = require('vm');
const root = path.join(__dirname, '..'), read = f => fs.readFileSync(path.join(root, f), 'utf8');
const w = read('_worker.js'), html = read('index.html');
let n = 0; const ok = (c, m) => { assert(c, m); n++; };

const ctx = { TEXT_MODEL: 'TEXT70', FAST_MODEL: 'FAST8' };
vm.runInNewContext(
  w.slice(w.indexOf('function normalizeText'), w.indexOf('function detectSkillIntent')) +
  w.slice(w.indexOf('function wantsFusha'), w.indexOf('function detectDomain')) +
  w.slice(w.indexOf('const COMPLEXITY_THRESHOLD'), w.indexOf('const MASTER_CORE')) +
  w.slice(w.indexOf('const MASTER_CORE'), w.indexOf('const SECURITY_HEADERS')) +
  w.slice(w.indexOf('const SEMCACHE_V'), w.indexOf('// Autopilot')) +
  '\nthis.intentRoute=intentRoute;this.dynamicPrompt=dynamicPrompt;' +
  'this.sanitizeReply=sanitizeReply;this.historySummary=historySummary;' +
  'this.prepareHistory=prepareHistory;this.exactCacheKey=exactCacheKey;' +
  'this.semCacheKey=semCacheKey;this.pickModel=pickModel;this.SYSTEM=SYSTEM;', ctx);

// 1+4 Dynamic prompt + intent routing (golden eval).
const greet = ctx.intentRoute('chat', 'سلام');
ok(greet.intent === 'greeting' && greet.tier === 'fast' && greet.prompt === 'small', 'greeting fast small');
const gp = ctx.dynamicPrompt(greet, 'SKILL', 'PERSONA', 'dz');
ok(gp.length < 320 && gp.includes('الفصحى البسيطة فقط') && gp.includes('ممنوع الدارجة'), 'greeting prompt two lines fusha');
const ident = ctx.intentRoute('chat', 'واش دير انت؟');
ok(ident.intent === 'identity' && ident.prompt === 'small' && ident.tier === 'complex', 'identity small strong');
const amb = ctx.intentRoute('chat', 'تقني');
ok(amb.intent === 'ambiguous' && amb.tier === 'fast', 'ambiguous keyword fast');
ok(ctx.dynamicPrompt(amb, '', '', 'dz').includes('سؤالاً واحداً فقط'), 'ambiguous asks one question');
const write = ctx.intentRoute('chat', 'اكتب لي إعلاناً وحلّل السوق وقارن الأسعار');
ok(write.tier === 'complex' && write.think === true && write.prompt === 'full', 'write/analyze strong think');
ok(ctx.intentRoute('chat', 'ما هي عاصمة الجزائر؟').tier === 'complex', 'short factual stays 70b primary');
ok(ctx.pickModel('chat', 'سلام') === 'FAST8' && ctx.pickModel('chat', 'واش ندير باش نبيع أكثر؟') === 'TEXT70', 'pickModel follows route');
const full = ctx.dynamicPrompt(write, 'SKILLX', 'PERSONAX', 'dz');
ok(full.startsWith(ctx.SYSTEM) && full.indexOf('SKILLX') < full.indexOf('PERSONAX'), 'prefix order stable first');
ok(!full.includes('تاريخ اليوم'), 'dynamic date not in stable prefix');

// 2+3 Hidden think + sanitizer.
ok(ctx.sanitizeReply('<think>أفكر سراً</think>الجواب النهائي هنا.', '') === 'الجواب النهائي هنا.', 'think stripped');
ok(ctx.sanitizeReply('<think>ما زال يفكر', '') === '', 'unclosed think held');
ok(ctx.sanitizeReply('نص [ Refresh ] نظيف <b>مهم</b>.', '').includes('نظيف مهم.'), 'leaked token + html stripped');
ok(ctx.sanitizeReply('```\n[ Refresh ] <b>\n```', '').includes('[ Refresh ] <b>'), 'code fence preserved');
ok(!ctx.sanitizeReply('واش ندير باش نبيع أكثر؟\nابدأ بمنتج واحد واضح.', 'واش ندير باش نبيع أكثر؟').includes('واش ندير'), 'echo first line removed');
ok(ctx.sanitizeReply('ابدأ بمنتج واحد.\n\n\n\nثم قس النتيجة .', '').includes('النتيجة.'), 'spacing normalized');

// 5 Sliding window + summary.
const hist = [];
for (let i = 1; i <= 6; i++) { hist.push({ role: 'user', content: 'موضوع ' + i }); hist.push({ role: 'assistant', content: 'جواب ' + i }); }
ok(ctx.prepareHistory(hist, false).length === 6, 'last 3 pairs only');
const sum = ctx.historySummary(hist);
ok(sum.includes('موضوع 1') && sum.includes('موضوع 3') && !sum.includes('جواب'), 'older user topics summarized, no assistant poison');
ok(ctx.historySummary(hist.slice(-4)) === '', 'short history no summary');

// 6 Exact/semantic cache keys.
ok(ctx.exactCacheKey('من أنت؟') && ctx.exactCacheKey('كيفاش نستعمل الموقع؟'), 'exact repeated questions');
ok(!ctx.exactCacheKey('واش ندير باش نبيع أكثر؟'), 'advice not exact-cached');
ok(ctx.semCacheKey('كيف أزيد مبيعات متجري الصغير') === ctx.semCacheKey('متجري الصغير كيف أزيد مبيعات'), 'semantic token-set same key');
ok(!ctx.semCacheKey('ما هو سعر هاتفي اليوم'), 'personal/time never cached');
ok(w.includes('semcache:v3-fusha:'), 'cache v3 invalidates old');

// Wiring: cache in chat (not story-vision), breaker, observability, fusha.
const story = w.slice(w.indexOf('async function handleStoryVision'), w.indexOf('// MDZ_MULTIMODAL_PURE_START'));
ok(!story.includes('semHash') && !story.includes('semCacheKey'), 'story-vision free of misplaced cache block');
ok(w.includes('cacheStoreKey') && w.includes('"x-madindz-cache": kind + "-hit"'), 'cache lookup wired in chat');
ok(w.includes('providerCooldown.set("workers"') && w.includes('workers_cooling'), 'workers circuit breaker');
ok(w.includes('"x-madindz-intent": route.intent') && w.includes('analytics(env, "route_" + route.intent'), 'observability headers + analytics');
ok(w.includes('<think>...</think>') && w.includes('const cleanReply'), 'hidden think + sanitizer in stream');
ok(w.includes('historySummary(cleaned)') && w.includes('dynamicPrompt(route,'), 'summary + dynamic prompt wired');
ok(/\?v=[0-9a-f]{12}/.test(html), 'cache bump o');

console.log('backend_strategies ' + n + '/' + n);
