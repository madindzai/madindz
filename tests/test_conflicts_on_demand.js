const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const read = f => fs.readFileSync(path.join(root, f), 'utf8');
let n = 0;
const ok = (c, m) => { n++; if (!c) { console.error('FAIL', m); process.exit(1); } };

const idx = read('index.html');
const studio = read('studio/index.html');
const studioJs = read('studio/studio.js');

/* Mustafa sample: never fetched until the user presses play. */
ok(idx.includes('preload="none" src="voice-madindz.mp3"'), 'voice sample preload none');
ok(!idx.includes('preload="metadata"'), 'no metadata preload anywhere on main page');

/* Studio: defer script already downloads in parallel; a preload twin
   only competes for priority on heavy phones. */
ok(!studio.includes('rel="preload" as="script" href="studio.js'), 'no redundant studio preload');
ok(/<script defer src="studio\.js\?v=/.test(studio), 'studio.js still deferred');

/* FFmpeg/WASM stays on-demand: one call site, in the export path. */
const calls = studioJs.match(/await loadFFmpeg\(\)/g) || [];
ok(calls.length === 1, 'ffmpeg loaded from exactly one on-demand call site');
ok(!/loadFFmpeg\(\)\s*;?\s*\n\s*}\)\(\)/.test(studioJs), 'ffmpeg not warmed at page open');

/* Heavy studio modules stay lazy. */
ok(studioJs.includes('MDZ_LANG === "ar"') && studioJs.includes('dict-studio.js'),
   'studio dictionary only for FR/EN');
ok(studioJs.includes('stock.js?v=') && studioJs.includes('explain.js?v='),
   'stock/explain remain lazy loaders');

/* Honest locked bridge + disabled WhatsApp OTP stay visible-but-inert:
   removing them would break the owner-approved locked stage for ~2KB. */
ok(idx.includes('لا يعمل بعد، وكل فعل بموافقتك وحدك'), 'bridge honest locked sentence');
ok(idx.includes('id="otpStart"') && idx.includes('disabled>ابعث رمز واتساب'),
   'whatsapp otp disabled honestly');

ok(!idx.includes('rel="preconnect" href="https://challenges.cloudflare.com"'),
   'no passive Turnstile connection; warms on first touch');

console.log(`test_conflicts_on_demand ${n}/${n}`);
