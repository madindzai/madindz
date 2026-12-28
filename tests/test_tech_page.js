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
ok(html.includes('/icon-192.png?v=2026v'), 'tech gradient logo icon ?v=2026v');
ok(html.includes('/favicon.svg?v=2026v') && html.includes('/apple-touch-icon.png?v=2026v'),
  'tech brand icons ?v=2026v');
ok(!html.includes('#2f5cb8'), 'no old blue brand on tech');
ok(html.includes('href="/"') && html.includes('رجوع للمحادثة'), 'clear return link to chat');
const nav = html.slice(html.indexOf('class="passbar"'));
for (const label of ['المحادثة', 'Studio', 'Poster', 'تقني', 'الإعدادات'])
  ok(nav.includes(label), 'bottom nav has ' + label);
ok(nav.includes('href="/studio/"') && nav.includes('href="/#poster"') &&
   nav.includes('href="/tech"') && nav.includes('aria-current="page"'),
  'bottom nav links studio/poster/tech-current');
ok(css.includes('#0b5ed7') && css.includes('#7b4ddb') && css.includes('#e2497f'),
  'locked gradient in tech.css');
ok(css.includes('body.light') && js.includes('madindz-v7-prefs'),
  'tech follows main dark/light choice');
ok(css.includes('repeat(5,minmax(0,1fr))') && css.includes('min-height:52px'),
  'five small bottom icons, tap targets kept');
ok(html.includes('/tech.css?v=2026v3') && html.includes('/tech.js?v=2026v3'),
  'tech assets separate from main first load');

/* honest limits, no new capability claims */
ok(html.includes('الجسر المحلي ما هوش مربوط') && html.includes('ما يتنفذ والو'),
  'public limits stated honestly');
ok(html.includes('موافقتك الصريحة') && html.includes('الأسرار والمال والحذف الكلي والتثبيت'),
  'approval + never-allowed list clear');
ok(html.includes('صلاحيات المالك تبقى خاصة'), 'owner powers stay private');
ok(!/يتنفذ تلقائياً|تنفيذ فوري|تحكم كامل/.test(html), 'no execution capability claim');

/* gate unchanged: server bridge fail-closed, client draft-only */
ok(worker.includes('bridge_not_connected') &&
   worker.includes('الجسر ما هوش مربوط بجهاز درك — ما تنفذ والو.'),
  'server bridge gate unchanged fail-closed');
ok(js.includes('madindz-draft-sync-v1') && js.includes("location.href = '/'"),
  'execute hands draft to chat only');
const jsCode = js.replace(/\/\*[\s\S]*?\*\//g, '');
ok(!jsCode.includes('/api/bridge') && !jsCode.includes('fetch('),
  'tech page calls no execution API');
ok(main.includes('techNav') && main.includes('location.href="/tech"'),
  'main bottom nav still opens /tech');

/* microphone (owner 28 Dec 2026: «مكاش ميكروفون») */
ok(html.includes('id="techMic"') && html.includes('type="button" id="techMic"') &&
   html.includes('aria-pressed="false"') && html.includes('اكتب طلبك بصوتك بالدارجة'),
  'mic button in request box, tap-only, labelled');
ok(css.includes('.techMic{') && css.includes('width:48px;height:48px') &&
   css.includes('.techMic.live') && css.includes('stroke:currentColor'),
  'mic 48px target, live state, themed icon dark+light');
ok(js.includes('window.SpeechRecognition || window.webkitSpeechRecognition') &&
   js.includes("rec.lang = 'ar-DZ'") && js.includes('rec.interimResults = true'),
  'same browser speech recognition as main chat, ar-DZ');
ok(js.includes('الميكروفون ما هوش متاح هنا، اكتب طلبك.') &&
   js.includes('not-allowed'),
  'honest Darija message when unsupported/denied');
ok(js.includes('ولّى صوتك نص — راجعو') && js.includes('راني نسمعك'),
  'listening state + review-before-submit wording');
ok(!jsCode.includes('requestSubmit') && !jsCode.includes('form.submit') &&
   !jsCode.includes('getUserMedia') && !jsCode.includes('MediaRecorder'),
  'mic never auto-submits, no audio capture/upload by us');
ok(html.includes('ما عندنا حتى تسجيل يترفع ولا يتخزن عندنا'),
  'browser-conversion honesty note on page');

console.log(`TECH_PAGE_OK checks=${n}`);
