// Owner 28 Dec: orange stop square hurts eyes; Turnstile covered composer
// text; delete confirm banner covered header — «مسح صامت».
const fs = require('fs');
const read = f => fs.readFileSync(__dirname + '/../' + f, 'utf8');
const html = read('index.html'), css = read('madindz.css'), js = read('madindz.js');
const integrated = read('integrated.js');
let n = 0, bad = 0;
const ok = (c, m) => { n++; if (!c) { bad++; console.log('FAIL', m); } };

// Calm brand icons: no colour-emoji glyphs in header/composer/nav controls.
for (const e of ['⏹', '🗑', '🛠']) ok(!html.includes(e), 'no emoji icon ' + e);
ok(html.includes('class="icSvg stopSq"') && html.includes('fill="currentColor"'),
   'stop is a calm white SVG square on the brand gradient');
ok(css.includes('.stopSq{color:#fff}'), 'stop square colour locked calm');
// No orange UI hexes in the main stylesheet.
const orange = [...css.matchAll(/#([0-9a-f]{6})\b/gi)].filter(m => {
  const [r, g, b] = [0, 2, 4].map(i => parseInt(m[1].slice(i, i + 2), 16));
  return r > 180 && g > 60 && g < 190 && b < 110;
});
ok(orange.length === 0, 'no orange hex in madindz.css: ' + orange.map(m => m[0]));

// Turnstile: in-flow slot inside composer card, before status; never fixed.
ok(html.indexOf('class="composer"') < html.indexOf('id="turnstileBox"') &&
   html.indexOf('id="turnstileBox"') < html.indexOf('id="turnstileStatus"'),
   'turnstile slot inside composer, above status text');
ok((html.match(/id="turnstileBox"/g) || []).length === 1, 'one turnstile box');
ok(css.includes('.turnstileBox{position:static') &&
   !css.includes('.turnstileBox{position:fixed'),
   'turnstile never a fixed overlay');
ok(css.includes('.turnstileBox.ts-show{max-height:96px;visibility:visible'),
   'shown widget takes reserved in-flow space, covers nothing');

// Silent delete: no arm/countdown/confirm banner anywhere in the wipe path.
const wipe = js.slice(js.indexOf('let wipeBusy=false'), js.indexOf('function eyeGreet'));
ok(!wipe.includes('wipeArm') && !wipe.includes('toast(') &&
   !wipe.includes('10 ثواني') && !wipe.includes('اضغط مرة أخرى'),
   'wipe handler: single press, zero banner/toast');
ok(html.includes('مسح صامت — بلا تأكيد') && !html.includes('اضغط مرتين'),
   'wipe copy says silent, no double-press');
ok(!html.includes('id="wipeCount"'), 'no countdown chip');
ok(!integrated.includes('⚙') && integrated.includes("settings:'الإعدادات'"),
   'settings title plain, no gold gear emoji overlapping it');

console.log(`composer_calm ${n - bad}/${n}`);
process.exit(bad ? 1 : 0);
