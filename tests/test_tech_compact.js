/* تقني compact guard (owner 29 Dec 2026 screenshots: duplicate nav
   links, composer half the phone). One nav only (absolute wing URLs
   keep backlinks), slim canvas, short composer, tap targets kept. */
const fs=require('fs');let n=0,f=0;const ok=(c,m)=>{n++;if(!c){f++;console.log('FAIL',m)}};
const h=fs.readFileSync('tech.html','utf8'),c=fs.readFileSync('tech.css','utf8');
ok(!h.includes('techFoot')&&!h.includes('techBack')&&!h.includes('رجوع للمحادثة'),'duplicate footer/back links removed');
ok((h.match(/class="passbar"/g)||[]).length===1,'exactly one nav');
for(const u of ['https://madindz.eu.org/','https://poster.madindz.eu.org/','https://studio.madindz.eu.org/','https://tech.madindz.eu.org/'])
  ok(h.includes('href="'+u+'"'),'wing link once in nav '+u);
ok(h.includes('rows="3"')&&c.includes('min-height:68px'),'composer compact for code paste, not half phone');
ok(!h.includes('techMicNote')&&!h.includes('techEyebrow'),'duplicate notes removed');
ok(h.includes('class="techSr" for="techText"'),'label kept for screen readers');
ok(c.includes('.techCanvas{')&&c.includes('padding:8px')&&c.includes('-webkit-line-clamp:2'),'canvas slim, preview clamped');
ok(c.includes('.techKind{min-height:44px')&&c.includes('width:48px;height:48px'),'tap targets kept');
ok(/\/tech\.css\?v=[0-9a-f]{12}/.test(h)&&/\/tech\.js\?v=[0-9a-f]{12}/.test(h),'cache bumped');
ok(!c.includes('.techFoot')&&!c.includes('.techBack'),'dead duplicate styles removed');
console.log(`tech_compact ${n-f}/${n}`);process.exit(f?1:0);
