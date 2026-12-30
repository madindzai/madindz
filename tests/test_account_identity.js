// Owner 28 Dec: «لي يدخل يبقا حسابو madindz» — signed-in card must show
// the person's own name+email+avatar, guest shows ضيف, logout only signed in.
const fs=require('fs');let pass=0,fail=0;const ok=(c,m)=>{c?pass++:fail++;console.log((c?'ok ':'FAIL ')+m)};
const auth=fs.readFileSync('auth.js','utf8'),extras=fs.readFileSync('extras.js','utf8'),
 html=fs.readFileSync('index.html','utf8'),worker=fs.readFileSync('_worker.js','utf8');
ok(/publicUser\(s\)/.test(worker)&&/name: s\.name, email: s\.email, picture: s\.picture/.test(worker),'session payload name+email+picture');
ok(auth.includes("window.__madindzSignedIn=true")&&auth.includes('d.user.email')&&auth.includes('d.user.picture'),'signed-in identity rendered');
ok(auth.includes("gBtn.hidden=true"),'Gmail button hidden when signed in');
ok(auth.includes("window.__mdzGh||'ضيف'")&&auth.includes("lo.remove()"),'guest ضيف unless GitHub identity, logout removed');
ok(!extras.includes('accountCreate'),'local account UI removed');
ok(/auth\.js\?v=[0-9a-f]{12}/.test(fs.readFileSync('boot.js','utf8')),'auth cache bumped (lazy loader)');
ok(!/accountVal[^<]*>Madindz</.test(html),'static card never Madindz person');
ok(fs.readFileSync('madindz.js','utf8').includes('if(openId===to){closeSheets();return}'),'settings bottom icon toggles close');
ok(html.includes('<a href="/terms">')&&html.includes('<a href="/privacy">'),'settings guide links clean /terms /privacy');
ok(!extras.includes('<b>راك ضيف.</b> كلش خدام بلا حساب. الحساب المحلي'),'duplicate guest text removed');
ok(!extras.includes('اسم الحساب المحلي'),'local account texts deleted');
console.log(`account-identity ${pass}/${pass+fail}`);process.exit(fail?1:0);
