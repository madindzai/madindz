const fs=require('fs');const j=fs.readFileSync('madindz.js','utf8'),h=fs.readFileSync('index.html','utf8');let n=0;const ok=(c,m)=>{if(!c)throw new Error(m);n++};
ok(j.includes("const vis=id===openId,act=vis"),'only open sheet visible, return Poster hidden under settings');
ok(!j.includes("openId==='sheetSettings'&&id===returnSheet"),'no dual sheet');
ok(j.includes("closest('[data-pass=\"sheetSettings\"]')")&&j.includes("openSheet('sheetSettings')"),'menu settings explicit');
ok(j.includes("closest('#techNav')")&&j.includes("location.href='/tech'"),'menu tech explicit');
ok(j.includes("e.stopPropagation();close()"),'menu click cannot fall through to Poster');
ok(/madindz\.js\?v=[0-9a-f]{12}/.test(h),'cache');
console.log('settings routing',n+'/'+n);
