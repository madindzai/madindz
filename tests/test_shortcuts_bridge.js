const fs = require('fs');
const vm = require('vm');
const r = f => fs.readFileSync(__dirname + '/../' + f, 'utf8');
let n = 0, f = 0;
const ok = (c, m) => { n++; if (!c) { f++; console.log('FAIL', m); } };
const html = r('index.html'), js = r('madindz.js'), boot = r('boot.js'),
  worker = r('_worker.js'), css = r('madindz.css');

for (const [kind, label] of [['summarize','لخّص'],['darija','ببساطة'],
  ['shorter','قصّر'],['example','مثال'],['next','الخطوة الجاية']]) {
  ok(!js.includes(`['${kind}','${label}']`), 'shortcut removed ' + kind);
  ok(worker.includes(kind + ':"'), 'worker instruction ' + kind);
}
ok(js.includes("class:'shortcutAct'") && js.includes("'data-shortcut':kind"),
  'shortcut buttons tagged');
ok(js.includes("label+' بضغطة وحدة'"), 'one-tap aria label');
ok(js.includes("draft?label+': '+draft:label"),
  'composer draft transformed, else previous answer');
ok(js.includes('display:label+') && js.includes('shortcut:kind'),
  'short display, strict shortcut kind sent');
ok(js.includes("const shown=opts.display||(autoQ?'':q)") &&
   js.includes("conversation.push({role:'user',content:shown})"),
  'history keeps short label not manual prompt');
ok(worker.includes('const simple = !deep && !shortcut'),
  'shortcut never treated as simple greeting');
ok(css.includes('.msg .acts.hasShortcuts{flex-wrap:nowrap;overflow-x:auto'),
  'one-row shortcut rail');
ok(css.includes('.msg .acts button.shortcutAct{min-height:44px'),
  '44px shortcut targets');
ok(/madindz\.js\?v=[0-9a-f]{12}/.test(html) &&
   /madindz\.css\?v=[0-9a-f]{12}/.test(html) &&
   /boot\.js\?v=[0-9a-f]{12}/.test(html), 'cache bumped');

ok(/id="settingsTabBridge"[^>]*data-bridge-only>/.test(html),
  'bridge tab visible in sections, locked honest');
ok(/id="bridgeCard" data-bridge-only>/.test(html),
  'bridge card visible, لا يعمل بعد');
ok(!/id="settingsTabBridge"[^>]*data-owner-only/.test(html),
  'bridge no longer owner-only blanket reveal');
ok(/var b=true/.test(boot),
  'bridge locked honest: section visible, nothing executes');
ok(boot.includes("sessionStorage.getItem('madindz-bridge-need')"),
  'explicit need session-scoped');
ok(boot.includes('افتح تطبيق') && boot.includes('حرّك ملف') &&
   boot.includes('تحكم في جهازي'), 'explicit device requests detected');
ok(html.includes('افتح تطبيق') && html.includes('حرّك ملف'),
  'bridge features kept not deleted');

/* Behaviour: run the disclosure IIFE against a fake DOM. */
const seg = boot.slice(boot.indexOf('/* Disclosure:'));
function scenario({ signedIn = false, owner = false, uses = 0, need = false }) {
  const els = {
    advancedSettings: { hidden: true },
    registerGuide: { hidden: true },
    inp: { id: 'inp', value: '' },
  };
  const bridge = [{ hidden: true }, { hidden: true }];
  const listeners = {};
  const store = { 'madindz-uses': String(uses) };
  const session = need ? { 'madindz-bridge-need': '1' } : {};
  const sandbox = {
    window: { __madindzSignedIn: signedIn, __madindzOwner: owner },
    document: {
      getElementById: id => els[id] || null,
      querySelectorAll: sel => sel === '[data-bridge-only]' ? bridge : [],
      addEventListener: (type, fn) => { listeners[type] = fn; },
    },
    localStorage: {
      getItem: k => store[k] ?? null,
      setItem: (k, v) => { store[k] = v; },
    },
    sessionStorage: {
      getItem: k => session[k] ?? null,
      setItem: (k, v) => { session[k] = v; },
    },
    setTimeout: fn => { fn(); return 0; },
  };
  vm.runInNewContext(seg, sandbox);
  return { bridge, listeners, els, session };
}
ok(scenario({}).bridge.every(e => !e.hidden), 'guest beginner: bridge section visible locked');
ok(scenario({ uses: 9 }).bridge.every(e => !e.hidden),
  'guest 7+ uses alone: bridge section visible locked');
ok(scenario({ signedIn: true, uses: 6 }).bridge.every(e => !e.hidden),
  'registered under 7: bridge section visible locked');
ok(scenario({ signedIn: true, uses: 7 }).bridge.every(e => !e.hidden),
  'registered+7: bridge still locked');
ok(scenario({ owner: true }).bridge.every(e => !e.hidden),
  'owner: bridge still locked until device proof');
ok(scenario({ need: true }).bridge.every(e => !e.hidden),
  'explicit need session: bridge still locked');
const typed = scenario({});
typed.listeners.input({ target: { id: 'inp', value: 'افتح تطبيق الصور' } });
ok(typed.bridge.every(e => !e.hidden),
  'typing explicit device request: bridge stays locked');
const plain = scenario({});
plain.listeners.input({ target: { id: 'inp', value: 'اشرح لي الكسور' } });
ok(plain.bridge.every(e => !e.hidden), 'plain question: bridge section stays visible locked');

console.log(`shortcuts_bridge ${n - f}/${n}`);
process.exit(f ? 1 : 0);
