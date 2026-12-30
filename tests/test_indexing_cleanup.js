// Indexing cleanup: no hreflang query duplicates (canonical=root),
// canonical-host + old-URL 301s, sitemap indexable-only.
const fs=require('fs');let n=0;const ok=(c,m)=>{n++;if(!c)throw new Error(m)};
const read=f=>fs.readFileSync(f,'utf8');
for(const f of ['index.html','studio/index.html','sitemap.xml'])
  ok(!read(f).includes('hreflang'),f+' no hreflang duplicate');
const sm=read('sitemap.xml');
ok(!sm.includes('?lang='),'sitemap no lang duplicates');
ok(!sm.includes('poster'),'sitemap no noindex poster');
const w=read('_worker.js');
for(const t of ['madindz-dss.pages.dev','www.madindz.eu.org','"/privacy.html"','"/today.html"','https://poster.madindz.eu.org/','https://studio.madindz.eu.org/'])
  ok(w.includes(t),'worker redirect '+t);
ok(read('studio/_worker.js').includes('madindz-studio.pages.dev'),'studio pages.dev redirect');
const robots=read('robots.txt');
ok(robots.includes('Allow: /')&&robots.includes('Sitemap: https://madindz.eu.org/sitemap.xml'),'robots open+sitemap');
ok(!robots.includes('Disallow: /\n'),'robots not blocking all');
console.log('indexing_cleanup',n+'/'+n);
