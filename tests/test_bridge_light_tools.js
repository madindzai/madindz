/* Bridge light tools (owner 28 Dec 2026): own light equivalent of
   Vercel AI SDK tool-loop + Zod structured output + Orama hybrid
   search — no heavy dependency ships. reply and bridge_command are
   separate; command schema-validated server AND client; internal UI
   automation only (open wing, fill draft); external never executed. */
const fs = require('fs'), path = require('path'), assert = require('assert'),
  vm = require('vm');
const root = path.join(__dirname, '..'),
  read = f => fs.readFileSync(path.join(root, f), 'utf8');
const w = read('_worker.js'), html = read('index.html'),
  js = read('madindz.js'), tech = read('tech.js');
let n = 0; const ok = (c, m) => { assert(c, m); n++; };

const ctx = { TextEncoder, btoa,
  EMBED_MODEL: 'EMBED',
  detectTools: () => [], needsSearch: () => false,
  autopilotPlan: () => ({ action: 'answer' }),
  aiRun: async () => ({ data: [[0.1]] }),
};
vm.runInNewContext(
  w.slice(w.indexOf('function normalizeText'), w.indexOf('const SKILLS')) +
  w.slice(w.indexOf('const MASTER_CORE'), w.indexOf('const SECURITY_HEADERS')) +
  w.slice(w.indexOf('// Agentic RAG'), w.indexOf('// Autopilot (owner')) +
  '\nthis.validateBridgeCommand=validateBridgeCommand;' +
  'this.bridgeCommandFor=bridgeCommandFor;' +
  'this.parseBridgeEnvelope=parseBridgeEnvelope;' +
  'this.encodeBridgeHeader=encodeBridgeHeader;' +
  'this.retrievePlatformKnowledge=retrievePlatformKnowledge;' +
  'this.sanitizeReply=sanitizeReply;', ctx);

// Schema gate: strict keys, caps, unknown/external rejected.
ok(ctx.validateBridgeCommand({ action: 'open_poster', title: 'إعلان' })
  .action === 'open_poster', 'valid poster command');
ok(ctx.validateBridgeCommand({ action: 'publish', target: 'fb' }) === null,
  'external publish never a bridge command');
ok(ctx.validateBridgeCommand({ action: 'send', target: 'x' }) === null,
  'external send rejected');
ok(ctx.validateBridgeCommand({ action: 'open_poster', evil: 1 }) === null,
  'extra key rejects whole command');
ok(ctx.validateBridgeCommand({ action: 'open_studio', prompt: 5 }) === null,
  'non-string field rejected');
ok(ctx.validateBridgeCommand({ action: 'open_studio',
  prompt: 'x'.repeat(900) }).prompt.length === 600, 'field capped');
ok(!/[<>]/.test(ctx.validateBridgeCommand(
  { action: 'open_poster', title: '<script>x</script>' }).title),
  'markup stripped from draft fields');
ok(ctx.validateBridgeCommand(null) === null &&
  ctx.validateBridgeCommand('open_poster') === null, 'non-object rejected');

// Planner: explicit imperative opens wing + fills draft; advice stays chat.
const poster = ctx.bridgeCommandFor('صمم إعلان «تخفيض الهواتف» لمحلي');
ok(poster.action === 'open_poster' && poster.title === 'تخفيض الهواتف' &&
  poster.description.includes('صمم'), 'poster draft filled from request');
ok(ctx.bridgeCommandFor('واش ندير باش نبيع أكثر؟') === null,
  'advice question opens nothing');
ok(ctx.bridgeCommandFor('جهز فيديو قصير لمنتجي').action === 'open_studio',
  'studio command');
ok(ctx.bridgeCommandFor('افتح تقني، الحاسوب بطيء').action === 'open_tech',
  'tech command');
ok(ctx.bridgeCommandFor('بوستر', { autopilot: true }).action ===
  'open_poster', 'autopilot draft opens poster');
ok(ctx.bridgeCommandFor('سلام') === null, 'greeting opens nothing');

// Structured envelope: reply shown, command validated, JSON never leaks.
const env1 = ctx.parseBridgeEnvelope(JSON.stringify({
  reply: 'المسودة جاهزة للمراجعة.',
  bridge_command: { action: 'open_poster', title: 'أ' } }));
ok(env1.reply.includes('جاهزة') &&
  env1.bridge_command.action === 'open_poster', 'envelope unwrapped');
ok(ctx.parseBridgeEnvelope('{"reply":"x","bridge_command":' +
  '{"action":"publish"}}').bridge_command === null,
  'envelope external command nulled');
ok(ctx.sanitizeReply('{"reply":"جواب نظيف","bridge_command":' +
  '{"action":"open_chat"}}', 'سؤال') === 'جواب نظيف',
  'sanitizer shows reply only, no JSON leak');
ok(ctx.parseBridgeEnvelope('نص عادي') === null, 'plain text untouched');

// Header transport round-trips Arabic.
const hdr = ctx.encodeBridgeHeader(poster);
const back = JSON.parse(Buffer.from(
  hdr.replace(/-/g, '+').replace(/_/g, '/'), 'base64').toString());
ok(back.title === 'تخفيض الهواتف', 'bridge header round-trips Arabic');
ok(ctx.encodeBridgeHeader(null) === 'none', 'no command header none');
ok(w.includes('"x-madindz-bridge": encodeBridgeHeader(bridgeCmd)'),
  'worker sends bridge header');
ok(w.includes('المسودة جاهزة للمراجعة والموافقة'), 'model told draft only, no publish claim');

// Hybrid search: typo/dialect query still finds the wing (trigram leg).
ok(ctx.retrievePlatformKnowledge('هل ينشر بوستر مباشرة؟')[0].id ===
  'poster', 'hybrid retrieval poster first');
ok(ctx.retrievePlatformKnowledge('ما هي عاصمة الجزائر؟').length === 0,
  'general question still untouched');

// No heavy dependency: own light code only.
ok(!/(?:import|require\()[^)]*(?:langchain|@ai-sdk|@orama|sqlite-vec|transformers)/i
  .test(w + js), 'no LangChain/Vercel/Orama/Transformers dependency');
ok(w.includes('own light equivalent'), 'light-equivalent documented');

// Client executor: re-validates, fills only empty draft, tech review-only.
ok(js.includes("x-madindz-bridge") && js.includes('runBridge'),
  'client reads bridge header');
ok(js.includes("openSheet('sheetPlatform')") &&
  js.includes("fill('posterCaption'"), 'client opens Poster, fills caption');
ok(js.includes("openSheet('sheetStudio')") &&
  js.includes("fill('studioQuote'"), 'client opens Studio, fills prompt');
ok(js.includes("'/tech'") && js.includes('encodeURIComponent(c.goal'),
  'client opens tech with goal');
ok(js.includes('!e.value'), 'never overwrites user draft');
ok(!/publish|send|pay/.test(js.slice(js.indexOf('runBridge'),
  js.indexOf('runBridge') + 900)), 'client executor has no external action');
ok(tech.includes("get('goal')") && !tech.includes('form.submit'),
  'tech goal prefilled for review, never auto-submitted');
ok(/\?v=[0-9a-f]{12}/.test(html), 'cache bump q');

console.log('BRIDGE_LIGHT_TOOLS_OK checks=' + n);
