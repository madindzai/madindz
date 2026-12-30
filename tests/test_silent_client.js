/* Silent client bugs: language at the source, awaited tech wipe,
   tech follow-up + step deadline, screen-reader streaming, dead
   tech rows, honest approval handoff. Behavioural where possible. */
const fs = require('fs');
let n = 0, f = 0;
const ok = (c, m) => { n++; if (!c) { f++; console.log('FAIL', m); } };
const r = file => fs.readFileSync(file, 'utf8');
const mad = r('madindz.js'), integ = r('integrated.js'),
      tech = r('tech.js'), techHtml = r('tech.html'),
      index = r('index.html'), techCss = r('tech.css');
const AR = /[\u0600-\u06FF]/;

/* 1) UI language helper + toast localization at the source */
function langApi(lang) {
  const seg = mad.slice(mad.indexOf('const uiLang='),
                        mad.indexOf('/* tech-db helpers'));
  const window = { __madindzLang: lang };
  const document = { documentElement: { lang: 'ar' } };
  const localStorage = { getItem: () => lang };
  const location = { search: '' };
  return new Function('window', 'document', 'localStorage', 'location',
    seg + ';return {uiLang, L3, TOAST_L10N, localizeToast};')(
    window, document, localStorage, location);
}
for (const lang of ['ar', 'fr', 'en']) {
  const api = langApi(lang);
  ok(api.uiLang() === lang, 'uiLang ' + lang);
  ok(api.L3('عربي', 'français', 'english') ===
     (lang === 'ar' ? 'عربي' : lang === 'fr' ? 'français' : 'english'),
     'L3 picks ' + lang);
}
const fr = langApi('fr'), en = langApi('en');
for (const file of ['madindz.js', 'extras.js', 'proactive.js']) {
  const src = r(file);
  for (const m of src.matchAll(/toast\('([^']{2,160})'\)/g)) {
    const ar = m[1];
    ok(fr.TOAST_L10N[ar] && !AR.test(fr.localizeToast(ar)) &&
       !AR.test(en.localizeToast(ar)),
       file + ' toast localized fr/en: ' + ar);
  }
}
ok(!/toast\('[^']*[\u0600-\u06FF][^']*'\)/.test(integ),
   'integrated toasts localized at call site, none Arabic-only');
ok(mad.includes("language:uiLang()"), 'chat client sends UI language');
ok(!integ.includes("toast('ما زال: '"), 'poster missing alert localized');

/* 2) tech-db helpers: awaited delete/restore, honest failure */
function fakeIdb(opts) {
  opts = opts || {};
  const rows = opts.rows || [{ id: 'a', result: 'x' }];
  const later = fn => setTimeout(fn, 0);
  return {
    open() {
      const req = {};
      later(() => {
        req.result = {
          close() { this.closed = true; },
          createObjectStore() {},
          transaction() {
            const tx = {};
            tx.objectStore = () => ({
              getAll() {
                const g = {};
                later(() => { g.result = rows; g.onsuccess && g.onsuccess(); });
                return g;
              },
              put(row) { rows.push(row); later(() => tx.oncomplete && tx.oncomplete()); },
            });
            return tx;
          },
        };
        if (req.onupgradeneeded) req.onupgradeneeded();
        if (opts.openError) { req.onerror && req.onerror(); }
        else req.onsuccess && req.onsuccess();
      });
      return req;
    },
    deleteDatabase() {
      const req = {};
      later(() => {
        if (opts.blocked) req.onblocked && req.onblocked();
        else if (opts.deleteError) req.onerror && req.onerror();
        else req.onsuccess && req.onsuccess();
      });
      return req;
    },
  };
}
(async () => {
  const seg = mad.slice(mad.indexOf('function techDbRead'),
                        mad.indexOf('/* tech-db helpers end */'));
  const api = new Function(seg + ';return {techDbRead, techDbDelete, techDbRestore};')();
  const rows = await api.techDbRead(fakeIdb());
  ok(Array.isArray(rows) && rows.length === 1, 'techDbRead returns rows');
  ok(await api.techDbRead(fakeIdb({ openError: true })) === null,
     'techDbRead failure is null, not empty success');
  ok(await api.techDbDelete(fakeIdb()) === true, 'techDbDelete awaited success');
  ok(await api.techDbDelete(fakeIdb({ deleteError: true })) === false,
     'techDbDelete error is false');
  ok(await api.techDbDelete(fakeIdb({ blocked: true }), 20) === false,
     'techDbDelete blocked is false, no claimed success');
  const store = [];
  ok(await api.techDbRestore([{ id: 'b' }], fakeIdb({ rows: store })) === true &&
     store.length === 1, 'techDbRestore puts rows back (undo)');
  ok(mad.includes('const techGone=await techDbDelete()'),
     'main wipe awaits tech delete');
  ok(mad.includes('window.__wipeTechTasks=wipeTechTasks'),
     'main wipe keeps tech snapshot for undo');
  ok(mad.includes('const restored=await techDbRestore(rows)'),
     'wipe undo awaits tech restore');
  ok(!mad.includes('window.__wipeTechTasks=wipeTechTasks;') ||
     mad.includes('const wipeTechTasks=await techDbRead()'),
     'no undefined wipeTechTasks reference');
  ok(mad.includes('تخزين منفصل لا يصل إليه هذا المسح') &&
     mad.includes('https://tech.madindz.eu.org/'),
     'honest subdomain-storage text with tech link');
  ok(tech.includes("rq.onblocked") && tech.includes("tt('wipeFail')") &&
     tech.includes("tt('wipeDone')"),
     'tech wipe awaited with honest done/fail');

  /* 3) follow-up carries previous code only on a follow-up cue */
  const fseg = tech.slice(tech.indexOf('function techIsFollowUp'),
                          tech.indexOf('/* tech follow-up helpers end */'));
  const fapi = new Function(fseg + ';return {techIsFollowUp, techFollowUpText};')();
  ok(fapi.techIsFollowUp('غيّر اللون'), 'follow-up cue ar');
  ok(fapi.techIsFollowUp('change the color'), 'follow-up cue en');
  ok(fapi.techIsFollowUp('change la couleur'), 'follow-up cue fr');
  ok(!fapi.techIsFollowUp('اصنع صفحة فيها عنوان وزر'), 'fresh task is not follow-up');
  const carried = fapi.techFollowUpText('غيّر اللون', '```html\n<p>old</p>\n```');
  ok(carried.includes('<p>old</p>') && carried.startsWith('غيّر اللون'),
     'previous code reaches the model on follow-up');
  ok(fapi.techFollowUpText('اصنع صفحة جديدة', '<p>old</p>') === 'اصنع صفحة جديدة',
     'fresh task does not drag old code');
  ok(fapi.techFollowUpText('غيّر اللون', '') === 'غيّر اللون',
     'no previous result, nothing invented');
  ok(tech.includes('techFollowUpText(clean,prevResult)'),
     'submit wires follow-up text');

  /* 3b) step deadline fires during the stream, partial kept */
  const aseg = tech.slice(tech.indexOf('async function techAsk'),
                          tech.indexOf('  form.addEventListener'));
  const enc = new TextEncoder();
  let call = 0;
  const fetchStub = (url, opts) => Promise.resolve({
    ok: true,
    body: { getReader: () => ({ read() {
      call++;
      if (call === 1) return Promise.resolve({
        done: false,
        value: enc.encode('event: delta\ndata: {"text":"partial-code"}\n\n'),
      });
      return new Promise((_, reject) => {
        opts.signal.addEventListener('abort',
          () => reject(new DOMException('aborted', 'AbortError')), { once: true });
      });
    } }) },
  });
  const techAsk = new Function('window', 'token', 'fetch', 'status',
    'techWing', 'techKind', 'techLang', 'techTask',
    aseg + ';return techAsk;')(
    globalThis, async () => 'tok', fetchStub, { textContent: '' },
    'general', 'build', 'ar', { id: 't1' });
  let timeoutErr = null;
  try { await techAsk('ابنِ صفحة', null, undefined, 30); }
  catch (e) { timeoutErr = e; }
  ok(timeoutErr && timeoutErr.code === 'timeout',
     'hanging step hits its deadline during the step');
  ok(timeoutErr && timeoutErr.partial === 'partial-code',
     'timeout keeps the partial result');
  ok(tech.includes("e.code==='timeout'") && tech.includes("tt('timeout')"),
     'timeout shown in one simple sentence');

  /* 4) screen readers: no live streaming, one final announcement */
  ok(!index.includes('<main id="chat" aria-live'), 'chat stream not a live region');
  ok(index.includes('id="srAnnouncer" role="status"'), 'chat announcer present');
  ok(mad.includes('announceOnce(answer)'), 'chat announces once at completion');
  ok(!mad.includes("wait.removeAttribute('aria-busy')}answer+="),
     'aria-busy not dropped on first token');
  ok(mad.includes("wait.removeAttribute('aria-busy')") &&
     mad.includes('if(!imgRetrying)'),
     'aria-busy cleared at completion');
  ok(!techHtml.includes('aria-live="polite"'), 'tech stream not a live region');
  ok(techHtml.includes('id="techAnnouncer" role="status"'), 'tech announcer present');
  ok(tech.includes("answer.setAttribute('aria-busy','true')") &&
     tech.includes("answer.setAttribute('aria-busy','false')"),
     'tech aria-busy spans the whole step');
  ok(!techHtml.includes('id="techStatus" role="status"'),
     'tech progress text is visual only');

  /* 5) dead tech rows gone from DOM, listeners and styles */
  ok(!techHtml.includes('techCanvas') && !techHtml.includes('techKinds') &&
     !techHtml.includes('data-kind=') && !techHtml.includes('data-wing='),
     'dead rows out of DOM');
  ok(!tech.includes('syncPreview') && !tech.includes("querySelectorAll('.techKind"),
     'dead row listeners out');
  ok(!techCss.includes('.techCanvas') && !techCss.includes('.techKind'),
     'dead row styles out');

  /* 6) approval handoff: manual link, no fake transfer success */
  ok(tech.includes('function manualLink') && tech.includes("tt('handoffBlocked')"),
     'blocked window shows a manual link');
  ok(tech.includes('if(!j.handoff)') && tech.includes("tt('handoffMissing')"),
     'missing CACHE handoff is honest, not success');
  ok(!tech.includes("tt('approveOk')+' '+(techTask.wing"),
     'no approveOk claim when the window was blocked');
  for (const key of ['handoffBlocked', 'handoffMissing', 'openLink',
                     'timeout', 'wipeDone', 'wipeFail'])
    ok((tech.match(new RegExp(key + ':', 'g')) || []).length === 3,
       'tech string in ar/fr/en: ' + key);

  console.log(`silent_client ${n - f}/${n}`);
  process.exit(f ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
