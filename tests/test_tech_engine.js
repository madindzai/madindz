/* تقني engine guard (owner 29 Dec 2026): one native registry, small
   loop, streamed progress, structured verified result, guest IndexedDB,
   isolated sandbox, server-signed one-time approval, bridge locked. */
const fs = require('fs');
const path = require('path');
const assert = require('assert');
const ROOT = path.join(__dirname, '..');
let n = 0;
const ok = (c, name) => { assert(c, name); n++; };
const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const worker = read('_worker.js'), js = read('tech.js'), html = read('tech.html');

/* registry: wings + modes in one place, server-owned */
for (const wing of ['madindz', 'poster', 'studio', 'general'])
  ok(worker.includes(wing + ':') && !html.includes('data-wing="' + wing + '"'),
    'wing registered server-side, no dead chip ' + wing);
for (const mode of ['build', 'fix', 'review', 'check'])
  ok(worker.includes(mode + ':') && !html.includes('data-kind="' + mode + '"'),
    'mode registered ' + mode);
ok(worker.includes('TECH_MAX_STEPS = 2') && worker.includes('TECH_DEADLINE_MS'),
  'loop step cap + deadline');
ok(worker.includes('seenFailures') && worker.includes('fingerprint'),
  'failure fingerprint stops repetition');
ok(worker.includes('send("progress"') && worker.includes('send("delta"') &&
   worker.includes('send("final"'), 'stream progress/delta/final');
ok(worker.includes('techStructured') && worker.includes('verified:'),
  'structured verified result');
ok(worker.includes('request.signal'), 'abort reaches server');
ok(js.includes("fetch('/api/tech'") && js.includes('AbortController'),
  'client calls tech engine with abort');
ok(js.includes('حفظنا ما وصل'), 'partial saved on stop');

/* guest IndexedDB, no account */
ok(js.includes("indexedDB.open('madindz-tech'") && js.includes('techSave()') &&
   js.includes('techLoadLast()'), 'guest IndexedDB save/restore');
ok(js.includes('window.open(wingUrl') && js.includes('manualLink'), 'wing push only on approval with result handoff');

/* isolated sandbox */
ok(js.includes("frame.setAttribute('sandbox','allow-scripts')") &&
   !js.includes('allow-same-origin'), 'sandbox allow-scripts only');
ok(js.includes("default-src \\'none\\'"), 'sandbox CSP blocks network');
ok(js.includes('madindzTechConsole') && js.includes('ev.source!==frame.contentWindow'),
  'console capture from frame only');
ok(js.includes('window.removeEventListener') && js.includes('autoPreview'),
  'preview stays open; only console listener expires');

/* server-signed approval, one-time nonce, no browser secret */
ok(worker.includes('handleTechApprove') && worker.includes('handleTechVerify'),
  'approve + verify endpoints');
ok(worker.includes('env.SESSION_SECRET') && worker.includes('"HMAC"'),
  'server HMAC signing');
ok(worker.includes('tech-nonce:') && worker.includes('nonce_reused'),
  'nonce consumed once');
ok(worker.includes('techEqual'), 'constant-time signature compare');
ok(js.includes("fetch('/api/tech/approve'") && js.includes('codeHash'),
  'browser approves with code hash only');
ok(!/SESSION_SECRET|HMAC/.test(js), 'no secret in browser');

/* bridge locked, no heavy imports */
ok(worker.includes('remote_bridge: false'), 'remote_bridge false');
ok(!/ai-sdk|ToolLoopAgent|webcontainer|pyodide/i.test(worker + js),
  'no AI SDK / WebContainers / Pyodide now');

/* Poster isolation: its failure never stops tech or other skills */
ok(worker.includes('mode: "local_draft"') && worker.includes('localDraft: true'),
  'poster guest local draft result');
ok(worker.includes('externalPublish') && worker.includes('published: false'),
  'poster external publish fail-closed, isolated');
ok(worker.includes('url.pathname === "/api/tech"') &&
   worker.includes('url.pathname.startsWith("/api/poster/")'),
  'tech and poster routes separate');
console.log(`TECH_ENGINE_OK checks=${n}`);
