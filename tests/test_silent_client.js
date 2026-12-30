/* Silent client bugs: language at the source, awaited tech wipe,
   tech follow-up + step deadline, screen-reader streaming, dead
   tech rows, honest approval handoff. Behavioural where possible. */
const fs = require('fs');
let n = 0, f = 0;
const ok = (c, m) => { n++; if (!c) { f++; console.log('FAIL', m); } };
const r = file => fs.readFileSync(file, 'utf8');
const mad = r('madindz.js'), integ = r('integrated.js'), index = r('index.html');
const AR = /[\u0600-\u06FF]/;

/* 1) UI language helper + toast localization at the source */
function langApi(lang) {
  const seg = mad.slice(mad.indexOf('const uiLang='),
                        mad.indexOf('/* Legacy Tech storage'));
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

/* 2) legacy tech storage: delete-only cleanup, honest failure */
function fakeIdb(opts) {
  opts = opts || {};
  const later = fn => setTimeout(fn, 0);
  return { deleteDatabase() {
    const req = {};
    later(() => {
      if (opts.blocked) req.onblocked && req.onblocked();
      else if (opts.deleteError) req.onerror && req.onerror();
      else req.onsuccess && req.onsuccess();
    });
    return req;
  } };
}
(async () => {
  const seg = mad.slice(mad.indexOf('function techDbDelete'),
                        mad.indexOf("try{localStorage.removeItem('madindz-tech-draft')"));
  const api = new Function(seg + ';return {techDbDelete};')();
  ok(await api.techDbDelete(fakeIdb()) === true, 'legacy tech db delete awaited');
  ok(await api.techDbDelete(fakeIdb({ deleteError: true })) === false,
     'delete error is false, no claimed success');
  ok(await api.techDbDelete(fakeIdb({ blocked: true }), 20) === false,
     'delete blocked is false');
  ok(mad.includes("localStorage.removeItem('madindz-tech-draft')"),
     'legacy tech draft erased silently');
  ok(mad.includes("m.content.includes('```')?4000:1200"),
     'code follow-up keeps previous code in history');

  /* 4) screen readers: no live streaming, one final announcement */
  ok(!index.includes('<main id="chat" aria-live'), 'chat stream not a live region');
  ok(index.includes('id="srAnnouncer" role="status"'), 'chat announcer present');
  ok(mad.includes('announceOnce(answer)'), 'chat announces once at completion');
  ok(!mad.includes("wait.removeAttribute('aria-busy')}answer+="),
     'aria-busy not dropped on first token');
  ok(mad.includes("wait.removeAttribute('aria-busy')") &&
     mad.includes('if(!imgRetrying)'),
     'aria-busy cleared at completion');

  /* 5) tech section gone, coding stays in chat */
  ok(!require('fs').existsSync('tech.html'), 'tech page deleted');
  ok(!index.includes('techNav') && !mad.includes('open_tech'),
     'no tech link or command');
  ok(mad.includes('decorateCodeBlocks') && mad.includes("mk('preview'"),
     'code copy/download/preview in chat');

  console.log(`silent_client ${n - f}/${n}`);
  process.exit(f ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
