/* Two-Tier Eviction Cache: pressure self-cleans, zero extra quota. */
const fs=require('fs'),path=require('path'),assert=require('assert');
const w=fs.readFileSync(path.join(__dirname,'..','_worker.js'),'utf8');
function ex(a,b){const i=w.indexOf(a),j=w.indexOf(b,i);assert(i>=0&&j>i,a);return w.slice(i,j);}
let n=0;const fails=[];const ok=(c,l)=>{n++;if(!c)fails.push(l);};

(async()=>{
  // Tier code with a fake caches.default (colo cache) and stub sha256.
  const store=new Map();
  const fakeCaches={default:{
    async match(req){const v=store.get(req.url);return v?new Response(v):undefined;},
    async put(req,res){store.set(req.url,await res.text());},
    async delete(req){return store.delete(req.url);}}};
  const code=ex('const T1_MAX_ENTRIES','async function liveSearchUpstream')
    .replace('async function liveSearch(env, query, ctx) {','async function liveSearchUnused(env, query, ctx) {');
  const api=new Function('caches','normalizeText','sha256','liveSearchUpstream',
    code+';return {t1Get,t1Set,twoTierCache,coalesce,T1,stats:()=>({size:T1.size,bytes:T1_BYTES})};')(
    fakeCaches,s=>String(s).toLowerCase(),async s=>'h'+s.length+'x'.repeat(40),async()=>null);

  // Entry cap + quarter eviction under pressure, newest survive.
  for(let i=0;i<400;i++) api.t1Set('k'+i,{v:i},600);
  ok(api.stats().size<=256,'entry cap '+api.stats().size);
  ok(api.t1Get('k399')!==undefined,'newest survives');
  ok(api.t1Get('k0')===undefined,'oldest evicted');
  // Byte cap: many ~100KB values cannot exceed 4MB estimate.
  for(let i=0;i<100;i++) api.t1Set('big'+i,'x'.repeat(50000),600);
  ok(api.stats().bytes<=4*1024*1024,'byte cap '+api.stats().bytes);
  // One huge value is refused, does not evict everything.
  const before=api.stats().size;
  api.t1Set('huge','x'.repeat(3*1024*1024),600);
  ok(api.t1Get('huge')===undefined&&api.stats().size===before,'huge refused');
  // TTL expiry.
  api.t1Set('ttl',{v:1},-1);
  ok(api.t1Get('ttl')===undefined,'expired dropped');
  // LRU touch protects a hot entry.
  api.t1Set('r0',0,600);
  for(let i=1;i<320;i++){ api.t1Set('r'+i,i,600); api.t1Get('r0'); }
  ok(api.t1Get('r0')!==undefined,'hot entry kept by LRU touch');

  // Two-tier: upstream called once, then tier1, then tier2 after t1 loss.
  let calls=0;
  const fn=async()=>{calls++;return {results:[1]};};
  const a=await api.twoTierCache('search:abc',600,fn,null);
  const b=await api.twoTierCache('search:abc',600,fn,null);
  ok(calls===1&&a===b,'second ask zero quota');
  ok(store.size===1,'tier2 stored once');
  // Concurrent identical asks coalesce to one upstream call.
  let c2=0;const slow=async()=>{c2++;await new Promise(r=>setTimeout(r,20));return {v:2};};
  const rs=await Promise.all(Array.from({length:10},()=>api.twoTierCache('search:burst',600,slow,null)));
  ok(c2===1&&rs.every(r=>r.v===2),'burst coalesced '+c2);
  // Negative cache: failure is not hammered.
  let c3=0;const fail=async()=>{c3++;return null;};
  await api.twoTierCache('search:fail',600,fail,null,60);
  await api.twoTierCache('search:fail',600,fail,null,60);
  ok(c3===1,'negative cached');

  // Wiring in the real worker.
  ok(/twoTierCache\(key, 600, \(\) => liveSearchUpstream/.test(w),'search two-tier');
  ok(/t1Get\(tierKey\)/.test(w)&&/t2Get\(tierKey\)/.test(w),'cachedJson tiers before KV');
  ok(/t1Get\("sem:" \+ hash\)/.test(w),'semantic tier1 first');
  ok(/CACHE_IN_FLIGHT_MAX = 256/.test(w),'in-flight bounded');
  ok(/Same-minute flood/.test(w),'rate map bounded');
  ok(!/env\.CACHE\.put\([^)]*search/.test(w),'no KV write per search');
  const sw=fs.readFileSync(path.join(__dirname,'..','sw.js'),'utf8');
  const ssw=fs.readFileSync(path.join(__dirname,'..','studio','sw.js'),'utf8');
  ok(/RUNTIME_MAX = 60/.test(sw)&&/trimCache/.test(sw),'main SW bounded');
  ok(/RUNTIME_MAX = 60/.test(ssw)&&/trimCache/.test(ssw),'studio SW bounded');

  if(fails.length){console.error('FAIL '+fails.length+'/'+n);fails.forEach(f=>console.error(' - '+f));process.exit(1);}
  console.log('test_cache_2tier OK '+n+'/'+n);
})().catch(e=>{console.error(e);process.exit(1);});
