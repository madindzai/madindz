const fs=require('fs');let n=0,f=0;const ok=(c,m)=>{n++;if(!c){f++;console.log('FAIL',m)}};
const html=fs.readFileSync('index.html','utf8'),css=fs.readFileSync('madindz.css','utf8'),
auth=fs.readFileSync('auth.js','utf8'),int=fs.readFileSync('integrated.js','utf8');
ok(!html.includes('قريبًا — بلا كلمة سر'),'gmail no soon in html');
ok(!auth.includes("gmailState('قريبًا"),'auth no soon state');
ok(int.includes("'auth.google':{state:'live'"),'auth.google live');
ok((html.match(/class="safetyCharter"/g)||[]).length===1,'charter once');
ok(html.includes('id="clearedNote" hidden'),'wipe note hidden initially');
ok(css.includes('[hidden]{display:none!important}'),'hidden wins');
for(const u of ['facebook.com/profile.php?id=61596559094553','instagram.com/cloud.dzsocial','tiktok.com/@clouddzsocial','youtube.com/@clouddzsocial'])
 ok(html.includes(u),'follow '+u);
ok((html.match(/class="followIcons"/g)||[]).length===1,'follow icons once');
ok(css.includes('.followIcons a{width:44px;height:44px'),'tap 44');
for(const q of ['@media(max-width:420px)','@media(min-width:900px)','prefers-reduced-motion','safe-area-inset-bottom','scrollbar-gutter:stable'])
 ok(css.includes(q),'responsive '+q);
console.log(`design_quality ${n-f}/${n}`);process.exit(f?1:0);
