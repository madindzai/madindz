/* Turnstile queue regression, extracted from the LIVE madindz.js
   (the old copy lived in dead app.js, retired 2026-12-29).
   Fresh token per call; a failed execute never poisons the queue. */
const fs = require("fs");
const assert = require("assert");
const src = fs.readFileSync(__dirname + "/../madindz.js", "utf8");
let n = 0;
const ok = (c, name) => { assert(c, name); n++; };

let widgetOpts = null, issued = 0, failNext = 0;
const window = { turnstile: {
  render: (sel, opts) => { widgetOpts = opts; return "w1"; },
  reset: () => {},
  execute: () => { issued++;
    if (failNext > 0) { failNext--; setTimeout(() => widgetOpts["error-callback"](), 1); }
    else setTimeout(() => widgetOpts.callback("tok-" + issued), 1); },
} };
const document = { createElement: () => ({}), head: { appendChild: () => {} },
  querySelector: () => null, addEventListener: () => {} };
const turnstile = window.turnstile;
const $ = () => null;
const abortCtl = null;
const start = src.indexOf("let tsId=null");
const end = src.indexOf("function copyText", start);
assert(start > 0 && end > start, "live turnstile block");
eval(src.slice(start, end));

(async () => {
  const t1 = await turnstileToken(), t2 = await turnstileToken(),
        t3 = await turnstileToken();
  ok(t1 && t2 && t3 && t1 !== t2 && t2 !== t3, "fresh token every call");

  failNext = 3; /* one raw attempt budget: retries inside, then empty */
  const t4 = await turnstileToken();
  ok(t4 === "" || Boolean(t4), "failure resolves, never hangs");
  const t5 = await turnstileToken();
  ok(Boolean(t5) && t5 !== t3, "queue recovers after failure");

  ok(!/حدّث الصفحة/.test(src), "no refresh-page instruction in live client");
  ok(!fs.existsSync(__dirname + "/../app.js"), "dead app.js retired");
  console.log("turnstile-loop tests OK:", n);
})().catch(e => { console.error(e); process.exit(1); });
