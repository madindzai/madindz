/* Smart touches (owner 30 Dec): live result card, exactly three
   contextual next steps, one resume card, self-explaining
   attachment, unambiguous memory + no-memory chat, honest ?lang=
   offer, Escape closes every panel, offline shell SW that never
   traps a release. Identity is DZ: Algerian Darija is the strength;
   Tunisian/Moroccan are understood as a service, never the default. */
const fs = require('fs'), path = require('path'), assert = require('assert'), vm = require('vm');
const root = path.join(__dirname, '..');
const read = f => fs.readFileSync(path.join(root, f), 'utf8');
let n = 0; const ok = (v, m) => { assert(v, m); n++; };
const madindz = read('madindz.js'), integrated = read('integrated.js'),
  boot = read('boot.js'), extras = read('extras.js'),
  proactive = read('proactive.js'), i18n = read('i18n.js'), sw = read('sw.js');

/* DZ identity/defaults in every touched file. */
for (const [name, s] of [['madindz', madindz], ['integrated', integrated],
  ['boot', boot], ['extras', extras], ['proactive', proactive],
  ['i18n', i18n], ['sw', sw]]) {
  ok(!/ar-MA|ar-TN|fr-MA|\+212|\+216|Moroccan Darija|darija marocaine/i.test(s),
     name + ': no other-country identity/default');
}
ok(madindz.includes('ar-DZ') && integrated.includes("'ar-DZ'") &&
   integrated.includes("'fr-DZ'"), 'DZ locales are the defaults');

/* 1+2. Result card actions in one place + three next steps. */
for (const label of ['انسخ', 'عدّل', 'نزّل', 'شارك'])
  ok(madindz.includes("['" + label + "',false,"), 'result action ' + label);
ok(madindz.includes('navigator.share') && madindz.includes('madindz-result.txt'),
   'share + download are real executors');
ok(madindz.includes('edited=v') && madindz.includes('persistChat()'),
   'inline edit updates the saved result');
ok(integrated.includes('id="ocShareResult"'), 'merchant card share in place');
ok((integrated.match(/data-oc-next-prompt=/g) || []).length === 3,
   'merchant card exactly three next steps');
ok((proactive.match(/next:\[/g) || []).length === 4 &&
   proactive.includes('p.next.map'), 'proactive keeps its three next steps');

const kindsSrc = madindz.slice(madindz.indexOf('function nextStepKinds'),
  madindz.indexOf('window.MADINDZNextSteps'));
const nextStepKinds = vm.runInNewContext(kindsSrc + ';nextStepKinds');
const cases = [
  ['اكتب رسالة للمحل', 'نص الرسالة', ['shorter', 'darija', 'next']],
  ['اشرح الدرس', 'الشرح', ['example', 'darija', 'summarize']],
  ['خطة مشروع', 'المراحل', ['next', 'summarize', 'shorter']],
  ['كود', '```js\n1\n```', ['example', 'summarize', 'next']],
  ['سلام', 'مرحبا', ['summarize', 'darija', 'next']],
];
for (const [q, t, want] of cases) {
  const got = nextStepKinds(q, t).map(a => a[0]);
  ok(got.length === 3 && new Set(got).size === 3, 'exactly three steps: ' + q);
  ok(JSON.stringify(got) === JSON.stringify(want),
     'context steps ' + q + ' -> ' + got.join(','));
}

/* 3. One resume card: latest unfinished wins, expired ignored. */
const resumeSrc = extras.slice(extras.indexOf('function latestUnfinished'),
  extras.indexOf('window.MADINDZLatestUnfinished'));
function latestWith(store) {
  const sandbox = { localStorage: { getItem: k => store[k] || null },
    CHAT_KEY: 'madindz-real-chat-v1', Date, JSON, String };
  return vm.runInNewContext(resumeSrc + ';latestUnfinished()', sandbox);
}
const now = Date.now();
let item = latestWith({
  'madindz-draft-sync-v1': JSON.stringify({ idea: 'مسودة قديمة', expiresAt: now + 80000000 }),
  'madindz-service-memory': JSON.stringify({ idea: 'خدمة أحدث', at: new Date(now).toISOString() }),
});
ok(item && item.kind === 'service', 'latest unfinished is the newest');
item = latestWith({
  'madindz-draft-sync-v1': JSON.stringify({ idea: 'مسودة منتهية', expiresAt: now - 1 }),
});
ok(item === null, 'expired draft never offered');
item = latestWith({
  'madindz-real-chat-v1': JSON.stringify({ savedAt: now,
    msgs: [{ role: 'user', content: 'سؤال بلا جواب' }] }),
});
ok(item && item.kind === 'chat', 'unanswered last message resumes');
item = latestWith({
  'madindz-real-chat-v1': JSON.stringify({ savedAt: now,
    msgs: [{ role: 'user', content: 'س' }, { role: 'assistant', content: 'ج' }] }),
});
ok(item === null, 'answered chat is not unfinished work');
ok(extras.includes("card.id='resumeCard'") &&
   extras.includes("document.querySelector('.proResume')"),
   'one resume card only, never duplicated');

/* 4. Attachment explains itself with three fitting actions. */
ok(extras.includes('data-attach-plan') && madindz.includes('MADINDZAttachPlanRender'), 'attach plan rendered (lazy extras)');
for (const s of ['صورة جاهزة', 'جدول جاهز', 'ملف جاهز', 'اشرح الصورة',
  'حوّلها لإعلان', 'استخرج النص', 'لخّص الجدول', 'نظّم الجدول',
  'لخّص الملف', 'صحّح النص', 'حوّله لنقاط'])
  ok(extras.includes(s), 'attach action: ' + s);

/* 5. Memory without ambiguity. */
ok(extras.includes('يتذكر عني'), 'memory list named plainly');
ok(extras.includes('data-mdel') && extras.includes('data-smdel'),
   'every memory item deletable (device + server)');
ok(extras.includes('id="swNoMemory"') && extras.includes('محادثة بلا ذاكرة'),
   'no-memory chat switch exists');
ok(madindz.includes("sessionStorage.getItem('madindz-no-memory')==='1'") &&
   madindz.includes('&&!noMemoryChat()'),
   'no-memory gates memory use');
ok(madindz.includes('function persistChat(){if(noMemoryChat())return;'),
   'no-memory chat is not persisted');
ok(proactive.includes('service-memory-no-memory-chat'),
   'service memory respects no-memory chat');

/* 6. ?lang= offer: saved choice stays, one clear tap accepts. */
function runI18n({ saved, search }) {
  const store = {}; if (saved) store['madindz-lang'] = saved;
  const session = {}; let bar = null, reloaded = false, dictLoaded = false;
  const listeners = {};
  const mkBtn = () => ({ onclick: null });
  const sandbox = {
    URL, URLSearchParams, console,
    location: { search, href: 'https://madindz.eu.org/today' + search,
      pathname: '/today', hash: '', hostname: 'madindz.eu.org',
      reload: () => { reloaded = true; } },
    localStorage: { getItem: k => (k in store ? store[k] : null),
      setItem: (k, v) => { store[k] = String(v); } },
    sessionStorage: { getItem: k => (k in session ? session[k] : null),
      setItem: (k, v) => { session[k] = String(v); } },
    history: { replaceState() {} },
    document: {
      documentElement: {}, readyState: 'complete',
      addEventListener: (ev, fn) => { listeners[ev] = fn; },
      querySelectorAll: () => [],
      createElement: () => {
        const el = { style: {}, innerHTML: '', children: [],
          buttons: [], removed: false,
          append(...kids) { el.children.push(...kids);
            el.buttons = kids.slice(1); },
          querySelectorAll: () => el.buttons,
          remove() { el.removed = true; } };
        return el;
      },
      head: { appendChild: () => { dictLoaded = true; } },
      body: { prepend: el => { bar = el; } },
    },
  };
  sandbox.window = sandbox;
  vm.createContext(sandbox);
  vm.runInContext(i18n, sandbox);
  return { store, session, get bar() { return bar; },
    get reloaded() { return reloaded; }, dictLoaded,
    lang: sandbox.window.MADINDZI18N ? sandbox.window.MADINDZI18N.lang : '(dict)' };
}
let p = runI18n({ saved: 'ar', search: '?lang=fr' });
ok(p.lang === 'ar' && p.store['madindz-lang'] === 'ar',
   'returning user language not flipped by link');
ok(p.bar && p.bar.children.some(c=>c.textContent==='Français'), 'link language offered clearly');
p.bar.buttons[0].onclick();
ok(p.store['madindz-lang'] === 'fr' && p.reloaded,
   'one tap accepts the link language');
p = runI18n({ saved: 'ar', search: '?lang=fr' });
p.bar.buttons[1].onclick();
ok(p.store['madindz-lang'] === 'ar' && p.bar.removed && !p.reloaded,
   'keeping mine dismisses without reload');
p = runI18n({ saved: null, search: '?lang=fr' });
ok(p.store['madindz-lang'] === 'fr' && !p.bar,
   'new visitor takes the link language, no offer needed');
ok(integrated.includes('__madindzLangOffer') &&
   extras.includes("bar.id='langOffer'"),
   'main page offers the link language too (lazy extras)');

/* 7+8. Boot: Escape layers, foreign SW escaped, ours registered. */
function runBoot({ controller, details }) {
  const listeners = {}; const timers = []; let registered = null;
  const menu = { hidden: true };
  const sandbox = {
    console, URL, setTimeout: fn => { timers.push(fn); return 0; },
    location: { protocol: 'https:', hostname: 'madindz.eu.org',
      reload() { sandbox.reloaded = true; } },
    localStorage: { getItem: () => null, setItem() {}, removeItem() {},
      length: 0, key: () => null },
    sessionStorage: { _s: {}, getItem(k) { return this._s[k] || null; },
      setItem(k, v) { this._s[k] = v; } },
    caches: { keys: async () => ['madindz-shell-v1', 'madindz-studio-x', 'old-x'],
      delete: async k => { (sandbox.deleted = sandbox.deleted || []).push(k); } },
    navigator: { serviceWorker: {
      controller,
      getRegistrations: async () => [
        { scope: 'https://madindz.eu.org/',
          active: { scriptURL: 'https://madindz.eu.org/sw.js' },
          unregister: async () => { sandbox.unregOurs = true; } },
        { scope: 'https://madindz.eu.org/studio/',
          active: { scriptURL: 'https://madindz.eu.org/studio/sw.js' },
          unregister: async () => { sandbox.unregStudio = true; } },
        { scope: 'https://madindz.eu.org/old/',
          active: { scriptURL: 'https://madindz.eu.org/old-sw.js' },
          unregister: async () => { sandbox.unregForeign = true; } },
      ],
      register: async (url, opts) => { registered = { url, opts };
        return { update: async () => {} }; },
    } },
    document: {
      readyState: 'complete', hidden: false,
      getElementById: id => id === 'composerMenu' ? menu : null,
      createElement: () => ({ style: {}, setAttribute() {}, appendChild() {} }),
      querySelectorAll: sel => sel.includes('details') ? details : [],
      addEventListener: (ev, fn, cap) => {
        (listeners[ev] = listeners[ev] || []).push({ fn, cap: !!cap }); },
      body: { appendChild() {} },
    },
  };
  sandbox.window = sandbox;
  sandbox.__madindzBooted = true;
  sandbox.addEventListener = () => {};
  vm.createContext(sandbox);
  vm.runInContext(boot, sandbox);
  return { sandbox, listeners, timers, menu,
    get registered() { return registered; } };
}
const tick = () => new Promise(r => setImmediate(r));
(async () => {
  // Our own controller: no escape, foreign cleaned, ours registered.
  let b = runBoot({ controller: { scriptURL: 'https://madindz.eu.org/sw.js' },
    details: [] });
  await tick(); await tick();
  b.timers.forEach(fn => fn()); await tick();
  ok(!b.sandbox.reloaded, 'own SW controller never triggers escape reload');
  ok(b.registered && b.registered.url === '/sw.js' &&
     b.registered.opts.updateViaCache === 'none',
     'sw.js registered, script never HTTP-cached');
  ok(b.sandbox.unregForeign && !b.sandbox.unregOurs && !b.sandbox.unregStudio,
     'only foreign registrations removed');
  ok((b.sandbox.deleted || []).includes('old-x') &&
     !(b.sandbox.deleted || []).includes('madindz-shell-v1') &&
     !(b.sandbox.deleted || []).includes('madindz-studio-x'),
     'shell + studio caches spared, foreign cleared');

  // Foreign controller: escaped once.
  b = runBoot({ controller: { scriptURL: 'https://madindz.eu.org/old-sw.js' },
    details: [] });
  await tick(); await tick();
  ok(b.sandbox.reloaded, 'foreign stale controller escaped with reload');

  // Escape: innermost fold first, sheet handler stopped that press.
  const fold = { open: true, closest: () => null,
    removeAttribute(k) { if (k === 'open') this.open = false; } };
  b = runBoot({ controller: null, details: [fold] });
  ok(extras.includes("document.addEventListener('keydown'") &&
     extras.includes("details[open]") && extras.includes('stopPropagation'),
     'capture Escape handler closes the open fold first (lazy extras)');
  ok(madindz.includes("if(e.key==='Escape')closeSheets()"),
     'Escape then closes settings/sheets');
  ok(boot.includes("e.key==='Escape'&&!m.hidden"),
     'Escape closes the composer menu');

  /* 8. SW behaviour: offline shell, network-first, no API/user data. */
  const handlers = {}; const put = []; const deletedCaches = [];
  const shellCache = { add: async u => { put.push(u); },
    put: async (req) => { put.push('put:' + (req.url || req)); } };
  const sandbox = {
    console, URL, Promise, Response,
    location: { origin: 'https://madindz.eu.org' },
    caches: {
      open: async () => shellCache,
      keys: async () => ['madindz-shell-v0', 'madindz-shell-v1', 'madindz-studio-x'],
      delete: async k => { deletedCaches.push(k); return true; },
      match: async req => {
        const u = typeof req === 'string' ? req : req.url;
        return u.includes('index.html') || u.endsWith('/')
          ? { ok: true, body: 'shell' } : undefined;
      },
    },
    fetch: async () => { throw new Error('offline'); },
  };
  sandbox.self = sandbox;
  sandbox.addEventListener = (ev, fn) => { handlers[ev] = fn; };
  sandbox.skipWaiting = async () => {};
  sandbox.clients = { claim: async () => {} };
  vm.createContext(sandbox);
  vm.runInContext(sw, sandbox);
  let waited = null;
  handlers.install({ waitUntil: p2 => { waited = p2; } });
  await waited;
  ok(put.includes('/') && put.includes('/madindz.js') && put.includes('/boot.js'),
     'basic shell precached for offline');
  handlers.activate({ waitUntil: p2 => { waited = p2; } });
  await waited;
  ok(deletedCaches.includes('madindz-shell-v0') &&
     !deletedCaches.includes('madindz-studio-x'),
     'old shell cache dropped, studio untouched');
  const fire = req => { let responded = null;
    handlers.fetch({ request: req, respondWith: p2 => { responded = p2; } });
    return responded; };
  const nav = await fire({ method: 'GET', mode: 'navigate',
    url: 'https://madindz.eu.org/' });
  ok(nav && nav.body === 'shell', 'offline navigation serves the shell');
  ok(fire({ method: 'POST', mode: 'cors',
    url: 'https://madindz.eu.org/api/chat' }) === null, 'API POST never intercepted');
  ok(fire({ method: 'GET', mode: 'cors',
    url: 'https://madindz.eu.org/api/health' }) === null, 'API GET never cached');
  ok(fire({ method: 'GET', mode: 'cors',
    url: 'https://example.com/x.js' }) === null, 'cross-origin never intercepted');
  ok(fire({ method: 'GET', mode: 'cors',
    url: 'https://madindz.eu.org/studio/studio.js' }) === null,
     'studio scope left to its own worker');
  ok(read('_headers').includes('/sw.js') &&
     /\/sw\.js\n\s+! Cache-Control\n\s+Cache-Control: public, max-age=0, must-revalidate/
       .test(read('_headers')),
     'sw.js served must-revalidate, no long HTML cache');

  /* New strings translated in both dictionaries, identical values. */
  const dm = JSON.parse(read('dict-main.js')
    .match(/const REMAIN=(\{[\s\S]*\});\nwindow\.__MDZ_DICT/)[1]);
  const di = JSON.parse(read('i18n-dict.js')
    .match(/var DICT=(\{[\s\S]*?\});\nvar lang=/)[1]);
  for (const k of ['عدّل', 'شارك', 'يتذكر عني', 'محادثة بلا ذاكرة',
    'أكمل من حيث وقفت', 'رابط بلغة أخرى — تبدّل؟', 'ابْقَ على لغتي',
    'صورة جاهزة — واش ندير بيها؟', 'نسخة أقصر']) {
    ok(dm.fr[k] && dm.en[k] && dm.fr[k] === di.fr[k] && dm.en[k] === di.en[k],
       'fr/en dictionary entry: ' + k);
  }

  console.log('smart_touches', n + '/' + n);
})().catch(e => { console.error(e); process.exit(1); });
