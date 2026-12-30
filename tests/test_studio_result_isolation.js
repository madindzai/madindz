/* Studio result isolation: each tool keeps its own result, preview and
   object URL; a late completion never steals the visible panel.
   Behavioral: runs the real publishResult/activateTool from studio.js
   against a minimal DOM stub. */
const fs = require('fs'), path = require('path'), assert = require('assert');
const root = path.join(__dirname, '..', 'studio');
const js = fs.readFileSync(path.join(root, 'studio.js'), 'utf8');
const explain = fs.readFileSync(path.join(root, 'explain.js'), 'utf8');
let n = 0; const ok = (c, m) => { assert(c, m); n++; };

function slice(a, b) {
  const i = js.indexOf(a), j = js.indexOf(b, i);
  assert(i >= 0 && j > i, 'slice ' + a);
  return js.slice(i, j);
}
const code = slice('const resultState', 'function downloadResult')
  + slice('const TOOL_TABS', 'document.querySelectorAll("[data-tool-tab]").forEach(b => {\n  b.onclick');

function el(id) {
  return { id, hidden: false, textContent: '', href: '', download: '',
    dataset: {}, parentElement: null,
    classList: { toggle() {} },
    setAttribute() {},
    removeAttribute(k) { if (k === 'src') delete this.src; },
    appendChild(c) { c.parentElement = this; } };
}
const els = {};
for (const id of ['selfieCard', 'explainCard', 'reframeCard', 'step3',
  'outCard', 'outVideo', 'download', 'resultName', 'shareBtn'])
  els[id] = el(id);
els.outCard.parentElement = els.step3;
els.outCard.hidden = true; els.outVideo.hidden = true;
const panels = ['selfie', 'video', 'explain', 'reframe'].map(t => {
  const e = el('panel-' + t); e.dataset.toolPanel = t; return e;
});
const tabs = ['selfie', 'video', 'explain', 'reframe'].map(t => {
  const e = el('tab-' + t); e.dataset.toolTab = t; return e;
});
const documentStub = { querySelectorAll: s =>
  s.includes('data-tool-panel') ? panels : tabs };
const revoked = [];
const URLStub = { revokeObjectURL: u => revoked.push(u),
  createObjectURL: () => 'blob:new' };
const api = new Function('$', 'document', 'location', 'history',
  'loadExplain', 'mdzTranslateValue', 'URL',
  code + ';return { publishResult, activateTool, resultByTool, resultState };')(
  id => els[id], documentStub,
  { hash: '', pathname: '/studio/', search: '' },
  { replaceState() {} }, () => {}, s => s, URLStub);
const blob = () => ({ size: 10 });
const card = els.outCard, vid = els.outVideo, dl = els.download;

/* 1) Video preview never leaks into the selfie (image) result. */
api.activateTool('video');
ok(api.publishResult(blob(), 'v.mp4', 'video/mp4', 'blob:video1') === true,
  'video publish shown in its tool');
ok(vid.src === 'blob:video1' && !vid.hidden && card.parentElement === els.step3,
  'video preview visible in video panel');
api.activateTool('selfie');
ok(card.hidden && vid.hidden && !vid.src && api.resultState.blob === null,
  'selfie with no own result shows none of the video');
ok(api.publishResult(blob(), 's.jpg', 'image/jpeg', 'blob:selfie1', 'selfieCard') === true,
  'selfie publish shown in its tool');
ok(card.parentElement === els.selfieCard && !card.hidden &&
   vid.hidden && !vid.src && dl.href === 'blob:selfie1',
  'selfie image result has no video preview');
api.activateTool('video');
ok(vid.src === 'blob:video1' && !vid.hidden, 'video preview returns intact');
api.activateTool('selfie');
ok(vid.hidden && !vid.src && dl.href === 'blob:selfie1',
  'switching back to selfie hides video preview again');

/* 2) Revoking happens only for the same tool's replaced URL. */
ok(revoked.length === 0, 'publishing/switching other tools revokes nothing');
api.publishResult(blob(), 's.jpg', 'image/jpeg', 'blob:selfie2', 'selfieCard');
ok(JSON.stringify(revoked) === '["blob:selfie1"]',
  'new selfie result revokes only old selfie URL, got ' + revoked);
api.activateTool('video');
ok(vid.src === 'blob:video1', 'video preview survived selfie URL cleanup');
api.publishResult(blob(), 'v.mp4', 'video/mp4', 'blob:video2');
ok(JSON.stringify(revoked) === '["blob:selfie1","blob:video1"]',
  'new video result revokes only old video URL, got ' + revoked);
api.activateTool('selfie');
ok(dl.href === 'blob:selfie2' && vid.hidden && !vid.src,
  'selfie result survived video URL cleanup');

/* 3) Late completion stays in its tool, visible panel untouched. */
api.activateTool('video');
const shownBlob = api.resultState.blob;
ok(api.publishResult(blob(), 'r.mp4', 'video/mp4', 'blob:reframe1', 'reframeCard') === false,
  'late reframe completion reports not shown');
ok(card.parentElement === els.step3 && !card.hidden &&
   vid.src === 'blob:video2' && dl.href === 'blob:video2' &&
   api.resultState.blob === shownBlob,
  'visible video panel keeps its card, preview and download target');
api.activateTool('reframe');
ok(card.parentElement === els.reframeCard && vid.src === 'blob:reframe1' &&
   dl.href === 'blob:reframe1', 'late result is waiting in its own tool');
api.activateTool('explain');
ok(card.hidden && api.resultState.blob === null && vid.hidden && !vid.src,
  'tool with no result shows none');
api.activateTool('selfie');
ok(api.publishResult(blob(), 'e.mp4', 'video/mp4', 'blob:explain1', 'explainCard') === false,
  'late explain completion reports not shown');
ok(card.parentElement === els.selfieCard && dl.href === 'blob:selfie2' &&
   vid.hidden && !vid.src, 'selfie panel untouched by late explain video');
api.activateTool('explain');
ok(vid.src === 'blob:explain1' && dl.href === 'blob:explain1',
  'explain result waiting in explain tool');

/* Callers must not bypass the isolation (direct preview/global URL). */
ok(!js.includes('outUrl'), 'no shared global result URL in studio.js');
ok(!explain.includes('outVideo'), 'explain.js does not touch shared preview');
ok((js.match(/\$\("outVideo"\)/g) || []).length === 2,
  'only publishResult/activateTool touch outVideo');
ok((js.match(/if \(shown\)/g) || []).length >= 2 && js.includes('if (shown && oc)') &&
   explain.includes('if (shown)'),
  'late completions do not scroll/focus the visible panel');

console.log('STUDIO_RESULT_ISOLATION_OK checks=' + n);
