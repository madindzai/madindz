const fs=require('fs');let n=0,f=0;const ok=(c,m)=>{n++;if(!c){f++;console.log('FAIL',m)}};
const h=fs.readFileSync('tech.html','utf8'),j=fs.readFileSync('tech.js','utf8'),
      c=fs.readFileSync('tech.css','utf8');
// Live defect: HTML card buttons clipped at the left edge beside the
// filename on a phone (RTL row: long LTR name + 3 nowrap buttons).
// Filename gets its own row, tools a full-width row, buttons share it.
ok(c.includes('.techCodeHead>span{flex:1 1 100%;min-width:0'),'filename own row, shrinkable');
ok(c.includes('unicode-bidi:isolate;text-align:left;overflow-wrap:anywhere'),'filename LTR-isolated, wraps');
ok(c.includes('.techCodeTools{display:flex;flex-wrap:wrap;flex:1 1 100%;min-width:0'),'tools full row, wrap');
ok(c.includes('.techCodeTools button{flex:1 1 0;min-width:0;white-space:nowrap;min-height:44px'),'buttons share row, 44px tap');
ok(c.includes('@media(min-width:560px)'),'wide screens keep one row');
ok(c.includes('.techAnswer,.techCode,#techAnswerText{min-width:0;max-width:100%}'),'no grid blowout');
ok(c.includes('.techCode pre{margin:0;padding:12px;overflow:auto;max-width:100%'),'long code scrolls inside card');
ok(c.includes('direction:ltr;unicode-bidi:isolate'),'code LTR-isolated in RTL page');
// Download: delayed cleanup (instant remove/revoke can cancel on
// Android) + honest started feedback, never a saved claim.
ok(j.includes('function techDownload(block,i,btn)'),'download takes button');
ok(j.includes("btn.textContent=tt('downloaded')")&&j.includes("downloaded:'بدأ التنزيل ✓'"),'honest started feedback');
ok(!j.includes('تنزّل ✓'),'no fake saved claim');
ok(j.includes('},30000);'),'anchor+blob kept 30s');
ok(j.includes("a.rel='noopener'")&&j.includes('a.download=techFileName'),'real download anchor');
ok(j.includes('techDownload(part,i,dlBtn)'),'button wired to feedback');
// Filename alone (extension shows language), isolated direction.
ok(j.includes("name.dir='ltr';name.textContent=techFileName(part.lang,i);"),'short isolated filename');
ok(!j.includes("+' · '+part.lang"),'no redundant lang suffix');
ok(/\/tech\.css\?v=[0-9a-f]{12}/.test(h)&&/\/tech\.js\?v=[0-9a-f]{12}/.test(h),'cache bumped');
console.log(`tech_code_overflow ${n-f}/${n}`);process.exit(f?1:0);
