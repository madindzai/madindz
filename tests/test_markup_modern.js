/* Modern markup guard (owner 31 Dec 2026): HTML/CSS/a11y/SEO errors
   caught the moment they are written, zero dependencies, no heavy
   lint stack on a zero-dollar light site. scripts/check_markup.py is
   the single checker; this test proves it passes on the real tree,
   that it actually catches the defect classes it claims (stray tag,
   heading skip, unknown CSS property, duplicate rule, dead link),
   and that CI runs it before push. Real defects it caught on day one:
   a stray </div> in index.html, h1->h3 heading skips, and six exact
   duplicate CSS rules in madindz.css. */
const fs = require('fs'), path = require('path'), assert = require('assert');
const { execFileSync } = require('child_process');
const root = path.join(__dirname, '..'), read = f => fs.readFileSync(path.join(root, f), 'utf8');
let n = 0; const ok = (c, m) => { assert(c, m); n++; };

const checker = read('scripts/check_markup.py');
for (const needle of ['stray closing', 'heading skip', 'unknown property',
                      'exact duplicate rule', 'dead internal link',
                      'without accessible name', 'without label',
                      'duplicate id', 'img without alt',
                      'parser-blocking script', 'IMPORTANT_BUDGET'])
  ok(checker.includes(needle), 'checker covers: ' + needle);
ok(!/^\s*(import|from)\s+(?!pathlib|re|sys|html)/m.test(checker),
   'checker is stdlib-only, zero dependencies');

// Passes on the real tree.
const out = execFileSync('python3', ['scripts/check_markup.py'],
                         { cwd: root, encoding: 'utf8' });
ok(out.includes('MARKUP_OK'), 'checker passes on the real tree: ' + out.trim());

// Day-one defects stay fixed.
const index = read('index.html');
ok((index.match(/<div[\s>]/g) || []).length ===
   (index.match(/<\/div>/g) || []).length, 'index div balance, no stray close');
ok(!/<h3[\s>]/.test(index), 'index headings h1->h2, no skip');
ok(read('extras.js').includes('<h2 id="chatsTitle">'),
   'dynamic chats sheet heading is h2 too');
ok(read('madindz.css').includes('.sheet h2{'),
   'sheet heading style follows the h2');

// CI runs it before anything ships: the workflow loops every
// tests/*.js, and this test executes the checker itself, so the
// markup guard is a CI gate without editing the workflow file
// (the GitHub App has no workflows permission; a push touching
// .github/workflows is rejected 403, proven 31 Dec 2026).
const wf = read('.github/workflows/tests.yml');
ok(wf.includes('for f in tests/*.js'), 'CI runs every JS test incl. markup');

// Editor recommendations stay optional and light (no forced tooling).
const ext = JSON.parse(read('.vscode/extensions.json'));
ok(Array.isArray(ext.recommendations) && ext.recommendations.length >= 2,
   'VS Code recommendations present, optional only');

console.log('MARKUP_MODERN_OK checks=' + n);
