/* Radical image fix (owner screenshot 29 Dec): «سلعة من صورة» + filename in a
   huge bubble, no answer. Attached image must go to vision chat (answer),
   never hijacked by the poster pipeline without an explicit poster verb;
   bubble/pending chip show thumbnail only — no filename, no label. */
const fs = require('fs'), assert = require('assert');
const m = fs.readFileSync('madindz.js', 'utf8');
const css = fs.readFileSync('madindz.css', 'utf8');
let n = 0; const ok = (c, msg) => { assert(c, msg); n++; };

function extract(src, start, end) {
  const a = src.indexOf(start), b = src.indexOf(end, a);
  assert(a >= 0 && b > a, 'extract ' + start);
  return src.slice(a, b);
}
const adaptive = new Function(
  extract(m, 'const ADAPTIVE_INTENTS=', 'function adaptiveEsc') +
  '; return {adaptiveIsPipeline};')();
const webp = [{ type: '', name: 'IMG_72c3.webp' }];
const jpg = [{ type: 'image/jpeg', name: 'a.jpg' }];
ok(!adaptive.adaptiveIsPipeline('سلعة من صورة', webp), 'owner case: image+سلعة goes to vision, not pipeline');
ok(!adaptive.adaptiveIsPipeline('عندي سلعة للبيع', jpg), 'image attached: vision first');
ok(!adaptive.adaptiveIsPipeline('', webp), 'image alone: vision');
ok(!adaptive.adaptiveIsPipeline('اصنع بوستر من صورة السلعة', jpg), 'explicit poster verb still pipeline');
ok(!adaptive.adaptiveIsPipeline('عندي سلعة للبيع', []), 'text-only merchant still pipeline');

ok(!m.includes('files.map(f=>f.name)'), 'no filename in any bubble');
ok(!m.includes("'📎 '+f.name"), 'no filename in pending chip');
ok(!m.includes('im.alt=f.name'), 'no filename in alt');
ok(!m.includes("(q||'صورة مرفقة')"), 'no auto label in bubble');
ok(m.includes("const shown=opts.display||(autoQ?'':q)"), 'auto prompt hidden, typed text kept');
ok(m.includes("className='pendingThumb'"), 'pending chip is a thumbnail');
ok(css.includes('.msg.me:has(.msgImg){width:fit-content'), 'image bubble hugs thumbnail');
ok(m.includes('__imgRetry'), 'vision answer auto-retries once');
ok(m.includes('Promise.race([shrinkInner(f)'), 'shrink cannot hang forever');
ok(m.includes('دون افتراض أنها سلعة'), 'no product assumption prompt kept');
console.log('image_radical ' + n + '/' + n);
