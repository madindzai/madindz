/* Explain one image 2.5D + clean result (owner idea + phone shots):
   reviewed parts, privacy said plainly, generated rights-free music,
   one share, no technical numbers, no darija CTA, no green edge. */
const fs = require('fs'), path = require('path'), assert = require('assert');
const root = path.join(__dirname, '..');
const js = fs.readFileSync(path.join(root, 'studio/studio.js'), 'utf8')
  + fs.readFileSync(path.join(root, 'studio/explain.js'), 'utf8');
const html = fs.readFileSync(path.join(root, 'studio/index.html'), 'utf8');
const worker = fs.readFileSync(path.join(root, '_worker.js'), 'utf8');
const skills = JSON.parse(fs.readFileSync(path.join(root, 'skills.json'), 'utf8')).skills;
let n = 0; const ok = (c, m) => { assert(c, m); n++; };
// Idea built in studio, existing tools kept
for (const tab of ['selfie', 'video', 'explain', 'reframe'])
  ok(html.includes('data-tool-tab="' + tab + '"'), 'tab kept ' + tab);
ok(html.includes('id="explainCard"') && html.includes('id="explainFile"'), 'explain card');
ok(js.includes('explainAnalyze') && js.includes('explainMakeVideo'), 'analyze + make');
ok(js.includes('kind: "explain"') && js.includes('/api/story-vision'), 'vision contract');
ok(worker.includes('body.kind === "explain"') && worker.includes('parts'), 'worker explain');
ok(worker.includes('clamp01') && worker.includes('parts.length < 2'), 'parts validated');
// Scenario reviewed before video, tap to place, manual fallback honest
ok(js.includes('explainRenderParts') && js.includes('explainDrawPreview'), 'editable scenario');
ok(js.includes('لم يكتمل الفهم الآلي'), 'manual fallback honest');
ok(html.includes('راجع أجزاءها وصححها'), 'review before video');
// Privacy + rights + captions, no fake voice
ok(html.includes('نسخة صغيرة تُرسل إلى MADINDZ للتحليل'), 'privacy plain');
ok(html.includes('الموسيقى بلا حقوق'), 'rights-free music said');
ok(js.includes('Generated rights-free music') && js.includes('createOscillator'), 'music generated');
ok(html.includes('ترجمة مكتوبة'), 'written captions');
// Light 2.5D: no depth model download, original never warped
ok(!/transformers|depth-anything|three\.js/i.test(js), 'no heavy depth download');
ok(js.includes('never warped') && js.includes('blur(28px)'), 'parallax, original sharp');
ok(js.includes('captureStream(30)') && js.includes('MediaRecorder'), 'recorded on device');
// Clean result: one share, no filename, no log, no technical numbers
ok(!html.includes('data-share-platform') && !html.includes('data-selfie-share'), 'one share');
ok(html.includes('id="resultName" dir="ltr" hidden'), 'filename hidden');
ok(!html.includes('data-tool-panel="video" hidden>\n    <details id="logBox"'), 'log not shown');
ok(!js.includes('نزّلو ولا شاركو') && !js.includes('شاركها مع لي يحتاجها'), 'no darija result/cta');
ok(js.includes('شاركه مع من يحتاج إليه'), 'fusha cta');
ok(!/status\(mdzPick\("الفيديو جاهز[^)]*check\.width/.test(js), 'no dimensions in status');
ok(js.includes('الفيديو جاهز. نزّله أو شاركه.'), 'clean ready status');
// Green edge: even widths + bt709 declared
ok(!js.includes('1215') && js.includes('1216'), 'even frame width');
ok(js.includes('primaries: "bt709"'), 'bt709 declared');
// Skills follow the work, none lost
ok(skills.length === 28, '28 skills kept');
const cin = skills.find(s => s.id === 'cinematic'), stu = skills.find(s => s.id === 'studio');
ok(cin.prompt.includes('2.5D') && cin.prompt.includes('يصححه قبل التنفيذ'), 'cinematic prompt');
ok(stu.prompt.includes('شرح صورة علمية') && stu.prompt.includes('مشاركة واحدة'), 'studio prompt');
console.log('explain_25d ' + n + '/' + n);
