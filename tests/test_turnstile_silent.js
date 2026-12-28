/* Turnstile silent-by-default regression (owner 26 Dec: ما نزيدش نشوفو).
   Normal invisible check: no banner, no box. Interactive: box + clear
   status + cancel. Cancel: no retry resurrection. Security unchanged:
   server still verifies every token (checked in _worker.js). */
const fs = require('fs');
const assert = require('assert');
const src = fs.readFileSync(__dirname + '/../madindz.js', 'utf8');
const worker = fs.readFileSync(__dirname + '/../_worker.js', 'utf8');
const html = fs.readFileSync(__dirname + '/../index.html', 'utf8');
const integrated = fs.readFileSync(__dirname + '/../integrated.js', 'utf8');
const resilience = fs.readFileSync(__dirname + '/../resilience.js', 'utf8');
let n = 0;
const ok = (c, name) => { assert(c, name); n++; };

/* Static contract: ask() never announces checking/ok/retry. */
ok(!src.includes('التحقق الأمني يخدم'), 'no checking banner');
ok(!src.includes('كمل التحقق الأمني'), 'no success banner');
ok(!src.includes('نعاودو التحقق الأمني'), 'no retry banner');
ok(src.includes("add('bot','MADINDZ','وصل طلبك…')"), 'wait bubble instant ack');
ok(src.includes("if(!tok){if(attempt===0)continue;throw new Error('http 403 turnstile');}"),
   'empty token never sent to server, one fresh retry then honest failure');
ok(worker.includes('verifyTurnstile(request, env, body.turnstile)') &&
   worker.includes('turnstile-not-configured') &&
   worker.includes('bucket + ":" + verdict.reason'),
   'server verification unchanged, honest not-configured, audited reason');
ok(src.includes("['عاود المحاولة',true,()=>{resetTurnstile();wait.remove();ask("),
   'retry button resets Turnstile before resending');
ok(src.includes('if(window.turnstile&&tsId!==null){try{turnstile.reset(tsId);}catch(e){}}'),
   'reset calls turnstile.reset() on the live widget');
ok(src.includes("action:'madindz'") && src.includes("language:'ar'") &&
   src.includes("appearance:'interaction-only'") && src.includes("execution:'execute'"),
   'modern widget: execute-on-send, interaction-only, Arabic, scoped action');
ok(src.includes('function prewarmTurnstile(){return tsLoadScript()') &&
   !src.includes('TS_PREWARM_MAX_AGE'),
   'prewarm loads script only, never executes before send');
const css = fs.readFileSync(__dirname + '/../madindz.css', 'utf8');
ok(css.includes('.turnstileBox{') &&
   css.includes('.turnstileBox{position:static') && css.includes('width:min(340px,100%)') && !css.includes('.turnstileBox{position:fixed'),
   'widget box in-flow inside composer, never a fixed overlay covering text');
ok(src.includes('const gen=tsGen;'),
   'cancel/reset generation captured at enqueue, queued calls die too');
ok(!src.includes('عطّل مانع الإعلانات') && src.includes('ما كملش التحقق. فكرتك محفوظة.'),
   'final failure copy is short and calm, no technical instructions');
ok(!integrated.includes('عطّل مانع الإعلانات') &&
   integrated.includes('ما كملش التحقق. نكملو بخطة على جهازك.'),
   'tool fallback copy is short, no old ad-block/network instructions');
ok(!resilience.includes('التحقق الأمني ما كملش'),
   'no duplicate verification toast beside the chat retry bubble');
ok(worker.includes('idempotency_key') && worker.includes('crypto.randomUUID()'),
   'siteverify retries transient failures idempotently, same verdict');
ok(worker.includes('token.length > 2048') && worker.includes('challenge_ts'),
   'server bounds token size and checks solved-at freshness');

ok(html.includes('id="hp"') && html.includes('tabindex="-1"') &&
   html.includes('name="hp_field"') && html.includes('readonly') &&
   !html.includes('name="website"') &&
   src.includes("hp:($('hp')||{}).value||''"),
   'honeypot hidden, anti-autofill name/readonly, sent empty by real chat');
const guard = worker.slice(worker.indexOf('async function guardSend'));
ok(guard.indexOf('honeypotTripped(body)') <
   guard.indexOf('rateLimit(request, env, bucket, limit)') &&
   guard.indexOf('rateLimit(request, env, bucket, limit)') <
   guard.indexOf('verifyTurnstileDetailed('),
   'order: honeypot -> rate limit -> Turnstile, cheapest first');
ok(src.includes('وصلنا بزاف طلبات في وقت قصير. هاد الحد يحمي حسابك والخدمة المجانية — فكرتك محفوظة هنا، استنى شوية وعاود.') &&
   worker.includes('وصلنا بزاف طلبات في وقت قصير. هاد الحد يحمي حسابك والخدمة المجانية — فكرتك محفوظة هنا، استنى شوية وعاود.'),
   'rate-limit copy short and reassuring, same in UI and Worker');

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
let widgetOpts = null, issued = 0, resets = 0, mode = 'ok';
const window = { turnstile: {
  render: (sel, opts) => { widgetOpts = opts; return 'w1'; },
  reset: () => { resets++; },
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

  /* 2) Prewarm = script only: never executes, never pops a box, and
     cannot poison the widget for the real send. */
  mode = 'interactive';
  const before = issued;
  const t2 = await prewarmTurnstile();
  ok(t2 === '', 'prewarm mints no token');
  ok(statusEl.hidden && !boxEl.classList.contains('ts-show'),
     'prewarm stays invisible');
  ok(issued === before, 'prewarm never executes the challenge');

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

  /* 6) Retry reset: widget reset is called and the resend mints a
     different token silently. */
  mode = 'ok';
  const prewarmed = await turnstileToken();
  ok(Boolean(prewarmed), 'token ready before retry');
  const issuedBeforeReset = issued, resetsBeforeReset = resets;
  resetTurnstile();
  ok(resets === resetsBeforeReset + 1, 'retry reset calls turnstile.reset() once');
  ok(statusEl.hidden && !boxEl.classList.contains('ts-show'),
     'retry reset shows no obstacle');
  const t5 = await takeTurnstile();
  ok(Boolean(t5) && t5 !== prewarmed && t5 !== t4,
     'resend uses a brand-new token, never the previous one');
  ok(issued > issuedBeforeReset, 'resend re-executes the widget after reset');
  ok(statusEl.hidden && !boxEl.classList.contains('ts-show'),
     'new token after retry reset stays silent');

  /* 7) Cancel also kills a call still QUEUED behind the interactive
     one: it must never mint a token after the cancel. */
  mode = 'interactive';
  const p1 = turnstileToken();
  await new Promise(r => setTimeout(r, 20));
  const p2 = turnstileToken();
  const issuedAtQueueCancel = issued;
  cancelTurnstileWait();
  ok((await p1) === '' && (await p2) === '',
     'cancel resolves active and queued calls empty');
  await new Promise(r => setTimeout(r, 30));
  ok(issued === issuedAtQueueCancel,
     'queued call never executes after cancel');
  ok(statusEl.hidden && !boxEl.classList.contains('ts-show'),
     'queue cancel leaves no obstacle');

  /* 8) Send path must not call undefined functions (28 Dec owner phone:
     «مبلكي ارسال» — send() called renderPending(), defined only in
     app.js which index.html never loads; the throw happened before the
     input cleared, so the button looked dead with no error shown).
     Every bare helper send()/new-chat call must be defined in a script
     index.html actually loads. */
  const extras = fs.readFileSync(__dirname + '/../extras.js', 'utf8');
  ok(src.includes('function renderPending()'),
     'renderPending defined in madindz.js (loaded), not only in app.js');
  ok(!html.includes('app.js') || src.includes('function renderPending()'),
     'send path does not depend on unloaded app.js');
  ok((src.match(/renderPending\(\)/g) || []).length >= 3,
     'renderPending definition plus send/new-chat call sites present');
  ok(!/MADINDZExtras=\{[^}]*\bspeak\b/.test(extras) ||
     extras.includes('function speak('),
     'extras export references no undefined speak');
  /* Behavioural: run the extracted renderPending against a fake DOM. */
  {
    const start = src.indexOf('function renderPending()');
    const end = src.indexOf('\nlet tsId=null', start);
    const fnSrc = src.slice(start, end);
    const mkEl = () => ({ children: [], dataset: {}, hidden: true, className: '',
      set innerHTML(v) { if (!v) this.children = []; }, get innerHTML() { return ''; },
      appendChild(c) { this.children.push(c); },
      setAttribute() {}, textContent: '' });
    const pendingEl = mkEl();
    const sandbox = { pendingFiles: [{ name: 'a.png' }, { name: 'b.pdf' }],
      $: id => (id === 'pending' ? pendingEl : null),
      document: { createElement: mkEl }, syncComposer() {} };
    require('vm').createContext(sandbox);
    require('vm').runInContext(fnSrc + ';renderPending();', sandbox);
    ok(pendingEl.hidden === false && pendingEl.children.length === 2,
       'renderPending shows one chip per pending file');
    sandbox.pendingFiles = [];
    require('vm').runInContext('renderPending();', sandbox);
    ok(pendingEl.hidden === true && pendingEl.children.length === 0,
       'renderPending clears and hides when no files (send path)');
  }

  console.log('turnstile-silent tests OK:', n);
})().catch(e => { console.error(e); process.exit(1); });
