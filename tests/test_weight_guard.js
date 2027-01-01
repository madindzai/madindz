// Weight guard: many skills/code must not hurt site level.
// Arabic first load never carries the fr/en dictionary (main or studio).
const fs = require('fs'), zlib = require('zlib'), vm = require('vm');
let n = 0;
const ok = (c, m) => { n++; if (!c) { console.error('FAIL', m); process.exit(1); } };
const size = f => fs.statSync(f).size;
const gz = f => zlib.gzipSync(fs.readFileSync(f)).length;

const studio = fs.readFileSync('studio/studio.js', 'utf8');
ok(size('studio/studio.js') < 230000, 'studio.js under 230KB, got ' + size('studio/studio.js'));
ok(gz('studio/studio.js') < 75000, 'studio.js gzip under 75KB, got ' + gz('studio/studio.js'));
ok(!studio.includes('const MDZ_UI_TEXT = {"'), 'fr/en dict not embedded in studio first load');
ok(studio.includes('mdzEnsureDict') && studio.includes("dict-studio.js?v="), 'studio dict lazy for fr/en only');
ok(fs.existsSync('studio/dict-studio.js'), 'studio dict file exists');

// Main first load (Arabic): html+css+core js, dictionary excluded.
const mainFirst = ['index.html','madindz.css','resilience.css','boot.js','madindz.js','integrated.js','hybrid.js']; // auth+resilience lazy after idle
const mainRaw = mainFirst.reduce((s,f)=>s+size(f),0);
const mainGz = mainFirst.reduce((s,f)=>s+gz(f),0);
ok(mainRaw < 430000, 'main first load raw under 430KB, got ' + mainRaw);
ok(mainGz < 125000, 'main first load gzip under 125KB, got ' + mainGz);
const integrated = fs.readFileSync('integrated.js','utf8');
ok(integrated.includes('ensureDict') && !integrated.includes('const REMAIN={fr:{"'), 'main dict lazy');

// Skills stay 28 useful, not a hundred weighing the prompt.
const skills = JSON.parse(fs.readFileSync('skills.json','utf8'));
const list = skills.skills || skills;
ok(Array.isArray(list) && list.length === 28, 'skills exactly 28, got ' + (list && list.length));
console.log('weight_guard', n + '/' + n, 'studio', size('studio/studio.js'), 'gz', gz('studio/studio.js'),
            'mainFirst', mainRaw, 'gz', mainGz);

// Every production JS must parse: a broken dictionary silently kills fr/en.
for (const f of ['dict-main.js','i18n-dict.js','studio/dict-studio.js','studio/studio.js',
                 'integrated.js','madindz.js','boot.js','hybrid.js','auth.js',
                 'resilience.js','extras.js','proactive.js','dynamic-voice.js',
                 'today.js','poster-media.js','studio/sw.js']) {
  let parsed = true;
  try { new vm.Script(fs.readFileSync(f, 'utf8'), { filename: f }); } catch (e) { parsed = false; }
  ok(parsed, f + ' parses');
}
ok(fs.readFileSync('scripts/smoke_test.mjs','utf8').includes('rawBytes < 430_000'),'smoke and weight guard share one first-load budget');
console.log('syntax_gate', n + '/' + n);
