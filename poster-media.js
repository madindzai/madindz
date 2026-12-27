/* MADINDZ Poster media: lazy local image processing + Web Share.
   No network, no automatic share, no publish claim. External movement only
   starts from an explicit confirm button inside a fresh simulation. */
(function (root, factory) {
  const api = factory(root || {});
  if (root) root.MADINDZPosterMedia = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis, function (root) {
  'use strict';
  const VERSION = '2026d27am';
  const WORKER_URL = 'poster-image-worker.js?v=' + VERSION;
  const MAX_WIDTH = 1080;
  const MAX_BYTES = 300 * 1024;

  const nowMs = env => {
    const perf = (env && env.performance) || root.performance;
    return perf && typeof perf.now === 'function' ? perf.now() : Date.now();
  };
  const cleanText = value => String(value || '').trim().slice(0, 4000);
  const validWhatsApp = value => /^(?:213|00213|0)?[5-7]\d{8}$/
    .test(String(value || '').replace(/\D/g, ''));
  const normalizeWhatsApp = value => {
    const digits = String(value || '').replace(/\D/g, '');
    if (digits.startsWith('00213')) return digits.slice(2);
    if (digits.startsWith('0')) return '213' + digits.slice(1);
    return digits;
  };
  function extensionForType(type) {
    if (type === 'image/webp') return 'webp';
    if (type === 'image/jpeg') return 'jpg';
    if (type === 'image/png') return 'png';
    return 'bin';
  }
  function fileNameForBlob(blob) {
    return 'madindz-poster.' + extensionForType(blob && blob.type);
  }
  function makeShareFile(blob, env) {
    if (!blob || !blob.size) return null;
    const FileCtor = (env && env.File) || root.File;
    if (typeof FileCtor !== 'function') return null;
    try {
      return new FileCtor([blob], fileNameForBlob(blob), {
        type: blob.type || 'application/octet-stream',
        lastModified: Date.now()
      });
    } catch (_) {
      return null;
    }
  }
  function capability(nav, file, text) {
    const caption = cleanText(text);
    if (!nav || typeof nav.share !== 'function') {
      return { mode: 'none', fileText: false, text: false, file: false,
        reason: 'المتصفح هذا ما يعرضش قائمة مشاركة.' };
    }
    if (typeof nav.canShare !== 'function') {
      return { mode: caption ? 'text' : 'none', fileText: false,
        text: !!caption, file: false,
        reason: 'المتصفح ما يعلنش دعم الملفات، لذا النص برك يروح في المشاركة والصورة تبقى للتنزيل.' };
    }
    const can = data => {
      try { return !!nav.canShare(data); } catch (_) { return false; }
    };
    const fileText = !!(file && caption && can({ files: [file], text: caption }));
    const textOnly = !!(caption && can({ text: caption }));
    const fileOnly = !!(file && can({ files: [file] }));
    if (fileText) {
      return { mode: 'file-text', fileText: true, text: textOnly, file: fileOnly,
        reason: 'الجهاز يقبل الصورة والنص معًا.' };
    }
    if (textOnly) {
      return { mode: 'text', fileText: false, text: true, file: fileOnly,
        reason: file
          ? 'الجهاز ما يقبلش الصورة والنص معًا؛ النص يروح في المشاركة والصورة تبقى للتنزيل، بلا ما يضيع النص.'
          : 'الجهاز يقبل مشاركة النص.' };
    }
    return { mode: 'none', fileText: false, text: false, file: fileOnly,
      reason: 'قائمة المشاركة ما تقبلش هذا المحتوى في هذا المتصفح.' };
  }
  function formatMs(ms) {
    const value = Math.max(0, Number(ms) || 0);
    if (value < 1000) return Math.round(value) + 'ms';
    return (value / 1000).toFixed(value < 10000 ? 2 : 1) + ' ثانية';
  }
  function buildPlan(input, env) {
    const started = nowMs(env);
    const caption = cleanText(input && input.caption);
    const blob = input && input.blob && input.blob.size ? input.blob : null;
    const file = makeShareFile(blob, env);
    const nav = (env && env.navigator) || root.navigator;
    const cap = capability(nav, file, caption);
    const whatsappRaw = String(input && input.whatsapp || '').trim();
    const whatsapp = validWhatsApp(whatsappRaw) ? normalizeWhatsApp(whatsappRaw) : '';
    const processMeta = input && input.processMeta || null;
    const plan = {
      caption,
      blob,
      file,
      fileName: file ? file.name : (blob ? fileNameForBlob(blob) : ''),
      capability: cap,
      mode: cap.mode,
      whatsapp,
      whatsappExplicit: !!whatsapp,
      fingerprint: String(input && input.fingerprint || ''),
      contextLabel: String(input && input.contextLabel || 'Poster'),
      processMeta,
      preparedMs: 0,
      signature: [String(input && input.fingerprint || ''), caption,
        blob ? blob.size + ':' + blob.type : 'no-image', whatsapp].join('\n')
    };
    plan.preparedMs = Math.max(0, Math.round(nowMs(env) - started));
    plan.lines = simulationLines(plan);
    return plan;
  }
  function simulationLines(plan) {
    const lines = [];
    if (plan.mode === 'file-text') {
      lines.push(['يخرج', 'الصورة (' + plan.fileName + ') والنص اللي راجعتو معًا.']);
    } else if (plan.mode === 'text') {
      lines.push(['يخرج', 'النص اللي راجعتو برك في قائمة المشاركة.']);
      if (plan.blob) lines.push(['الصورة', 'ما تروحش مع النص؛ نزّلها وحدها إذا حبيت ترفقها بنفسك.']);
    } else {
      lines.push(['يخرج', 'والو من قائمة المشاركة في هذا المتصفح.']);
      if (plan.blob) lines.push(['البديل', 'انسخ النص ولا نزّل الصورة من جهازك.']);
    }
    lines.push(['لوين', 'للتطبيق اللي تختارو بنفسك من قائمة جهازك، ماشي نشر تلقائي من MADINDZ.']);
    lines.push(['ما يخرجش', 'الصورة الأصلية، الذاكرة، الأسرار، رقم واتساب، ولا أي ملف آخر.']);
    lines.push(['القدرة', plan.capability.reason]);
    if (plan.processMeta && Number.isFinite(plan.processMeta.elapsedMs)) {
      lines.push(['تحضير الصورة', 'تقاس على هذا الجهاز: ' + formatMs(plan.processMeta.elapsedMs) +
        ' · ' + (plan.processMeta.engine === 'worker' ? 'Web Worker' : 'بديل المتصفح') +
        (plan.processMeta.width ? ' · ' + plan.processMeta.width + '×' + plan.processMeta.height : '') +
        ' · بلا رفع. هذا قياس محلي، ماشي وعد بزمن ثابت.']);
    }
    lines.push(['تحضير المحاكاة', formatMs(plan.preparedMs) + ' على هذا الجهاز.']);
    return lines;
  }
  function validatePlan(plan, current, env) {
    if (!plan) return { ok: false, reason: 'missing-plan' };
    const fresh = buildPlan(current || {}, env);
    if (fresh.signature !== plan.signature) {
      return { ok: false, reason: 'stale-plan', fresh };
    }
    return { ok: true, fresh };
  }
  async function performShare(plan, env) {
    const nav = (env && env.navigator) || root.navigator;
    if (!plan || plan.mode === 'none' || !nav || typeof nav.share !== 'function') {
      return { status: 'unsupported', shared: false,
        message: 'المشاركة ما تخدمش هنا — ما خرج والو. انسخ النص ولا نزّل الصورة.' };
    }
    const data = plan.mode === 'file-text'
      ? { files: [plan.file], text: plan.caption }
      : { text: plan.caption };
    const started = nowMs(env);
    try {
      await nav.share(data);
      return { status: 'shared', shared: true, elapsedMs: Math.round(nowMs(env) - started),
        message: 'تسلمت قائمة جهازك المحتوى — MADINDZ ما نشر والو وحدو.' };
    } catch (error) {
      const name = error && error.name || '';
      if (name === 'AbortError') {
        return { status: 'cancelled', shared: false, elapsedMs: Math.round(nowMs(env) - started),
          message: 'تلغات المشاركة — ما خرج والو.' };
      }
      return { status: 'failed', shared: false, errorName: name,
        elapsedMs: Math.round(nowMs(env) - started),
        message: 'المشاركة ما كملتش — ما نعاودوهاش وحدنا. انسخ النص، نزّل الصورة، ولا راجع محاكاة جديدة.' };
    }
  }
  async function copyText(text, env) {
    const caption = cleanText(text);
    if (!caption) return { ok: false, message: 'ما كان حتى نص للنسخ.' };
    const nav = (env && env.navigator) || root.navigator;
    if (nav && nav.clipboard && typeof nav.clipboard.writeText === 'function') {
      try {
        await nav.clipboard.writeText(caption);
        return { ok: true, message: 'تنسخ النص — ما خرج والو حتى تلصقو بنفسك.' };
      } catch (_) {}
    }
    const doc = (env && env.document) || root.document;
    if (doc && doc.body && typeof doc.createElement === 'function') {
      const area = doc.createElement('textarea');
      area.value = caption;
      area.setAttribute('readonly', '');
      area.className = 'posterShareCopyFallback';
      doc.body.appendChild(area);
      area.select();
      let copied = false;
      try { copied = !!doc.execCommand('copy'); } catch (_) {}
      area.remove();
      if (copied) return { ok: true, message: 'تنسخ النص — ما خرج والو حتى تلصقو بنفسك.' };
    }
    return { ok: false, message: 'النسخ ما خدمش هنا — حدّد النص وانسخو بيدك.' };
  }
  function downloadBlob(blob, env) {
    if (!blob || !blob.size) return { ok: false, message: 'ما كان حتى صورة للتنزيل.' };
    const doc = (env && env.document) || root.document;
    const urlApi = (env && env.URL) || root.URL;
    if (!doc || !urlApi || typeof urlApi.createObjectURL !== 'function') {
      return { ok: false, message: 'التنزيل ما يخدمش هنا — الصورة بقات في جهازك.' };
    }
    const url = urlApi.createObjectURL(blob);
    const link = doc.createElement('a');
    link.href = url;
    link.download = fileNameForBlob(blob);
    doc.body.appendChild(link);
    link.click();
    link.remove();
    const revoke = () => { try { urlApi.revokeObjectURL(url); } catch (_) {} };
    if (env && typeof env.setTimeout === 'function') env.setTimeout(revoke, 4000);
    else if (typeof root.setTimeout === 'function') root.setTimeout(revoke, 4000);
    return { ok: true, url, fileName: link.download,
      message: 'بدأ تنزيل الصورة على جهازك — ما تنشر والو.' };
  }
  function whatsappUrl(plan) {
    if (!plan || !validWhatsApp(plan.whatsapp)) return '';
    return 'https://wa.me/' + normalizeWhatsApp(plan.whatsapp) +
      '?text=' + encodeURIComponent(plan.caption || '');
  }
  function openWhatsApp(plan, env) {
    const url = whatsappUrl(plan);
    if (!url) {
      return { ok: false, message: 'اكتب رقم واتساب صحيح أولًا — ما خرج والو.' };
    }
    const opener = (env && env.open) || root.open;
    if (typeof opener !== 'function') {
      return { ok: false, url, message: 'واتساب ما تفتحش هنا — انسخ النص ولا نزّل الصورة.' };
    }
    const opened = opener(url, '_blank', 'noopener');
    return { ok: !!opened, url,
      message: opened
        ? 'تفتح واتساب بالنص برك — الصورة ما ترفقتش، وانت تراجع وتبعث بنفسك.'
        : 'المتصفح حبس فتح واتساب — ما خرج والو. انسخ النص ولا نزّل الصورة.' };
  }

  function releaseMainCanvas(canvas) {
    if (canvas) {
      try { canvas.width = 0; canvas.height = 0; } catch (_) {}
    }
  }
  async function encodeMainCanvas(canvas, maxBytes) {
    const limit = Math.max(1024, Number(maxBytes) || MAX_BYTES);
    let current = canvas;
    let scale = 1;
    try {
      while (scale >= 0.45) {
        const width = current.width;
        const height = current.height;
        let webpUnsupported = false;
        for (let quality = 0.85; quality >= 0.3; quality -= 0.1) {
          const blob = await new Promise(resolve => {
            try { current.toBlob(resolve, 'image/webp', quality); }
            catch (_) { resolve(null); }
          });
          if (!blob || blob.type !== 'image/webp') {
            webpUnsupported = true;
            break;
          }
          if (blob.size <= limit) return { blob, width, height };
        }
        if (webpUnsupported) {
          for (let quality = 0.85; quality >= 0.3; quality -= 0.1) {
            const blob = await new Promise(resolve => {
              try { current.toBlob(resolve, 'image/jpeg', quality); }
              catch (_) { resolve(null); }
            });
            if (blob && blob.type === 'image/jpeg' && blob.size <= limit) {
              return { blob, width, height };
            }
            if (!blob || blob.type !== 'image/jpeg') break;
          }
          const png = await new Promise(resolve => {
            try { current.toBlob(resolve, 'image/png'); }
            catch (_) { resolve(null); }
          });
          if (png && png.size <= limit) return { blob: png, width, height };
        }
        if (scale <= 0.5) break;
        scale *= 0.8;
        const doc = root.document;
        const next = doc.createElement('canvas');
        next.width = Math.max(1, Math.round(canvas.width * scale));
        next.height = Math.max(1, Math.round(canvas.height * scale));
        next.getContext('2d').drawImage(current, 0, 0, next.width, next.height);
        if (current !== canvas) releaseMainCanvas(current);
        current = next;
      }
      const error = new Error('النتيجة بقات كبيرة فوق 300KB — جرّب صورة أصغر.');
      error.code = 'image-too-large';
      error.studioRefusal = error.message;
      throw error;
    } finally {
      if (current !== canvas) releaseMainCanvas(current);
      releaseMainCanvas(canvas);
    }
  }
  function mainCanvas(width, height) {
    const doc = root.document;
    if (!doc || typeof doc.createElement !== 'function') {
      const error = new Error('Canvas unavailable');
      error.code = 'canvas-unsupported';
      throw error;
    }
    const canvas = doc.createElement('canvas');
    canvas.width = Math.min(MAX_WIDTH, Math.max(1, Math.round(width || MAX_WIDTH)));
    canvas.height = Math.max(1, Math.round(height || 1350));
    return { canvas, ctx: canvas.getContext('2d') };
  }
  function paintMainGradient(ctx, width, height, stops) {
    const gradient = ctx.createLinearGradient(0, 0, width, height);
    (stops || [[0, '#14112a'], [0.55, '#3b2a7a'], [1, '#7b2a5e']])
      .forEach(stop => gradient.addColorStop(stop[0], stop[1]));
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, width, height);
  }
  function wrapMainText(ctx, text, maxWidth) {
    const words = String(text || '').replace(/\s+/g, ' ').trim().split(' ').filter(Boolean);
    const lines = [];
    let current = '';
    for (const word of words) {
      const next = current ? current + ' ' + word : word;
      if (current && ctx.measureText(next).width > maxWidth) {
        lines.push(current);
        current = word;
      } else current = next;
    }
    if (current) lines.push(current);
    return lines;
  }
  function fitMainFont(ctx, text, maxWidth, base, weight) {
    let size = base;
    ctx.font = (weight || '800') + ' ' + size + 'px sans-serif';
    while (size > 26 && ctx.measureText(String(text || '')).width > maxWidth) {
      size -= 4;
      ctx.font = (weight || '800') + ' ' + size + 'px sans-serif';
    }
    return size;
  }
  function drawMainTitleBar(ctx, title) {
    ctx.fillStyle = 'rgba(10,8,30,.72)';
    ctx.fillRect(0, 1150, 1080, 200);
    ctx.fillStyle = '#fff';
    ctx.textAlign = 'center';
    const clean = String(title || 'MADINDZ').slice(0, 60);
    fitMainFont(ctx, clean, 940, 54, '800');
    ctx.fillText(clean, 540, 1265);
  }
  async function decodeMainBitmap(file) {
    if (typeof root.createImageBitmap !== 'function') {
      const error = new Error('createImageBitmap unavailable');
      error.code = 'canvas-unsupported';
      throw error;
    }
    const bitmap = await root.createImageBitmap(file);
    if (!bitmap || !bitmap.width || !bitmap.height) {
      if (bitmap && bitmap.close) bitmap.close();
      throw new Error('image-decode');
    }
    return bitmap;
  }
  async function mainFallback(kind, payload) {
    if (kind === 'enhance') {
      const bitmap = await decodeMainBitmap(payload.file);
      const { canvas, ctx } = mainCanvas(1080, 1350);
      try {
        paintMainGradient(ctx, 1080, 1350, [[0, '#0b5ed7'], [0.55, '#7b4ddb'], [1, '#e2497f']]);
        try { ctx.filter = 'brightness(1.08) contrast(1.08) saturate(1.15)'; } catch (_) {}
        const scale = Math.max(1080 / bitmap.width, 1150 / bitmap.height);
        ctx.drawImage(bitmap, (1080 - bitmap.width * scale) / 2, 0, bitmap.width * scale, bitmap.height * scale);
        try { ctx.filter = 'none'; } catch (_) {}
        drawMainTitleBar(ctx, payload.title);
        return encodeMainCanvas(canvas, payload.maxBytes);
      } catch (error) {
        releaseMainCanvas(canvas);
        throw error;
      } finally {
        if (bitmap.close) bitmap.close();
      }
    }
    if (kind === 'clean') {
      const bitmap = await decodeMainBitmap(payload.file);
      let source = null;
      let output = null;
      try {
        const analysisScale = Math.min(720 / bitmap.width, 1080 / bitmap.height, 1);
        const width = Math.max(1, Math.round(bitmap.width * analysisScale));
        const height = Math.max(1, Math.round(bitmap.height * analysisScale));
        source = mainCanvas(width, height);
        source.ctx.drawImage(bitmap, 0, 0, width, height);
        const image = source.ctx.getImageData(0, 0, width, height);
        const data = image.data;
        const corners = [0, (width - 1) * 4, (height - 1) * width * 4,
          ((height - 1) * width + width - 1) * 4]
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
        output = mainCanvas(1080, 1350);
        paintMainGradient(output.ctx, 1080, 1350);
        try { output.ctx.filter = 'brightness(1.06) contrast(1.06) saturate(1.12)'; } catch (_) {}
        if (cleaned) {
          const scale = Math.min(980 / width, 1080 / height);
          output.ctx.drawImage(source.canvas, (1080 - width * scale) / 2,
            (1080 - height * scale) / 2, width * scale, height * scale);
        } else {
          const scale = Math.max(1080 / bitmap.width, 1150 / bitmap.height);
          output.ctx.drawImage(bitmap, (1080 - bitmap.width * scale) / 2, 0,
            bitmap.width * scale, bitmap.height * scale);
        }
        try { output.ctx.filter = 'none'; } catch (_) {}
        drawMainTitleBar(output.ctx, payload.title);
        const encoded = await encodeMainCanvas(output.canvas, payload.maxBytes);
        output = null;
        return { ...encoded, cleaned, ratio };
      } finally {
        if (source) releaseMainCanvas(source.canvas);
        if (output) releaseMainCanvas(output.canvas);
        if (bitmap.close) bitmap.close();
      }
    }
    if (kind === 'quote') {
      const width = Math.min(MAX_WIDTH, Math.max(1, Math.round(payload.width || 1080)));
      const height = Math.max(1, Math.round(payload.height || 1350));
      const quote = String(payload.text || '').trim().slice(0, 220);
      if (quote.length < 3) {
        const error = new Error('اكتب الاقتباس أولاً، جملة وحدة تكفي.');
        error.studioRefusal = error.message;
        throw error;
      }
      const { canvas, ctx } = mainCanvas(width, height);
      try {
        paintMainGradient(ctx, width, height);
        ctx.fillStyle = 'rgba(255,255,255,.16)';
        ctx.textAlign = 'center';
        ctx.font = '900 ' + Math.round(width * 0.34) + 'px sans-serif';
        ctx.fillText('”', width / 2, height * 0.34);
        ctx.fillStyle = '#fff';
        ctx.font = '800 64px sans-serif';
        let lines = wrapMainText(ctx, quote, width - 180).slice(0, 7);
        let size = 64;
        while (size > 34 && lines.length * size * 1.45 > height * 0.5) size -= 6;
        ctx.font = '800 ' + size + 'px sans-serif';
        lines = wrapMainText(ctx, quote, width - 180).slice(0, 7);
        let y = height / 2 - (lines.length - 1) * size * 0.72;
        for (const line of lines) {
          ctx.fillText(line, width / 2, y);
          y += size * 1.45;
        }
        ctx.font = '600 34px sans-serif';
        ctx.fillStyle = 'rgba(255,255,255,.82)';
        ctx.fillText('MADINDZ Studio · بطاقة اقتباس على جهازك', width / 2, height - 70);
        return encodeMainCanvas(canvas, payload.maxBytes);
      } catch (error) {
        releaseMainCanvas(canvas);
        throw error;
      }
    }
    const error = new Error('fallback-unavailable');
    error.code = 'fallback-unavailable';
    throw error;
  }
  function normalizeProcessResult(result, meta) {
    if (result && result.blob) return { ...result, meta: { ...(result.meta || {}), ...meta } };
    if (result && typeof result.size === 'number') return { blob: result, meta };
    throw new Error('image-empty');
  }
  function runWorker(kind, payload, env) {
    const WorkerCtor = (env && env.Worker) || root.Worker;
    if (typeof WorkerCtor !== 'function') {
      const error = new Error('Worker unavailable');
      error.code = 'worker-unsupported';
      return Promise.reject(error);
    }
    const timeoutMs = Number(env && env.timeoutMs) || 20000;
    const workerUrl = (env && env.workerUrl) || WORKER_URL;
    return new Promise((resolve, reject) => {
      let worker;
      let settled = false;
      const id = 'poster-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 9);
      const finish = (fn, value) => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        try { worker && worker.terminate(); } catch (_) {}
        fn(value);
      };
      const timer = setTimeout(() => {
        const error = new Error('Poster worker timeout');
        error.code = 'worker-timeout';
        finish(reject, error);
      }, timeoutMs);
      try {
        worker = new WorkerCtor(workerUrl);
      } catch (error) {
        error.code = error.code || 'worker-unsupported';
        finish(reject, error);
        return;
      }
      worker.onmessage = event => {
        const data = event && event.data || {};
        if (data.id !== id) return;
        if (data.ok) finish(resolve, data.result);
        else {
          const error = new Error(data.error && data.error.message || 'worker-failed');
          error.code = data.error && data.error.code || 'worker-failed';
          finish(reject, error);
        }
      };
      worker.onerror = event => {
        const error = new Error(event && event.message || 'worker-error');
        error.code = 'worker-error';
        finish(reject, error);
      };
      try {
        worker.postMessage({ id, kind, payload });
      } catch (error) {
        error.code = error.code || 'worker-clone-failed';
        finish(reject, error);
      }
    });
  }
  async function process(kind, payload, fallback, env) {
    const started = nowMs(env);
    const job = { ...(payload || {}), maxWidth: MAX_WIDTH,
      maxBytes: Number(payload && payload.maxBytes) || MAX_BYTES };
    if (kind === 'generated' && job.idea && !job.title) {
      const cap = job.cap || {};
      const category = job.category || {};
      const price = cap.price || (String(job.idea).match(/(\d[\d\s.,]*)\s*(دج|دينار|DA|DZD)/i) || [])[0] || '';
      job.price = price;
      job.title = [cap.product || String(job.idea).replace(price, '').trim() || 'منتجنا الجديد',
        cap.unit || '', cap.place ? 'من ' + cap.place : '']
        .filter(Boolean).join(' — ');
      job.subtitle = /توصيل/.test(String(job.idea || '')) && cap.delivery
        ? cap.delivery + ' 🚚' : (category.cta || 'اطلب درك');
      job.icon = category.icon || '🛍️';
      delete job.idea;
      delete job.cap;
      delete job.category;
    }
    try {
      const result = await runWorker(kind, job, env);
      const normalized = normalizeProcessResult(result, {});
      const blob = normalized.blob;
      if (!blob || !blob.size || blob.size > job.maxBytes ||
          (normalized.meta.width && normalized.meta.width > MAX_WIDTH)) {
        const error = new Error('worker-result-invalid');
        error.code = 'worker-result-invalid';
        throw error;
      }
      normalized.meta = {
        ...(normalized.meta || {}),
        engine: 'worker',
        elapsedMs: Math.max(0, Math.round(nowMs(env) - started)),
        workerElapsedMs: normalized.meta && normalized.meta.elapsedMs,
        width: normalized.meta && normalized.meta.width || normalized.width || null,
        height: normalized.meta && normalized.meta.height || normalized.height || null,
        type: blob.type || '',
        bytes: blob.size,
        maxWidth: MAX_WIDTH,
        uploaded: false
      };
      root.__posterProcessMeta = normalized.meta;
      return normalized;
    } catch (workerError) {
      if (workerError && workerError.code === 'image-too-large' && typeof fallback !== 'function') {
        workerError.studioRefusal = workerError.message;
        throw workerError;
      }
      const fallbackFn = typeof fallback === 'function'
        ? fallback
        : () => mainFallback(kind, job);
      let fallbackResult;
      try {
        fallbackResult = await fallbackFn();
      } catch (fallbackError) {
        if (fallbackError && fallbackError.studioRefusal) throw fallbackError;
        const error = new Error('معالجة الصورة ما خدمتش في هذا المتصفح — ما ترفع والو.');
        error.code = fallbackError && fallbackError.code ||
          workerError && workerError.code || 'worker-unsupported';
        error.studioRefusal = error.message;
        throw error;
      }
      const normalized = normalizeProcessResult(fallbackResult, {});
      normalized.meta = {
        ...(normalized.meta || {}),
        engine: 'fallback',
        fallbackReason: workerError && workerError.code || 'worker-failed',
        elapsedMs: Math.max(0, Math.round(nowMs(env) - started)),
        width: normalized.meta && normalized.meta.width || normalized.width || null,
        height: normalized.meta && normalized.meta.height || normalized.height || null,
        type: normalized.blob.type || '',
        bytes: normalized.blob.size,
        maxWidth: MAX_WIDTH,
        uploaded: false
      };
      root.__posterProcessMeta = normalized.meta;
      return normalized;
    }
  }

  function element(doc, tag, className, text) {
    const node = doc.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  }
  function renderPlanPanel(panel, plan, actions) {
    const doc = panel.ownerDocument || root.document;
    panel.hidden = false;
    panel.innerHTML = '';
    panel.appendChild(element(doc, 'b', '', 'محاكاة المشاركة — قبل ما يخرج والو'));
    const list = element(doc, 'dl', 'posterShareLines');
    for (const [term, description] of plan.lines) {
      const row = element(doc, 'div');
      row.appendChild(element(doc, 'dt', '', term));
      row.appendChild(element(doc, 'dd', '', description));
      list.appendChild(row);
    }
    panel.appendChild(list);
    const bar = element(doc, 'div', 'ocActions');
    const add = (label, handler, primary) => {
      const button = element(doc, 'button', primary ? 'ocApprove' : 'ocUndo', label);
      button.type = 'button';
      button.onclick = handler;
      bar.appendChild(button);
      return button;
    };
    if (plan.mode !== 'none') add('أكّد المشاركة', actions.confirm, true);
    add('انسخ النص', actions.copy, plan.mode === 'none');
    if (plan.blob) add('نزّل الصورة', actions.download, false);
    if (plan.whatsapp) add('راجع واتساب', actions.whatsapp, false);
    add('إلغاء', actions.cancel, false);
    panel.appendChild(bar);
  }
  function renderWhatsAppPanel(panel, plan, actions) {
    const doc = panel.ownerDocument || root.document;
    panel.hidden = false;
    panel.innerHTML = '';
    panel.appendChild(element(doc, 'b', '', 'محاكاة واتساب — قبل ما يخرج والو'));
    const list = element(doc, 'dl', 'posterShareLines');
    const rows = [
      ['يخرج', 'النص اللي راجعتو برك، في محادثة الرقم اللي كتبتو بنفسك: ' + plan.whatsapp + '.'],
      ['الصورة', plan.blob ? 'ما تترفقش عبر رابط واتساب؛ نزّلها وحدها إذا حبيت ترفقها بنفسك.' : 'ما كان حتى صورة في هذا المسار.'],
      ['ما يخرجش', 'الذاكرة، الأسرار، الصورة الأصلية، ولا أي ملف آخر.'],
      ['الإرسال', 'MADINDZ يفتح واتساب برك؛ انت تراجع وتبعث بنفسك، بلا نشر تلقائي.']
    ];
    for (const [term, description] of rows) {
      const row = element(doc, 'div');
      row.appendChild(element(doc, 'dt', '', term));
      row.appendChild(element(doc, 'dd', '', description));
      list.appendChild(row);
    }
    panel.appendChild(list);
    const bar = element(doc, 'div', 'ocActions');
    const confirm = element(doc, 'button', 'ocApprove', 'أكّد فتح واتساب');
    confirm.type = 'button';
    confirm.onclick = actions.confirm;
    const download = plan.blob ? element(doc, 'button', 'ocUndo', 'نزّل الصورة') : null;
    if (download) {
      download.type = 'button';
      download.onclick = actions.download;
    }
    const cancel = element(doc, 'button', 'ocUndo', 'إلغاء');
    cancel.type = 'button';
    cancel.onclick = actions.cancel;
    bar.appendChild(confirm);
    if (download) bar.appendChild(download);
    bar.appendChild(cancel);
    panel.appendChild(bar);
  }
  function bindShareSurface(options) {
    const doc = (options.env && options.env.document) || root.document;
    const button = options.button;
    const panel = options.panel;
    const status = options.status;
    if (!doc || !button || !panel) return null;
    let plan = null;
    const setStatus = text => { if (status) status.textContent = text || ''; };
    const current = () => options.getContext() || {};
    const close = message => {
      panel.hidden = true;
      panel.innerHTML = '';
      plan = null;
      if (message) setStatus(message);
      button.focus && button.focus({ preventScroll: true });
    };
    const fallbackActions = () => ({
      copy: async () => setStatus((await copyText(plan.caption, options.env)).message),
      download: () => setStatus(downloadBlob(plan.blob, options.env).message),
      whatsapp: () => showWhatsApp(),
      cancel: () => close('تلغات المشاركة — ما خرج والو.')
    });
    const showWhatsApp = () => {
      if (!plan || !plan.whatsapp) {
        setStatus('اكتب رقم واتساب صحيح أولًا — ما خرج والو.');
        return;
      }
      renderWhatsAppPanel(panel, plan, {
        confirm: () => {
          const check = validatePlan(plan, current(), options.env);
          if (!check.ok) {
            plan = check.fresh;
            setStatus('تبدل المحتوى — راجع المحاكاة الجديدة قبل ما يخرج والو.');
            showWhatsApp();
            return;
          }
          const result = openWhatsApp(plan, options.env);
          setStatus(result.message);
          if (result.ok) close(result.message);
        },
        download: () => setStatus(downloadBlob(plan.blob, options.env).message),
        cancel: () => close('تلغى فتح واتساب — ما خرج والو.')
      });
      panel.scrollIntoView && panel.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    };
    const showShare = () => {
      const context = current();
      if (context.canShareContext === false) {
        setStatus(context.blockedMessage || 'هذا السياق ما يتحولش لمشاركة بيع — اكتب محتوى Poster بنفسك أولًا.');
        return;
      }
      plan = buildPlan(context, options.env);
      if (!plan.caption && !plan.blob) {
        setStatus('اكتب نص المنشور ولا حضّر صورة أولًا — ما خرج والو.');
        return;
      }
      const confirmShare = async () => {
        const check = validatePlan(plan, current(), options.env);
        if (!check.ok) {
          plan = check.fresh;
          setStatus('تبدل المحتوى — راجع المحاكاة الجديدة قبل ما يخرج والو.');
          renderPlanPanel(panel, plan, { ...fallbackActions(), confirm: confirmShare });
          return;
        }
        const result = await performShare(plan, options.env);
        setStatus(result.message);
        if (result.status === 'shared' || result.status === 'cancelled') close(result.message);
      };
      renderPlanPanel(panel, plan, { ...fallbackActions(), confirm: confirmShare });
      panel.scrollIntoView && panel.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    };
    button.onclick = showShare;
    return {
      showShare,
      showWhatsAppFromButton() {
        const context = current();
        if (context.canShareContext === false) {
          setStatus(context.blockedMessage || 'هذا السياق ما يتحولش لواتساب بيع.');
          return;
        }
        plan = buildPlan(context, options.env);
        showWhatsApp();
      },
      close,
      get plan() { return plan; }
    };
  }
  function bindSimulation(options) {
    const doc = (options.env && options.env.document) || root.document;
    if (!doc) return null;
    const button = doc.getElementById('ocShare');
    const panel = doc.getElementById('ocSharePanel');
    const status = doc.getElementById('ocShareStatus') || doc.getElementById('ocStatus');
    const surface = bindShareSurface({ ...options, button, panel, status });
    const whatsappButton = doc.getElementById('ocWhatsApp');
    if (whatsappButton && surface) {
      whatsappButton.onclick = () => surface.showWhatsAppFromButton();
    }
    return surface;
  }
  function bindPosterSheet(options) {
    const doc = (options.env && options.env.document) || root.document;
    if (!doc) return null;
    const tools = doc.getElementById('posterTools');
    if (!tools) return null;
    let wrap = doc.getElementById('posterShareWrap');
    if (!wrap) {
      wrap = element(doc, 'div', 'panel toolForm posterShareWrap');
      wrap.id = 'posterShareWrap';
      const title = element(doc, 'p', '', 'مشاركة من جهازك بلا انتظار Meta — محاكاة وتأكيد قبل ما يخرج والو.');
      const button = element(doc, 'button', 'ocUndo', 'راجع المشاركة من جهازك');
      button.type = 'button';
      button.id = 'posterShareReview';
      const panel = element(doc, 'div', 'simulationCard posterSharePanel');
      panel.id = 'posterSharePanel';
      panel.hidden = true;
      panel.setAttribute('role', 'group');
      panel.setAttribute('aria-label', 'محاكاة مشاركة Poster قبل الإجراء الخارجي');
      const status = element(doc, 'div', 'ocStatus');
      status.id = 'posterShareStatus';
      status.setAttribute('role', 'status');
      wrap.appendChild(title);
      wrap.appendChild(button);
      wrap.appendChild(panel);
      wrap.appendChild(status);
      const out = doc.getElementById('posterOut');
      if (out && out.parentNode === tools) tools.insertBefore(wrap, out);
      else tools.appendChild(wrap);
    }
    const surface = bindShareSurface({
      ...options,
      button: doc.getElementById('posterShareReview'),
      panel: doc.getElementById('posterSharePanel'),
      status: doc.getElementById('posterShareStatus')
    });
    const context = options.getContext() || {};
    const button = doc.getElementById('posterShareReview');
    if (button) {
      button.disabled = context.canShareContext === false;
      button.setAttribute('aria-disabled', String(button.disabled));
    }
    return surface;
  }

  return {
    VERSION,
    WORKER_URL,
    MAX_WIDTH,
    MAX_BYTES,
    validWhatsApp,
    normalizeWhatsApp,
    extensionForType,
    fileNameForBlob,
    makeShareFile,
    capability,
    buildPlan,
    simulationLines,
    validatePlan,
    performShare,
    copyText,
    downloadBlob,
    whatsappUrl,
    openWhatsApp,
    process,
    mainFallback,
    runWorker,
    bindShareSurface,
    bindSimulation,
    bindPosterSheet,
    formatMs
  };
});
