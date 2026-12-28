const fs=require('fs');let n=0,f=0;const ok=(c,m)=>{n++;if(!c){f++;console.log('FAIL',m)}};
const h=fs.readFileSync('index.html','utf8');
ok(/id="clearedNote" hidden/.test(h),'wipe note hidden until wipe');
ok(/\[hidden\]\{display:none!important\}/.test(fs.readFileSync('madindz.css','utf8')),'hidden wins CSS');
ok(h.includes('placeholder="اسمك"')&&h.includes('placeholder="name@example.com"')&&h.includes('placeholder="05xxxxxxxx"')&&h.includes('placeholder="رمز من 6 أرقام"'),'translated placeholders');
ok(!/id="reg(Name|Email)"[^>]*value=/.test(h),'placeholders not values');
for(const p of ['privacy','terms','data-deletion']){ok(fs.existsSync(p+'.html'),p+' page');ok(fs.readFileSync(p+'.html','utf8').includes('https://madindz.eu.org/'+p),p+' canonical https');ok(h.includes('href="/'+p+'"'),p+' direct link')}
const all=['index.html','privacy.html','terms.html','data-deletion.html','manifest.webmanifest'].map(x=>fs.readFileSync(x,'utf8')).join('');
ok(!/http:\/\/(?!www\.w3\.org)/.test(all),'no http mixed content');
ok(h.includes('rel="canonical" href="https://madindz.eu.org/"'),'canonical https');
console.log(`precise ${n-f}/${n}`);process.exit(f?1:0);
