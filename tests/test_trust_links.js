/* Owner rule 30 Dec: never invent, never send anyone to an
   untrusted site. Search results pass a trust gate first. */
const fs=require('fs'),path=require('path'),assert=require('assert');
const w=fs.readFileSync(path.join(__dirname,'..','_worker.js'),'utf8');
function ex(a,b){const i=w.indexOf(a),j=w.indexOf(b,i);assert(i>=0&&j>i,a);return w.slice(i,j);}
const api=new Function(ex('const SHORTENER_HOSTS','async function liveSearch')+
 ';return {trustedUrl,trustedResults};')();
let n=0;const fails=[];const ok=(c,l)=>{n++;if(!c)fails.push(l);};
const good=['https://play.google.com/store/apps/details?id=com.tencent.ig',
 'https://www.tsa-algerie.com/news','https://education.gov.dz/x',
 'https://forum.example.dz/topic','https://en.wikipedia.org/wiki/Algeria',
 'https://www.djelfa.info/vb/','https://montada.echoroukonline.com/'];
for(const u of good) ok(api.trustedUrl(u),'trusted '+u);
const bad=['http://example.com/x','https://bit.ly/abc','https://tinyurl.com/x',
 'https://1.2.3.4/login','https://xn--pple-43d.com/','https://free-download.xyz/x',
 'https://game-crack.top/','https://mod-apk.example.com/','https://example.com/app.apk',
 'https://example.com/setup.exe','https://verify-account.example.com/',
 'https://free-robux-generator.example.com/','javascript:alert(1)','not a url',
 'https://a.b.c.d.e.f.example.com/'];
for(const u of bad) ok(!api.trustedUrl(u),'blocked '+u);
const mixed=api.trustedResults([
 {title:'bad',url:'https://bit.ly/x'},{title:'forum',url:'https://forum.example.dz/t'},
 {title:'gov',url:'https://education.gov.dz/x'},{title:'dup',url:'https://forum.example.dz/t'},
 {title:'crack',url:'https://crack.example.xyz/'}]);
ok(mixed.length===2,'only trusted remain '+JSON.stringify(mixed));
ok(mixed[0].url.includes('gov.dz'),'official ranks first');
ok(api.trustedResults([{title:'x',url:'http://x.example.com'}]).length===0,
 'all untrusted -> honest empty');
ok((w.match(/trustedResults\(results, query\)/g)||[]).length>=3,'both providers filtered');
if(fails.length){console.error('FAIL '+fails.length+'/'+n);fails.forEach(f=>console.error(' - '+f));process.exit(1);}
console.log('test_trust_links OK '+n+'/'+n);
