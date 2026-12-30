/* Visual report: screenshot in site -> official private fix request. */
const fs=require('fs'),path=require('path'),assert=require('assert');
const root=path.join(__dirname,'..');
const w=fs.readFileSync(path.join(root,'_worker.js'),'utf8');
const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
const js=fs.readFileSync(path.join(root,'extras.js'),'utf8');
const dict=fs.readFileSync(path.join(root,'i18n-dict.js'),'utf8');
let n=0;const fails=[];const ok=(c,l)=>{n++;if(!c)fails.push(l);};
ok(html.includes('id="reportBtn"')&&html.includes('id="reportInput"'),'one report button + input');
ok(html.indexOf('reportBtn')>html.indexOf('composerMenu'),'inside + menu, clean screen');
ok(js.includes("fetch('/api/report'")&&js.includes('1280'),'compressed upload');
ok(w.includes('"/api/report": handleReport'),'route wired');
ok(/rateLimit\(request, env, "report", 5\)/.test(w),'rate limited');
ok(w.includes('expirationTtl: 30 * 86400'),'30-day TTL');
ok(w.includes('"report:" + id')&&w.includes('"report:index"'),'private KV + index');
ok(!/api\.github\.com.*report|issues/.test(w.slice(w.indexOf('handleReport'),w.indexOf('handleLoopMetrics'))),'never public issue');
ok(dict.includes('"بلّغ":"Signaler"')&&dict.includes('"بلّغ":"Report"'),'fr/en complete');
if(fails.length){console.error('FAIL',fails);process.exit(1);}
console.log('test_report_visual OK '+n+'/'+n);
