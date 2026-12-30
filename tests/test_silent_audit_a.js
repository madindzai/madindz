"use strict";
/* Silent-error audit A (server): one shared deadline budget + client
   abort, single-value memory replacement + cache bust, Gemini
   MAX_TOKENS truncation flag, honest memory-delete counts, skills
   self-heal by fingerprint at any age, client `language` honoured. */
const fs = require("fs"), assert = require("assert"), path = require("path");
const worker = fs.readFileSync(path.join(__dirname, "..", "_worker.js"), "utf8");
let n = 0; const ok = (c, m) => { assert(c, m); n++; };

function sliceFn(name, nextName) {
  let i = worker.indexOf("function " + name);
  assert(i >= 0, "missing " + name);
  if (worker.slice(Math.max(0, i - 6), i) === "async ") i -= 6;
  let j = worker.indexOf("function " + nextName, i + 10);
  assert(j > i, "missing next " + nextName);
  if (worker.slice(Math.max(0, j - 6), j) === "async ") j -= 6;
  return worker.slice(i, j);
}
function grabConst(re) {
  const m = worker.match(re); assert(m, "missing const " + re); return m[0];
}

/* ---- shared stubs / constants ---- */
global.FETCH_TIMEOUT_MS = 8000;
global.GATEWAY_ID = "madindz";
global.EMBED_MODEL = "@cf/baai/bge-m3";
global.MAX_BODY_SMALL = 65536;
global.MEM_CTX_PREFIX = "memctx:";
global.MEM_PAUSE_PREFIX = "mempause:";
global.SKILLS_KV_KEY = "skills:official";
global.SKILLS_BUNDLED_AT = "2026-12-30T01:44:54.000Z";
global.skillsHealAt = 0;
global.PERSONAS = { general: {} };
global.providerCooldown = new Map();
global.sha256 = async s => {
  const buf = await crypto.subtle.digest("SHA-256",
    new TextEncoder().encode(String(s)));
  return [...new Uint8Array(buf)].map(b =>
    b.toString(16).padStart(2, "0")).join("");
};
global.validDevice = id =>
  typeof id === "string" && /^[a-zA-Z0-9_-]{16,64}$/.test(id);
global.validWorkspace = ws => {
  if (ws === undefined || ws === null || ws === "") return "general";
  return (typeof ws === "string" &&
    /^[a-z0-9][a-z0-9_-]{0,31}$/.test(ws)) ? ws : null;
};
global.workspaceKey = (d, ws) =>
  (!ws || ws === "general") ? d : d + "__ws__" + ws;
global.analytics = () => {};
global.audit = () => {};
global.bumpUsage = () => {};
global.aiKind = () => "text";
global.neuronEstimate = () => 0;
global.aiErrorCategory = () => "other";
global.coolProvider = () => {};
global.providerReady = () => true;
global.providerModel = (env, pr, plan) =>
  (plan && pr.models[plan.task]) || pr.models[plan.tier] || pr.models.fast;
global.openRouterModels = () => ["m:free"];
global.openRouterPrefs = () => ({});
global.sameOrigin = () => true;
global.rateLimit = async () => true;
global.memoryPaused = async () => false;
let bumped = [];
global.bumpMemoryGeneration = async (env, ns) => { bumped.push(ns); };
let kvPuts = [];
global.kvPut = async (env, key, value) => { kvPuts.push([key, value]); };

for (const re of [/const CHAT_BUDGET_MS = \d+;/,
  /const SINGLE_VALUE_LABELS = new Set\(\[[^\]]+\]\);/s,
  /const SENSITIVE_RE = .*;/, /const NO_STORE_RE = .*;/,
  /const RATE_LIMIT_MESSAGES = \{[\s\S]*?\n\};/])
  (0, eval)(grabConst(re).replace(/^const (\w+)/, "global.$1"));
for (const [name, next] of [
  ["normalizeText", "fetchTimeout"],
  ["fetchTimeout", "isQuotaError"],
  ["makeDeadline", "raceBudget"],
  ["raceBudget", "clientLanguage"],
  ["clientLanguage", "isQuotaError"],
  ["json", "methodNotAllowed"],
  ["rateLimited", "assetCacheControl"],
  ["factLabel", "isSingleValueFact"],
  ["isSingleValueFact", "dedupeFacts"],
  ["dedupeFacts", "factIdSeed"],
  ["factIdSeed", "extractFacts"],
  ["extractFacts", "memoryContext"],
  ["memoryContext", "enqueueMemory"],
  ["processMemoryJobs", "needsSearch"],
  ["aiRun", "providerModel"],
  ["localSafeText", "localSafeStream"],
  ["geminiModels", "geminiInlineImage"],
  ["geminiPayload", "geminiTextFromChunk"],
  ["geminiTextFromChunk", "geminiNativeChat"],
  ["geminiNativeChat", "geminiNativeVision"],
  ["freeProviderChat", "freeProviderText"],
  ["openRouterChat", "readLimitedText"],
  ["readLimitedText", "readBody"],
  ["deleteVectors", "handleMemory"],
  ["handleMemory", "cleanup"],
  ["skillsFingerprint", "healSkills"],
  ["healSkills", "cleanSkills"],
  ["cleanSkills", "handleSkills"],
  ["canonicalJson", "featureFingerprint"],
]) (0, eval)(sliceFn(name, next));
global.FREE_MODEL_ALLOWLIST = { gemini: ["gemini-3.5-flash-lite",
  "gemini-3.6-flash", "gemini-3.1-flash-lite"] };
global.zeroDollarModel = (id, v, fb) =>
  (FREE_MODEL_ALLOWLIST[id] || []).includes(v) ? v : fb;
global.geminiModelName = v => (/^[a-z0-9][a-z0-9._-]{2,80}$/.test(v || "")
  ? v : null);

(async () => {
  /* ===== 1) one shared deadline budget + client abort ===== */
  ok(CHAT_BUDGET_MS >= 60000 && CHAT_BUDGET_MS <= 90000,
    "budget is about 75s");
  const b1 = makeDeadline(null, 5000);
  ok(b1.cap(120000) <= 5000 && b1.cap(120000) > 4000,
    "120s provider cap is cut to the shared budget");
  ok(b1.cap(100) === 100, "small cap unchanged");
  b1.dispose();

  const client = new AbortController();
  const b2 = makeDeadline({ signal: client.signal }, 60000);
  ok(!b2.aborted, "budget live before disconnect");
  client.abort();
  ok(b2.aborted, "client disconnect aborts the server budget");
  await assert.rejects(raceBudget(new Promise(() => {}), b2)); n++;
  b2.dispose();

  // fetchTimeout combines caller signal instead of replacing it
  let capturedSignal = null;
  const realFetch = global.fetch;
  global.fetch = async (url, opts) => {
    capturedSignal = opts.signal;
    return new Response("x");
  };
  const caller = new AbortController();
  await fetchTimeout("https://example.invalid", { signal: caller.signal },
    60000);
  ok(capturedSignal && !capturedSignal.aborted, "fetch signal live");
  caller.abort();
  ok(capturedSignal.aborted, "caller abort reaches the upstream fetch");
  global.fetch = realFetch;

  // Workers AI: aborted budget never starts a call; hung call is raced
  let aiCalls = 0;
  const envAi = { AI: { run: async () => { aiCalls++; return {}; } } };
  await assert.rejects(aiRun(envAi, "@cf/test-model", {}, { budget: b2 })); n++;
  ok(aiCalls === 0, "no Workers call after disconnect (no quota burn)");
  const bHung = makeDeadline(null, 30);
  const envHung = { AI: { run: () => { aiCalls++;
    return new Promise(() => {}); } } };
  await assert.rejects(aiRun(envHung, "@cf/test-model", {}, { budget: bHung })); n++;
  ok(aiCalls === 1, "hung Workers call raced, no direct retry on deadline");

  // free provider chain: aborted budget calls nobody; cap inside budget
  global.FIRST_BYTE_MS={groq:7000,gemini:7000,sambanova:8000,nvidia:8000,openrouter:9000};
global.FREE_PROVIDERS = [{ id: "groq", key: "GROQ_API_KEY",
    url: "https://example.invalid/chat", caps: ["text"],
    models: { fast: "m" } }];
  let fetchCalls = 0, fetchMs = 0, fetchSignal = null;
  global.fetchFirstByte = async (url, opts, ms) => {
    fetchCalls++; fetchMs = ms; fetchSignal = opts.signal;
    return { ok: false, status: 503, body: null,
      headers: { get: () => null } };
  };
  global.geminiNativeChat = geminiNativeChat;
  const plan = { task: "fast", tier: "fast", chain: ["groq"] };
  const gen = { max_tokens: 10, temperature: 0.2 };
  ok(await freeProviderChat({ GROQ_API_KEY: "x" }, [], gen, plan, b2)
    === null && fetchCalls === 0,
    "aborted budget stops the fallback chain before any provider");
  const b3 = makeDeadline(null, 4000);
  await freeProviderChat({ GROQ_API_KEY: "x" }, [], gen, plan, b3);
  ok(fetchCalls === 1 && fetchMs <= 4000 && fetchMs > 3000,
    "short first-byte timeout drawn from the shared budget");
  ok(fetchSignal === b3.signal, "budget signal passed to provider fetch");
  b3.dispose();

  // OpenRouter 20s first-byte cap also inside the budget
  const b4 = makeDeadline(null, 3000);
  global.fetchFirstByte = async (url, opts, ms) => {
    fetchMs = ms; fetchSignal = opts.signal;
    return { ok: true, body: new Response("x").body };
  };
  await openRouterChat({ OPENROUTER_API_KEY: "x", CF_AIG_TOKEN: "y",
    CF_ACCOUNT_ID: "z" }, "chat", [], gen, plan, b4);
  ok(fetchMs <= 3000 && fetchMs > 2000 && fetchSignal === b4.signal,
    "OpenRouter first-byte cap cut to remaining budget with abort signal");
  b4.dispose();
  ok(worker.includes("const budget = makeDeadline(request);") &&
     worker.includes("{ budget })") &&
     worker.includes("budget.aborted"),
    "chat wires one budget through primary, fallbacks and retry");

  /* ===== 2) contradictory memory: newest single value wins ===== */
  const deduped = dedupeFacts(
    ["السكن: وهران", "تفضيل: الشاي", "السكن: الجزائر"]);
  ok(deduped.filter(f => f.startsWith("السكن:")).length === 1 &&
     deduped.includes("السكن: الجزائر") &&
     deduped.includes("تفضيل: الشاي"),
    "one city survives, preferences stay multi-value");
  ok(factIdSeed("dev", "السكن: وهران") ===
     factIdSeed("dev", "السكن: الجزائر"),
    "single-value id keys on the label (same row/vector)");
  ok(factIdSeed("dev", "تفضيل: الشاي") !==
     factIdSeed("dev", "تفضيل: القهوة"),
    "multi-value facts keep distinct ids");

  const state = { memories: [{ id: "legacy1", device_id: "device1234567890",
    text: "السكن: وهران", created_at: 1 }], messages: 0 };
  const applyStmt = st => {
    const { sql, args } = st;
    if (sql.startsWith("INSERT INTO memories")) {
      const [id, device_id, text, created_at] = args;
      const row = state.memories.find(r => r.id === id);
      if (row) { row.text = text; row.created_at = created_at; }
      else state.memories.push({ id, device_id, text, created_at });
      return { meta: { changes: 1 } };
    }
    if (sql.startsWith("DELETE FROM memories WHERE id=?")) {
      const i = state.memories.findIndex(r => r.id === args[0]);
      if (i >= 0) { state.memories.splice(i, 1);
        return { meta: { changes: 1 } }; }
      return { meta: { changes: 0 } };
    }
    if (sql.startsWith("DELETE FROM messages")) {
      const c = state.messages; state.messages = 0;
      return { meta: { changes: c } };
    }
    if (sql.startsWith("DELETE FROM memories")) {
      const before = state.memories.length;
      state.memories = state.memories.filter(r => r.device_id !== args[0]);
      return { meta: { changes: before - state.memories.length } };
    }
    return { meta: { changes: 1 } };
  };
  const fakeDb = {
    prepare(sql) { return { bind(...args) { return { sql, args,
      async all() {
        if (sql.includes("text LIKE")) {
          const [dev, prefix, except] = args;
          return { results: state.memories.filter(r =>
            r.device_id === dev &&
            r.text.startsWith(prefix.replace("%", "")) &&
            r.id !== except).map(r => ({ id: r.id })) };
        }
        if (sql.startsWith("SELECT id FROM memories"))
          return { results: state.memories
            .filter(r => r.device_id === args[0])
            .map(r => ({ id: r.id })) };
        return { results: [] };
      },
      async first() {
        if (sql.includes("FROM memories WHERE id=?"))
          return state.memories.find(r =>
            r.id === args[0] && r.device_id === args[1]) || null;
        return null;
      },
      async run() { return applyStmt({ sql, args }); },
    }; } }; },
    async batch(stmts) { return stmts.map(applyStmt); },
  };
  let upserts = [], deletedVec = [];
  global.aiRun = async (env, model, inputs) =>
    ({ data: inputs.text.map(() => [0.1, 0.2]) });
  const envMem = { DB: fakeDb, AI: {}, CACHE: {},
    VECTORIZE: {
      upsert: async v => { upserts.push(...v); },
      deleteByIds: async ids => { deletedVec.push(...ids);
        return { count: ids.length }; },
    } };
  bumped = [];
  const saved = await processMemoryJobs(envMem, [{
    deviceId: "device1234567890", workspace: "general",
    userText: "نسكن في الجزائر", skill: "chat" }]);
  ok(saved === 1, "new city fact stored");
  const cityRows = state.memories.filter(r => r.text.startsWith("السكن:"));
  ok(cityRows.length === 1 && cityRows[0].text === "السكن: الجزائر",
    "legacy وهران row replaced: exactly one city row, newest wins");
  ok(deletedVec.includes("legacy1"), "legacy rival vector deleted");
  ok(upserts.length === 1 && upserts[0].id === cityRows[0].id &&
     upserts[0].metadata.at > 0,
    "one vector, same id as the row, timestamped");
  ok(bumped.includes("device1234567890"),
    "inserting a fact busts the recall-context cache");
  const firstId = cityRows[0].id;
  await processMemoryJobs(envMem, [{
    deviceId: "device1234567890", workspace: "general",
    userText: "نسكن في وهران", skill: "chat" }]);
  const cityRows2 = state.memories.filter(r => r.text.startsWith("السكن:"));
  ok(cityRows2.length === 1 && cityRows2[0].id === firstId &&
     cityRows2[0].text === "السكن: وهران",
    "moving back updates the same single row");

  // recall never mixes both cities (legacy vectors included)
  const envRecall = { AI: {}, VECTORIZE: { query: async () => ({
    matches: [
      { score: 0.95, metadata: { text: "السكن: وهران", at: 100 } },
      { score: 0.9, metadata: { text: "السكن: الجزائر", at: 200 } },
    ] }) } };
  const ctxText = await memoryContext(envRecall, "device1234567890",
    "وين نسكن درك", "general", null);
  ok(ctxText.includes("الجزائر") && !ctxText.includes("وهران"),
    "recall keeps only the newest city");

  /* ===== 3) Gemini MAX_TOKENS -> truncated flag ===== */
  const sse = "data: " + JSON.stringify({ candidates: [{
    content: { parts: [{ text: "بداية الرد" }] },
    finishReason: "MAX_TOKENS" }] }) + "\n\n";
  let gemFetch = 0;
  global.fetchFirstByte = async () => { gemFetch++;
    return new Response(sse, { status: 200 }); };
  const prGem = { id: "gemini", key: "GEMINI_API_KEY",
    modelEnv: "GEMINI_MODEL", models: { fast: "gemini-3.5-flash-lite" },
    fallbackModels: [] };
  const alt = await geminiNativeChat({ GEMINI_API_KEY: "x" }, prGem,
    [{ role: "user", content: "سلام" }], gen, plan, null);
  const streamed = await new Response(alt.stream).text();
  ok(streamed.includes("بداية الرد"), "gemini delta still streamed");
  ok(streamed.includes('"truncated":true') &&
     streamed.includes('"finish_reason":"length"'),
    "MAX_TOKENS becomes truncated + finish_reason length for «أكمل»");
  const altAborted = await geminiNativeChat({ GEMINI_API_KEY: "x" }, prGem,
    [{ role: "user", content: "سلام" }], gen, plan, b2);
  ok(altAborted === null && gemFetch === 1,
    "aborted budget: Gemini never called");
  ok(worker.includes("The retry path must carry the truncation flag") &&
     (worker.match(/truncated: finishReason === "length"/g) || [])
       .length >= 2,
    "main stream and retry path both emit the truncation flag");

  /* ===== 4) honest memory delete ===== */
  global.readBody = async () => ({ body: global.__body });
  const reqDel = { method: "DELETE" };
  const reqPost = { method: "POST" };
  const ctxStub = { waitUntil() {} };
  // wipe with nothing stored
  state.memories = []; state.messages = 0;
  global.__body = { deviceId: "device1234567890", workspace: "general" };
  let res = await handleMemory(reqDel, envMem, ctxStub);
  let data = await res.json();
  ok(data.ok === false && data.deleted === 0 &&
     data.reason === "nothing_to_delete",
    "wipe of nothing is not reported as success");
  // wipe with real rows
  state.memories = [{ id: "m1", device_id: "device1234567890",
    text: "السكن: الجزائر", created_at: 1 }];
  state.messages = 2;
  res = await handleMemory(reqDel, envMem, ctxStub);
  data = await res.json();
  ok(data.ok === true && data.deleted === 3 &&
     data.memories_deleted === 1 && data.vectors_deleted === 1,
    "wipe reports the real deleted count");
  // delete_one missing
  global.__body = { deviceId: "device1234567890", workspace: "general",
    action: "delete_one", id: "nope1" };
  res = await handleMemory(reqPost, envMem, ctxStub);
  data = await res.json();
  ok(data.ok === false && data.deleted === 0,
    "delete_one of a missing memory is not success");
  // delete_one present
  state.memories = [{ id: "m2", device_id: "device1234567890",
    text: "تفضيل: الشاي", created_at: 1 }];
  global.__body = { deviceId: "device1234567890", workspace: "general",
    action: "delete_one", id: "m2", language: "fr" };
  res = await handleMemory(reqPost, envMem, ctxStub);
  data = await res.json();
  ok(data.ok === true && data.deleted === 1 &&
     state.memories.length === 0,
    "delete_one deletes and reports 1");

  /* ===== 5) skills heal by fingerprint at any age ===== */
  const requiredHuman = ["findskills", "mesh", "toolconnect", "memory",
    "poster", "bridge"];
  const makeSkills = prefix => {
    const list = requiredHuman.map(id => ({ id, title: prefix + id,
      persona: "general", kind: "site", mode: "human",
      prompt: "prompt " + id }));
    for (let i = list.length; i < 28; i++)
      list.push({ id: "skill" + i, title: prefix + "skill" + i,
        persona: "general", kind: "site", mode: "auto",
        prompt: "prompt " + i });
    return list;
  };
  global.fetchTimeout = async () =>
    new Response(JSON.stringify({ skills: makeSkills("new-") }),
      { status: 200 });
  kvPuts = []; global.skillsHealAt = 0;
  const storedStale = { skills: makeSkills("old-"),
    updatedAt: "2999-01-01T00:00:00.000Z" }; /* newer than bundled */
  const healed = await healSkills({ CACHE: {} }, storedStale);
  ok(healed !== storedStale &&
     healed.skills[0].title.startsWith("new-") && healed.fp,
    "divergent content heals even with a future updatedAt");
  ok(kvPuts.length === 1 && kvPuts[0][0] === SKILLS_KV_KEY,
    "healed skills written back to KV once");
  kvPuts = []; global.skillsHealAt = 0;
  const storedSame = { skills: makeSkills("new-"),
    updatedAt: "2020-01-01T00:00:00.000Z" };
  const kept = await healSkills({ CACHE: {} }, storedSame);
  ok(kept === storedSame && kvPuts.length === 0,
    "identical content: no KV write, stored copy kept");

  /* ===== 6) client language honoured ===== */
  ok(clientLanguage({ language: "fr" }) === "fr", "language fr read");
  ok(clientLanguage({ language: "en", lang: "fr" }) === "en",
    "language wins over legacy lang");
  ok(clientLanguage({ lang: "en" }) === "en", "legacy lang still read");
  ok(clientLanguage({ language: "xx" }) === "ar" &&
     clientLanguage({}) === "ar" && clientLanguage(null) === "ar",
    "unknown language fails safe to Arabic");
  ok(localSafeText("fr").includes("Réessaie") &&
     !/[\u0600-\u06FF]/.test(localSafeText("fr")),
    "fallback notice in French only");
  ok(localSafeText("en").includes("Try again") &&
     !/[\u0600-\u06FF]/.test(localSafeText("en")),
    "fallback notice in English only");
  ok(localSafeText().includes("تعذّر إتمام الرد"),
    "default fallback stays Arabic fusha");
  const rl = await rateLimited("en").json();
  ok(rl.language === "en" && rl.message.includes("Too many requests"),
    "rate-limit notice follows client language");
  ok(worker.includes("const uiLang = clientLanguage(body,") &&
     worker.includes("localSafeStream(uiLang)"),
    "chat and notices use the client language");

  ok(worker.includes("remote_bridge: false") &&
     !worker.includes("remote_bridge: true"),
    "remote_bridge stays false");

  console.log("test_silent_audit_a: " + n + " checks passed");
})().catch(e => { console.error(e); process.exit(1); });
