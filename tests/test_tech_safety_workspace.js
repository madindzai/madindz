/* تقني safety workspace guard (owner 29 Dec 2026: «زيدهم» — safety +
   real approval missing from the example). Stop really aborts and never
   retries, progress is the real step (1-3 of 3), approval needs the
   read-and-understand checkbox + explicit confirm, and approving the
   plan calls NO api and executes nothing. */
const fs = require('fs'), vm = require('vm');
let n = 0, f = 0;
const ok = (c, m) => { n++; if (!c) { f++; console.log('FAIL', m); } };
const h = fs.readFileSync('tech.html', 'utf8'),
      c = fs.readFileSync('tech.css', 'utf8'),
      j = fs.readFileSync('tech.js', 'utf8');

/* workspace surface, honest state */
ok(h.includes('مساحة التحكم') && h.includes('أنت المتحكم'), 'control workspace');
ok(h.includes('الجسر مع الجهاز') && h.includes('غير مرتبط') &&
   h.includes('مقفول — بموافقتك الصريحة'), 'bridge/execution honestly locked');
ok(h.includes('id="techStop"') && h.includes('disabled>وقّف'), 'stop starts disabled');
ok(h.includes('role="progressbar"') && h.includes('aria-valuemax="3"') &&
   h.includes('الخطوة ١ من ٣'), 'real step progress, no fake percent');
ok(h.includes('id="techLog"') && h.includes('سجل المهمة'), 'mission log');
ok(h.includes('id="techAgree"') && h.includes('قريت الخطة') &&
   h.includes('الموافقة عليها ما تنفذ والو'), 'explicit understanding checkbox');
ok(h.includes('id="techConfirm"') && h.includes('تأكيد صريح') &&
   h.includes('نعم، نوافق') && h.includes('تراجع'), 'two-step explicit confirm');
ok(h.includes('نوافق على الخطة') && h.includes('نرفض الخطة') &&
   h.includes('id="techApprove" disabled'), 'approval gated, plan only');
ok(!/جسر متصل|يتنفذ تلقائياً|تنفيذ فوري|تم التنفيذ/.test(h), 'no fake execution claim');
const code = j.replace(/\/\*[\s\S]*?\*\//g, '');
ok(!code.includes('/api/bridge') && !code.includes('/api/execute'),
  'no execution API anywhere');
ok(c.includes('.techStop{min-height:50px') && c.includes('.techBar') &&
   c.includes('#0b5ed7') && c.includes('#e2497f'), 'stop/progress styled, gradient locked');
ok(h.includes('/tech.css?v=2026d29y') && h.includes('/tech.js?v=2026d29y'), 'cache bumped');

/* ---- behavioral: run tech.js in a stub DOM ---- */
class El {
  constructor() {
    this.children = []; this.listeners = {}; this.attrs = {};
    this.style = {}; this.className = ''; this.textContent = '';
    this.value = ''; this.disabled = false; this.checked = false;
    this.hidden = false;
    this.classList = { add() {}, remove() {} };
  }
  get firstChild() { return this.children[0] || null; }
  get lastChild() { return this.children[this.children.length - 1] || null; }
  appendChild(x) { this.children.push(x); return x; }
  insertBefore(x, ref) {
    const i = ref ? this.children.indexOf(ref) : -1;
    if (i < 0) this.children.push(x); else this.children.splice(i, 0, x);
    return x;
  }
  removeChild(x) { this.children = this.children.filter(y => y !== x); return x; }
  addEventListener(ev, fn) { this.listeners[ev] = fn; }
  setAttribute(k, v) { this.attrs[k] = v; }
  getAttribute(k) { return this.attrs[k]; }
  removeAttribute(k) { delete this.attrs[k]; }
  focus() {}
  click() { if (this.listeners.click) this.listeners.click(); }
  querySelector() { return this._submit || null; }
}
const ids = ['techForm','techText','techStatus','techAnswer','techAnswerText',
  'techState','techStateTx','techLog','techStop','techCurrent','techAgree',
  'techApprove','techReject','techConfirm','techAnswerBadge',
  'techApprovalNote','techConfirmYes','techConfirmNo','techBar',
  'techBarFill','techStepTx'];
const els = {}; ids.forEach(id => { els[id] = new El(); });
els.techForm._submit = new El();
els.techAgree.disabled = els.techApprove.disabled = els.techReject.disabled = true;
els.techStop.disabled = true; els.techConfirm.hidden = true;
const planLis = [1, 2, 3].map(i => { const e = new El(); e.attrs['data-step'] = String(i); return e; });
let fetchCalls = 0, fetchMode = 'ok';
const sandbox = {
  console, setTimeout, URLSearchParams, TextDecoder, AbortController, DOMException,
  localStorage: { getItem: () => null },
  location: { search: '' },
  document: {
    body: new El(),
    querySelector: () => null,
    querySelectorAll: sel => sel === '#techPlan li' ? planLis : [],
    getElementById: id => els[id] || null,
    createElement: () => new El(),
    head: new El(),
  },
  fetch: (url, opts) => {
    fetchCalls++;
    if (fetchMode === 'hang') return new Promise((_, reject) => {
      opts.signal.addEventListener('abort', () =>
        reject(new DOMException('stopped', 'AbortError')));
    });
    return Promise.resolve({
      ok: true,
      headers: { get: () => 'application/json' },
      text: async () => JSON.stringify({ response: 'خطة آمنة خطوة بخطوة.' }),
    });
  },
};
sandbox.window = sandbox;
let tsCb = null;
sandbox.turnstile = {
  render: (sel, o) => { tsCb = o.callback; o.callback('tok'); return 1; },
  reset() {}, execute() { if (tsCb) tsCb('tok'); },
};
vm.createContext(sandbox);
vm.runInContext(j, sandbox);

(async () => {
  const submit = els.techForm.listeners.submit;
  els.techText.value = 'حاسوبي ثقيل، واش نفحص؟';
  await submit({ preventDefault() {} });
  ok(els.techAnswerText.textContent.includes('خطة آمنة'), 'plan arrives');
  ok(els.techBar.attrs['aria-valuenow'] === '3' &&
     els.techStepTx.textContent.includes('الخطوة ٣ من ٣'), 'progress = real step 3/3');
  ok(els.techAgree.disabled === false && els.techReject.disabled === false &&
     els.techApprove.disabled === true, 'approve locked until checkbox');
  els.techApprove.click();
  ok(els.techConfirm.hidden === true, 'no confirm without understanding');
  els.techAgree.checked = true; els.techAgree.listeners.change();
  ok(els.techApprove.disabled === false, 'checkbox unlocks approve');
  els.techApprove.click();
  ok(els.techConfirm.hidden === false, 'explicit confirm shown');
  els.techConfirmNo.click();
  ok(els.techConfirm.hidden === true &&
     els.techLog.children.some(li => li.children[1].textContent.includes('تراجعت')),
     'retract logged, nothing approved');
  const before = fetchCalls;
  els.techApprove.click(); els.techConfirmYes.click();
  ok(els.techAnswerBadge.textContent.includes('وافقت على الخطة — لا تنفيذ') &&
     els.techApprove.disabled && els.techReject.disabled,
     'approved plan, controls locked again');
  ok(fetchCalls === before, 'approval called no API, executed nothing');
  ok(els.techApprovalNote.textContent.includes('ما تنفذ والو'),
     'honest no-execution note after approval');

  /* reject path */
  await submit({ preventDefault() {} });
  els.techReject.click();
  ok(els.techAnswerBadge.textContent.includes('رفضت الخطة') &&
     els.techBar.attrs['aria-valuenow'] === '1', 'reject resets to step 1');

  /* stop path: abort, no retry */
  fetchMode = 'hang';
  const callsBeforeStop = fetchCalls;
  const pending = submit({ preventDefault() {} });
  await new Promise(r => setTimeout(r, 30));
  ok(els.techStop.disabled === false, 'stop enabled while asking');
  els.techStop.click();
  await pending;
  await new Promise(r => setTimeout(r, 30));
  ok(els.techStatus.textContent.includes('توقفت المهمة بطلبك'), 'stopped by user');
  ok(fetchCalls === callsBeforeStop + 1, 'stop never retries');
  ok(els.techStop.disabled === true, 'stop disabled after stop');

  console.log(`tech_safety_workspace ${n - f}/${n}`);
  process.exit(f ? 1 : 0);
})().catch(e => { console.log('FAIL harness', e.message); process.exit(1); });
