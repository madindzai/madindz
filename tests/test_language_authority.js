/* Language authority (owner 30 Dec): saved choice is the sole
   authority everywhere; ?lang= is a first seed only. Scenario:
   Darija chosen, chat written, chat wiped, undo/reload — the
   language must never flip to French by itself. */
const fs = require('fs'), path = require('path'), assert = require('assert'), vm = require('vm');
const root = path.join(__dirname, '..');
const read = f => fs.readFileSync(path.join(root, f), 'utf8');
let n = 0; const ok = (v, m) => { assert(v, m); n++; };

// Run the real i18n loader in a fake page.
function runLoader({ saved, search }) {
  const store = {};
  if (saved) store['madindz-lang'] = saved;
  const listeners = {};
  const page = {
    store, replaced: null, dictLoaded: false,
    documentElement: {},
  };
  const sandbox = {
    URL, URLSearchParams, console,
    location: { search, href: 'https://madindz.eu.org/today' + search, pathname: '/today', hash: '', hostname: 'madindz.eu.org' },
    localStorage: {
      getItem: k => (k in store ? store[k] : null),
      setItem: (k, v) => { store[k] = String(v); },
    },
    sessionStorage: { setItem() {} },
    history: { replaceState: (a, b, url) => { page.replaced = url; } },
    document: {
      documentElement: page.documentElement, readyState: 'complete',
      addEventListener: (ev, fn) => { listeners[ev] = fn; },
      querySelectorAll: () => [],
      createElement: () => ({}),
      head: { appendChild: () => { page.dictLoaded = true; } },
    },
  };
  sandbox.window = sandbox;
  vm.createContext(sandbox);
  vm.runInContext(read('i18n.js'), sandbox);
  page.lang = sandbox.window.MADINDZI18N ? sandbox.window.MADINDZI18N.lang : '(dict)';
  page.click = href => {
    const a = { href };
    listeners.click({ target: { closest: () => a } });
    return a.href;
  };
  return page;
}

// 1. Owner scenario: Darija saved, stale ?lang=fr in URL, wipe +
//    undo reloads the page — language stays Darija, param scrubbed.
let p = runLoader({ saved: 'ar', search: '?lang=fr' });
ok(p.lang === 'ar', 'saved Darija beats stale ?lang=fr');
ok(p.store['madindz-lang'] === 'ar', 'stale param does not overwrite saved choice');
ok(p.replaced === '/today', 'stale lang param scrubbed from URL');
ok(!p.dictLoaded, 'no fr/en dictionary loaded for Darija');
p = runLoader({ saved: p.store['madindz-lang'], search: '?lang=fr' }); // undo reload
ok(p.lang === 'ar' && p.store['madindz-lang'] === 'ar', 'after wipe/undo reload language still Darija');

// 2. Seed only: no saved choice, explicit ?lang=fr arrival seeds fr.
p = runLoader({ saved: null, search: '?lang=fr' });
ok(p.dictLoaded, 'first arrival ?lang=fr seeds French');
ok(p.store['madindz-lang'] === 'fr', 'seed is saved once');
p = runLoader({ saved: 'fr', search: '?lang=ar' });
ok(p.dictLoaded && p.store['madindz-lang'] === 'fr', 'saved French beats stale ?lang=ar');

// 3. No saved, no param: Darija default, never browser language.
p = runLoader({ saved: null, search: '' });
ok(p.lang === 'ar' && !p.dictLoaded, 'default is Darija');

// 4. Explicit language link writes the choice before navigating.
p = runLoader({ saved: 'ar', search: '' });
const href = p.click('https://madindz.eu.org/today?lang=fr');
ok(p.store['madindz-lang'] === 'fr', 'explicit link writes choice first');
ok(!href.includes('lang='), 'explicit link navigates without stale param');

// 5. Every surface reads saved before ?lang=; no browser-language
//    default; uiLang never reads the URL; dead handler gone.
for (const f of ['integrated.js', 'i18n.js', 'i18n-dict.js', 'tech.js', 'studio/studio.js']) {
  const s = read(f);
  ok(!s.includes('navigator.language'), f + ': no browser-language default');
  const savedAt = s.indexOf("localStorage.getItem('madindz-lang')") >= 0
    ? s.indexOf("localStorage.getItem('madindz-lang')")
    : s.indexOf('localStorage.getItem("madindz-lang")');
  const qAt = Math.max(s.indexOf("get('lang')"), s.indexOf('get("lang")'));
  ok(savedAt >= 0 && qAt > savedAt, f + ': saved choice read before ?lang=');
}
const main = read('madindz.js');
const uiLang = main.slice(main.indexOf('const uiLang'), main.indexOf('const L3'));
ok(!uiLang.includes('searchParams'), 'uiLang never reads ?lang=');
ok(uiLang.indexOf('__madindzLang') < uiLang.indexOf('madindz-lang'), 'uiLang: current choice first');
ok(!main.includes('ما تبدلتش في هذي النسخة'), 'dead language handler deleted');
ok(main.includes("MADINDZL3||(a=>a))('تمسح المسودة"), 'delete-draft confirm localized ar/fr/en');
const integrated = read('integrated.js');
ok(integrated.includes("try{localStorage.setItem('madindz-lang',lang)}catch(e){}"), 'applyLang storage write protected');
ok(integrated.includes("u.searchParams.delete('lang')"), 'applyLang syncs URL, stale param removed');
ok(read('studio/studio.js').includes('u.searchParams.delete("lang")'), 'studio apply syncs URL');
ok(!read('studio/studio.js').includes('?lang=" + MDZ_LANG'), 'studio back link carries no stale lang');
ok(!read('i18n-dict.js').includes("searchParams.set('lang'"), 'subpages stamp no stale lang on links');

console.log('test_language_authority', n + '/' + n);
