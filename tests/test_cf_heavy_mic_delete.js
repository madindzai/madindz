/* Cloudflare hunt + heavy reply + mic start + delete-chat (owner
   2026-12-31: «الحس أي شيء وصلحو», reply still heavy, mic heavy at
   recording start, delete chat has a technical bug). */
const fs = require('fs'), path = require('path'), assert = require('assert');
const root = path.join(__dirname, '..'), read = f => fs.readFileSync(path.join(root, f), 'utf8');
let n = 0; const ok = (c, m) => { assert(c, m); n++; };
const w = read('_worker.js'), js = read('madindz.js'),
  extras = read('extras.js'), studio = read('studio/studio.js'),
  toml = read('wrangler.toml'), schema = read('schema.sql');

// Deployment map tells the live truth, cannot resurrect the sleeper.
ok(toml.includes('routes = []'), 'no worker route in map');
ok(!toml.includes('[triggers]') && !toml.includes('queues.consumers'),
  'no cron, no queue consumer in map');
ok(!toml.includes('madindz-poster'), 'no ghost poster project');
ok(toml.includes('Pages Production'), 'secrets live in Pages Production');
ok(!w.includes('POSTER_ORIGIN') && !w.includes('ROUTER_ENABLED'),
  'dead env names unused in code');

// D1 schema complete everywhere it is declared.
for (const t of ['devices', 'memories', 'messages', 'audit',
    'usage_daily', 'autopilot_control']) {
  ok(schema.includes('CREATE TABLE IF NOT EXISTS ' + t), 'schema.sql ' + t);
  ok(w.includes('CREATE TABLE IF NOT EXISTS ' + t), 'worker schema ' + t);
}
ok(!w.includes('"/api/chat", "/api/memory"'),
  'chat does not await D1 schema before replying');

// Heavy reply: short first-byte deadlines, no stacked queues.
ok(w.includes('const FIRST_BYTE_MS = { groq: 7000, gemini: 7000'),
  'provider first-byte deadlines short');
ok(w.includes('FIRST_BYTE_MS.openrouter'), 'openrouter deadline short');
ok(!w.includes('budget.cap(20000)') && !w.includes('budget.cap(15000)'),
  'no 15s/20s first-byte stacks left');
ok(!w.includes('triedOpenRouter = true;\n      try { stream = await openRouterChat'),
  'quality-first does not queue on OpenRouter before Workers');
ok(w.includes('firstUsefulGateReady(cleanText)') &&
   !w.includes('cleanLen >= 320'),
  'reply streams after first useful sentence gate, not 320');
ok(w.includes('attempt === 0 ? 4000 : 3000'),
  'Turnstile verify bounded 4s/3s');
ok(w.includes('if (!agentTools.includes("search_memory")) return "";') &&
   w.indexOf('search_memory")) return ""') <
   w.indexOf('await memoryPaused(env, body.deviceId)) return ""'),
  'ordinary chat skips KV pause hop');
ok(w.includes('liveSearchTavily') && w.includes('liveSearchGoogle') &&
   w.includes('2500'), 'search hedged, no 5s+5s stack');
ok(w.includes('cacheKeys') && w.includes('Promise.all(cacheKeys.map'),
  'exact/semantic cache KV gets parallel');

// Mic start: pointerdown, honest preparing, network backoff.
ok(js.includes("addEventListener('pointerdown'") && js.includes('micTap'),
  'mic starts on pointerdown');
ok(js.includes('نجهّز الميكروفون…') && js.includes('onaudiostart'),
  'preparing until audiostart, no lost first words silently');
ok(js.includes('netFails') && js.includes('Math.min(4000,500*netFails)'),
  'network error backoff, no restart hammering');
ok(js.includes('prewarmTurnstile()'), 'turnstile warmed at mic start');
ok(studio.includes('loadStockModule()') &&
   studio.includes('"pointerdown", "focus", "touchstart"'),
  'studio voice module preloaded on intent');
ok(studio.includes('requestIdleCallback'), 'studio voice module idle preload');
ok(studio.includes('نجهّز الميكروفون…'), 'studio instant preparing status');

// Delete chat: every copy, streaming stopped, hero restored, undo full.
ok(js.includes("snapKeys=[CHAT_KEY,'madindz-conversations-v1','madindz-active-conv']"),
  'delete snapshots every copy for undo');
ok(js.includes("c.id!==activeId"), 'active conversation removed from list');
ok(js.includes('if(busy&&abortCtl)abortCtl.abort();\nconversation=[]'),
  'streaming stopped before clear, no resurrection');
ok(js.includes("hero.style.display=''"), 'hero display restored');
ok(extras.includes('wasActive') &&
   extras.includes("localStorage.removeItem('madindz-real-chat-v1')"),
  'deleting active conversation clears current copy');

console.log('test_cf_heavy_mic_delete: ' + n + ' checks passed');
