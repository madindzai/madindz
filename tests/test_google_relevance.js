"use strict";
/* Google relevance batch: query shaping (terms/location/freshness),
   relevance rerank with why, Google params, SEO sitemap honesty. */
const fs=require("fs"),assert=require("assert"),path=require("path");
const root=path.join(__dirname,"..");
const w=fs.readFileSync(path.join(root,"_worker.js"),"utf8");
let n=0;const ok=(c,m)=>{assert(c,m);n++;};
function ex(a,b){const i=w.indexOf(a),j=w.indexOf(b,i);assert(i>=0&&j>i,a);return w.slice(i,j);}
// searchQuery needs normalizeText + schoolIntent stubs
const api=new Function("normalizeText","schoolIntent",
  ex("function searchQuery","function wantsLinks")+
  ex("const SHORTENER_HOSTS","/* Two-Tier")+
  ";return {searchQuery,trustedResults,canonUrl};")(
  t=>String(t||"").toLowerCase().replace(/[إأآ]/g,"ا").replace(/ة/g,"ه"),
  ()=>null);
ok(!api.searchQuery("ابحث عن أفضل ألعاب أندرويد").startsWith("ابحث"),
   "filler dropped");
ok(api.searchQuery("أفضل ألعاب أندرويد وروابط play store")
   .includes("site:play.google.com"),"play store shaped");
ok(api.searchQuery('"منحة البطالة" وثائق').includes('"منحة البطالة"'),
   "exact quote preserved");
ok(api.searchQuery("وثائق جواز السفر").includes("الموقع الرسمي"),
   "admin official context");
ok(api.searchQuery("آخر أخبار الجزائر").includes(String(new Date().getFullYear())),
   "news freshness year");
ok(api.searchQuery("سعر هاتف سامسونج").includes("الجزائر دينار"),
   "price local context");
ok(api.searchQuery("عروض عمل").includes("الجزائر"),"jobs local");
// relevance: exact match beats provider-first generic; why computed
const r=api.trustedResults([
 {title:"أخبار عامة",url:"https://example.com/a",snippet:"شيء آخر"},
 {title:"منحة البطالة الجزائر وثائق",url:"https://anem.dz/b",
  snippet:"وثائق منحة البطالة",date:new Date().toISOString()},
 {title:"منحة البطالة",url:"https://www.anem.dz/b?utm_source=x",snippet:"dup"},
 {title:"سيئ",url:"https://bit.ly/x",snippet:"منحة البطالة"},
],"منحة البطالة وثائق الجزائر");
ok(r.length===2,"dup canonical + untrusted cut "+JSON.stringify(r));
ok(r[0].url.includes("anem.dz"),"relevant local first");
ok(r[0].why.includes("يطابق"),"why matched terms: "+r[0].why);
ok(api.canonUrl("https://www.example.com/a/?utm_source=x#y")
   ==="https://example.com/a","canon strips www/utm/hash");
// google params wired
for(const p of ["gl=dz","safe=active","filter=1","dateRestrict=d7","hl="])
  ok(w.includes(p),"google param "+p);
ok(w.includes("الارتباط: "),"why reaches answer contract");
// SEO: sitemap only indexable, fresh, no ignored tags
const sm=fs.readFileSync(path.join(root,"sitemap.xml"),"utf8");
ok(!sm.includes("poster"),"sitemap no noindex poster");
ok(!sm.includes("changefreq")&&!sm.includes("priority"),"ignored tags gone");
ok((sm.match(/<lastmod>2026-12-30<\/lastmod>/g)||[]).length>=6,"lastmod fresh");
const idx=fs.readFileSync(path.join(root,"index.html"),"utf8");
ok(idx.includes("twitter:description"),"twitter description");
ok(idx.includes('"price":"0"'),"structured free offer");
console.log("google-relevance "+n+"/"+n);
