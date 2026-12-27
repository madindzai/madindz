/* Poster Worker + Web Share: runtime, fallback, capability, simulation,
   cancel/failure, stale-plan and WhatsApp gates. No network, no publish. */
const fs = require('fs');
const path = require('path');
const assert = require('assert');
const vm = require('vm');
const rootDir = path.join(__dirname, '..');
const read = file => fs.readFileSync(path.join(rootDir, file), 'utf8');
const media = require(path.join(rootDir, 'poster-media.js'));
let n = 0;
const ok = (condition, message) => { assert(condition, message); n++; };
const blob = (type = 'image/webp', size = 128) =>
  new Blob([new Uint8Array(size)], { type });
const caption = 'زيت زيتون سطيف — قرعة لتر\nالسعر: 1200 دج\n#زيت_زيتون';

class El {
  constructor(tag) {
    this.tagName = String(tag).toUpperCase();
    this.children = [];
    this.dataset = {};
    this.style = {};
    this.attributes = {};
    this.className = '';
    this.textContent = '';
    this.hidden = false;
    this.disabled = false;
    this.value = '';
    this.parentNode = null;
    this.ownerDocument = null;
  }
  appendChild(child) {
    child.parentNode = this;
    child.ownerDocument = this.ownerDocument;
    this.children.push(child);
    return child;
  }
  insertBefore(child, before) {
    child.parentNode = this;
    child.ownerDocument = this.ownerDocument;
    const index = this.children.indexOf(before);
    if (index < 0) this.children.push(child);
    else this.children.splice(index, 0, child);
    return child;
  }
  remove() {
    if (this.parentNode) {
      this.parentNode.children = this.parentNode.children.filter(child => child !== this);
    }
  }
  setAttribute(name, value) { this.attributes[name] = String(value); }
  getAttribute(name) { return this.attributes[name]; }
  focus() { this.focused = true; }
  scrollIntoView() { this.scrolled = true; }
  select() { this.selected = true; }
  click() { if (this.onclick) return this.onclick(); }
  set innerHTML(value) {
    this._innerHTML = value;
    if (!value) this.children = [];
  }
  get innerHTML() { return this._innerHTML || ''; }
  findText(text) {
    if (this.textContent === text) return this;
    for (const child of this.children) {
      const found = child.findText && child.findText(text);
      if (found) return found;
    }
    return null;
  }
  allText() {
    return [this.textContent, ...this.children.map(child => child.allText())].join(' ');
  }
}
class FakeDocument {
  constructor() {
    this.byId = new Map();
    this.body = this.createElement('body');
    this.execResult = true;
  }
  createElement(tag) {
    const el = new El(tag);
    el.ownerDocument = this;
    Object.defineProperty(el, 'id', {
      get() { return this._id || ''; },
      set(value) { this._id = value; this.ownerDocument.byId.set(value, this); }
    });
    return el;
  }
  getElementById(id) { return this.byId.get(id) || null; }
  execCommand() { return this.execResult; }
}
function fakeContext(canvas) {
  return {
    canvas,
    font: '800 64px sans-serif',
    fillStyle: '',
    strokeStyle: '',
    lineWidth: 1,
    textAlign: '',
    filter: 'none',
    createLinearGradient: () => ({ addColorStop() {} }),
    createRadialGradient: () => ({ addColorStop() {} }),
    fillRect() {}, strokeRect() {}, fillText() {}, drawImage() {},
    beginPath() {}, rect() {}, roundRect() {}, fill() {}, clearRect() {},
    measureText(text) {
      const size = Number((this.font.match(/(\d+)px/) || [])[1] || 16);
      return { width: String(text).length * size * 0.45 };
    },
    getImageData(x, y, width, height) {
      const data = new Uint8ClampedArray(width * height * 4);
      for (let i = 0; i < width * height; i++) {
        const x = i % width;
        const y = Math.floor(i / width);
        const edge = x < width * 0.25 || x >= width * 0.75 ||
          y < height * 0.25 || y >= height * 0.75;
        data[i * 4] = edge ? 240 : 20;
        data[i * 4 + 1] = edge ? 240 : 80;
        data[i * 4 + 2] = edge ? 240 : 40;
        data[i * 4 + 3] = 255;
      }
      return { data, width, height };
    },
    putImageData(image) { this.lastImage = image; }
  };
}
class FakeCanvas {
  constructor(width, height) {
    this.width = width;
    this.height = height;
    this.ctx = fakeContext(this);
    FakeCanvas.instances.push(this);
  }
  getContext() { return this.ctx; }
  async convertToBlob(options = {}) {
    const type = FakeCanvas.webpUnsupported && options.type === 'image/webp'
      ? 'image/png' : (options.type || 'image/png');
    return blob(type, 256);
  }
  toBlob(callback, type) {
    const actual = FakeCanvas.webpUnsupported && type === 'image/webp' ? 'image/png' : type;
    callback(blob(actual, 256));
  }
}
FakeCanvas.instances = [];
FakeCanvas.webpUnsupported = false;

async function main() {
  /* Capability matrix: file+text, text-only (text never silently lost), none. */
  const image = blob();
  const file = media.makeShareFile(image, { File });
  ok(file && file.name === 'madindz-poster.webp' && file.type === 'image/webp',
    'share file keeps WebP name/type');
  const navFileText = {
    share: async () => {},
    canShare: data => !!(data.files && data.text)
  };
  ok(media.capability(navFileText, file, caption).mode === 'file-text',
    'capability file+text');
  const navTextOnly = {
    share: async () => {},
    canShare: data => !!data.text && !data.files
  };
  const textCap = media.capability(navTextOnly, file, caption);
  ok(textCap.mode === 'text' && textCap.reason.includes('بلا ما يضيع النص'),
    'capability text-only protects caption');
  ok(media.capability({ share: async () => {} }, file, caption).mode === 'text',
    'share without canShare is text-only, not assumed file support');
  ok(media.capability({}, file, caption).mode === 'none',
    'capability none without navigator.share');
  ok(media.capability({ share: async () => {}, canShare: () => { throw new Error('x'); } },
    file, caption).mode === 'none', 'canShare throw fails closed');

  const plan = media.buildPlan({
    caption, blob: image, whatsapp: '0550 12 34 56', fingerprint: 'fp1',
    processMeta: { engine: 'worker', elapsedMs: 420, width: 1080, height: 1350 }
  }, { navigator: navFileText, File, performance });
  ok(plan.mode === 'file-text' && plan.whatsapp === '213550123456',
    'plan explicit WhatsApp normalized');
  ok(plan.lines.flat().join(' ').includes('420ms') &&
     plan.lines.flat().join(' ').includes('ماشي وعد بزمن ثابت'),
    'simulation shows measured local time without promise');
  ok(!plan.lines.flat().join(' ').includes('تنشرت'),
    'simulation never claims published');
  const invalidWa = media.buildPlan({ caption, blob: image, whatsapp: '123' },
    { navigator: navFileText, File });
  ok(invalidWa.whatsapp === '' && media.whatsappUrl(invalidWa) === '',
    'invalid WhatsApp never becomes a link');

  let sharedData = null;
  const shared = await media.performShare(plan, {
    navigator: { share: async data => { sharedData = data; } }
  });
  ok(shared.status === 'shared' && sharedData.files[0] === plan.file &&
     sharedData.text === caption, 'performShare sends exact reviewed file+text');
  const cancelled = await media.performShare(plan, {
    navigator: { share: async () => {
      const error = new Error('cancel'); error.name = 'AbortError'; throw error;
    } }
  });
  ok(cancelled.status === 'cancelled' && cancelled.message.includes('ما خرج والو'),
    'share cancel is honest');
  let failureCalls = 0;
  const failed = await media.performShare(plan, {
    navigator: { share: async () => {
      failureCalls++;
      const error = new Error('no'); error.name = 'NotAllowedError'; throw error;
    } }
  });
  ok(failed.status === 'failed' && failureCalls === 1 &&
     failed.message.includes('ما نعاودوهاش وحدنا'),
    'share failure does not auto-retry with changed payload');
  const unsupported = await media.performShare(
    media.buildPlan({ caption, blob: image }, { navigator: {}, File }), { navigator: {} });
  ok(unsupported.status === 'unsupported' && !unsupported.shared,
    'unsupported share stays local');

  const stale = media.validatePlan(plan, {
    caption: caption + ' تبدل', blob: image, whatsapp: '0550123456', fingerprint: 'fp1'
  }, { navigator: navFileText, File });
  ok(!stale.ok && stale.reason === 'stale-plan', 'stale simulation cannot confirm');

  /* Copy/download/WhatsApp fallbacks. */
  let copied = '';
  ok((await media.copyText(caption, {
    navigator: { clipboard: { writeText: async text => { copied = text; } } }
  })).ok && copied === caption, 'copy fallback exact caption');
  const copyDoc = new FakeDocument();
  ok((await media.copyText(caption, {
    navigator: { clipboard: { writeText: async () => { throw new Error('denied'); } } },
    document: copyDoc
  })).ok, 'copy fallback textarea when clipboard denied');
  let revoked = '';
  const download = media.downloadBlob(blob('image/jpeg'), {
    document: new FakeDocument(),
    URL: {
      createObjectURL: () => 'blob:poster-test',
      revokeObjectURL: url => { revoked = url; }
    },
    setTimeout: fn => fn()
  });
  ok(download.ok && download.fileName === 'madindz-poster.jpg' && revoked === 'blob:poster-test',
    'download fallback extension and URL release');
  let opened = '';
  const waResult = media.openWhatsApp(plan, {
    open: (url, target, features) => { opened = url; return { target, features }; }
  });
  ok(waResult.ok && opened.startsWith('https://wa.me/213550123456?text=') &&
     decodeURIComponent(opened.split('text=')[1]) === caption &&
     waResult.message.includes('الصورة ما ترفقتش'),
    'WhatsApp opens reviewed text only and says image is not attached');

  /* Worker client: success, unsupported/error/timeout fallback, termination. */
  class FakeWorker {
    constructor(url) { this.url = url; FakeWorker.instances.push(this); }
    postMessage(message) {
      this.message = message;
      setTimeout(() => {
        if (FakeWorker.mode === 'success') {
          this.onmessage({ data: { id: message.id, ok: true, result: {
            blob: blob('image/webp', 300), width: 1080, height: 1350,
            meta: { engine: 'worker', elapsedMs: 12, width: 1080, height: 1350 }
          } } });
        } else if (FakeWorker.mode === 'unsupported') {
          this.onmessage({ data: { id: message.id, ok: false,
            error: { code: 'worker-unsupported', message: 'no worker canvas' } } });
        } else if (FakeWorker.mode === 'invalid') {
          this.onmessage({ data: { id: message.id, ok: true, result: {
            blob: blob('image/webp', media.MAX_BYTES + 1), width: 2000, height: 2000,
            meta: { width: 2000, height: 2000 }
          } } });
        }
      }, 0);
    }
    terminate() { this.terminated = true; }
  }
  FakeWorker.instances = [];
  FakeWorker.mode = 'success';
  const workerResult = await media.process('generated', { title: 'زيت زيتون' },
    async () => { throw new Error('fallback must not run'); },
    { Worker: FakeWorker, performance });
  ok(workerResult.meta.engine === 'worker' && workerResult.meta.width === 1080 &&
     workerResult.meta.uploaded === false && FakeWorker.instances.at(-1).terminated,
    'worker process success, local, terminated');
  ok(FakeWorker.instances.at(-1).url === 'poster-image-worker.js?v=2026d27al',
    'worker same-origin versioned script');
  FakeWorker.mode = 'unsupported';
  const fallbackResult = await media.process('generated', { title: 'زيت زيتون' },
    async () => blob('image/png', 200), { Worker: FakeWorker, performance });
  ok(fallbackResult.meta.engine === 'fallback' &&
     fallbackResult.meta.fallbackReason === 'worker-unsupported',
    'worker unsupported uses safe main fallback');
  FakeWorker.mode = 'invalid';
  const invalidFallback = await media.process('generated', { title: 'زيت زيتون' },
    async () => blob('image/webp', 200), { Worker: FakeWorker, performance });
  ok(invalidFallback.meta.engine === 'fallback' &&
     invalidFallback.meta.fallbackReason === 'worker-result-invalid',
    'oversized worker result rejected and falls back');
  FakeWorker.mode = 'hang';
  const timeoutFallback = await media.process('generated', { title: 'زيت زيتون' },
    async () => blob('image/webp', 200),
    { Worker: FakeWorker, performance, timeoutMs: 5 });
  ok(timeoutFallback.meta.fallbackReason === 'worker-timeout' &&
     FakeWorker.instances.at(-1).terminated, 'worker timeout terminates and falls back');
  const noWorker = await media.process('generated', { title: 'زيت زيتون' },
    async () => blob('image/webp', 200), { Worker: undefined, performance });
  ok(noWorker.meta.engine === 'fallback', 'no Worker constructor falls back');

  /* Actual worker script in a VM with OffscreenCanvas/ImageBitmap fakes. */
  const bitmap = { width: 2400, height: 1600, closed: false,
    close() { this.closed = true; } };
  const workerContext = {
    console, performance, Blob, Uint8Array, Uint8ClampedArray,
    OffscreenCanvas: FakeCanvas,
    createImageBitmap: async () => bitmap,
    module: { exports: {} },
    self: { postMessage() {} }
  };
  workerContext.globalThis = workerContext;
  vm.createContext(workerContext);
  vm.runInContext(read('poster-image-worker.js'), workerContext);
  const workerApi = workerContext.module.exports;
  FakeCanvas.instances = [];
  const generated = await workerApi.processPosterJob('generated', {
    title: 'زيت زيتون — قرعة لتر — من سطيف', price: '1200 دج',
    subtitle: 'التوصيل داخل الولاية 🚚', icon: '🛍️'
  });
  ok(generated.blob.type === 'image/webp' && generated.meta.width === 1080 &&
     generated.meta.height === 1350 && generated.meta.uploaded === false,
    'worker generated poster WebP 1080 wide, no upload');
  ok(FakeCanvas.instances.every(canvas => canvas.width === 0 && canvas.height === 0),
    'worker releases generated canvas');
  bitmap.closed = false;
  const enhanced = await workerApi.processPosterJob('enhance', {
    file: blob('image/jpeg', 1000), title: 'زيت زيتون'
  });
  ok(enhanced.blob.type === 'image/webp' && bitmap.closed,
    'worker enhance closes source bitmap');
  bitmap.closed = false;
  const cleaned = await workerApi.processPosterJob('clean', {
    file: blob('image/png', 1000), title: 'زيت زيتون'
  });
  ok(cleaned.cleaned === true && cleaned.ratio > 0.02 && bitmap.closed,
    'worker clean removes edge background and closes bitmap');
  const quote = await workerApi.processPosterJob('quote', {
    text: 'النتيجة واجدة بلا تعقيد', width: 1080, height: 1920
  });
  ok(quote.meta.width === 1080 && quote.meta.height === 1920,
    'worker quote keeps format with 1080 width cap');
  FakeCanvas.webpUnsupported = true;
  const jpeg = await workerApi.processPosterJob('generated', { title: 'زيت زيتون' });
  ok(jpeg.blob.type === 'image/jpeg', 'worker WebP unsupported falls to JPEG');
  FakeCanvas.webpUnsupported = false;
  const unsupportedContext = {
    console, performance, Blob, module: { exports: {} }, self: { postMessage() {} }
  };
  unsupportedContext.globalThis = unsupportedContext;
  vm.createContext(unsupportedContext);
  vm.runInContext(read('poster-image-worker.js'), unsupportedContext);
  await assert.rejects(
    unsupportedContext.module.exports.processPosterJob('generated', { title: 'x' }),
    error => error.code === 'worker-unsupported');
  n++;
  ok(!/fetch\s*\(|importScripts|XMLHttpRequest|WebSocket/.test(read('poster-image-worker.js')),
    'worker has no network surface');

  /* Main-thread fallback image jobs (Worker unsupported path). */
  global.document = new FakeDocument();
  global.document.createElement = tag => {
    if (tag === 'canvas') return new FakeCanvas(1, 1);
    return FakeDocument.prototype.createElement.call(global.document, tag);
  };
  global.createImageBitmap = async () => ({
    width: 1600, height: 1200, closed: false, close() { this.closed = true; }
  });
  const mainEnhanced = await media.mainFallback('enhance', {
    file: blob('image/jpeg', 1000), title: 'زيت زيتون'
  });
  ok(mainEnhanced.blob.type === 'image/webp' && mainEnhanced.width === 1080,
    'main fallback enhance WebP 1080 wide');
  const mainClean = await media.mainFallback('clean', {
    file: blob('image/png', 1000), title: 'زيت زيتون'
  });
  ok(mainClean.cleaned === true && mainClean.blob.type === 'image/webp',
    'main fallback clean works');
  const mainQuote = await media.mainFallback('quote', {
    text: 'النتيجة واجدة', width: 1080, height: 1350
  });
  ok(mainQuote.blob.type === 'image/webp', 'main fallback quote works');
  delete global.document;
  delete global.createImageBitmap;

  /* DOM simulation: share only after confirm; stale/cancel/failure/WhatsApp. */
  const doc = new FakeDocument();
  const shareButton = doc.createElement('button'); shareButton.id = 'ocShare';
  const sharePanel = doc.createElement('div'); sharePanel.id = 'ocSharePanel'; sharePanel.hidden = true;
  const shareStatus = doc.createElement('div'); shareStatus.id = 'ocShareStatus';
  const waButton = doc.createElement('button'); waButton.id = 'ocWhatsApp';
  let context = { caption, blob: image, whatsapp: '0550123456', fingerprint: 'fp1',
    processMeta: { engine: 'worker', elapsedMs: 300, width: 1080, height: 1350 },
    canShareContext: true };
  let shareCalls = 0;
  let openedWa = '';
  const env = {
    document: doc, File, performance,
    navigator: {
      canShare: data => !!(data.files && data.text),
      share: async () => { shareCalls++; },
      clipboard: { writeText: async () => {} }
    },
    URL: { createObjectURL: () => 'blob:x', revokeObjectURL() {} },
    open: url => { openedWa = url; return {}; },
    setTimeout: fn => fn()
  };
  media.bindSimulation({ getContext: () => context, env });
  shareButton.onclick();
  ok(shareCalls === 0 && !sharePanel.hidden &&
     sharePanel.allText().includes('محاكاة المشاركة'),
    'share button opens simulation only');
  context = { ...context, caption: caption + ' تبدل' };
  await sharePanel.findText('أكّد المشاركة').onclick();
  ok(shareCalls === 0 && shareStatus.textContent.includes('تبدل المحتوى'),
    'stale DOM simulation blocks share and refreshes');
  await sharePanel.findText('أكّد المشاركة').onclick();
  ok(shareCalls === 1 && sharePanel.hidden, 'fresh simulation confirm shares once');
  shareButton.onclick();
  sharePanel.findText('إلغاء').onclick();
  ok(shareCalls === 1 && shareStatus.textContent.includes('ما خرج والو'),
    'DOM share cancel sends nothing');
  waButton.onclick();
  ok(!openedWa && sharePanel.allText().includes('محاكاة واتساب') &&
     sharePanel.allText().includes('الصورة') ,
    'WhatsApp button opens simulation before opening');
  sharePanel.findText('أكّد فتح واتساب').onclick();
  ok(openedWa.startsWith('https://wa.me/213550123456?text='),
    'WhatsApp confirm opens explicit number only');

  const failDoc = new FakeDocument();
  const failButton = failDoc.createElement('button'); failButton.id = 'ocShare';
  const failPanel = failDoc.createElement('div'); failPanel.id = 'ocSharePanel';
  const failStatus = failDoc.createElement('div'); failStatus.id = 'ocShareStatus';
  media.bindSimulation({
    getContext: () => context,
    env: { ...env, document: failDoc, navigator: {
      canShare: () => true,
      share: async () => { const e = new Error('x'); e.name = 'NotAllowedError'; throw e; },
      clipboard: { writeText: async () => {} }
    } }
  });
  failButton.onclick();
  await failPanel.findText('أكّد المشاركة').onclick();
  ok(!failPanel.hidden && failPanel.findText('انسخ النص') &&
     failPanel.findText('نزّل الصورة') && failStatus.textContent.includes('ما نعاودوهاش'),
    'share failure keeps copy/download fallbacks visible');

  /* Poster sheet: health/non-commerce blocked, manual content allowed. */
  const sheetDoc = new FakeDocument();
  const tools = sheetDoc.createElement('div'); tools.id = 'posterTools';
  const out = sheetDoc.createElement('div'); out.id = 'posterOut';
  tools.appendChild(out);
  let sheetContext = { caption: '', blob: null, whatsapp: '', fingerprint: '',
    canShareContext: false, blockedMessage: 'سياق الصحة ما يتحولش لمشاركة بيع.' };
  media.bindPosterSheet({ getContext: () => sheetContext,
    env: { ...env, document: sheetDoc } });
  ok(sheetDoc.getElementById('posterShareReview').disabled === true,
    'Poster share disabled for health/non-commerce context');
  sheetContext = { caption: 'منشور يدوي', blob: image, whatsapp: '',
    fingerprint: 'manual:منشور يدوي', canShareContext: true };
  media.bindPosterSheet({ getContext: () => sheetContext,
    env: { ...env, document: sheetDoc } });
  ok(sheetDoc.getElementById('posterShareReview').disabled === false,
    'Poster manual content can review share');

  /* Shipped wiring and performance/CSP guards. */
  const integrated = read('integrated.js');
  const html = read('index.html');
  const headers = read('_headers');
  const worker = read('_worker.js');
  ok(!html.includes('poster-media.js') && !html.includes('poster-image-worker.js'),
    'Poster media/worker lazy, not first load');
  ok(integrated.includes("poster-media.js?v=2026d27al") &&
     integrated.includes("posterProcess('generated'") &&
     integrated.includes("posterProcess('enhance'") &&
     integrated.includes("posterProcess('clean'") &&
     integrated.includes("posterProcess('quote'"),
    'integrated routes Poster/Studio images through lazy worker client');
  ok(integrated.includes('id="ocShare"') && integrated.includes('id="ocSharePanel" hidden') &&
     integrated.includes('bindPosterSheet({getContext:posterShareContext})'),
    'simulation and Poster sheet share surfaces wired');
  ok(!integrated.includes("localStorage.setItem('madindz-poster-wa',wa)") &&
     !/function ocWhatsAppOpen\(\)\{[^}]*window\.open/.test(integrated),
    'WhatsApp share path no longer stores number or opens directly');
  ok(headers.includes("worker-src 'self'") && worker.includes("worker-src 'self'"),
    'CSP explicitly allows same-origin worker only');
  ok(html.includes('2026d27al') && read('hybrid.js').includes('2026d27al'),
    'cache version bumped');
  const manifest = JSON.parse(read('SYNC-MANIFEST.json'));
  for (const file of ['poster-media.js', 'poster-image-worker.js',
    'tests/test_poster_worker_share.js']) {
    ok(manifest.files.some(entry => entry.path === file), 'manifest includes ' + file);
  }

  console.log('poster worker/share OK', n, 'checks');
}

main().catch(error => {
  console.error(error);
  process.exit(1);
});
