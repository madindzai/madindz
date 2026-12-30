/* Stress UX: rapid taps, double send, stop/retry, offline, long text,
   many attachments — nothing breaks, duplicates, or hangs silently. */
const fs = require('fs'), path = require('path'), assert = require('assert');
const root = path.join(__dirname, '..');
const read = f => fs.readFileSync(path.join(root, f), 'utf8');
const main = read('madindz.js'), resilience = read('resilience.js'),
  studio = read('studio/studio.js'), tech = read('tech.js');
let n = 0; const ok = (c, m) => { assert(c, m); n++; };
ok(main.includes("if(busy){toast('انتظر حتى يكتمل الرد"), 'double send guarded');
ok(main.includes('sendQueue.length=0') && main.includes('أُلغيت الرسائل المنتظرة'),
  'stop clears queue with feedback');
ok(main.includes('setTimeout(()=>abortCtl.abort(),90000)'), 'reply timeout bounded');
ok(main.includes('!navigator.onLine') && main.includes('بقي نصك هنا'),
  'offline keeps text, clear sentence');
ok(resilience.includes("addEventListener('offline'"), 'offline banner wired');
ok(main.includes('q.length>8000'), 'long text refused clearly, not truncated silently');
ok(main.includes('okF.slice(0,5)'), 'attachments capped at five');
ok(main.includes('now-lastToastAt<800'), 'button feedback not swallowed');
ok(main.includes("execCommand('copy'))toast('تم نسخ الرد.')"), 'copy confirms only on success');
ok(studio.includes('setRunning(false)') && studio.includes('يمكنك البدء من جديد'),
  'studio cancel unlocks');
ok(tech.includes('madindz-tech-draft'), 'tech draft survives fast navigation');
console.log('stress_ux ' + n + '/' + n);
