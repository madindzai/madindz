/* Owner 2026-12-30: «حاب تدير؟» spelling, return breaks, assistant
   did not answer. Three root regressions in one batch:
   1. hero is «واش حاب تدير؟» everywhere, no bare form left;
   2. handleChat persona switch must not read `lastUser` before its
      const declaration (TDZ ReferenceError -> bare 500, no reply)
      for programming/video/project requests;
   3. sheet history: switching sheets / returning from settings
      removes .show from the old sheet before the new one gets it —
      that transient must not consume history or the destination
      sheet gets closed by the popstate Escape. */
const fs = require('fs');
let n = 0; const ok = (c, m) => { if (!c) throw new Error(m); n++; };

for (const f of ['index.html', 'integrated.js', 'madindz.js',
                 'dict-main.js', 'i18n-dict.js', 'studio/dict-studio.js']) {
  const s = fs.readFileSync(f, 'utf8');
  ok(s.includes('واش حاب تدير؟'), f + ' hero correct');
  ok(!/(?<!واش )حاب تدير؟/.test(s), f + ' no bare hero spelling');
}

const w = fs.readFileSync('_worker.js', 'utf8');
const chat = w.slice(w.indexOf('async function handleChat'),
                     w.indexOf('const askText ='));
ok(chat.indexOf('const lastTxt =') > -1 &&
   chat.indexOf('const lastTxt =') < chat.indexOf('!readyIntent(lastTxt)'),
   'lastTxt computed before persona switch uses it');
ok(!chat.includes('readyIntent(lastUser'),
   'no TDZ read of lastUser in persona switch');
ok(chat.includes('typeof m.content === "string"'),
   'lastTxt is string-safe');

/* Simulate the resilience sheet-history segment with fake DOM/history. */
const r = fs.readFileSync('resilience.js', 'utf8');
const seg = r.slice(r.indexOf('let sheetPushed'), r.indexOf('const vv='));
ok(seg.includes('sheetBackTimer') && seg.includes('cancelSheetBack'),
   'transient sheet switch guarded');
let open = false, pushes = 0, backs = 0, observerCb = null, popCb = null;
const timers = new Map(); let timerId = 0;
const sheetRec = [{ target: { classList: { contains: c => c === 'sheet' } } }];
const notify = () => observerCb(sheetRec);
const runTimers = () => { const fns = [...timers.values()]; timers.clear();
  fns.forEach(fn => fn()); };
class FakeKeyboardEvent { constructor(type, opts) { this.type = type; Object.assign(this, opts); } }
const documentStub = {
  body: {},
  querySelector: () => (open ? {} : null),
  dispatchEvent: () => { open = false; return true; },
};
new Function('document', 'window', 'history', 'MutationObserver',
  'KeyboardEvent', 'setTimeout', 'clearTimeout', seg)(
  documentStub,
  { addEventListener: (ev, fn) => { if (ev === 'popstate') popCb = fn; } },
  { pushState: () => { pushes++; }, back: () => { backs++; } },
  class { constructor(cb) { observerCb = cb; } observe() {} },
  FakeKeyboardEvent,
  (fn) => { timers.set(++timerId, fn); return timerId; },
  (id) => { timers.delete(id); });

open = true; notify();
ok(pushes === 1 && backs === 0, 'sheet open pushes one history entry');
/* Switch sheets / return from settings: transient no .show. */
open = false; notify(); open = true; notify(); runTimers();
ok(pushes === 1 && backs === 0, 'sheet switch transient keeps destination');
/* Real UI close consumes the entry once, after the recheck delay. */
open = false; notify(); runTimers();
ok(pushes === 1 && backs === 1, 'UI close backs once');
/* UI close then phone back before the delay: no double back. */
open = true; notify(); open = false; notify(); popCb(); runTimers();
ok(pushes === 2 && backs === 1, 'phone back during close does not double-back');
/* Phone back with sheet open closes it, no extra back. */
open = true; notify(); popCb(); notify(); runTimers();
ok(pushes === 3 && backs === 1 && open === false, 'phone back closes sheet once');
/* Return from settings to previous sheet survives. */
open = true; notify(); open = false; notify(); open = true; notify(); runTimers();
ok(pushes === 4 && backs === 1 && open === true, 'settings return survives');

console.log('reply_back_hero', n + '/' + n);
