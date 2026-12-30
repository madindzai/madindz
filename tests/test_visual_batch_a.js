/* Visual batch A regression: readable badge, safe bottom space, poster
   value + one action, legal/404 top navigation, light studio phone header,
   empty video sentence speaks, home trust line, DZ identity in code. */
const fs = require('fs'), crypto = require('crypto');
let n = 0, bad = 0;
const ok = (c, m) => { n++; if (!c) { bad++; console.log('FAIL', m); } };
const read = f => fs.readFileSync(f, 'utf8');
/* Effective (last) font-size for a selector in a stylesheet. */
const lastSize = (css, sel) => {
  const re = new RegExp(sel.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') +
    '(?:\\.[a-zA-Z]+)?\\{[^}]*font-size:([0-9.]+)px', 'g');
  let m, v = null; while ((m = re.exec(css))) v = parseFloat(m[1]);
  return v;
};

/* 1. «لا يعمل بعد» badge readable >=10px everywhere it appears. */
for (const f of ['madindz.css', 'today.css', 'studio/studio.css'])
  ok(lastSize(read(f), '.passbar .navBadge') >= 10, 'badge >=10px: ' + f);
ok(lastSize(read('madindz.css'), 'html[lang=fr] .passbar .navBadge') >= 10,
  'badge >=10px in French home');
ok(lastSize(read('poster/index.html'), '.passbar .navBadge') >= 10,
  'badge >=10px: poster');
for (const f of ['madindz.css', 'today.css', 'studio/studio.css', 'poster/index.html'])
  ok(lastSize(read(f), 'html[lang=fr] .passbar .navLbl') >= 10,
    'French nav label >=10px: ' + f);

/* 2. Today primary action never hides under the bottom bar. */
const tc = read('today.css'), th = read('today.html'), tj = read('today.js');
ok(/body\{padding-bottom:calc\(112px \+ env\(safe-area-inset-bottom\)\)\}/.test(tc),
  'today safe body padding-bottom');
ok(tc.includes('scroll-padding-bottom:calc(112px'), 'today scroll padding');
ok(/\.tool-go[^{]*\{scroll-margin-bottom:calc\(112px/.test(tc),
  'make button scroll margin above bar');
ok(th.includes('id="errorBox" hidden role="alert" tabindex="-1"'),
  'today error focusable');
ok(tj.includes('b.hidden=false;b.focus('), 'today error takes focus, not silent');

/* 3. Poster: visible value, exactly one primary action, honest sentence. */
const po = read('poster/index.html');
ok(po.includes('المنشورات تعمل داخل محادثة MADINDZ'), 'poster transition kept');
for (const v of ['صوّر وانشر', 'الجدولة', 'الطلبيات'])
  ok(po.includes('<li>' + v + '</li>'), 'poster value visible: ' + v);
ok((po.match(/class="primary"/g) || []).length === 1, 'poster one primary action');
ok(po.includes('class="primary" href="https://madindz.eu.org/#poster"'),
  'poster primary opens posts');
ok(/\.primary\{[^}]*min-height:56px/.test(po), 'poster primary >=56px');

/* 4. Legal pages: return + language near the top, bottom nav present. */
for (const f of ['privacy.html', 'terms.html', 'data-deletion.html']) {
  const h = read(f);
  const top = h.indexOf('class="pageTop"'), h1 = h.indexOf('<h1>');
  ok(top > -1 && top < h1, 'top bar before title: ' + f);
  const head = h.slice(top, h1);
  ok(head.includes('ارجع إلى المحادثة'), 'back near top: ' + f);
  ok(head.includes('class="langNav"'), 'language near top: ' + f);
  ok((h.match(/class="langNav"/g) || []).length === 1, 'language once: ' + f);
  ok(h.includes('class="passbar"'), 'bottom nav: ' + f);
}
const pc = read('pages.css');
ok(pc.includes('.pageTop .backPill') && pc.includes('min-height:48px'),
  'legal back pill tap target');

/* 5. 404: strong return >=44px, identity colours, top language, bottom nav. */
const h404 = read('404.html'), c404 = read('404.css');
ok(h404.indexOf('class="pageTop"') < h404.indexOf('<main>'), '404 top bar first');
ok(h404.slice(0, h404.indexOf('<main>')).includes('class="langNav"'),
  '404 language near top');
ok(h404.includes('class="passbar"'), '404 bottom nav');
ok(/main button\{min-height:52px/.test(c404), '404 back button >=52px');
ok(c404.includes('background:#14112a'), '404 identity background');
ok(c404.includes('linear-gradient(135deg,#0b5ed7,#7b4ddb,#d6336c)'),
  '404 identity gradient on return');

/* 6. Studio phone: one-row header, texts >=12px, empty sentence speaks. */
const sc = read('studio/studio.css'), sh = read('studio/index.html'),
  sj = read('studio/studio.js');
const phone = sc.slice(sc.lastIndexOf('@media(max-width:560px)'));
ok(phone.includes('.topbar{flex-direction:row;flex-wrap:nowrap'),
  'studio phone header one row');
ok(phone.includes('.actions .back span{display:none}'),
  'studio phone back is icon only');
ok(sh.includes('aria-label="رجوع للمساعد"'), 'studio back keeps its name');
ok(phone.includes('.toolTabs button{min-height:48px;font-size:14px'),
  'studio tabs readable on phone');
ok(lastSize(sc, '.selfieTeams button small') >= 12, 'team names >=12px');
ok(sh.includes('id="runHint" role="alert" hidden'), 'empty hint beside button');
ok(sh.indexOf('id="runCmd"') < sh.indexOf('id="runHint"') &&
   sh.indexOf('id="runHint"') < sh.indexOf('id="moreOptions"'),
  'hint right after make button');
const emptyAt = sj.indexOf('if (!prompt) {');
const empty = sj.slice(emptyAt,
  sj.indexOf('const style = textState.style', emptyAt));
ok(empty.includes('$("runHint")') && empty.includes('rh.hidden = false'),
  'empty sentence shows the hint');
ok(empty.includes('aria-invalid'), 'empty sentence marks the field');
ok(sj.includes('rh.hidden = true; p.removeAttribute("aria-invalid")'),
  'typing clears the hint');

/* 7. Home: privacy trust line first screen, centred hero/chips, no dup. */
const idx = read('index.html'), mc = read('madindz.css');
const trust = 'لا نبيع بياناتك، ولا يوجد تتبع خفي أو إعلانات مخفية.';
ok(!idx.includes('class="trustLine"'), 'owner removed writing under hero');
ok(idx.includes('<h1 id="heroTitle">واش حاب تدير؟</h1><p id="heroSub">هنا نتيجة</p>'),
  'hero is only the two short lines');
ok(read('dict-main.js').includes('"' + trust + '"'),
  'trust line already in dictionary');
ok(!idx.includes('id="heroTrust"'), 'duplicated phrase stays removed');
ok(mc.includes('#chat{display:flex;flex-direction:column}') &&
   mc.includes('#chat .hero{margin-top:auto}') &&
   mc.includes('#chat #chips{margin-bottom:auto}'),
  'home first screen centred, no dead void');

/* 8. Identity in code is DZ; other dialects are a service, never default. */
const mine = ['today.html', 'today.js', '404.html', 'privacy.html', 'terms.html',
  'data-deletion.html', 'poster/index.html', 'studio/index.html',
  'studio/studio.js', 'index.html'];
for (const f of mine) {
  const s = read(f);
  ok(!/مغاربية|ar[-_]MA|ar[-_]TN|\+212|\+216/.test(s),
    'no other-country identity/default: ' + f);
}
ok(idx.includes('الدارجة الجزائرية والتونسية والمغربية'),
  'Algerian first, Tunisian/Moroccan understanding as service');
ok(read('today.html').includes('content="ar_DZ"'), 'today locale DZ');
ok(tj.includes("'#الجزائر '"), 'today hashtag DZ');

/* 9. Fingerprints in edited pages match the edited assets. */
const md5 = f => crypto.createHash('md5').update(fs.readFileSync(f))
  .digest('hex').slice(0, 12);
for (const [asset, html] of [['today.css', 'today.html'], ['today.js', 'today.html'],
    ['404.css', '404.html'], ['pages.css', 'privacy.html'],
    ['studio/studio.css', 'studio/index.html'],
    ['studio/studio.js', 'studio/index.html'], ['madindz.css', 'index.html']]) {
  const name = asset.split('/').pop();
  ok(read(html).includes(name + '?v=' + md5(asset)),
    'fingerprint fresh: ' + asset + ' in ' + html);
}

console.log(bad ? `VISUAL_BATCH_A_FAIL ${bad}/${n}` : `VISUAL_BATCH_A_OK ${n}/${n}`);
process.exit(bad ? 1 : 0);
