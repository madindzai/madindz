"use strict";
/* Native Gemini integration: documented Stable models, model fallback,
   inlineData vision, SSE transform, consent gate, no CORS proxy. */
const fs = require("fs"), assert = require("assert"), path = require("path");
const worker = fs.readFileSync(path.join(__dirname, "..", "_worker.js"), "utf8");
function grab(name) {
  let i = worker.indexOf("function " + name);
  assert(i >= 0, "missing " + name);
  if (worker.slice(Math.max(0, i - 6), i) === "async ") i -= 6;
  let d = 0; const j = worker.indexOf("{", i);
  for (let k = j; k < worker.length; k++) {
    if (worker[k] === "{") d++;
    if (worker[k] === "}" && --d === 0) return worker.slice(i, k + 1);
  }
  throw new Error("unbalanced " + name);
}
let n = 0; const ok = (c, m) => { assert(c, m); n++; };

// Static safety contract
ok(!worker.includes('Access-Control-Allow-Origin": "*"'), "no CORS *");
ok(!worker.includes("env.APP_TOKEN") && !worker.includes('"/diag"'),
   "no public proxy token/diag");
ok(worker.includes('allow:"MADINDZ_ALLOW_GEMINI_FREE"'), "consent gate stays");
ok(worker.includes("if (!sameOrigin(request)) return json({ error: \"origin\" }, 403);\n  if (!env.AI)"),
   "chat origin pinned");
ok(!worker.includes('"gemini-3.5-flash"'), "undocumented model not default");

// Pure helpers with stubs
global.FIRST_BYTE_MS={groq:7000,gemini:7000,sambanova:8000,nvidia:8000,openrouter:9000};
global.GEN = { image: { max_tokens: 600, temperature: 0.2 } };
global.providerModel = (env, pr, plan) =>
  (plan && pr.models[plan.task]) || pr.models[plan.tier];
global.FREE_MODEL_ALLOWLIST = { gemini: ["gemini-3.5-flash-lite",
  "gemini-3.6-flash", "gemini-3.1-flash-lite"] };
global.zeroDollarModel = (id, v, fb) =>
  FREE_MODEL_ALLOWLIST[id].includes(v) ? v : fb;
for (const name of ["geminiModelName", "geminiModels", "geminiInlineImage",
  "geminiPayload", "geminiTextFromChunk"]) (0, eval)(grab(name));
const pr = { modelEnv: "GEMINI_MODEL",
  models: { fast: "gemini-3.5-flash-lite", complex: "gemini-3.6-flash",
    darija: "gemini-3.6-flash", vision: "gemini-3.6-flash" },
  fallbackModels: ["gemini-3.5-flash-lite", "gemini-3.1-flash-lite"] };
assert.deepStrictEqual(
  geminiModels({}, pr, { task: "darija", tier: "complex" }),
  ["gemini-3.6-flash", "gemini-3.5-flash-lite", "gemini-3.1-flash-lite"]); n++;
assert.deepStrictEqual(
  geminiModels({ GEMINI_MODEL: "gemini-3.5-flash",
    GEMINI_FALLBACK_MODEL: "bad/name" }, pr, { task: "chat", tier: "fast" }),
  ["gemini-3.5-flash-lite", "gemini-3.1-flash-lite"]); n++;
ok(geminiModelName("../secret") === null, "model name injection rejected");

const payload = geminiPayload([
  { role: "system", content: "نظام" },
  { role: "user", content: "سلام" },
  { role: "assistant", content: "أهلا" },
  { role: "user", content: "واش هذي؟" },
], { max_tokens: 100, temperature: 0.2 },
  "data:image/png;base64,iVBORw0KGgo=");
ok(payload.systemInstruction.parts[0].text === "نظام", "systemInstruction");
ok(payload.contents[1].role === "model", "assistant -> model role");
ok(payload.contents[2].parts[1].inlineData.mimeType === "image/png",
   "inlineData vision");
ok(geminiInlineImage("data:image/svg+xml;base64,PHN2Zz4=") === null,
   "svg vision rejected");
ok(geminiTextFromChunk({ candidates: [{ content: { parts:
  [{ text: "أه" }, { text: "لا" }] } }] }) === "أهلا", "chunk text join");

// Streaming + model fallback with stubbed fetchTimeout/coolProvider
const calls = [];
global.coolProvider = () => {};
global.fetchFirstByte = async (url, opts) => {
  calls.push({ url, headers: opts.headers, body: JSON.parse(opts.body) });
  if (url.includes("gemini-3.6-flash"))
    return { ok: false, status: 404, body: null,
      headers: { get: () => null } };
  const sse = 'data: {"candidates":[{"content":{"parts":[{"text":"سلام "}]}}]}\n\n' +
    'data: {"candidates":[{"content":{"parts":[{"text":"خويا"}]}}]}\n\n';
  return { ok: true, status: 200,
    body: new Response(sse).body, headers: { get: () => null } };
};
(0, eval)(grab("geminiNativeChat"));
(async () => {
  const alt = await geminiNativeChat(
    { GEMINI_API_KEY: "test-only" }, { ...pr, key: "GEMINI_API_KEY" },
    [{ role: "system", content: "نظام" }, { role: "user", content: "سلام" }],
    { max_tokens: 50, temperature: 0.2 }, { task: "darija", tier: "complex" });
  ok(alt && alt.model === "gemini-3.5-flash-lite", "404 falls to lite model");
  ok(calls.length === 2 &&
     calls[1].headers["x-goog-api-key"] === "test-only" &&
     !("authorization" in calls[1].headers), "native key header only");
  const out = await new Response(alt.stream).text();
  ok(out.includes('"content":"سلام "') && out.includes('"content":"خويا"') &&
     out.includes("[DONE]"), "SSE transformed to client delta format");
  console.log("gemini-provider:", n, "checks passed");
})().catch(e => { console.error(e); process.exit(1); });
