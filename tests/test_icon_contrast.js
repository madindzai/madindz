/* Reply-card icon contrast guard (owner screenshot 28 Dec 2026 08:16,
   first real AI reply: «نقطتان سوداء» — copy/retry icons solid black
   on the dark card). Cause: ICO svgs in madindz.js carry no fill/stroke
   attrs, so shapes default to black fill; .icSvg icons were already
   themed in CSS. Rule: every inline stroke icon must resolve to
   fill:none + stroke:currentColor, button colour themed dark AND
   light, touch target >=44px, aria-label kept. */
const fs = require('fs');
const path = require('path');
const assert = require('assert');
const ROOT = path.join(__dirname, '..');
let n = 0;
const ok = (c, name) => { assert(c, name); n++; };
const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const css = read('madindz.css'), js = read('madindz.js'), html = read('index.html');

/* the two owner-seen actions exist with labels */
ok(js.includes("['انسخ',false") && js.includes('ICO.copy'), 'copy action present');
ok(js.includes("['عاود الرد',false") && js.includes('ICO.retry'), 'retry action present');
ok(js.includes("['اسمع بصوت مصطفى',false") && js.includes('ICO.listen'), 'listen action present');
ok(js.includes("b.setAttribute('aria-label',label)"), 'icon buttons keep aria-label');
ok(js.includes('b.title=label'), 'icon buttons keep title');

/* icon svg resolves to themed stroke, never default black fill */
const rule = css.match(/\.msg \.acts button\.iconAct svg\{([^}]*)\}/);
ok(rule, 'iconAct svg rule exists');
ok(/fill:none/.test(rule[1]), 'iconAct svg fill:none (no black blob)');
ok(/stroke:currentColor/.test(rule[1]), 'iconAct svg stroke:currentColor');
ok(/stroke-width:2/.test(rule[1]), 'iconAct svg stroke-width readable');

/* button colour themed both modes + states + touch target */
ok(/\.msg \.acts button\{[^}]*color:#fff/.test(css), 'dark acts button colour light');
ok(/body\.light \.msg \.acts button\.iconAct\{[^}]*color:#0F172A/.test(css),
  'light iconAct colour dark');
ok(/\.msg \.acts button\.iconAct\{[^}]*width:44px;height:44px/.test(css),
  'iconAct touch target 44px');
ok(css.includes('.msg .acts button.iconAct:hover'), 'iconAct hover state');
ok(css.includes('.msg .acts button.iconAct:active'), 'iconAct active state');
ok(/body\.light \.msg \.acts button\.iconAct:hover/.test(css),
  'light iconAct hover visible (not white-on-light)');

/* same class sweep: no bare inline svg outside the themed rules.
   Bare <svg viewBox="0 0 24 24"> is only allowed for ICO (iconAct
   CSS themes it); .icSvg must stay themed in CSS. */
const bare = (js.match(/<svg viewBox="0 0 24 24" aria-hidden="true">/g) || []).length;
ok(bare === 5, 'only the 5 ICO svgs are bare, themed by iconAct CSS: ' + bare);
ok(/\.icSvg\{[^}]*fill:none;stroke:currentColor/.test(css), '.icSvg themed stroke');
for (const f of ['madindz.css', 'app.css', 'resilience.css']) {
  const c = read(f).replace(/@media print[\s\S]*$/, '');
  ok(!/color:#000\b|color:black\b|fill:#000\b/.test(c), f + ' no black icon colour outside print');
}
ok(/madindz\.css\?v=[0-9a-f]{12}/.test(html), 'css cache version bumped');

console.log('ICON_CONTRAST_OK checks=' + n);
