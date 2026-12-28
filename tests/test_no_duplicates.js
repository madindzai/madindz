/* Duplication audit (owner 28 Dec 2026 «افحص تكرار», zero-repetition rule):
   exact duplicate CSS rules with no intervening override and dead duplicate
   helper functions were deleted permanently; this guard keeps them out. */
const fs = require('fs'), path = require('path'), assert = require('assert');
const root = path.join(__dirname, '..'), read = f => fs.readFileSync(path.join(root, f), 'utf8');
let n = 0; const ok = (c, m) => { assert(c, m); n++; };
const count = (s, sub) => s.split(sub).length - 1;

const css = read('madindz.css'), studioCss = read('studio/studio.css');
// One copy each: the later identical copy was redundant (no intervening
// rule changed the same property, verified at audit time).
ok(count(css, '.iconbtn{width:44px;height:44px}') === 1, 'one .iconbtn 44px rule');
ok(count(css, '.iconbtn.labeled{width:50px;height:52px}') === 1, 'one .iconbtn.labeled rule');
ok(count(studioCss, ':focus-visible{outline:3px solid var(--accent2);outline-offset:2px}') === 1,
  'one studio focus-visible rule');
ok(count(studioCss, 'button:hover{background:var(--hover)}') === 1, 'one studio button:hover rule');
// Live rules still present (deletion removed copies, not the rule itself).
ok(css.includes('.iconbtn{width:48px;height:48px'), 'base iconbtn kept');
ok(studioCss.includes(':focus-visible'), 'studio focus style kept');

// Dead duplicate helpers deleted: zero references anywhere in the tree.
ok(!read('poster-media.js').includes('wrapMainText'), 'wrapMainText deleted');
ok(!read('studio/studio.js').includes('textBlankPNG'), 'textBlankPNG deleted');

console.log('NO_DUPLICATES_OK checks=' + n);
