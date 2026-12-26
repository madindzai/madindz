/* Turnstile silent-by-default regression (owner 26 Dec: ما نزيدش نشوفو).
   Normal invisible check: no banner, no box. Interactive: box + clear
   status + cancel. Cancel: no retry resurrection. Security unchanged:
   server still verifies every token (checked in _worker.js). */
const fs = require('fs');
const assert = require('assert');
const src = fs.readFileSync(__dirname + '/../madindz.js', 'utf8');
const worker = fs.readFileSync(__dirname + '/../_worker.js', 'utf8');
let n = 0;
const ok = (c, name) => { assert(c, name); n++; };

/* Static contract: ask() never announces checking/ok/retry. */
ok(!src.includes('التحقق الأمني يخدم'), 'no checking banner');
ok(!src.includes('كمل التحقق الأمني'), 'no success banner');
ok(!src.includes('نعاودو التحقق الأمني'), 'no retry banner');
ok(src.includes("add('bot','MADINDZ','راني نفكر…')"), 'wait bubble is plain thinking');
ok(src.includes("if(!tok){if(attempt===0)continue;throw new Error('http 403 turnstile');}"),
   'empty token never sent to server, one fresh retry then honest failure');
ok(worker.includes('verifyTurnstile(request, env, body.turnstile)'),
   'server verification unchanged');

/* Fake DOM: status region + box + buttons. */
function fakeEl() {
  const el = { hidden: true, dataset: {}, children: [], classList: {
      _s: new Set(),
      toggle(c, on) { on ? this._s.add(c) : this._s.delete(c); },
      contains(c) { return this._s.has(c); } },
    appendChild(c) { this.children.push(c); return c; } };
  Object.defineProperty(el, 'textContent', {
    get() { return this._t || ''; },
    set(v) { this._t = v; if (!v) this.children = []; } });
  return el;
}
const statusEl = fakeEl(), boxEl = fakeEl();
const $ = id => id === 'turnstileStatus' ? statusEl : id === 'turnstileBox' ? boxEl : null;
const document = { createElement: () => fakeEl(), head: { appendChild() {} },
                   querySelector: () => null };

/* Fake widget: mode decides what execute() does. */
let widgetOpts = null, issued = 0, mode = 'ok';
const window = { turnstile: {
  render: (sel, opts) => { widgetOpts = opts; return 'w1'; },
  reset: () => {},
  execute: () => { issued++;
    if (mode === 'ok') setTimeout(() => widgetOpts.callback('tok-' + issued), 1);
    else if (mode === 'interactive')
      setTimeout(() => widgetOpts['before-interactive-callback'](), 1);
    else if (mode === 'error')
      setTimeout(() => widgetOpts['error-callback'](), 1); },
} };
const turnstile = window.turnstile;
let abortCtl = null;

const start = src.indexOf('let tsId=null');
const end = src.indexOf('function copyText');
assert(start > 0 && end > start, 'turnstile block found');
eval(src.slice(start, end));

(async () => {
  /* 1) Normal invisible success: token, and NOTHING was shown. */
  mode = 'ok';
  const t1 = await turnstileToken();
  ok(Boolean(t1), 'invisible token issued');
  ok(statusEl.hidden && !boxEl.classList.contains('ts-show'),
     'nothing shown on normal check');

  /* 2) Prewarm needing a tap: abandons silently, no box over composer. */
  mode = 'interactive';
  const before = issued;
  const t2 = await prewarmTurnstile();
  ok(t2 === '', 'silent prewarm gives up instead of popping a box');
  ok(statusEl.hidden && !boxEl.classList.contains('ts-show'),
     'prewarm interactive stays invisible');
  ok(issued === before + 1, 'prewarm tries once only');

  /* 3) Send-time interactive: box + clear status + cancel action. */
  const pending = turnstileToken();
  await new Promise(r => setTimeout(r, 20));
  ok(boxEl.classList.contains('ts-show'), 'interactive box visible at send time');
  ok(!statusEl.hidden && statusEl.dataset.state === 'interactive',
     'interactive status clear');
  const cancelBtn = statusEl.children.find(c => c.className === 'tsAct');
  ok(cancelBtn && cancelBtn.textContent === 'إلغاء', 'cancel action present');

  /* 4) Cancel resolves empty, hides everything, never retries. */
  const issuedAtCancel = issued;
  cancelBtn.onclick();
  const t3 = await pending;
  ok(t3 === '', 'cancel resolves empty token');
  ok(statusEl.hidden && !boxEl.classList.contains('ts-show'),
     'cancel hides box and status');
  await new Promise(r => setTimeout(r, 30));
  ok(issued === issuedAtCancel, 'cancel does not resurrect a retry');

  /* 5) After cancel, a fresh call works again (generation not stuck). */
  mode = 'ok';
  const t4 = await turnstileToken();
  ok(Boolean(t4) && statusEl.hidden, 'fresh token after cancel, still silent');

  console.log('turnstile-silent tests OK:', n);
})().catch(e => { console.error(e); process.exit(1); });
