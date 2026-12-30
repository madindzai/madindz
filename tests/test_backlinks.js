const fs=require('fs');let n=0,f=0;const ok=(c,m)=>{n++;if(!c){f++;console.log('FAIL',m)}};
const wings=['https://madindz.eu.org/','https://poster.madindz.eu.org/','https://studio.madindz.eu.org/'];
const pages=['index.html','studio/index.html','privacy.html','terms.html','data-deletion.html','today.html','poster/index.html','404.html','studio/404.html'];
for(const p of pages){const s=fs.readFileSync(p,'utf8');for(const u of wings)ok(s.includes('href="'+u+'"'),p+' links '+u);
 ok(!/rel="nofollow"[^>]*madindz|madindz[^>]*rel="nofollow"/.test(s),p+' clean follow');}
const sm=fs.readFileSync('sitemap.xml','utf8');for(const u of wings.filter(u=>!u.includes('poster')))ok(sm.includes('<loc>'+u+'</loc>'),'sitemap '+u);ok(!sm.includes('poster.madindz'),'sitemap no noindex poster');
const idx=fs.readFileSync('index.html','utf8');
ok((idx.match(/class="wingFoot"/g)||[]).length===1,'wing links once main');
ok((idx.match(/class="followIcons"/g)||[]).length===1,'follow icons kept once');
ok(fs.readFileSync('madindz.css','utf8').includes('.wingFoot a{display:inline-flex;align-items:center;min-height:44px'),'tap 44 main');
ok(fs.readFileSync('studio/studio.css','utf8').includes('.wingFoot a{display:inline-flex;align-items:center;min-height:44px'),'tap 44 studio');
console.log(`backlinks ${n-f}/${n}`);process.exit(f?1:0);
