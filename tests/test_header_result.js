/* Owner 2026-12-30: top of page carries no writing — no brand title/sub,
   no "smart assistant" tab title; hero is only the two short lines. */
const fs=require('fs');const h=fs.readFileSync('index.html','utf8'),c=fs.readFileSync('madindz.css','utf8'),j=fs.readFileSync('integrated.js','utf8'),m=fs.readFileSync('madindz.js','utf8');
let n=0;const ok=(cnd,msg)=>{if(!cnd)throw new Error(msg);n++};
const head=h.slice(h.indexOf('<header>'),h.indexOf('</header>'));
ok(head.includes('favicon.svg?v='),'logo kept');
ok(!head.includes('brandTitle')&&!head.includes('brandSub'),'no brand writing in header');
ok(!head.includes('إليك نتيجة جاهزة')&&!head.includes('بلا حساب'),'header phrases deleted');
ok(head.includes('id="wipeTop"')&&head.includes('id="newChat"'),'header actions kept');
ok(c.includes('header .logoBtn{margin-inline-end:auto}'),'actions stay opposite logo');
ok(c.includes('header{background:transparent;border-bottom-color:transparent;backdrop-filter:none}'),'transparent top, logo and icons only');
ok(h.includes('<title>MADINDZ</title>'),'tab title is MADINDZ only');
ok(!h.includes('مساعد ذكي يفهم الدارجة'),'smart-assistant title deleted');
const hero=h.slice(h.indexOf('id="hero"'),h.indexOf('id="chips"'));
ok(hero.includes('<h1 id="heroTitle">واش حاب تدير؟</h1><p id="heroSub">هنا نتيجة</p>'),'hero two lines only');
ok(!hero.includes('trustLine')&&!hero.includes('مرحبا بيك'),'nothing under hero lines');
ok(j.includes("hero:'واش حاب تدير؟',herop:'هنا نتيجة'"),'ar hero dict');
ok(j.includes("hero:'Que veux-tu faire ?',herop:'Le résultat ici'"),'fr hero dict');
ok(j.includes("hero:'What do you want to do?',herop:'Result here'"),'en hero dict');
ok(!j.includes("brand:'إليك نتيجة جاهزة'")&&!j.includes('No account needed'),'brand dict deleted');
ok(j.includes("document.title='MADINDZ'"),'lang switch title MADINDZ only');
ok(m.includes("sub.textContent=intent?intent.sub:'هنا نتيجة'"),'adaptive reset hero line');
ok(!m.includes('MADINDZ | مساعد ذكي'),'nav title has no smart-assistant phrase');
ok(/madindz\.css\?v=[0-9a-f]{12}/.test(h),'cache bump');
console.log('header_result',n+'/'+n);
