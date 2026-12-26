'use strict';
// حارس فحص صوت مصطفى: الخطوة موجودة في Actions، والسكربت ينجح على العينة الحالية.
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const root = path.join(__dirname, '..');
let checks = 0;
const ok = (cond, msg) => { assert(cond, msg); checks++; };

const workflow = fs.readFileSync(path.join(root, '.github/workflows/tests.yml'), 'utf8');
ok(workflow.includes('scripts/check_voice.py'), 'workflow runs voice check');
ok(workflow.includes('voice-madindz.mp3'), 'workflow checks voice-madindz.mp3');
ok(workflow.indexOf('Install FFmpeg') < workflow.indexOf('check_voice.py')
  || workflow.indexOf('ffmpeg') < workflow.indexOf('check_voice.py'),
  'ffmpeg installed before voice check');

const script = fs.readFileSync(path.join(root, 'scripts/check_voice.py'), 'utf8');
ok(script.includes('مصطفى'), 'speaker name is مصطفى');
for (const key of ['size_min', 'size_max', 'duration_min', 'duration_max',
  'sample_rate_min', 'bit_rate_min', 'mean_volume', 'max_volume']) {
  ok(script.includes(key), `limit ${key} present`);
}
ok(fs.existsSync(path.join(root, 'voice-madindz.mp3')), 'voice file exists');

const out = execFileSync('python3', ['scripts/check_voice.py', 'voice-madindz.mp3'],
  { cwd: root, encoding: 'utf8' });
ok(out.includes('VOICE_CHECK_OK'), 'voice check passes on current sample');
ok(out.includes('speaker=مصطفى'), 'output names speaker مصطفى');

console.log(`voice guard OK ${checks} checks`);
