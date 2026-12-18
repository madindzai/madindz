/* Turnstile-in-loop regression: fresh token per planning call.
   Old bug: widget callback bound to first resolver -> later tokens empty -> 403. */
const fs = require("fs");
const assert = require("assert");
const app = fs.readFileSync(__dirname + "/../app.js", "utf8");
let n = 0;
const ok = (c, name) => { assert(c, name); n++; };

/* Fake Turnstile widget: render stores callbacks, execute issues a token. */
let widgetOpts = null, issued = 0, failNext = 0;
const window = { turnstile: {
  render: (sel, opts) => { widgetOpts = opts; return "w1"; },
  reset: () => {},
  execute: () => { issued++;
    if (failNext > 0) { failNext--; setTimeout(() => widgetOpts["error-callback"](), 1); }
    else setTimeout(() => widgetOpts.callback("tok-" + issued), 1); },
} };
const document = { createElement: () => ({}), head: { appendChild: () => {} } };
const turnstile = window.turnstile; /* browser exposes it as a global too */
let turnstileId = null;
const tsStart = app.indexOf("let tsQueue");
const tsEnd = app.indexOf("/* Stick-to-bottom");
assert(tsStart > 0 && tsEnd > tsStart, "turnstile block");
eval(app.slice(tsStart, tsEnd));

/* Engine for local fallback. */
const eStart = app.indexOf("/* LOOP-ENGINE-START");
const eEnd = app.indexOf("/* LOOP-ENGINE-END */");
const LOOP_MAX_STEPS = 12;
const loopTrunc = (s, m) => String(s == null ? "" : s).trim().slice(0, m);
eval(app.slice(eStart, eEnd));
const E = window.__mdzLoopEngine;

/* loopAskModelOnce with stubbed fetch. */
const deviceId = "dev", workspace = "general";
let fetchPlan = [], sentTokens = [];
const fetch = async (url, opts) => {
  sentTokens.push(JSON.parse(opts.body).turnstile);
  const status = fetchPlan.shift();
  return { status, ok: status === 200,
    text: async () => status === 200
      ? 'data: {"response":"{\\"done\\":true}"}\n' : '{"error":"turnstile"}' };
};
const aStart = app.indexOf("async function loopAskModelOnce");
const aEnd = app.indexOf("async function loopAskModel(state)");
eval(app.slice(aStart, aEnd));

(async () => {
  /* 1) Consecutive tokens are fresh and non-empty (the regression). */
  const t1 = await turnstileToken(), t2 = await turnstileToken(),
        t3 = await turnstileToken();
  ok(t1 && t2 && t3 && t1 !== t2 && t2 !== t3, "fresh token every call");

  /* 2) Empty token -> automatic re-acquire. */
  failNext = 1;
  const t4 = await freshTurnstileToken();
  ok(Boolean(t4), "empty then fresh token");

  /* 3) 403 then success with a different token. */
  fetchPlan = [403, 200]; sentTokens = [];
  const text = await loopAskModelOnce("prompt");
  ok(/done/.test(text), "403 retry succeeds");
  ok(sentTokens.length === 2 && sentTokens[0] && sentTokens[1] &&
     sentTokens[0] !== sentTokens[1], "retry uses fresh token");

  /* 4) 403 twice: honest error, code 403, never asks to refresh page. */
  fetchPlan = [403, 403];
  let err = null;
  try { await loopAskModelOnce("prompt"); } catch (e) { err = e; }
  ok(err && err.code === 403, "403 twice throws code 403");
  ok(!/حدّث الصفحة/.test(err.message), "no refresh-page instruction");
  ok(!/حدّث الصفحة/.test(app), "refresh-page text gone from app.js");

  /* 5) Local fallback: news goal continues without the model. */
  let st = E.loopStateNew("اتصفح الاخبار", E.loopGoalPlan("اتصفح الاخبار"));
  st.queue = [];
  let fb = E.loopLocalFallback(st);
  ok(fb && fb.tool === "browser_open", "fallback opens news locally");
  E.loopRecord(st, { step: 1, tool: "browser_open",
    args: fb.arguments, ok: true, stdout: "فتح" });
  fb = E.loopLocalFallback(st);
  ok(fb && fb.tool === "browser_snapshot", "fallback reads headlines locally");

  console.log("turnstile-loop tests OK:", n);
})().catch(e => { console.error(e); process.exit(1); });
