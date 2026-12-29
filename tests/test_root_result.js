const fs=require('fs'),path=require('path'),assert=require('assert');
const root=path.join(__dirname,'..'),read=f=>fs.readFileSync(path.join(root,f),'utf8');
const w=read('_worker.js'),m=read('madindz.js'),i=read('integrated.js'),e=read('extras.js'),pr=read('proactive.js');
let n=0;const ok=(x,msg)=>{assert(x,msg);n++};
// One skill path, result is the judge.
ok(w.includes('function resolveSkill(text)'),'single resolveSkill path');
ok((w.match(/resolveSkill\(lastUser\.content\)/g)||[]).length===1,'chat resolves once');
ok(w.includes('const effSkill0 = resolveSkill(text)'),'route same path');
// Tier follows complexity band, never forced complex on simple.
ok(w.includes('const tier = complexity.band === "complex" ? "complex" : "fast"'),'tier from band');
// No 501 promise endpoints for orchestrate/bridge/studio mode.
ok(w.includes('"/api/agent/orchestrate"')&&w.includes('copywriter:'),'orchestrate returns plan+draft');
ok(w.includes('remote_bridge: false')&&!w.includes('bridge_not_connected'),'bridge honest status');
ok(w.includes('"/api/studio/mode"'),'studio mode local result');
// Poster local for guest, no dead publish button.
ok(i.includes('madindz-poster-drafts')&&!i.includes('posterModeBtn'),'poster local draft, no dead button');
ok(pr.includes('madindz-poster-drafts')&&!pr.includes('/api/poster/dispatch'),'proactive saves local');
// Turnstile early, voice reads reply.
ok(m.includes('requestIdleCallback')&&m.includes('prewarmTurnstile()'),'turnstile prewarm early');
ok(m.includes('toggleReplyVoice')&&m.includes('speechSynthesis')&&e.includes('speechSynthesis'),'voice reads reply');
console.log('test_root_result',n,'checks');
