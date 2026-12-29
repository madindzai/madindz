// SEO metadata/sitemap guard: canonical identity per wing, no duplicate
// sitemap URLs, no old Blogger/games metadata anywhere public.
const fs=require('fs'),assert=require('assert'),path=require('path');
let n=0;const ok=(c,m)=>{assert(c,m);n++};
const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
const pages={
 'index.html':'https://madindz.eu.org/',
 'today.html':'https://madindz.eu.org/today',
 'tech.html':'https://tech.madindz.eu.org/',
 'privacy.html':'https://madindz.eu.org/privacy',
 'terms.html':'https://madindz.eu.org/terms',
 'data-deletion.html':'https://madindz.eu.org/data-deletion',
 'studio/index.html':'https://studio.madindz.eu.org/',
};
for(const [f,canon] of Object.entries(pages)){
 const s=read(f),head=s.split('</head>')[0];
 ok(head.includes('<link rel="canonical" href="'+canon+'">'),f+' canonical');
 ok(/<title>[^<]*MADINDZ/.test(head),f+' title brand');
 ok(/name="description" content="[^"]{40,}"/.test(head),f+' description');
 ok(head.includes('name="robots" content="index,follow'),f+' robots index');
 ok(head.includes('property="og:title"')&&head.includes('property="og:description"')&&head.includes('property="og:image"'),f+' og complete');
 ok(head.includes('property="og:url" content="'+canon+'"'),f+' og:url=canonical');
 ok(head.includes('name="twitter:card"')&&head.includes('name="twitter:title"'),f+' twitter card');
 ok(!/blogger|ألعاب|games/i.test(head),f+' no old blogger/games metadata');
}
// Redirect stub + 404 stay out of the index.
ok(read('poster/index.html').includes('name="robots" content="noindex,follow"'),'poster stub noindex');
ok(read('404.html').includes('name="robots" content="noindex,follow"'),'404 noindex');
// Robots: crawlable, API private, sitemap declared.
const robots=read('robots.txt');
ok(robots.includes('Allow: /')&&robots.includes('Disallow: /api/'),'robots allow/disallow');
ok(robots.includes('Sitemap: https://madindz.eu.org/sitemap.xml'),'robots sitemap line');
ok(!/Disallow: \/\s*$/m.test(robots),'robots never blocks all');
// Sitemap: canonical URLs only, unique, no duplicate /tech, fresh lastmod.
const sm=read('sitemap.xml');
const locs=[...sm.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1]);
ok(locs.length===new Set(locs).size,'sitemap locs unique');
for(const u of Object.values(pages))ok(locs.includes(u),'sitemap has '+u);
ok(!locs.includes('https://madindz.eu.org/tech'),'sitemap no duplicate /tech');
ok(!locs.some(u=>u.includes('?poster')||u.includes('/poster/')),'sitemap no poster stub');
ok((sm.match(/<lastmod>2026-12-29<\/lastmod>/g)||[]).length===locs.length,'sitemap lastmod fresh');
ok(sm.includes('hreflang="fr"')&&sm.includes('hreflang="x-default"'),'sitemap hreflang');
// No old identity anywhere in public metadata files.
for(const f of ['robots.txt','sitemap.xml','manifest.webmanifest'])
 ok(!/blogger|ألعاب|games/i.test(read(f)),f+' clean identity');
// Behavioural: poster host head rewrite, main host untouched.
(async()=>{
 const worker=(await import(path.join(__dirname,'..','_worker.js'))).default;
 const index=read('index.html');
 const env={ASSETS:{fetch:async(req)=>new Response(new URL(req.url).pathname.includes('poster')?read('poster/index.html'):index,{headers:{'content-type':'text/html; charset=utf-8'}})}};
 const ctx={waitUntil(){}};
 const poster=await worker.fetch(new Request('https://poster.madindz.eu.org/'),env,ctx);
 const ph=await poster.text();
 ok(ph.includes('<title>المنشورات — MADINDZ'),'poster host title');
 ok(ph.includes('<link rel="canonical" href="https://poster.madindz.eu.org/">'),'poster host canonical');
 ok(ph.includes('href="https://madindz.eu.org/#poster"'),'poster screen opens posts');
 ok(!ph.includes('class="composer"'),'poster host is not chat shell');
 const main=await worker.fetch(new Request('https://madindz.eu.org/'),env,ctx);
 const mh=await main.text();
 ok(mh.includes('<link rel="canonical" href="https://madindz.eu.org/">'),'main canonical untouched');
 console.log('seo_metadata_sitemap',n+'/'+n);
})().catch(e=>{console.error(e);process.exit(1)});
