'use strict';
/* MADINDZ Poster image worker.
   Local only: no network surface and no upload. The main thread owns
   consent/simulation; this worker only draws/compresses the reviewed image.
   Width is capped at 1080px, WebP is preferred, and bitmaps/canvases are
   released before the worker is terminated by the client. */
const POSTER_MAX_WIDTH = 1080;
const POSTER_MAX_BYTES = 300 * 1024;

function posterFail(code, message) {
  const error = new Error(message || code);
  error.code = code;
  return error;
}
function releaseCanvas(canvas) {
  if (canvas) {
    try { canvas.width = 0; canvas.height = 0; } catch (_) {}
  }
}
function makeCanvas(width, height) {
  if (typeof OffscreenCanvas === 'undefined') {
    throw posterFail('worker-unsupported', 'OffscreenCanvas unavailable');
  }
  const canvas = new OffscreenCanvas(
    Math.max(1, Math.min(POSTER_MAX_WIDTH, Math.round(width || POSTER_MAX_WIDTH))),
    Math.max(1, Math.round(height || 1350))
  );
  const ctx = canvas.getContext('2d');
  if (!ctx || typeof canvas.convertToBlob !== 'function') {
    releaseCanvas(canvas);
    throw posterFail('worker-unsupported', 'OffscreenCanvas 2D unavailable');
  }
  return { canvas, ctx };
}
function wrapText(ctx, text, maxWidth) {
  const words = String(text || '').replace(/\s+/g, ' ').trim().split(' ').filter(Boolean);
  const lines = [];
  let current = '';
  for (const word of words) {
    const next = current ? current + ' ' + word : word;
    if (current && ctx.measureText(next).width > maxWidth) {
      lines.push(current);
      current = word;
    } else {
      current = next;
    }
  }
  if (current) lines.push(current);
  return lines;
}
function fitFont(ctx, text, maxWidth, base, weight) {
  let size = base;
  ctx.font = (weight || '800') + ' ' + size + 'px sans-serif';
  while (size > 26 && ctx.measureText(String(text || '')).width > maxWidth) {
    size -= 4;
    ctx.font = (weight || '800') + ' ' + size + 'px sans-serif';
  }
  return size;
}
function paintGradient(ctx, width, height, stops) {
  const gradient = ctx.createLinearGradient(0, 0, width, height);
  (stops || [[0, '#14112a'], [0.55, '#3b2a7a'], [1, '#7b2a5e']])
    .forEach(stop => gradient.addColorStop(stop[0], stop[1]));
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);
}
function roundRectPath(ctx, x, y, width, height, radius) {
  if (typeof ctx.roundRect === 'function') {
    ctx.beginPath();
    ctx.roundRect(x, y, width, height, radius);
    return;
  }
  ctx.beginPath();
  ctx.rect(x, y, width, height);
}
async function encodeCanvas(canvas, maxBytes) {
  const limit = Math.max(1024, Number(maxBytes) || POSTER_MAX_BYTES);
  let current = canvas;
  let scale = 1;
  try {
    while (scale >= 0.45) {
      const width = current.width;
      const height = current.height;
      let webpUnsupported = false;
      for (let quality = 0.85; quality >= 0.3; quality -= 0.1) {
        let blob = null;
        try {
          blob = await current.convertToBlob({ type: 'image/webp', quality });
        } catch (_) {
          webpUnsupported = true;
          break;
        }
        if (!blob || blob.type !== 'image/webp') {
          webpUnsupported = true;
          break;
        }
        if (blob.size <= limit) return { blob, width, height };
      }
      if (webpUnsupported) {
        for (let quality = 0.85; quality >= 0.3; quality -= 0.1) {
          let blob = null;
          try {
            blob = await current.convertToBlob({ type: 'image/jpeg', quality });
          } catch (_) {
            break;
          }
          if (blob && blob.type === 'image/jpeg' && blob.size <= limit) {
            return { blob, width, height };
          }
          if (!blob || blob.type !== 'image/jpeg') break;
        }
        const png = await current.convertToBlob({ type: 'image/png' });
        if (png && png.size <= limit) return { blob: png, width, height };
      }
      if (scale <= 0.5) break;
      scale *= 0.8;
      const next = makeCanvas(Math.round(canvas.width * scale), Math.round(canvas.height * scale));
      next.ctx.drawImage(current, 0, 0, next.canvas.width, next.canvas.height);
      if (current !== canvas) releaseCanvas(current);
      current = next.canvas;
    }
    throw posterFail('image-too-large', 'النتيجة بقات كبيرة فوق 300KB — جرّب صورة أصغر.');
  } finally {
    if (current !== canvas) releaseCanvas(current);
    releaseCanvas(canvas);
  }
}
async function decodeBitmap(file) {
  if (typeof createImageBitmap !== 'function') {
    throw posterFail('worker-unsupported', 'createImageBitmap unavailable');
  }
  if (!file || !/^image\/(jpeg|png|webp)$/.test(String(file.type || ''))) {
    throw posterFail('image-type', 'الصورة لازم تكون JPG ولا PNG ولا WebP برك.');
  }
  const bitmap = await createImageBitmap(file);
  if (!bitmap || !bitmap.width || !bitmap.height) {
    if (bitmap && bitmap.close) bitmap.close();
    throw posterFail('image-decode', 'الصورة ما تقراتش — جرّب صورة أخرى.');
  }
  return bitmap;
}
function drawTitleBar(ctx, title) {
  ctx.fillStyle = 'rgba(10,8,30,.72)';
  ctx.fillRect(0, 1150, 1080, 200);
  ctx.fillStyle = '#fff';
  ctx.textAlign = 'center';
  const clean = String(title || 'MADINDZ').slice(0, 60);
  fitFont(ctx, clean, 940, 54, '800');
  ctx.fillText(clean, 540, 1265);
}
async function generatedPoster(payload) {
  const { canvas, ctx } = makeCanvas(1080, 1350);
  try {
    paintGradient(ctx, 1080, 1350);
    const glow = (cx, cy, radius, colour) => {
      const radial = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius);
      radial.addColorStop(0, colour);
      radial.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = radial;
      ctx.fillRect(cx - radius, cy - radius, radius * 2, radius * 2);
    };
    glow(920, 180, 520, 'rgba(226,73,127,.55)');
    glow(140, 1180, 560, 'rgba(11,94,215,.55)');
    glow(540, 620, 420, 'rgba(123,77,219,.35)');
    ctx.strokeStyle = 'rgba(255,255,255,.16)';
    ctx.lineWidth = 3;
    ctx.strokeRect(42, 42, 996, 1266);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#fff';
    ctx.font = '150px sans-serif';
    ctx.fillText(String(payload.icon || '🛍️'), 540, 330);

    const title = String(payload.title || 'منتجنا الجديد').replace(/\s*(?:…|\.\.\.)\s*$/, '').trim();
    let titleSize = 84;
    let titleLines = [];
    do {
      ctx.font = '800 ' + titleSize + 'px sans-serif';
      titleLines = wrapText(ctx, title, 900);
      if (titleLines.length <= 6 && titleLines.every(line => ctx.measureText(line).width <= 900)) break;
      titleSize -= 6;
    } while (titleSize > 30);
    let y = titleLines.length > 4 ? 420 : titleLines.length > 2 ? 460 : 520;
    const lineHeight = titleSize + 20;
    ctx.fillStyle = '#fff';
    for (const line of titleLines) {
      ctx.fillText(line, 540, y);
      y += lineHeight;
    }
    const price = String(payload.price || '').trim();
    if (price) {
      y += 26;
      ctx.font = '800 72px sans-serif';
      const width = Math.min(760, ctx.measureText(price).width + 120);
      ctx.fillStyle = '#e2497f';
      roundRectPath(ctx, 540 - width / 2, y - 78, width, 116, 58);
      ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.fillText(price, 540, y + 6);
      y += 110;
    }
    const subtitle = String(payload.subtitle || 'اطلب درك');
    ctx.fillStyle = 'rgba(255,255,255,.94)';
    fitFont(ctx, subtitle, 920, 52, '700');
    ctx.fillText(subtitle, 540, Math.max(y + 70, 1080));
    ctx.font = '600 34px sans-serif';
    ctx.fillStyle = 'rgba(255,255,255,.78)';
    ctx.fillText('MADINDZ · بوستر مولّد على جهازك — تصميم، ماشي صورة منتج حقيقية', 540, 1268);
    return encodeCanvas(canvas, payload.maxBytes);
  } catch (error) {
    releaseCanvas(canvas);
    throw error;
  }
}
async function enhancePhoto(payload) {
  const bitmap = await decodeBitmap(payload.file);
  const { canvas, ctx } = makeCanvas(1080, 1350);
  try {
    paintGradient(ctx, 1080, 1350, [[0, '#0b5ed7'], [0.55, '#7b4ddb'], [1, '#e2497f']]);
    try { ctx.filter = 'brightness(1.08) contrast(1.08) saturate(1.15)'; } catch (_) {}
    const scale = Math.max(1080 / bitmap.width, 1150 / bitmap.height);
    ctx.drawImage(bitmap, (1080 - bitmap.width * scale) / 2, 0, bitmap.width * scale, bitmap.height * scale);
    try { ctx.filter = 'none'; } catch (_) {}
    drawTitleBar(ctx, payload.title);
    return encodeCanvas(canvas, payload.maxBytes);
  } catch (error) {
    releaseCanvas(canvas);
    throw error;
  } finally {
    if (bitmap.close) bitmap.close();
  }
}
async function cleanPhoto(payload) {
  const bitmap = await decodeBitmap(payload.file);
  let source = null;
  let output = null;
  try {
    const analysisScale = Math.min(720 / bitmap.width, 1080 / bitmap.height, 1);
    const width = Math.max(1, Math.round(bitmap.width * analysisScale));
    const height = Math.max(1, Math.round(bitmap.height * analysisScale));
    source = makeCanvas(width, height);
    source.ctx.drawImage(bitmap, 0, 0, width, height);
    const image = source.ctx.getImageData(0, 0, width, height);
    const data = image.data;
    const corners = [0, (width - 1) * 4, (height - 1) * width * 4, ((height - 1) * width + width - 1) * 4]
      .map(index => [data[index], data[index + 1], data[index + 2]]);
    const background = [0, 1, 2].map(channel =>
      corners.reduce((sum, corner) => sum + corner[channel], 0) / 4);
    const seen = new Uint8Array(width * height);
    const stack = [];
    const push = (x, y) => {
      if (x < 0 || y < 0 || x >= width || y >= height) return;
      const index = y * width + x;
      if (seen[index]) return;
      const offset = index * 4;
      const distance = Math.abs(data[offset] - background[0]) +
        Math.abs(data[offset + 1] - background[1]) +
        Math.abs(data[offset + 2] - background[2]);
      if (distance > 110) return;
      seen[index] = 1;
      stack.push(index);
    };
    for (let x = 0; x < width; x++) { push(x, 0); push(x, height - 1); }
    for (let y = 0; y < height; y++) { push(0, y); push(width - 1, y); }
    while (stack.length) {
      const index = stack.pop();
      const x = index % width;
      const y = Math.floor(index / width);
      push(x + 1, y); push(x - 1, y); push(x, y + 1); push(x, y - 1);
    }
    let removed = 0;
    for (let index = 0; index < width * height; index++) {
      if (seen[index]) {
        data[index * 4 + 3] = 0;
        removed++;
      }
    }
    source.ctx.putImageData(image, 0, 0);
    const ratio = removed / (width * height);
    const cleaned = ratio > 0.02 && ratio < 0.92;

    output = makeCanvas(1080, 1350);
    paintGradient(output.ctx, 1080, 1350);
    try { output.ctx.filter = 'brightness(1.06) contrast(1.06) saturate(1.12)'; } catch (_) {}
    if (cleaned) {
      const scale = Math.min(980 / width, 1080 / height);
      output.ctx.drawImage(source.canvas, (1080 - width * scale) / 2, (1080 - height * scale) / 2, width * scale, height * scale);
    } else {
      const scale = Math.max(1080 / bitmap.width, 1150 / bitmap.height);
      output.ctx.drawImage(bitmap, (1080 - bitmap.width * scale) / 2, 0, bitmap.width * scale, bitmap.height * scale);
    }
    try { output.ctx.filter = 'none'; } catch (_) {}
    drawTitleBar(output.ctx, payload.title);
    const encoded = await encodeCanvas(output.canvas, payload.maxBytes);
    output = null;
    return { ...encoded, cleaned, ratio };
  } finally {
    if (source) releaseCanvas(source.canvas);
    if (output) releaseCanvas(output.canvas);
    if (bitmap.close) bitmap.close();
  }
}
async function quoteCard(payload) {
  const width = Math.min(POSTER_MAX_WIDTH, Math.max(1, Math.round(payload.width || 1080)));
  const height = Math.max(1, Math.round(payload.height || 1350));
  const quote = String(payload.text || '').trim().slice(0, 220);
  if (quote.length < 3) throw posterFail('quote-empty', 'اكتب الاقتباس أولاً، جملة وحدة تكفي.');
  const { canvas, ctx } = makeCanvas(width, height);
  try {
    paintGradient(ctx, width, height);
    ctx.fillStyle = 'rgba(255,255,255,.16)';
    ctx.textAlign = 'center';
    ctx.font = '900 ' + Math.round(width * 0.34) + 'px sans-serif';
    ctx.fillText('”', width / 2, height * 0.34);
    ctx.fillStyle = '#fff';
    ctx.font = '800 64px sans-serif';
    let lines = wrapText(ctx, quote, width - 180).slice(0, 7);
    let size = 64;
    while (size > 34 && lines.length * size * 1.45 > height * 0.5) size -= 6;
    ctx.font = '800 ' + size + 'px sans-serif';
    lines = wrapText(ctx, quote, width - 180).slice(0, 7);
    let y = height / 2 - (lines.length - 1) * size * 0.72;
    for (const line of lines) {
      ctx.fillText(line, width / 2, y);
      y += size * 1.45;
    }
    ctx.font = '600 34px sans-serif';
    ctx.fillStyle = 'rgba(255,255,255,.82)';
    ctx.fillText('MADINDZ Studio · بطاقة اقتباس على جهازك', width / 2, height - 70);
    return encodeCanvas(canvas, payload.maxBytes);
  } catch (error) {
    releaseCanvas(canvas);
    throw error;
  }
}
async function processPosterJob(kind, payload) {
  const started = typeof performance !== 'undefined' && performance.now ? performance.now() : Date.now();
  let result;
  if (kind === 'generated') result = await generatedPoster(payload || {});
  else if (kind === 'enhance') result = await enhancePhoto(payload || {});
  else if (kind === 'clean') result = await cleanPhoto(payload || {});
  else if (kind === 'quote') result = await quoteCard(payload || {});
  else throw posterFail('unknown-job', 'خدمة الصورة ما تعرفتش.');
  const blob = result.blob;
  if (!blob || !blob.size) throw posterFail('image-empty', 'الصورة خرجت فارغة — عاود.');
  const elapsedMs = Math.max(0, Math.round(
    (typeof performance !== 'undefined' && performance.now ? performance.now() : Date.now()) - started));
  return {
    ...result,
    meta: {
      engine: 'worker',
      elapsedMs,
      width: result.width,
      height: result.height,
      type: blob.type || '',
      bytes: blob.size,
      maxWidth: POSTER_MAX_WIDTH,
      uploaded: false
    }
  };
}

if (typeof self !== 'undefined' && typeof self.postMessage === 'function') {
  self.onmessage = async event => {
    const data = event && event.data || {};
    try {
      const result = await processPosterJob(data.kind, data.payload || {});
      self.postMessage({ id: data.id, ok: true, result });
    } catch (error) {
      self.postMessage({
        id: data.id,
        ok: false,
        error: {
          code: error && error.code || 'worker-failed',
          message: error && error.message || 'worker-failed'
        }
      });
    }
  };
}
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    POSTER_MAX_WIDTH,
    POSTER_MAX_BYTES,
    processPosterJob,
    generatedPoster,
    enhancePhoto,
    cleanPhoto,
    quoteCard,
    encodeCanvas,
    wrapText
  };
}
