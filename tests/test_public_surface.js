"use strict";
/* Public surface (simplification 6+7): legal pages are plain fusha with
   heavy detail folded and no orphan English block; public JSON and
   x-madindz-* headers expose only what the client reads — no provider,
   model, storage, sync or secret-configuration map. */
const fs = require("fs"), assert = require("assert"), path = require("path");
const { pathToFileURL } = require("url");
const R = __dirname + "/..";
const read = f => fs.readFileSync(R + "/" + f, "utf8");
let n = 0; const ok = (c, m) => { assert(c, m); n++; };

/* --- Legal: summary first, detail folded, protection kept --- */
const terms = read("terms.html"), privacy = read("privacy.html"),
  deletion = read("data-deletion.html");
for (const [name, page] of [["terms", terms], ["privacy", privacy],
    ["data-deletion", deletion]]) {
  ok(!page.includes('lang="en"'), name + ": no orphan English block");
  ok(/آخر تحديث: (29|31) ديسمبر 2026\./.test(page), name + ": dated");
  ok(!/برك|واش|كيفاه|ما كاش|ندّعيوش|نبيعوش|يترفعوش|درك/.test(
    page.replace(/<script[\s\S]*?<\/script>/g, "")),
    name + ": visible text is fusha, no Darija");
}
ok(terms.indexOf("باختصار") < terms.indexOf("<details>"),
  "terms summary before folded detail");
ok(privacy.indexOf("باختصار") < privacy.indexOf("<details>"),
  "privacy summary before folded detail");
// DMCA: full notice/counter-notice/repeat-infringer + honest admission,
// all inside the folded block, none deleted.
const dmca = terms.slice(terms.indexOf("بلاغات حقوق النشر (DMCA)"));
for (const phrase of ["بلاغ الإزالة", "الحنث باليمين", "الاعتراض المضاد",
    "اختصاص المحكمة المختصة", "تكرر انتهاك حقوق النشر",
    "لم يتأكد لدينا بعد تسجيل وكيل معيّن لبلاغات DMCA",
    "content@madindz.eu.org"])
  ok(dmca.includes(phrase), "DMCA kept: " + phrase);
ok(terms.indexOf("لم يتأكد لدينا بعد") >
   terms.indexOf("<details><summary>بلاغات حقوق النشر"),
  "DMCA admission folded, not a headline");
// Provider transparency kept, folded.
const prov = privacy.slice(privacy.indexOf("لمن يريد التفاصيل"));
for (const p of ["Cloudflare Workers AI", "Google Gemini", "OpenRouter",
    "SambaNova", "Tavily", "Google Custom Search"])
  ok(prov.includes(p), "privacy provider kept folded: " + p);
ok(!privacy.slice(0, privacy.indexOf("لمن يريد التفاصيل"))
    .includes("Cloudflare"), "providers not on the plain face");

/* --- Headers: only the two the client reads --- */
const worker = read("_worker.js"), client = read("madindz.js");
const workerHeaders = [...worker.matchAll(/x-madindz-[a-z-]+/g)]
  .map(m => m[0]);
ok(JSON.stringify([...new Set(workerHeaders)].sort()) ===
   JSON.stringify(["x-madindz-bridge", "x-madindz-sources"]),
  "worker sends only sources+bridge headers: " + workerHeaders);
for (const h of ["x-madindz-sources", "x-madindz-bridge"])
  ok(client.includes("headers.get('" + h + "')"), "client reads " + h);
ok(!/headers\.get\('x-madindz-(?!sources|bridge)/.test(client),
  "client reads no hidden header");
for (const leak of ["ai_binding_missing", "webhook_ready",
    "ready_waiting_webhook_secret", "diagnostics: { webhookSecret"])
  ok(!worker.includes(leak), "no config leak: " + leak);

/* --- Live shapes from the real worker, empty env --- */
(async () => {
  const w = (await import(pathToFileURL(
    path.join(__dirname, "..", "_worker.js")))).default;
  const ctx = { waitUntil() {} };
  const call = (pathname, init) => w.fetch(
    new Request("https://madindz.eu.org" + pathname, init), {}, ctx);

  let d = await (await call("/api/health")).json();
  ok(JSON.stringify(Object.keys(d).sort()) === '["ok","services"]',
    "health keys slim");
  ok(JSON.stringify(Object.keys(d.services).sort()) ===
     '["chat","poster","remote_bridge","zero_dollar"]' &&
     d.services.remote_bridge === false && d.services.zero_dollar === true, "health services slim, bridge false");

  d = await (await call("/api/route", { method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ text: "اكتب لي إعلاناً لمتجري" }) })).json();
  ok(JSON.stringify(Object.keys(d).sort()) ===
     '["dialect","domain","needs_search","tool"]',
    "route classification only, no model plan/limits: " + Object.keys(d));

  d = await (await call("/api/skills")).json();
  ok(JSON.stringify(Object.keys(d).sort()) === '["ok","skills"]' &&
     d.skills.length > 0, "skills ok+skills only");

  const r = await call("/api/skills/sync", { method: "POST", body: "{}" });
  d = await r.json();
  ok(r.status === 501 && JSON.stringify(Object.keys(d)) === '["error"]',
    "skills sync setup error carries no diagnostics");

  console.log("public_surface OK", n, "checks");
})().catch(e => { console.error(e); process.exit(1); });
