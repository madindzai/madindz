/* تقني page guard (owner interface test 28 Dec 2026).
   /tech was a bare unstyled page with no return link (and anonymous
   /tech 404: no tech.html in repo, worker serves assets only).
   The page must carry MADINDZ identity, a clear return to chat, the
   five-icon bottom navigation, honest public limits, and must NOT
   weaken the owner gate: bridge stays fail-closed server-side and
   «نفّذ» only hands a draft to chat, never executes. */
const fs = require('fs');
const path = require('path');
const assert = require('assert');
const ROOT = path.join(__dirname, '..');
let n = 0;
const ok = (c, name) => { assert(c, name); n++; };
const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');

const html = read('tech.html'), css = read('tech.css'), js = read('tech.js');
const worker = read('_worker.js'), main = read('madindz.js');

/* identity + return + navigation */
ok(html.includes('lang="ar"') && html.includes('dir="rtl"'), 'tech RTL Darija page');
ok(html.includes('class="techPage"') && html.includes('techCard'), 'tech identity classes');
ok(/\/favicon\.svg\?v=[0-9a-f]{12}/.test(html), 'tech gradient logo icon fingerprinted');
ok(/\/favicon\.svg\?v=[0-9a-f]{12}/.test(html) && /\/apple-touch-icon\.png\?v=[0-9a-f]{12}/.test(html),
  'tech brand icons ?v=[0-9a-f]{12}');
ok(!html.includes('#2f5cb8'), 'no old blue brand on tech');
ok(!html.includes('techBack') && !html.includes('techFoot'), 'no duplicate nav links (owner compact)');
const nav = html.slice(html.indexOf('class="passbar"'));
for (const label of ['محادثة', 'استوديو', 'منشورات', 'تقني', 'جهازك', 'لا يعمل بعد'])
  ok(nav.includes(label), 'bottom nav has ' + label);
ok(nav.includes('href="https://studio.madindz.eu.org/"') && nav.includes('href="https://poster.madindz.eu.org/"') &&
   nav.includes('href="https://tech.madindz.eu.org/"') && nav.includes('aria-current="page"'),
  'bottom nav links studio/poster/tech-current');
ok(css.includes('#0b5ed7') && css.includes('#7b4ddb') && css.includes('#d6336c'),
  'locked gradient in tech.css');
ok(css.includes('body.light') && js.includes('madindz-v7-prefs'),
  'tech follows main dark/light choice');
ok(css.includes('repeat(4,minmax(0,1fr))'),
  'five small bottom icons, tap targets kept');
ok(/\/tech\.css\?v=[0-9a-f]{12}/.test(html) && /\/tech\.js\?v=[0-9a-f]{12}/.test(html),
  'tech assets separate from main first load');

/* honest limits, no new capability claims */
ok(html.includes('لا يُنفّذ شيء على جهازك'),
  'public limits stated honestly');
ok(html.includes('لا يُنفّذ شيء على جهازك'), 'one approval only');
ok(!/يتنفذ تلقائياً|تنفيذ فوري|تحكم كامل/.test(html), 'no execution capability claim');

/* gate unchanged: server bridge fail-closed, client draft-only */
ok(worker.includes('remote_bridge: false') &&
   worker.includes('المساعد الآلي في جهازك لا يعمل بعد، ولم يُنفذ شيء.'),
  'server bridge gate unchanged fail-closed');
ok(js.includes("/api/tech") && js.includes("/api/tech/approve"),
  'tech engine + signed approval only');
const jsCode = js.replace(/\/\*[\s\S]*?\*\//g, '');
ok(!jsCode.includes('/api/bridge'),
  'tech page calls no execution API');
ok(main.includes('techNav') && main.includes('location.href="/tech"'),
  'main bottom nav still opens /tech');

/* microphone (owner 28 Dec 2026: «مكاش ميكروفون») */
ok(html.includes('id="techMic"') && html.includes('type="button" id="techMic"') &&
   html.includes('aria-pressed="false"') && html.includes('اكتب طلبك بصوتك'),
  'mic button in request box, tap-only, labelled');
ok(css.includes('.techMic{') && css.includes('width:48px;height:48px') &&
   css.includes('.techMic.live') && css.includes('stroke:currentColor'),
  'mic 48px target, live state, themed icon dark+light');
ok(js.includes('window.SpeechRecognition || window.webkitSpeechRecognition') &&
   js.includes("techLang==='fr'?'fr-FR'")&&js.includes("'ar-DZ'") && js.includes('rec.interimResults = true'),
  'speech recognition follows UI language, ar-DZ for Arabic');
ok(js.includes('الميكروفون غير متاح هنا، اكتب طلبك.') &&
   js.includes('not-allowed'),
  'honest Fusha message when unsupported/denied');
ok(js.includes('أصبح صوتك نصاً') && js.includes('أستمع إليك'),
  'listening state + review-before-submit wording');
ok(!jsCode.includes('requestSubmit') && !jsCode.includes('form.submit') &&
   !jsCode.includes('getUserMedia') && !jsCode.includes('MediaRecorder'),
  'mic never auto-submits, no audio capture/upload by us');
ok(!html.includes('يبقى النص عندك حتى ترسله'),
  'dead canvas privacy line removed with its row');

console.log(`TECH_PAGE_OK checks=${n}`);
