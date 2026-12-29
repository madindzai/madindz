const fs=require('fs');let n=0,f=0;const ok=(c,m)=>{n++;if(!c){f++;console.log('FAIL',m)}};
const w=fs.readFileSync('_worker.js','utf8'),ex=fs.readFileSync('extras.js','utf8'),
hy=fs.readFileSync('hybrid.js','utf8'),idx=fs.readFileSync('index.html','utf8');
// counters: aggregate daily D1, no content, labelled estimate
ok(w.includes('usage_daily')&&w.includes('ON CONFLICT(day,kind)'),'daily aggregate table');
ok(w.includes('neurons_est')&&w.includes('سقف تقديري'),'neuron estimate labelled upper bound');
ok(w.includes('عدّادات تقريبية'),'counters labelled approximate');
ok(!/bumpUsage\([^)]*(body|text|message|email|device)/.test(w),'no content/user in counters');
// every KV write counted: only kvPut definition touches CACHE.put
ok((w.match(/env\.CACHE\.put\(/g)||[]).length===1,'all KV writes via kvPut');
ok((w.match(/kvPut\(env,/g)||[]).length>=19,'kvPut sites wrapped');
// AI calls counted in aiRun incl gateway fallback
ok(w.includes('"ai_"+aiKind(model)')&&w.includes('neuronEstimate(model,inputs)'),'aiRun counted');
ok((w.match(/counted\(\);/g)||[]).length===2,'gateway + direct both counted');
// endpoint owner/manager only, flush before read
ok(w.includes('"/api/usage"')&&w.includes('owner_only'),'usage endpoint gated');
ok(w.includes('s.role !== "owner" && s.role !== "manager"'),'owner/manager only');
ok(w.indexOf('await flushUsage(env)')<w.indexOf('SELECT kind,n FROM usage_daily'),'flush before read');
ok(w.includes('neurons_day: 10000')&&w.includes('kv_writes_day: 1000'),'real free limits');
// client card: fetches counters, honest fallback text kept
ok(ex.includes("fetch('/api/usage'")&&ex.includes('Neuron تقديري حتى'),'card shows counters');
ok(ex.includes('ما نخترعوش رقم'),'honest fallback kept');
// light: save-data respected, integrated not preloaded, cache bumped
ok(hy.includes('saveData')&&hy.includes('effectiveType'),'save-data respected');
ok(!idx.includes('rel="preload" href="integrated.js'),'wing code not preloaded');
ok(/hybrid\.js\?v=[0-9a-f]{12}/.test(idx)&&/extras\.js\?v=[0-9a-f]{12}/.test(hy),'cache 2026d29w');
// no heavy libs
ok(!/from\s+['"](ai|@ai-sdk|zod|@orama|@huggingface)/.test(w+ex+hy),'no heavy libs');
console.log(`usage_counters ${n-f}/${n}`);process.exit(f?1:0);
