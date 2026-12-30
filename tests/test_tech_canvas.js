/* Dead tech rows (canvas preview + kind/wing chips) are removed from
   the DOM, their listeners and their styles. Kind/wing are inferred
   from the one writing box; nothing hidden is left to resurrect. */
const fs=require('fs');let n=0,f=0;const ok=(c,m)=>{n++;if(!c){f++;console.log('FAIL',m)}};
const h=fs.readFileSync('tech.html','utf8'),c=fs.readFileSync('tech.css','utf8'),j=fs.readFileSync('tech.js','utf8');
ok(!h.includes('techCanvas')&&!h.includes('techPreviewText'),'mission canvas removed from DOM');
ok(!h.includes('techKinds')&&!h.includes('data-kind=')&&!h.includes('data-wing='),'kind/wing chip rows removed from DOM');
ok(!j.includes('syncPreview')&&!j.includes('pvKind')&&!j.includes('techDots'),'dead row listeners removed');
ok(!c.includes('.techCanvas')&&!c.includes('.techOrbit')&&!c.includes('.techKind')&&!c.includes('.techDots'),'dead row styles removed');
ok(c.includes('#0b5ed7')&&c.includes('#d6336c'),'elegant gradient kept');
ok((h.match(/id="techApprove"/g)||[]).length===1,'one approval');
ok(j.includes('function setState'),'live status defined');
ok((j.match(/approveBtn\.addEventListener/g)||[]).length===1,'no duplicate approve listener');
ok(/\/tech\.css\?v=[0-9a-f]{12}/.test(h)&&/\/tech\.js\?v=[0-9a-f]{12}/.test(h),'cache bumped');
ok(!h.includes('koudrimustapha'),'owner private');
console.log(`tech_canvas ${n-f}/${n}`);process.exit(f?1:0);
