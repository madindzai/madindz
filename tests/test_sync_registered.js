// Owner 28 Dec: «حسابي والنقل بين الأجهزة يولي تلقائي مع مسجلين فقط»
// + local-account duplication deleted. Sync = session-only, per-user KV,
// text/settings only, conflict 409 merge, guest honest local.
const fs=require('fs');let pass=0,fail=0;
const ok=(c,m)=>{c?pass++:fail++;console.log((c?'ok ':'FAIL ')+m)};
const w=fs.readFileSync('_worker.js','utf8'),e=fs.readFileSync('extras.js','utf8'),
 i=fs.readFileSync('integrated.js','utf8'),a=fs.readFileSync('auth.js','utf8');
ok(w.includes('async function handleSync')&&w.includes('url.pathname === "/api/sync"'),'sync endpoint routed');
ok(w.includes('const s = await getSession(request, env);\n  if (!s) return json({ error: "auth_required",\n    hint: "المزامنة التلقائية للمسجلين برك'),'guest 401, registered only');
ok(w.includes('"sync:v1:"')&&w.includes('sha256(s.sub + "." + env.SESSION_SECRET)'),'per-user hashed KV key, no email key');
ok(w.includes('sync_conflict')&&w.includes('serverAt > base'),'last-write conflict 409');
ok(w.includes('if (!sameOrigin(request)) return json({ error: "origin" }, 403);'),'PUT same-origin');
for(const s of ['اسم الحساب المحلي','أنشئ حسابي المحلي','اسمك ولا اسم محلك','بلا كلمة سر وبلا إيميل','accountCreate','linkGen','رمز ربط جهاز'])
  ok(!e.includes(s)&&!i.includes(s)&&!a.includes(s),'deleted: '+s);
ok(e.includes("fetch('/api/sync'")&&e.includes('syncInit()')&&e.includes('setTimeout(syncPush,1500)'),'client auto pull/push debounce');
ok(e.includes('<b>تزامن</b>')&&e.includes('<b>ضيف — محلي</b>'),'honest status تزامن/محلي');
ok(e.includes('syncExport')&&e.includes('syncImport'),'export/import backup stays');
ok(i.includes("'sync.devices':{state:'beta'"),'feature state honest beta');
// sanitize behaviour: extract pure functions from worker
const seg=w.slice(w.indexOf('function syncCleanText'),w.indexOf('async function handleSync'));
const syncSanitize=new Function(seg+';return syncSanitize')();
const out=syncSanitize({conversations:[{id:'c1',title:'t',updated:5,msgs:[
 {role:'user',content:'سلام data:image/png;base64,AAAA sk-1234567890abcdef'},
 {role:'system',content:'drop'}]}],
 memories:[{id:'m1',kind:'note',text:'عسل طبيعي'}],settings:{lang:'fr',evil:1}});
ok(!JSON.stringify(out).includes('data:image')&&!JSON.stringify(out).includes('sk-1234'),'media+secrets stripped');
ok(out.conversations[0].msgs.length===1&&out.settings.lang==='fr'&&!('evil' in out.settings),'allowlist shape');
console.log(`sync-registered ${pass}/${pass+fail}`);process.exit(fail?1:0);
