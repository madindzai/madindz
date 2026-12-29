const fs=require('fs'),assert=require('assert');
const h=fs.readFileSync('index.html','utf8'),c=fs.readFileSync('madindz.css','utf8'),
w=fs.readFileSync('_worker.js','utf8'),hd=fs.readFileSync('_headers','utf8'),
p=fs.readFileSync('poster/index.html','utf8'),n=fs.readFileSync('404.html','utf8'),
s=fs.readFileSync('studio/404.html','utf8'),r=fs.readFileSync('robots.txt','utf8'),
x=fs.readFileSync('sitemap.xml','utf8');
// a11y: skip link, labelled bridge input, honeypot hidden from AT, contrast
assert(h.includes('class="skipLink" href="#inp"')&&c.includes('.skipLink:focus'));
assert(h.includes('id="bridgeText" aria-label='));
assert(h.includes('id="hp"')&&h.includes('aria-hidden="true"'));
assert(c.includes('prefers-contrast:more')&&c.includes('prefers-reduced-motion'));
// security: no local ws in prod CSP (only dead app.js used it), headers present
assert(!hd.includes('ws://127.0.0.1')&&!w.includes('ws://127.0.0.1'));
assert(hd.includes('Strict-Transport-Security')&&hd.includes("frame-ancestors 'none'"));
// SEO/structure: poster h1, 404 descriptions+noindex, robots/sitemap
assert(p.includes('<h1>Poster'));
assert(n.includes('name="description"')&&n.includes('noindex'));
assert(s.includes('name="description"')&&s.includes('noindex'));
assert(r.includes('Sitemap: https://madindz.eu.org/sitemap.xml')&&x.includes('poster.madindz.eu.org'));
// honesty/copy locks from audit angles
assert(!h.includes('وان-كليك')&&!h.includes('قلب واحد يفهم'));
assert(/\?v=[0-9a-f]{12}/.test(h));
console.log('full_audit 11/11');
