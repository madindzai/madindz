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
    let titleSize = title.length <= 42 ? 108 : 84;
    let titleLines = [];
    do {
      ctx.font = '800 ' + titleSize + 'px sans-serif';
      titleLines = wrapText(ctx, title, 900);
      if (titleLines.length <= 6 && titleLines.every(line => ctx.measureText(line).width <= 900)) break;
      titleSize -= 6;
    } while (titleSize > 30);
    let y = 640 - (titleLines.length - 1) * (titleSize + 20) / 2;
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
async function processPosterJob(kind, payload) {
  const started = typeof performance !== 'undefined' && performance.now ? performance.now() : Date.now();
  let result;
  if (kind === 'generated') result = await generatedPoster(payload || {});
  else if (kind === 'enhance') result = await enhancePhoto(payload || {});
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
    encodeCanvas,
    wrapText
  };
}
