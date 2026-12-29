/* Web-quality stage (owner 28 Dec 2026, Addy Osmani web-quality-skills
   method, measurement-first): live /privacy.html 308-redirects to /privacy,
   yet canonical/og/internal links/sitemap pointed at the .html URLs — every
   policy click paid a redirect hop and SEO canonicalised a redirect. Studio
   had no theme-color and a parser-blocking 193KB script; tech/pages CSS had
   no prefers-reduced-motion. This guard keeps the measured fixes in. */
const fs = require('fs'), path = require('path'), assert = require('assert');
const root = path.join(__dirname, '..'), read = f => fs.readFileSync(path.join(root, f), 'utf8');
let n = 0; const ok = (c, m) => { assert(c, m); n++; };

const userFacing = ['index.html', 'privacy.html', 'terms.html', 'data-deletion.html', 'tech.html', 'sitemap.xml'];
for (const f of userFacing) {
  const s = read(f);
  ok(!/(privacy|terms|data-deletion)\.html/.test(s), f + ' clean policy URLs, no redirect hop');
}
// Canonical + og:url are the clean live URLs.
ok(read('privacy.html').includes('rel="canonical" href="https://madindz.eu.org/privacy"'), 'privacy canonical clean');
ok(read('terms.html').includes('rel="canonical" href="https://madindz.eu.org/terms"'), 'terms canonical clean');
ok(read('data-deletion.html').includes('rel="canonical" href="https://madindz.eu.org/data-deletion"'), 'deletion canonical clean');
// Sitemap lists every public wing by canonical URL only (tech wing host,
// not the duplicate /tech path), clean URLs only.
const sm = read('sitemap.xml');
for (const u of ['https://madindz.eu.org/', 'https://madindz.eu.org/today', 'https://tech.madindz.eu.org/',
                 'https://madindz.eu.org/privacy', 'https://madindz.eu.org/terms', 'https://madindz.eu.org/data-deletion'])
  ok(sm.includes('<loc>' + u + '</loc>'), 'sitemap has ' + u);
// Every audited page: lang/dir, title, description, canonical, theme-color, one h1.
for (const f of ['index.html', 'studio/index.html', 'tech.html', 'privacy.html', 'terms.html']) {
  const s = read(f);
  ok(/<html lang="ar" dir="rtl"/.test(s), f + ' lang/dir');
  ok(/<title>[^<]+<\/title>/.test(s) && s.includes('name="description"'), f + ' title+description');
  ok(s.includes('rel="canonical"') && s.includes('name="theme-color"'), f + ' canonical+theme-color');
  ok((s.match(/<h1/g) || []).length === 1, f + ' one h1');
  ok(!/<script(?![^>]*\bdefer\b)[^>]*\bsrc=/.test(s), f + ' no parser-blocking script');
  ok(!/<img(?![^>]*\bwidth=)/.test(s), f + ' imgs sized (CLS)');
}
// Reduced motion respected on every stylesheet surface.
for (const f of ['madindz.css', 'studio/studio.css', 'tech.css', 'pages.css'])
  ok(read(f).includes('prefers-reduced-motion'), f + ' reduced-motion');
// Versioned shared stylesheet (cache-bust parity with tech.css).
for (const f of ['privacy.html', 'terms.html', 'data-deletion.html'])
  ok(read(f).includes('href="pages.css?v='), f + ' pages.css versioned');

console.log('WEB_QUALITY_OK checks=' + n);
