"use strict";
/* Fallback continuity: 429/5xx/timeout switches provider, never retries
   the same provider in one request, cooldown + spend guard, local safe
   last reply, health status per provider. */
const fs = require("fs"), assert = require("assert"), path = require("path");
const worker = fs.readFileSync(path.join(__dirname, "..", "_worker.js"), "utf8");
function grab(name) {
  let i = worker.indexOf("function " + name);
  assert(i >= 0, "missing " + name);
  if (worker.slice(Math.max(0, i - 6), i) === "async ") i -= 6;
  let d = 0; const j = worker.indexOf(") {", i) + 2;
  for (let k = j; k < worker.length; k++) {
    if (worker[k] === "{") d++;
    if (worker[k] === "}" && --d === 0) return worker.slice(i, k + 1);
  }
  throw new Error("unbalanced " + name);
}
let n = 0; const ok = (c, m) => { assert(c, m); n++; };

// Static contract
ok(worker.includes('["groq", "workers-fast", "workers-70b", "gemini", "openrouter"'),
   "fast chain groq first");
ok(worker.includes('["workers-70b", "groq", "openrouter", "gemini", "nvidia", "sambanova", "workers-fast"]'),
   "complex chain 70b primary groq first fallback");
ok(worker.includes('plan.tier === "fast"') && worker.includes('chain: ["groq"]'),
   "groq serves first on fast tier when secret present");
ok(worker.includes('const FAST_MODEL = "@cf/meta/llama-3.1-8b-instruct-fp8-fast"') &&
   !worker.includes('"@cf/meta/llama-3.1-8b-instruct-fp8"'),
   "fast model is current catalog, deprecated fp8 gone (410 since 2026-11-20)");
ok(worker.includes('providerCooldown.get("openrouter")'),
   "openrouter cooldown checked");
ok(worker.includes("local-safe-fallback"), "local safe last reply");
ok(worker.includes("Public health is deliberately small"), "health does not expose provider map");
ok(worker.includes('v.endsWith(":free")'), "spend guard free only");
ok(worker.includes('code: "z-ai/glm-5.3:free"') &&
   worker.includes('reasoning: "z-ai/glm-5.3:free"'),
   "GLM-5.3 free first for code/reasoning (catalog verified)");
ok(!worker.includes('"qwen/qwen3.8-27b:free"'),
   "qwen free id absent from catalog, not used");
ok(!/kimi-k3|bonsai/.test(worker.split("OPENROUTER_MODELS")[1].split("};")[0]),
   "paid Kimi/Bonsai excluded");

// Pure helpers + simulated provider failures
global.FIRST_BYTE_MS={groq:7000,gemini:7000,sambanova:8000,nvidia:8000,openrouter:9000};
global.FREE_PROVIDERS = [
  { id: "groq", key: "GROQ_API_KEY", url: "https://groq.test/v1",
    caps: ["text"], models: { fast: "g1", complex: "g2" } },
  { id: "gemini", key: "GEMINI_API_KEY", allow: "MADINDZ_ALLOW_GEMINI_FREE",
    native: "gemini", caps: ["text"], models: { fast: "m1", complex: "m2" } },
  { id: "nvidia", key: "NVIDIA_API_KEY", allow: "MADINDZ_ALLOW_PREVIEW_PROVIDERS",
    url: "https://nvidia.test/v1", caps: ["text"], models: { fast: "n1" } },
  { id: "sambanova", key: "SAMBANOVA_API_KEY",
    allow: "MADINDZ_ALLOW_PREVIEW_PROVIDERS",
    url: "https://samba.test/v1", caps: ["text"], models: { fast: "s1" } },
];
global.providerCooldown = new Map();
global.providerModel = (env, pr, plan) => pr.models[plan.tier] || pr.models.fast;
global.geminiNativeChat = async () => null; // gemini fails in simulation
for (const name of ["coolProvider", "providerReady", "providerStatus",
  "localSafeText", "localSafeStream", "freeProviderChat"]) (0, eval)(grab(name));

const env = { AI: {}, OPENROUTER_API_KEY: "x", CF_AIG_TOKEN: "x",
  CF_ACCOUNT_ID: "x", GROQ_API_KEY: "x", GEMINI_API_KEY: "x",
  MADINDZ_ALLOW_GEMINI_FREE: "1" };
const st = providerStatus(env);
ok(st.workers === "active" && st.openrouter === "active" &&
   st.groq === "active" && st.gemini === "active" &&
   st.nvidia === "ready_waiting_secret_or_allow", "status per provider");
ok(localSafeText().includes("تعذّر إتمام الرد"), "local safe fusha, no invention");

const plan = { tier: "fast",
  chain: ["workers-fast", "groq", "gemini", "openrouter", "nvidia", "sambanova"] };
const msgs = [{ role: "user", content: "سلام" }];
const gen = { max_tokens: 10, temperature: 0.5 };
const sse = body => ({ ok: true, status: 200,
  body: new Response(body).body, headers: { get: () => null } });
const fail = status => ({ ok: false, status, body: null,
  headers: { get: h => h === "retry-after" ? "120" : null } });

(async () => {
  // Groq 429 -> Gemini fails -> next configured provider would be tried;
  // here nvidia/samba unconfigured, so null (caller: OpenRouter/local).
  let calls = [];
  global.fetchFirstByte = async url => { calls.push(url); return fail(429); };
  let alt = await freeProviderChat(env, msgs, gen, plan);
  ok(alt === null && calls.length === 1 && calls[0].includes("groq"),
     "429 switches, no same-provider retry");
  ok((providerCooldown.get("groq") || 0) > Date.now() + 60000,
     "429 cooldown honours Retry-After");

  // Groq cooling -> skipped entirely on next request.
  calls = [];
  alt = await freeProviderChat(env, msgs, gen, plan);
  ok(alt === null && calls.length === 0, "cooling provider skipped");

  // Timeout on Groq -> cooled 30s, switches on.
  providerCooldown.clear(); calls = [];
  global.fetchFirstByte = async url => { calls.push(url);
    throw new Error("timeout"); };
  alt = await freeProviderChat(env, msgs, gen, plan);
  ok(alt === null && calls.length === 1, "timeout switches once");
  ok((providerCooldown.get("groq") || 0) > Date.now(), "timeout cooldown");

  // 5xx on Groq, Gemini succeeds -> continuity.
  providerCooldown.clear(); calls = [];
  global.geminiNativeChat = async () =>
    ({ stream: new Response("data: {}\n\n").body, provider: "gemini" });
  global.fetchFirstByte = async url => { calls.push(url); return fail(503); };
  alt = await freeProviderChat(env, msgs, gen, plan);
  ok(alt && alt.provider === "gemini" && calls.length === 1,
     "5xx switches to next provider");

  // All fail -> local safe stream still answers (UI never falls).
  const txt = await new Response(localSafeStream()).text();
  ok(txt.includes("تعذّر إتمام الرد") && txt.includes("[DONE]"),
     "all-fail local safe stream");

  // aiRun: gateway failure -> one direct retry without gateway option;
  // log carries category only, never message/content/secret.
  global.GATEWAY_ID = "madindz";
  const logged = [];
  global.analytics = (e, ev, cat) => logged.push(ev + ":" + cat);
  global.audit = (e, ctx, ev, cat) => logged.push("audit:" + ev + ":" + cat);
  const bumped=[];global.bumpUsage=(e,k)=>bumped.push(k);
  global.aiKind=()=>"text";global.neuronEstimate=()=>1;
  for (const name of ["aiErrorCategory", "aiRun"]) (0, eval)(grab(name));
  const aiCalls = [];
  const envAi = { AI: { run: async (model, inputs, opts) => {
    aiCalls.push(opts);
    if (opts && opts.gateway)
      throw new Error("gateway 410 deprecated secret-content-xyz");
    return { response: "ok" };
  } } };
  const out = await aiRun(envAi, "@cf/test-model", { messages: msgs },
    { ctx: { waitUntil() {} } });
  ok(out.response === "ok" && aiCalls.length === 2 &&
     aiCalls[0].gateway.id === "madindz" &&
     aiCalls[0].gateway.skipCache === true && aiCalls[1] === undefined,
     "gateway failure retries direct once, cache opt-in preserved");
  ok(bumped.filter(k=>k==="ai_text").length===2,"both ai runs counted");
  ok(logged.join("|") ===
     "ai_gateway_fallback:model_deprecated|audit:ai_gateway_fallback:model_deprecated" &&
     !logged.join(" ").includes("secret-content"),
     "fallback log is category only, no content/secret");
  // Gateway success: no direct retry.
  aiCalls.length = 0;
  const envOk = { AI: { run: async (model, inputs, opts) => {
    aiCalls.push(opts); return { response: "gw" }; } } };
  const out2 = await aiRun(envOk, "@cf/test-model", {}, { cache: true });
  ok(out2.response === "gw" && aiCalls.length === 1 &&
     aiCalls[0].gateway.skipCache === false,
     "gateway success single call, cache opt-in on");

  console.log("fallback-continuity " + n + "/" + n + " OK");
})().catch(e => { console.error(e); process.exit(1); });
