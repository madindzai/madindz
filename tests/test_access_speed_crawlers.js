// Crawler access + Google speed guards: no stale robots/sitemap,
// no background Turnstile preconnect, Early Hints preloads fingerprinted,
// poster redirect crawlable, studio has its own sitemap.
const fs = require('fs'), assert = require('assert'), crypto = require('crypto');
let n = 0; const ok = (c, m) => { assert(c, m); n++; };
const read = f => fs.readFileSync(f, 'utf8');
const robots = read('robots.txt'), headers = read('_headers'), worker = read('_worker.js');
ok(robots.includes('Allow: /') && robots.includes('Disallow: /api/'), 'robots open, api private');
ok(!robots.includes('Disallow: /poster'), 'poster redirect crawlable, not blocked');
ok(robots.includes('Sitemap: https://madindz.eu.org/sitemap.xml'), 'main sitemap declared');
ok(!headers.includes('challenges.cloudflare.com>; rel="preconnect"'), 'no Turnstile preconnect for silent visitors');
ok(!headers.includes('stale-while-revalidate'), 'no stale robots/sitemap/manifest served');
ok(worker.includes('path === "/robots.txt" || path === "/sitemap.xml")\n    return "public, max-age=0, must-revalidate, stale-if-error=86400"'), 'worker robots/sitemap revalidate');
for (const f of ['madindz.css', 'resilience.css', 'boot.js']) {
  const token = crypto.createHash('md5').update(fs.readFileSync(f)).digest('hex').slice(0, 12);
  ok(headers.includes(`</${f}?v=${token}>; rel="preload"`), 'early hints preload fingerprint ' + f);
}
ok(read('scripts/sync_assets.py').includes('def sync_headers'), 'preload fingerprints stay synced');
const studioRobots = read('studio/robots.txt'), studioMap = read('studio/sitemap.xml');
ok(studioRobots.includes('Sitemap: https://studio.madindz.eu.org/sitemap.xml'), 'studio own sitemap declared');
ok(studioMap.includes('<loc>https://studio.madindz.eu.org/</loc>'), 'studio sitemap canonical');
ok(read('index.html').includes('name="robots" content="index,follow'), 'home indexable');
ok(read('poster/index.html').includes('name="robots" content="noindex,follow"'), 'thin poster stub stays noindex');
ok(!read('sitemap.xml').includes('poster.madindz'), 'noindex poster out of sitemap');
console.log('access_speed_crawlers', n + '/' + n);
