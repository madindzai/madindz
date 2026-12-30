#!/usr/bin/env node
/* MADINDZ smoke test — يخدم في كل PR عبر Tests المطلوب.
   Backend: يستورد _worker.js الحقيقي ويجربو محليًا بلا شبكة وبلا أسرار
   حقيقية: الصحة ترد، والطلبات الوهمية (بلا رمز، رمز مزيف، مضيف غريب،
   رمز ضخم، سر مفقود، أصل غريب) تترفض بصرامة قبل ما يخدم أي ذكاء.
   أداء: ميزانية حجم/ضغط للصفحة وسكربتاتها الأولى، كلها defer، وسكربت
   Turnstile ما يتحملش مع الصفحة (lazy عند الحاجة برك). */
import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
import { performance } from "node:perf_hooks";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
let checks = 0;
const failures = [];
const ok = (cond, name) => { checks++; if (!cond) failures.push(name); };
const median = (xs) => [...xs].sort((a, b) => a - b)[Math.floor(xs.length / 2)];

/* --- Backend: mock siteverify only; any other network call fails loudly. --- */
let verifyMode = "reject"; // reject | wrong-host | stale | transient-accept | accept
let verifyCalls = 0;
let verifyKeys = [];
const realFetch = globalThis.fetch;
globalThis.fetch = async (url, opts = {}) => {
  if (String(url).includes("challenges.cloudflare.com/turnstile/v0/siteverify")) {
    verifyCalls++;
    verifyKeys.push(opts.body && opts.body.get
      ? opts.body.get("idempotency_key") : null);
    if (verifyMode === "transient-accept" && verifyKeys.length === 1)
      return new Response(JSON.stringify({ success: false }),
        { status: 503, headers: { "content-type": "application/json" } });
    const now = new Date().toISOString();
    const body = verifyMode === "accept" || verifyMode === "transient-accept"
      ? { success: true, hostname: "madindz.eu.org", action: "madindz",
          challenge_ts: now }
      : verifyMode === "stale"
        ? { success: true, hostname: "madindz.eu.org", action: "madindz",
            challenge_ts: new Date(Date.now() - 600000).toISOString() }
        : verifyMode === "wrong-host"
          ? { success: true, hostname: "evil.example", challenge_ts: now }
          : { success: false, "error-codes": ["invalid-input-response"] };
    return new Response(JSON.stringify(body),
      { status: 200, headers: { "content-type": "application/json" } });
  }
  throw new Error("smoke: unexpected network " + url);
};

const worker = (await import(pathToFileURL(path.join(ROOT, "_worker.js")))).default;
let aiCalls = 0;
const env = {
  TURNSTILE_SECRET: "smoke-test-only-not-a-real-secret",
  AI: { run: async () => { aiCalls++; return { response: "ok" }; } },
};
const ctx = { waitUntil() {} };
const call = (pathname, init = {}) =>
  worker.fetch(new Request("https://madindz.eu.org" + pathname, init), env, ctx);
const chat = (body, headers = {}) => call("/api/chat", {
  method: "POST",
  headers: { "content-type": "application/json",
             origin: "https://madindz.eu.org", ...headers },
  body: JSON.stringify(body),
});
const msg = [{ role: "user", content: "سلام" }];

/* Health: fast, honest, no secret/provider leak. */
const healthTimes = [];
let health;
for (let i = 0; i < 5; i++) {
  const t0 = performance.now();
  health = await call("/api/health");
  healthTimes.push(performance.now() - t0);
}
const healthBody = await health.json();
ok(health.status === 200 && healthBody.ok === true, "health 200 ok");
ok(healthBody.services && healthBody.services.remote_bridge === false &&
  !("skills" in healthBody) && !("ai" in healthBody) && !("tts" in healthBody),
  "health slim, bridge locked");
ok(!JSON.stringify(healthBody).includes(env.TURNSTILE_SECRET), "health no secret leak");
ok(median(healthTimes) < 500, `health median ${median(healthTimes).toFixed(1)}ms < 500ms`);

/* Fake requests: strictly rejected, AI never runs. */
verifyMode = "reject";
let before = verifyCalls;
let res = await chat({ messages: msg });
ok(res.status === 403 && (await res.json()).error === "turnstile", "no token -> 403");
ok(verifyCalls === before, "no token never reaches siteverify");

res = await chat({ messages: msg, turnstile: "fake-token" });
ok(res.status === 403 && (await res.json()).error === "turnstile", "fake token -> 403");

verifyMode = "wrong-host";
res = await chat({ messages: msg, turnstile: "replayed-token" });
ok(res.status === 403, "token from foreign hostname -> 403");

verifyMode = "stale";
res = await chat({ messages: msg, turnstile: "stale-token" });
ok(res.status === 403, "stale solved-at token -> 403");

verifyMode = "accept";
before = verifyCalls;
res = await chat({ messages: msg, turnstile: "x".repeat(2049) });
ok(res.status === 403 && verifyCalls === before, "oversized token -> 403, no siteverify");

res = await chat({ messages: msg, turnstile: "good" },
                 { origin: "https://evil.example" });
ok(res.status === 403 && (await res.json()).error === "origin", "foreign origin -> 403");

const savedSecret = env.TURNSTILE_SECRET;
delete env.TURNSTILE_SECRET;
res = await chat({ messages: msg, turnstile: "good" });
ok(res.status === 503 &&
   (await res.json()).error === "turnstile-not-configured",
   "missing secret fails closed, honest not-configured -> 503");
env.TURNSTILE_SECRET = savedSecret;

/* Honeypot first: filled trap -> generic 403, siteverify never called,
   even with a token that would verify. Empty hp is the real visitor. */
verifyMode = "accept";
before = verifyCalls;
res = await chat({ messages: msg, turnstile: "good", hp: "https://spam.example" });
ok(res.status === 403 && (await res.json()).error === "turnstile",
   "filled honeypot -> generic 403");
ok(verifyCalls === before, "honeypot rejected before siteverify");

/* Rate limit: calm Darija message + Retry-After, idea kept, no blame. */
verifyMode = "reject";
let limited = null;
for (let i = 0; i < 40 && !limited; i++) {
  res = await chat({ messages: msg, turnstile: "fake-token", hp: "" });
  if (res.status === 429) limited = res; else await res.text();
}
ok(Boolean(limited), "burst eventually rate-limited 429");
if (limited) {
  const limitedBody = await limited.json();
  ok(limitedBody.error === "rate_limited" &&
     limitedBody.message.includes("فكرتك محفوظة هنا") &&
     limited.headers.get("retry-after") === "60",
     "rate-limit message calm, idea kept, retry-after set");
}

ok(aiCalls === 0, "AI never ran for any fake request");

/* Transient siteverify 503: one idempotent retry, same key, then the
   real request proceeds — no duplicate-token dead end for the visitor. */
verifyMode = "transient-accept";
verifyKeys = [];
res = await call("/api/places", {
  method: "POST",
  headers: { "content-type": "application/json",
             origin: "https://madindz.eu.org" },
  body: JSON.stringify({ query: "", turnstile: "good-token" }),
});
ok(res.status === 200, "transient siteverify failure retries and succeeds");
ok(verifyKeys.length === 2 && verifyKeys[0] &&
   verifyKeys[0] === verifyKeys[1],
   "siteverify retry reuses one idempotency key");
ok(aiCalls === 0, "verified retry needed no AI for empty places query");

res = await call("/api/nope");
ok(res.status === 404, "unknown api -> JSON 404");
res = await call("/api/chat");
ok(res.status === 405, "GET chat -> 405");

/* --- Performance budget: first load stays light, Turnstile stays lazy. --- */
const html = fs.readFileSync(path.join(ROOT, "index.html"), "utf8");
const scriptTags = [...html.matchAll(/<script\b[^>]*\bsrc="([^"]+)"[^>]*>/g)];
const initialJs = scriptTags.map((m) => m[1].split("?")[0]);
ok(initialJs.length > 0 && initialJs.length <= 7,
   `initial scripts ${initialJs.length} <= 7`);
ok(scriptTags.every((m) => /\bdefer\b/.test(m[0])), "every initial script defer");
ok(!html.includes("turnstile/v0/api.js"), "Turnstile script not in first load");
ok(!html.includes('rel="preconnect" href="https://challenges.cloudflare.com"'),
   "no passive Turnstile connection; warms on first touch");
const madindzJs = fs.readFileSync(path.join(ROOT, "madindz.js"), "utf8");
ok(madindzJs.includes("turnstile/v0/api.js?render=explicit"),
   "Turnstile loaded lazily on demand");
const hybridJs = fs.readFileSync(path.join(ROOT, "hybrid.js"), "utf8");
ok(hybridJs.includes("extras.js") && !initialJs.includes("extras.js"),
   "extras lazy, not initial");
ok(hybridJs.includes("dynamic-voice.js") && !initialJs.includes("dynamic-voice.js"),
   "dynamic voice lazy, not initial");
ok(hybridJs.includes("proactive.js") && !initialJs.includes("proactive.js"),
   "proactive lazy, not initial");
const cssText = fs.readFileSync(path.join(ROOT, "madindz.css"), "utf8");
ok(cssText.includes("content-visibility:auto") &&
   cssText.includes("contain-intrinsic-size:auto 96px"),
   "off-screen messages skip rendering");
const headers = fs.readFileSync(path.join(ROOT, "_headers"), "utf8");
const workerSrc = fs.readFileSync(path.join(ROOT, "_worker.js"), "utf8");
ok(headers.includes("/*.js") && headers.includes("/*.css") &&
   headers.includes("max-age=0, must-revalidate") &&
   headers.includes("! Cache-Control") &&
   workerSrc.includes("max-age=31536000, immutable") &&
   workerSrc.includes("ASSET_FINGERPRINTS"),
   "fingerprint immutable in worker, unversioned revalidates");
const routes = JSON.parse(fs.readFileSync(path.join(ROOT, "_routes.json"), "utf8"));
ok(routes.include.includes("/*") &&
   routes.exclude.includes("/*.js") &&
   routes.exclude.includes("/*.css") &&
   routes.exclude.includes("/*.txt") &&
   routes.exclude.includes("/*.xml"),
   "static bypasses function, worker owns api/html");

const css = [...html.matchAll(/<link\b[^>]*rel="stylesheet"[^>]*href="([^"]+)"/g)]
  .map((m) => m[1].split("?")[0]);
const assets = ["index.html", ...css, ...initialJs];
let rawBytes = 0, gzipBytes = 0, brotliBytes = 0;
for (const rel of assets) {
  const data = fs.readFileSync(path.join(ROOT, rel));
  rawBytes += data.length;
  gzipBytes += zlib.gzipSync(data).length;
  brotliBytes += zlib.brotliCompressSync(data, {
    params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 11 },
  }).length;
}
ok(Buffer.byteLength(html) <= 60_000, `html ${Buffer.byteLength(html)} <= 60000`);
/* Budget measured 30 Dec: first load shrank vs previous head
   (tech section deleted); guard stops growth, not development. */
ok(rawBytes <= 425_000, `first-load raw ${rawBytes} <= 425000`);
ok(gzipBytes <= 125_000, `first-load gzip ${gzipBytes} <= 125000`);
ok(brotliBytes <= 105_000, `first-load brotli ${brotliBytes} <= 105000`);

globalThis.fetch = realFetch;
if (failures.length) {
  console.log("SMOKE_FAIL " + failures.join("; "));
  process.exit(1);
}
console.log(
  `SMOKE_OK checks=${checks} health_median_ms=${median(healthTimes).toFixed(1)} ` +
  `fake_rejected=7 ai_calls=0 scripts=${initialJs.length} ` +
  `raw=${rawBytes} gzip=${gzipBytes} brotli=${brotliBytes}`);
