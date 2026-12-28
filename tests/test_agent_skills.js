/* Agent Skills architecture (owner 28 Dec 2026, Addy Osmani method):
   .agents/skills/ small focused SKILL.md per wing with workflow +
   verification gates + forbidden + done; runtime gate line only for
   studio/poster/tech intents, simple chat prompt unchanged. */
const fs = require('fs'), path = require('path'), assert = require('assert');
const root = path.join(__dirname, '..'), read = f => fs.readFileSync(path.join(root, f), 'utf8');
let n = 0; const ok = (c, m) => { assert(c, m); n++; };

const skills = ['madindz-chat-quality', 'madindz-studio-video', 'madindz-poster',
  'madindz-tech', 'madindz-speed-quality', 'madindz-publish'];
const secretRe = /-----BEGIN|gh[pousr]_[A-Za-z0-9]{36,}|sk-(?:proj-)?[A-Za-z0-9_-]{32,}|AKIA[0-9A-Z]{16}/;
for (const s of skills) {
  const f = '.agents/skills/' + s + '/SKILL.md';
  ok(fs.existsSync(path.join(root, f)), f + ' exists');
  const t = read(f);
  ok(t.includes('name: ' + s), s + ' frontmatter name');
  for (const h of ['## Purpose', '## Inputs', '## Workflow', '## Verification gates', '## Forbidden', '## Done criteria'])
    ok(t.includes(h), s + ' has ' + h);
  ok(t.includes('الدليل قبل الادعاء'), s + ' evidence gate');
  ok(/أسرار/.test(t) && /بلا موافقة/.test(t) && /أرقام وهمية/.test(t), s + ' forbidden secrets/approval/fake numbers');
  ok(!secretRe.test(t), s + ' no secret-like values');
}
const idx = read('.agents/skills/README.md');
for (const s of skills) ok(idx.includes(s), 'index maps ' + s);
ok(idx.includes('tests/test_agent_skills.js'), 'index names this guard');

// Runtime wiring: gates exist, simple path excluded, gate text bounded.
const w = read('_worker.js');
ok(w.includes('WORKFLOW_GATES') && w.includes('function workflowGate'), 'runtime gates wired');
ok(w.includes('route.prompt === "full" && !simple && lastUser'), 'simple chat prompt unchanged');
for (const g of ['بوابة مهارة Studio', 'بوابة مهارة Poster', 'بوابة مهارة تقني'])
  ok(w.includes(g), 'gate line: ' + g);
const gateLens = [...w.matchAll(/"(بوابة مهارة [^"]+)"/g)].map(m => m[1].length + 1);
ok(gateLens.length === 3 && Math.max(...gateLens) <= 140, 'gate prompt cost bounded: ' + gateLens.join('/'));

console.log('AGENT_SKILLS_OK checks=' + n + ' gateChars=' + gateLens.join('/'));
