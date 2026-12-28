/* Tech-draft routing guard (owner evidence 28 Dec 2026 08:22).
   On /tech he wrote «ميكرو بلوكلي وندز 10 واش هو حل», pressed نفّذ and
   landed in the Studio sheet («موجز Studio: طلب تقني…») instead of the
   chat composer. Root cause: the main page restores the last open
   sheet from sessionStorage 'madindz-open-sheet' on boot, and /tech
   never forgot it, so the stale Studio sheet reopened over the draft.
   A طلب تقني draft must ALWAYS land in chat, whatever words it holds;
   the normal chat -> Studio handoff must keep working. */
const fs = require('fs');
const path = require('path');
const assert = require('assert');
const vm = require('vm');
const ROOT = path.join(__dirname, '..');
let n = 0;
const ok = (c, name) => { assert(c, name); n++; };
const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const techJs = read('tech.js'), main = read('madindz.js'), integrated = read('integrated.js');

ok(techJs.includes("/api/chat")&&techJs.includes("persona:'tech'")&&techJs.includes('techAnswer'),'answer stays on tech page');
/* Main page: a developer draft suppresses sheet restore entirely,
   so even a stale session from another path cannot reopen Studio. */
const restore = main.slice(main.indexOf('function restoreSheets()'));
const restoreHead = restore.slice(0, restore.indexOf('readSheetSession()'));
ok(restoreHead.includes("d.surface==='developer'") &&
   restoreHead.includes("d.intent==='developer'") &&
   restoreHead.includes("sessionStorage.removeItem('madindz-open-sheet')"),
  'restoreSheets skips sheet restore over a tech draft');
ok(restore.includes("location.hash==='#poster'") &&
   restore.includes('openSheet(saved.open'),
  'normal sheet restore kept for non-tech visits');

/* Normal chat -> Studio handoff untouched. */
ok(integrated.includes("localStorage.setItem('madindz-studio-handoff'"),
  'chat Studio handoff still stored');
ok(read('studio/studio.js').includes('madindz-studio-handoff'),
  'Studio still reads its handoff');

console.log(`TECH_DRAFT_ROUTING_OK checks=${n}`);
