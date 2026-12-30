/* Tech section deleted (owner 30 Dec): one assistant in chat, silently.
   Coding/fix/review/check/preview/copy/download stay in chat; no Tech
   section, link, mode, endpoint or handoff remains. */
const fs = require('fs'), path = require('path'), assert = require('assert');
const root = path.join(__dirname, '..');
const read = f => fs.readFileSync(path.join(root, f), 'utf8');
const exists = f => fs.existsSync(path.join(root, f));
let n = 0; const ok = (v, m) => { assert(v, m); n++; };

for (const f of ['tech.html', 'tech.js', 'tech.css']) ok(!exists(f), f + ' deleted');
ok(!fs.readdirSync(path.join(root, 'tests')).some(f => f.startsWith('test_tech')),
  'tech tests deleted');

const pages = ['index.html', 'studio/index.html', 'poster/index.html', 'today.html',
  'privacy.html', 'terms.html', 'data-deletion.html', '404.html', 'studio/404.html'];
for (const f of pages) {
  const s = read(f);
  ok(!s.includes('tech.madindz.eu.org'), f + ' no tech link');
  ok(!s.includes('id="techNav"') && !s.includes('id="mTech"') && !s.includes('id="setTech"'),
    f + ' no tech mode/nav');
}
const index = read('index.html');
const nav = index.match(/<nav class="passbar"[\s\S]*?<\/nav>/)[0];
ok((nav.match(/navLbl/g) || []).length === 5, 'bottom nav is five sections');
ok(!read('sitemap.xml').includes('tech.madindz'), 'sitemap has no tech');
ok(!read('hybrid.js').includes("'poster studio tech'"), 'no tech prefetch wing');

const worker = read('_worker.js');
ok(!worker.includes('/api/tech'), 'no tech endpoint');
ok(!worker.includes('open_tech') && !worker.includes('plan_tech'), 'no tech bridge action');
ok(!/^\s*tech: \{ skill:/m.test(worker), 'no tech persona');
ok(worker.includes('url.hostname === "tech.madindz.eu.org"') &&
   worker.includes('Response.redirect("https://madindz.eu.org/", 301)'),
  'old tech links land in chat');
ok(worker.includes('مهارة البرمجة داخل المحادثة: ابنِ أو أصلح أو راجع أو افحص'),
  'coding capability lives in chat skill');
ok(worker.includes('skill = "code"') && worker.includes('صفحة\\s*(?:ويب|html)'),
  'html page request gets code budget');

const chat = read('madindz.js');
ok(!chat.includes("persona:tech?'tech'"), 'chat sends no tech persona');
ok(!chat.includes("adaptiveMode==='developer'"), 'no developer card/mode');
ok(chat.includes("class=\"codeBox\""), 'code block wrapper rendered');
ok(chat.includes('function decorateCodeBlocks'), 'code actions decorated at final render');
ok(chat.includes("mk('copy'") && chat.includes("mk('download'") && chat.includes("mk('preview'"),
  'copy/download/preview on code result');
ok(chat.includes("frame.setAttribute('sandbox','allow-scripts')") &&
   !chat.includes('allow-same-origin'), 'preview isolated sandbox');
ok(chat.includes("default-src \\'none\\'"), 'preview has no network');
ok(chat.includes("m.content.includes('```')?4000:1200"), 'code follow-up keeps context');
ok(chat.includes("deleteDatabase('madindz-tech')"), 'legacy tech storage still erasable');

const skills = JSON.parse(read('skills.json')).skills;
ok(skills.length === 28, 'skills stay 28 in one assistant');
ok(skills.every(s => s.persona !== 'tech'), 'no skill points at deleted persona');
ok(skills.find(s => s.id === 'code').prompt.includes('داخل المحادثة'),
  'code skill prompt synced');

// Coding activated in chat: wing names and pasted code reach code skill.
const vm = require('vm');
const seg = worker.slice(worker.indexOf('function normalizeText'),
  worker.indexOf('function wantsFusha'));
const ctx = {}; vm.runInNewContext(seg + ';this.detect=detectSkillIntent;', ctx);
ok(ctx.detect('أصلح كود المنشورات') === 'code', 'fix poster code is code');
ok(ctx.detect('راجع كود الاستوديو') === 'code', 'review studio code is code');
ok(ctx.detect('أصلح هذا ```js\nlet x=1```') === 'code', 'pasted code fix is code');
ok(ctx.detect('حضّر منشور لمحلي') === 'poster', 'poster draft still poster');
ok(ctx.detect('اكتب لي كود بايثون') === 'code', 'write code is code');

console.log('test_no_tech_section ' + n + '/' + n);
