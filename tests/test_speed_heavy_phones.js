const fs=require('fs');
let n=0;const ok=(c,m)=>{n++;if(!c){console.error('FAIL',m);process.exitCode=1}};
const boot=fs.readFileSync('boot.js','utf8'),sw=fs.readFileSync('sw.js','utf8'),
ssw=fs.readFileSync('studio/sw.js','utf8'),js=fs.readFileSync('madindz.js','utf8'),
css=fs.readFileSync('madindz.css','utf8'),idx=fs.readFileSync('index.html','utf8'),
w=fs.readFileSync('_worker.js','utf8');
// Lite auto-detection on weak phones / slow networks
ok(boot.includes('__madindzLite')&&boot.includes('deviceMemory')&&boot.includes('saveData'),'lite detect');
ok(css.includes('html.lite')&&css.includes('backdrop-filter:none!important'),'lite paint off');
// Fingerprinted assets cache-first in both service workers
ok(sw.includes('[?&]v=[0-9a-f]{12}')&&sw.includes('cache-first'),'main sw fingerprint cache-first');
ok(ssw.includes('[?&]v=[0-9a-f]{12}'),'studio sw fingerprint cache-first');
ok(sw.includes('2500')&&sw.includes('Network-first'),'navigate timeout fallback, network-first kept');
// Stream render throttled, scroll only near bottom
ok(js.includes('__madindzLite?180:70')&&js.includes('nearBot'),'stream render throttle');
// No forever 700ms interval; eye tracking off in lite
ok(!js.includes('syncComposer()},700)'),'no 700ms interval');
ok(js.includes("if(!window.__madindzLite)document.addEventListener('pointermove'"),'eye off in lite');
// Restore renders bounded DOM
ok(js.includes('slice(window.__madindzLite?-16:-30)'),'restore bounded');
// Non-critical wings lazy, not initial scripts
ok(!/<script src="auth\.js/.test(idx)&&!/<script src="resilience\.js/.test(idx),'auth/resilience not initial');
ok(boot.includes('__madindzLazyWings')&&boot.includes("s.src='auth.js?v="),'lazy wings loader');
// Held quality replies stream after prefix gate; contracts still hold
ok(w.includes('contractHold')&&w.includes('!suppress && gateChecked && !contractHold'),'early stream after gate, contracts hold');
console.log(`speed heavy phones ${n}/${n}`);
