// Bottom sections + performance hunt guard.
// Six equal sections, badge never clipped at the edge, fr/en header
// title fits, and Arabic sub-pages never carry the 350KB dictionary.
const fs = require('fs');
let n = 0;
const ok = (c, m) => { n++; if (!c) { console.error('FAIL', m); process.exit(1); } };
const r = f => fs.readFileSync(f, 'utf8');

const html = r('index.html');
const nav = html.match(/<nav class="passbar"[\s\S]*?<\/nav>/)[0];
ok((nav.match(/navLbl/g) || []).length === 5, 'five bottom sections');
for (const w of ['محادثة', 'استوديو', 'منشورات', 'جهازك', 'قائمة'])
  ok(nav.includes(w), 'section ' + w);
ok(nav.includes('لا يعمل بعد'), 'device badge honest');

const css = r('madindz.css');
ok(css.includes('.passbar>*{flex:1 1 0!important'), 'sections equal width');
ok(css.includes('.passbar .navBadge{position:static'), 'badge in-flow, never edge-clipped');
ok(css.includes('html[lang=fr] .brand h1'), 'fr header title fits phone');
ok(css.includes('@media(min-width:720px)') && css.includes('.passbar .navLbl{font-size:13px}'),
   'desktop sections sized to width');
ok(css.includes('main{overscroll-behavior:contain}'), 'scroll contained');
for (const f of ['today.css', 'studio/studio.css'])
  ok(r(f).includes('.passbar .navBadge{position:static'), f + ' badge in-flow');
ok(r('poster/index.html').includes('.passbar .navBadge{position:static'),
   'poster badge in-flow');
// Six sections everywhere; settings has ONE entry (bottom menu),
// never a floating duplicate above the composer.
for (const f of ['studio/index.html', 'poster/index.html', 'today.html']) {
  const nav2 = r(f).match(/<nav class="passbar"[\s\S]*?<\/nav>/)[0];
  ok((nav2.match(/navLbl/g) || []).length === 5, f + ' five sections');
  ok(nav2.includes('قائمة') && nav2.includes('#settings'), f + ' menu section');
}
ok(!html.includes('id="navMenu"'), 'no floating settings duplicate');
ok(html.includes('id="navMenuBtn" data-pass="sheetSettings"'), 'menu opens settings directly');
ok(r('madindz.js').includes("location.hash==='#settings'"), 'settings deep link');
// Explain tool loads lazily, not with the studio page.
ok(fs.statSync('studio/studio.js').size < 201000 /* +real atmosphere layers, gzip +1.5KB only */, 'studio.js slimmed, got ' + fs.statSync('studio/studio.js').size);
ok(r('studio/studio.js').includes('loadExplain'), 'explain lazy loader');
ok(fs.existsSync('studio/explain.js') && r('studio/explain.js').includes('explainMakeVideo'),
   'explain in lazy file');

// Performance: i18n loader is tiny; dictionary loads only for fr/en.
ok(fs.statSync('i18n.js').size < 3000, 'i18n loader under 3KB, got ' + fs.statSync('i18n.js').size);
ok(r('i18n.js').includes("if(lang==='ar')"), 'arabic skips dictionary');
ok(r('i18n.js').includes("/i18n-dict.js?v="), 'fr/en loads dictionary');
ok(fs.existsSync('i18n-dict.js') && fs.statSync('i18n-dict.js').size > 300000,
   'dictionary file present');
for (const f of ['today.html', 'poster/index.html', 'privacy.html',
                 'terms.html', 'data-deletion.html', '404.html'])
  ok(r(f).includes('/i18n.js?v='), f + ' loads light i18n loader');

console.log('nav_perf', n + '/' + n);
