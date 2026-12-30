// Bottom sections + performance hunt guard.
// Six equal sections, badge never clipped at the edge, fr/en header
// title fits, and Arabic sub-pages never carry the 350KB dictionary.
const fs = require('fs');
let n = 0;
const ok = (c, m) => { n++; if (!c) { console.error('FAIL', m); process.exit(1); } };
const r = f => fs.readFileSync(f, 'utf8');

const html = r('index.html');
const nav = html.match(/<nav class="passbar"[\s\S]*?<\/nav>/)[0];
ok((nav.match(/navLbl/g) || []).length === 6, 'six bottom sections');
for (const w of ['محادثة', 'استوديو', 'منشورات', 'تقني', 'جهازك', 'قائمة'])
  ok(nav.includes(w), 'section ' + w);
ok(nav.includes('لا يعمل بعد'), 'device badge honest');

const css = r('madindz.css');
ok(css.includes('.passbar>*{flex:1 1 0!important'), 'sections equal width');
ok(css.includes('.passbar .navBadge{left:50%'), 'badge centered, not edge-clipped');
ok(css.includes('html[lang=fr] .brand h1'), 'fr header title fits phone');
ok(css.includes('@media(min-width:720px)') && css.includes('.passbar .navLbl{font-size:13px}'),
   'desktop sections sized to width');
ok(css.includes('main{overscroll-behavior:contain}'), 'scroll contained');
for (const f of ['tech.css', 'today.css', 'studio/studio.css'])
  ok(r(f).includes('.passbar .navBadge{left:50%'), f + ' badge centered');
ok(r('poster/index.html').includes('left:50%;transform:translateX(-50%)'),
   'poster badge centered');

// Performance: i18n loader is tiny; dictionary loads only for fr/en.
ok(fs.statSync('i18n.js').size < 3000, 'i18n loader under 3KB, got ' + fs.statSync('i18n.js').size);
ok(r('i18n.js').includes("if(lang==='ar')"), 'arabic skips dictionary');
ok(r('i18n.js').includes("/i18n-dict.js?v="), 'fr/en loads dictionary');
ok(fs.existsSync('i18n-dict.js') && fs.statSync('i18n-dict.js').size > 300000,
   'dictionary file present');
for (const f of ['tech.html', 'today.html', 'poster/index.html', 'privacy.html',
                 'terms.html', 'data-deletion.html', '404.html'])
  ok(r(f).includes('/i18n.js?v='), f + ' loads light i18n loader');

console.log('nav_perf', n + '/' + n);
