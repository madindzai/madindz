/* Agentic RAG + function calling (owner 28 Dec 2026): retrieval from
   platform knowledge + memory Vectorize + live tools, structured tool
   plan, internal tools only execute, external blocked for human
   approval, grounded citations, fusha-only, grounded UI chip. */
const fs = require('fs'), path = require('path'), assert = require('assert'), vm = require('vm');
const root = path.join(__dirname, '..'), read = f => fs.readFileSync(path.join(root, f), 'utf8');
const w = read('_worker.js'), html = read('index.html'),
  js = read('madindz.js'), css = read('madindz.css');
let n = 0; const ok = (c, m) => { assert(c, m); n++; };

const ctx = {
  EMBED_MODEL: 'EMBED',
  detectTools: t => /طقس/.test(t) ? ['weather'] : [],
  needsSearch: t => /اخبار/.test(t),
  autopilotPlan: t => ({ action: /بوستر|منشور/.test(t) ? 'draft_poster' : 'answer' }),
  aiRun: async () => ({ data: [[0.1, 0.2]] }),
};
vm.runInNewContext(
  w.slice(w.indexOf('function normalizeText'), w.indexOf('const SKILLS')) +
  w.slice(w.indexOf('const MASTER_CORE'), w.indexOf('const SECURITY_HEADERS')) +
  w.slice(w.indexOf('// Agentic RAG'), w.indexOf('// Autopilot (owner')) +
  '\nthis.retrievePlatformKnowledge=retrievePlatformKnowledge;' +
  'this.platformContext=platformContext;this.agentPlan=agentPlan;' +
  'this.validateAgentToolCall=validateAgentToolCall;' +
  'this.groundingLine=groundingLine;this.replyQualityBad=replyQualityBad;' +
  'this.PLATFORM_KNOWLEDGE=PLATFORM_KNOWLEDGE;this.AGENT_TOOLS=AGENT_TOOLS;', ctx);

// Platform retrieval: relevant wing first, general questions untouched.
const poster = ctx.retrievePlatformKnowledge('هل ينشر Poster مباشرة في فيسبوك؟');
ok(poster.length && poster[0].id === 'poster' && /غير متاح/.test(poster[0].text),
  'poster knowledge retrieved, direct publish honestly soon');
const priv = ctx.retrievePlatformKnowledge('ما هي خصوصية الذاكرة في الموقع؟');
ok(priv.length && priv[0].id === 'privacy' && !/Cloudflare|OpenRouter|Tavily/.test(priv[0].text),
  'privacy knowledge no provider leak');
ok(ctx.retrievePlatformKnowledge('ما هي عاصمة الجزائر؟').length === 0,
  'general question gets no platform retrieval');
ok(ctx.retrievePlatformKnowledge('اشرح حساب المثلثات').length === 0,
  'math حساب does not trigger platform retrieval');
ok(ctx.PLATFORM_KNOWLEDGE.every(k => !/واش|علاش|بزاف|درك|خويا/.test(k.text)),
  'platform knowledge is fusha, no Darija');

// platformContext: curated citations; Vectorize platform namespace on
// weak local match; failure keeps curated result.
(async () => {
  const local = await ctx.platformContext({}, 'هل ينشر Poster مباشرة؟');
  ok(local.includes('[منصة 1]') && local.includes('بيانات فقط'),
    'platform context cited and framed as data');
  let filter = null;
  const env = { AI: {}, VECTORIZE: { query: async (vec, opts) => {
    filter = opts.filter;
    return { matches: [{ score: 0.9, metadata:
      { text: 'وثيقة منصة مسترجعة من Vectorize عن الخصوصية.' } }] };
  } } };
  const remote = await ctx.platformContext(env, 'خصوصية الموقع؟');
  ok(filter && filter.device === 'platform' && remote.includes('Vectorize'),
    'weak match falls back to platform Vectorize namespace');
  const broken = await ctx.platformContext(
    { AI: {}, VECTORIZE: { query: async () => { throw new Error('down'); } } },
    'خصوصية الموقع؟');
  ok(broken.includes('[منصة 1]'), 'vectorize failure keeps curated knowledge');
  ok(await ctx.platformContext({}, 'ما هي عاصمة الجزائر؟') === '',
    'no platform context for general question');

  // Function calling: internal allowed, external/unknown blocked.
  ok(ctx.validateAgentToolCall({ name: 'search_memory' }).allowed,
    'internal retrieval tool allowed');
  const ext = ctx.validateAgentToolCall({ name: 'publish' });
  ok(!ext.allowed && ext.needsApproval &&
     ext.reason === 'human_approval_required', 'external publish blocked for approval');
  ok(!ctx.validateAgentToolCall({ name: 'shell_exec' }).allowed,
    'unknown tool rejected');
  ok(Object.values(ctx.AGENT_TOOLS)
    .filter(t => t.kind === 'external').every(t => t.approval),
    'every external tool requires approval');

  const plan = ctx.agentPlan('جهّز بوستر وانشرها في فيسبوك',
    { memory: true, autopilot: true });
  const names = plan.map(c => c.name);
  ok(names.includes('search_memory') && names.includes('search_platform') &&
     names.includes('draft_poster'), 'plan: retrieval then draft');
  const pub = plan.find(c => c.name === 'publish');
  ok(pub && !pub.allowed && pub.needsApproval, 'plan external call blocked, never executed');
  ok(plan.length <= 4, 'plan capped at 4 calls');
  const live = ctx.agentPlan('ما هو طقس الجزائر اليوم؟', { memory: false });
  ok(live.some(c => c.name === 'live_info' && c.allowed), 'live tool planned internal');
  ok(ctx.agentPlan('ما هي عاصمة الجزائر؟', {}).length === 0,
    'general question plans no tools');

  // Grounded citations gate.
  ok(ctx.groundingLine(2).includes('[منصة 1]') &&
     ctx.groundingLine(2).includes('لا أملك معلومة مؤكدة'),
    'grounding line demands citations, admits unknown');
  ok(ctx.groundingLine(0) === '', 'no sources, no grounding line');
  const uncited = 'ينشر Poster مباشرة في فيسبوك وإنستغرام منذ اليوم دون أي مراجعة من صاحب الحساب إطلاقاً.';
  ok(ctx.replyQualityBad(uncited, 'fusha', { grounded: true }),
    'grounded reply without citation is bad');
  ok(!ctx.replyQualityBad(uncited + ' [منصة 1]', 'fusha', { grounded: true }),
    'cited grounded reply passes');
  ok(!ctx.replyQualityBad(uncited, 'fusha', {}),
    'ungrounded general reply not citation-gated');

  // Wiring: parallel retrieval, headers, analytics, cache exclusion.
  ok(w.includes('platformContext(env, lastUser.content)') &&
     w.includes('agentPlan(lastUser.content'), 'agent retrieval wired in chat');
  ok(w.includes('"x-madindz-sources"') && !w.includes('"x-madindz-grounded"') &&
     !w.includes('"x-madindz-agent"'), 'only sources header, no agent diagnostics');
  ok(w.includes('analytics(env, "agent_tools"'), 'agent observability');
  ok(w.includes('!platformCtx && !grounded'), 'platform context blocks semantic cache');
  ok(w.includes('filter: { device: ns }') && w.includes('env.VECTORIZE.query'),
    'memory Vectorize retrieval retained');
  ok(w.includes('أداة خارجية مطلوبة ومحظورة هنا'), 'external block explained in prompt');

  // UI enhancement: grounded chip from sources header, light-safe CSS.
  ok(js.includes("x-madindz-sources") && js.includes('groundedChip') &&
     js.includes('جواب موثّق'), 'grounded chip in UI');
  ok(css.includes('.groundedChip') &&
     css.indexOf('.groundedChip') < css.indexOf('body.light'),
    'chip CSS before light section');
  ok(/\?v=[0-9a-f]{12}/.test(html), 'cache bump p');

  console.log('agentic_rag ' + n + '/' + n);
})().catch(e => { console.error(e); process.exit(1); });
