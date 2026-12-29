/* Brand icon guard (owner 28 Dec 2026: favicon/share icon appeared blue).
   Locked identity: cloud/lens logo, gradient #0b5ed7 -> #7b4ddb -> #e2497f.
   The old blue #2f5cb8 "MDZ" text favicon must never come back, icon files
   must exist at their declared sizes, and every icon/og reference must carry
   the same cache-busting version so share caches refresh together. */
const fs = require('fs');
const path = require('path');
const assert = require('assert');
const ROOT = path.join(__dirname, '..');
let n = 0;
const ok = (c, name) => { assert(c, name); n++; };
const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const buf = f => fs.readFileSync(path.join(ROOT, f));

function pngSize(f) {
  const b = buf(f);
  ok(b.length > 24 && b.toString('ascii', 1, 4) === 'PNG', f + ' is a PNG');
  return [b.readUInt32BE(16), b.readUInt32BE(20)];
}
const expectPng = (f, w, h) => {
  const [aw, ah] = pngSize(f);
  ok(aw === w && ah === h, `${f} is ${w}x${h} (got ${aw}x${ah})`);
};
expectPng('favicon-16.png', 16, 16);
expectPng('favicon-32.png', 32, 32);
expectPng('apple-touch-icon.png', 180, 180);
expectPng('icon-192.png', 192, 192);
expectPng('icon-512.png', 512, 512);
expectPng('maskable-512.png', 512, 512);
expectPng('og.png', 1200, 630);
expectPng('studio/apple-touch-icon.png', 180, 180);
expectPng('studio/icon-192.png', 192, 192);
expectPng('studio/icon-512.png', 512, 512);
expectPng('studio/maskable-512.png', 512, 512);
expectPng('studio/og.png', 1200, 630);

for (const f of ['favicon.ico', 'studio/favicon.ico']) {
  const b = buf(f);
  ok(b.readUInt16LE(0) === 0 && b.readUInt16LE(2) === 1, f + ' is an ICO');
  const count = b.readUInt16LE(4);
  const sizes = [];
  for (let i = 0; i < count; i++) sizes.push(b[6 + i * 16] || 256);
  ok([16, 32, 48].every(s => sizes.includes(s)),
    f + ' carries 16/32/48 sizes (got ' + sizes.join(',') + ')');
}

for (const f of ['favicon.svg', 'studio/favicon.svg']) {
  const svg = read(f);
  ok(!svg.includes('#2f5cb8'), f + ' has no old blue');
  ok(!/>MDZ</.test(svg) && !svg.includes('<text'), f + ' has no MDZ text');
  for (const c of ['#0b5ed7', '#7b4ddb', '#e2497f'])
    ok(svg.includes(c), f + ' carries gradient stop ' + c);
  ok(svg.includes('<path') && svg.includes('<circle'),
    f + ' draws cloud/lens shapes');
}

/* Every icon/og reference in pages + manifests shares one ?v= version. */
const refFiles = ['index.html', '404.html', 'today.html', 'privacy.html',
  'terms.html', 'data-deletion.html', 'manifest.webmanifest',
  'studio/index.html', 'studio/404.html', 'studio/manifest.webmanifest'];
const versions = new Set();
for (const f of refFiles) {
  const s = read(f);
  const refs = s.match(/(?:favicon(?:-16|-32)?\.(?:ico|svg|png)|apple-touch-icon\.png|icon-(?:192|512)\.png|maskable-512\.png|og\.png)(\?v=[^" ]*)?/g) || [];
  ok(refs.length > 0, f + ' references brand icons');
  for (const r of refs) {
    const m = r.match(/\?v=([^" ]+)$/);
    ok(!!m, f + ' icon ref is versioned: ' + r);
    if (m) versions.add(m[1]);
  }
}
ok([...versions].every(v=>/^[0-9a-f]{12}$/.test(v)),
  'icon content fingerprints everywhere (got ' + [...versions].join(',') + ')');

console.log('BRAND_ICONS_OK checks=' + n);
