/* تقني mission room guard (owner 29 Dec 2026: «اسمو تقني يدير مهمات»).
   Compact header + live status, plan steps, task kinds, locked
   approval. Status/steps mirror the real request lifecycle only. */
const fs = require('fs');
let n = 0, f = 0;
const ok = (c, m) => { n++; if (!c) { f++; console.log('FAIL', m); } };
const h = fs.readFileSync('tech.html', 'utf8'),
      c = fs.readFileSync('tech.css', 'utf8'),
      j = fs.readFileSync('tech.js', 'utf8');

/* mission identity + compact header */
ok(h.includes('ورشة البرمجة') && h.includes('واش نبرمجو؟') && h.includes('ابنِ الكود'),
  'mission room identity');
ok(h.includes('id="techState"') && h.includes('id="techStateTx">جاهز'),
  'live status pill starts ready');
ok(!h.includes('techBack') && //icon\-192\.png\?v=[0-9a-f]{12}/.test(h),
  'compact header brand only, no duplicate back link');

/* plan steps: write -> plan -> approval */
ok(!h.includes('id="techPlan"') && !h.includes('data-step=') &&
   !j.includes('setStep'), 'no step repetition (owner: simplify)');
ok(j.includes("setState('busy'") && j.includes("setState('err'") &&
   j.includes('الكود واجد'), 'status mirrors busy/error/done, no fake progress');

/* task kinds reach the request, optional */
for (const k of ['برمجة', 'إصلاح', 'مراجعة', 'فحص'])
  ok(h.includes('data-kind="' + k + '"'), 'kind chip ' + k);
ok((h.match(/aria-pressed="false"/g) || []).length >= 4, 'chips start unpressed');
ok(j.includes('techKind') && j.includes("aria-pressed','true'"),
  'kind toggles and is sent with the request');

/* honesty + locked approval + owner privacy unchanged */
ok(h.includes('التنفيذ على الجهاز ما زال مقفول'),
  'honest limits kept');
ok(h.includes('id="techApprove" disabled') && h.includes('id="techReject" disabled') &&
   h.includes('التنفيذ على الجهاز ما زال مقفول'), 'approval stays locked');
ok(!h.includes('koudrimustapha'),
  'owner powers private');
ok(!/يتنفذ تلقائياً|تنفيذ فوري|تحكم كامل/.test(h), 'no execution claim');
const code = j.replace(/\/\*[\s\S]*?\*\//g, '');
ok(!code.includes('/api/bridge') && j.includes("persona:'tech'"),
  'no execution API, tech persona only');

/* design: locked gradient, 360, tap targets, no dead clutter */
ok(c.includes('#0b5ed7') && c.includes('#7b4ddb') && c.includes('#e2497f'),
  'locked gradient');
ok(c.includes('620px') && c.includes('@media(max-width:420px)') &&
   c.includes('#techText{font-size:16px}'), '360 elegant, no iOS zoom');
ok(c.includes('.techKind{min-height:44px') && c.includes('.techGo{min-height:50px'),
  'tap targets >=44px');
ok(!c.includes('.techSteps') && !c.includes('.techLinks') && !c.includes('.techMode'),
  'dead styles removed');
ok(c.includes('prefers-reduced-motion') && c.includes('prefers-contrast'),
  'motion + contrast respected');
ok(/\/tech\.css\?v=[0-9a-f]{12}/.test(h) && /\/tech\.js\?v=[0-9a-f]{12}/.test(h),
  'cache bumped');
ok((h.match(/class="passbar"[\s\S]*?<\/nav>/) || [''])[0].split('<a ').length === 5,
  'nav المحادثة/Studio/Poster/قائمة·تقني');

console.log(`tech_mission ${n - f}/${n}`);
process.exit(f ? 1 : 0);
