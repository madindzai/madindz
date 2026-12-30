/* Speed stage (owner 28 Dec 2026: «عيوب اشياء لا تهمنا اكواد مثقلتنا
   ضبط سرعة تحسينات رد سريع»). Fast reply first, measured not claimed:
   prompt payload trimmed without touching identity/dialect/anti-
   hallucination, simple chat skips enrichment hops, independent
   awaits run in parallel. Owner phone feels the speed = final judge. */
const fs = require('fs'), path = require('path'), assert = require('assert'), vm = require('vm');
const root = path.join(__dirname, '..'), read = f => fs.readFileSync(path.join(root, f), 'utf8');
const w = read('_worker.js');
let n = 0; const ok = (c, m) => { assert(c, m); n++; };

// Extract pure pieces and run them for real.
function grab(name) {
  const i = w.indexOf('const ' + name + ' =');
  assert(i >= 0, name + ' exists');
  return w.slice(i, w.indexOf(';\n', i) + 1).replace('const ' + name + ' =', 'globalThis.' + name + ' =');
}
function grabFn(name) {
  const i = w.indexOf('function ' + name + '(');
  assert(i >= 0, name + ' exists');
  let depth = 0;
  for (let j = w.indexOf('{', i); j < w.length; j++) {
    if (w[j] === '{') depth++;
    else if (w[j] === '}' && --depth === 0) return w.slice(i, j + 1);
  }
  throw new Error(name + ' unbalanced');
}
const ctx = vm.createContext({ console });
for (const name of ['MASTER_CORE', 'TRUTH_RULES', 'DIALECT_RULES', 'FORMAT_CONTRACT', 'SYSTEM', 'SKILLS', 'PERSONAS', 'DIALECT_GUIDE', 'DIALECT_NAMES', 'GEN'])
  vm.runInContext(grab(name), ctx);
vm.runInContext('const readyIntent=()=>null;', ctx);
for (const name of ['normalizeText', 'isSimpleChat', 'genParams'])
  vm.runInContext(grabFn(name), ctx);
const { SYSTEM, SKILLS, PERSONAS, DIALECT_GUIDE, DIALECT_NAMES, isSimpleChat, genParams } = ctx;

// Prompt budget: typical general/chat/dz system was 1,888 chars before
// this stage; identity + bans + anti-hallucination stay verbatim.
const dzLine = '\nلهجة المستخدم: ' + DIALECT_NAMES.dz +
  '. افهم كلماته المحلية وArabizi إن كتب بها، ولا تستعملها في جوابك. ' + DIALECT_GUIDE.dz;
const typical = SYSTEM.length + 1 + SKILLS.chat.length + 1 +
  PERSONAS.general.prompt.length + 38 + dzLine.length;
ok(typical <= 1850, 'typical system prompt <=1850 chars, got ' + typical);
ok(SYSTEM.includes('مساعد ذكاء اصطناعي جزائري'), 'identity intact');
ok(SYSTEM.includes('لا أعرف/غير مؤكد'), 'anti-hallucination intact in fusha');
ok(SYSTEM.includes('ممنوع الدارجة في جوابك نهائياً'), 'darija ban intact in SYSTEM');
ok(DIALECT_GUIDE.dz.includes('ممنوع الدارجة'), 'dz guide fusha-only');

// Simple chat: greetings/thanks/origin skip enrichment; real questions
// (memory recall, tools, search) never do.
for (const t of ['سلام', 'السلام عليكم', 'واش راك؟', 'شكرا بزاف', 'صحيت خويا',
  'انت من وين', 'شكون انت؟', '[النبرة: ودي]\nسلام', 'bonjour'])
  ok(isSimpleChat(t) === true, 'simple: ' + t);
for (const t of ['واش اسمي؟', 'واش هي عاصمة الجزائر؟', 'سلام، واش طقس اليوم؟',
  'اكتب إعلان قصير', 'شكرا، وزيد اشرحلي الفائدة المركبة بالتفصيل مع مثال',
  'وين كاين صيدلية قريبة؟', ''])
  ok(isSimpleChat(t) === false, 'not simple: ' + t);

// Generation caps: simple 160, short chat 280, normal chat 450.
ok(genParams('chat', 'سلام', false, true).max_tokens === 160, 'simple cap 160');
ok(genParams('chat', 'واش هي عاصمة الجزائر؟', false, false).max_tokens === 280, 'short chat cap 280');
ok(genParams('chat', 'x'.repeat(120), false, false).max_tokens === 450, 'chat cap 450');
ok(genParams('code', 'سلام', false, false).max_tokens === 1600, 'code cap 1600 full code');

// Wiring: simple skips memory+tools, pause check overlaps tools,
// guardSend parallel, memory cache put non-blocking.
ok(w.includes('const [memCtx, toolCtx, platformCtx] = simple ? ["", "", ""]'), 'simple skips enrichment');
ok(w.includes('if (await memoryPaused(env, body.deviceId)) return "";'),
  'pause check inside parallel memory branch');
ok(!w.includes('!(await memoryPaused(env, body.deviceId))'),
  'no serial pause await before enrichment');
ok(w.includes('const [withinLimit, verdict] = await Promise.all(['),
  'rate limit + Turnstile parallel');
ok(w.includes('ctx.waitUntil(put)'), 'memory cache put non-blocking');
ok(w.includes('const [genNs, genAll] = await Promise.all(['),
  'memory generations parallel');
ok((w.match(/resolveSkill\(askText\)/g) || []).length === 1,
  'skill resolved once, one path');
ok((w.match(/detectDomain\(workText\)/g) || []).length === 1,
  'domain detected once');

console.log('test_speed_fast_reply: ' + n + ' checks passed');
