"use strict";
/* Lazy: loaded only when the explain tool opens. Uses $, mdzPick,
   publishResult from studio.js (same page globals). */
/* ===== Explain one image: honest 2.5D, no heavy depth model.
   A depth model is 18-27MB quantized (99MB fp32) before
   its runtime itself; on a phone that download and WebGPU/WASM
   variance costs more than it gives a scientific diagram, and depth
   warping can distort labels. Lighter truth: the original image is
   never redrawn; a blurred enlarged copy gives parallax behind, the
   sharp original stays in front, and the camera eases toward each
   reviewed part with a ring, arrow and written caption. Analysis is
   server-side on a small copy and the page says so before sending;
   the video and its generated rights-free music are made here. */
const explainState = { img: null, title: "", summary: "", parts: [],
  focus: 0, busy: false };
function explainStatus(m) { const el = $("explainStatus"); if (el) el.textContent = m; }
function explainCleanParts(list) {
  return (Array.isArray(list) ? list : []).slice(0, 6).map(p => ({
    name: String(p && p.name || "").replace(/\s+/g, " ").trim().slice(0, 60),
    x: Math.max(.03, Math.min(.97, Number(p && p.x) || .5)),
    y: Math.max(.03, Math.min(.97, Number(p && p.y) || .5)),
    note: String(p && p.note || "").replace(/\s+/g, " ").trim().slice(0, 160),
  })).filter(p => p.name || p.note);
}
function explainDrawPreview() {
  const c = $("explainPreview"); if (!c || !explainState.img) return;
  const x = c.getContext("2d"), img = explainState.img;
  x.fillStyle = "#0b1226"; x.fillRect(0, 0, c.width, c.height);
  const sc = Math.min(c.width / img.width, c.height / img.height);
  const w = img.width * sc, h = img.height * sc;
  const ox = (c.width - w) / 2, oy = (c.height - h) / 2;
  explainState.box = { ox, oy, w, h };
  x.drawImage(img, ox, oy, w, h);
  explainState.parts.forEach((p, i) => {
    const px = ox + p.x * w, py = oy + p.y * h;
    x.beginPath(); x.arc(px, py, i === explainState.focus ? 26 : 20, 0, 6.29);
    x.fillStyle = i === explainState.focus ? "#e2497f" : "#2563eb"; x.fill();
    x.lineWidth = 4; x.strokeStyle = "#ffffff"; x.stroke();
    x.fillStyle = "#ffffff"; x.font = "800 24px system-ui, sans-serif";
    x.textAlign = "center"; x.textBaseline = "middle";
    x.fillText(String(i + 1), px, py + 1);
  });
}
function explainRenderParts() {
  const host = $("explainParts"); if (!host) return;
  host.textContent = "";
  const title = document.createElement("input");
  title.type = "text"; title.maxLength = 80; title.value = explainState.title;
  title.setAttribute("aria-label", mdzPick("عنوان الشرح", "Titre de l’explication", "Explanation title"));
  title.placeholder = mdzPick("عنوان الشرح", "Titre de l’explication", "Explanation title");
  title.oninput = () => { explainState.title = title.value; };
  host.appendChild(title);
  explainState.parts.forEach((p, i) => {
    const row = document.createElement("div"); row.className = "explainPart";
    const name = document.createElement("input");
    name.type = "text"; name.maxLength = 60; name.value = p.name;
    name.placeholder = mdzPick("اسم الجزء", "Nom de la partie", "Part name");
    name.setAttribute("aria-label", name.placeholder + " " + (i + 1));
    name.onfocus = () => { explainState.focus = i; explainDrawPreview(); };
    name.oninput = () => { p.name = name.value; };
    const note = document.createElement("input");
    note.type = "text"; note.maxLength = 160; note.value = p.note;
    note.placeholder = mdzPick("شرح قصير يظهر في الفيديو", "Courte explication affichée", "Short caption shown in the video");
    note.setAttribute("aria-label", note.placeholder + " " + (i + 1));
    note.onfocus = () => { explainState.focus = i; explainDrawPreview(); };
    note.oninput = () => { p.note = note.value; };
    const del = document.createElement("button");
    del.type = "button"; del.textContent = mdzPick("احذف", "Supprimer", "Delete");
    del.onclick = () => { explainState.parts.splice(i, 1);
      explainState.focus = 0; explainRenderParts(); explainDrawPreview(); };
    row.append(name, note, del); host.appendChild(row);
  });
  const sum = document.createElement("input");
  sum.type = "text"; sum.maxLength = 200; sum.value = explainState.summary;
  sum.placeholder = mdzPick("خلاصة أخيرة", "Conclusion", "Final summary");
  sum.setAttribute("aria-label", sum.placeholder);
  sum.oninput = () => { explainState.summary = sum.value; };
  host.appendChild(sum);
  $("explainAdd").hidden = explainState.parts.length >= 6;
  $("explainMake").hidden = !explainState.parts.length;
}
async function explainTurnstileToken() {
  if (!window.turnstile) {
    await new Promise(resolve => {
      const sc = document.createElement("script");
      sc.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
      sc.async = true; sc.onload = resolve; sc.onerror = resolve;
      document.head.appendChild(sc); setTimeout(resolve, 6000);
    });
  }
  if (!window.turnstile) return "";
  return new Promise(resolve => {
    let done = false; const finish = t => { if (!done) { done = true; resolve(t || ""); } };
    try {
      const id = turnstile.render("#explainTs", {
        sitekey: "0x4AAAAAAGzCIG4gfYKCul8Q", size: "flexible",
        language: MDZ_LANG, action: "madindz", execution: "execute",
        appearance: "interaction-only", retry: "never",
        callback: finish, "error-callback": () => finish(""),
        "expired-callback": () => finish(""), "timeout-callback": () => finish(""),
      });
      turnstile.execute(id); setTimeout(() => finish(""), 90000);
    } catch (e) { finish(""); }
  });
}
async function explainAnalyze() {
  if (!explainState.img || explainState.busy) return;
  explainState.busy = true;
  explainStatus(mdzPick("نفهم أجزاء الصورة…", "Analyse des parties…", "Understanding the parts…"));
  try {
    const img = explainState.img, sc = Math.min(1, 1024 / Math.max(img.width, img.height));
    const c = document.createElement("canvas");
    c.width = Math.max(2, Math.round(img.width * sc));
    c.height = Math.max(2, Math.round(img.height * sc));
    c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
    const token = await explainTurnstileToken();
    const r = await fetch("https://madindz.eu.org/api/story-vision", {
      method: "POST", headers: { "content-type": "application/json" },
      body: JSON.stringify({ kind: "explain", lang: MDZ_LANG,
        image: c.toDataURL("image/jpeg", .85), turnstile: token }),
    });
    const d = await r.json().catch(() => null);
    if (!r.ok || !d || !d.ok) throw new Error("vision");
    explainState.title = String(d.title || "").slice(0, 80);
    explainState.summary = String(d.summary || "").slice(0, 200);
    explainState.parts = explainCleanParts(d.parts);
    if (!explainState.parts.length) explainState.parts = explainCleanParts([{name:mdzPick("جزء 1","Partie 1","Part 1"),x:.3,y:.35,note:""},{name:mdzPick("جزء 2","Partie 2","Part 2"),x:.7,y:.55,note:""},{name:mdzPick("جزء 3","Partie 3","Part 3"),x:.5,y:.8,note:""}]);
    explainState.focus = 0;
    explainRenderParts(); explainDrawPreview();
    explainStatus(mdzPick("راجع الأجزاء وصححها، واضغط الصورة لنقل العلامة المختارة.",
      "Vérifie et corrige les parties ; touche l’image pour déplacer le repère choisi.",
      "Review and correct the parts; tap the image to move the selected marker."));
  } catch (e) {
    if (!explainState.parts.length)
      explainState.parts = explainCleanParts([
        { name: mdzPick("جزء 1","Partie 1","Part 1"), x: .3, y: .35, note: "" },
        { name: mdzPick("جزء 2","Partie 2","Part 2"), x: .7, y: .55, note: "" },
        { name: mdzPick("جزء 3","Partie 3","Part 3"), x: .5, y: .8, note: "" }]);
    explainRenderParts(); explainDrawPreview();
    explainStatus(mdzPick("لم يكتمل الفهم الآلي. اكتب الأجزاء بنفسك واضغط الصورة لوضع العلامات، والفيديو يُصنع على جهازك.",
      "L’analyse automatique n’a pas abouti. Écris les parties et touche l’image pour placer les repères ; la vidéo est créée sur ton appareil.",
      "Automatic understanding did not finish. Write the parts yourself and tap the image to place markers; the video is made on your device."));
  } finally { explainState.busy = false; }
}
function explainWrap(x, text, maxW) {
  const words = String(text || "").split(/\s+/).filter(Boolean), lines = [];
  let line = "";
  for (const w of words) {
    const t = line ? line + " " + w : w;
    if (x.measureText(t).width > maxW && line) { lines.push(line); line = w; }
    else line = t;
  }
  if (line) lines.push(line);
  return lines.slice(0, 4);
}
function explainDrawFrame(x, W, H, t, scenes) {
  const img = explainState.img;
  const starts = scenes.map((sc, i) => scenes.slice(0, i)
    .reduce((n, x) => n + x.dur, 0));
  let idx = scenes.length - 1;
  while (idx > 0 && t < starts[idx]) idx--;
  const sc = scenes[idx],
    local = Math.max(0, Math.min(1, (t - starts[idx]) / sc.dur));
  const ease = local * local * (3 - 2 * local);
  x.fillStyle = "#0b1226"; x.fillRect(0, 0, W, H);
  /* Parallax depth: blurred enlarged copy drifts behind, sharp original
     in front — the scientific drawing itself is never warped. */
  x.save();
  try { x.filter = "blur(28px) brightness(.55)"; } catch (e) {}
  const bs = Math.max(W / img.width, H / img.height) * 1.25;
  x.drawImage(img, (W - img.width * bs) / 2 + (ease - .5) * -26,
    (H - img.height * bs) / 2, img.width * bs, img.height * bs);
  x.restore();
  const area = { x: 44, y: 150, w: W - 88, h: 760 };
  x.save();
  x.beginPath();
  if (x.roundRect) x.roundRect(area.x, area.y, area.w, area.h, 36);
  else x.rect(area.x, area.y, area.w, area.h);
  x.clip(); x.fillStyle = "#ffffff"; x.fillRect(area.x, area.y, area.w, area.h);
  const fit = Math.min(area.w / img.width, area.h / img.height);
  const zoom = sc.part ? 1 + .55 * ease : 1 + .06 * ease;
  const dw = img.width * fit * zoom, dh = img.height * fit * zoom;
  const cx = sc.part ? sc.part.x : .5, cy = sc.part ? sc.part.y : .5;
  let dx = area.x + area.w / 2 - cx * dw, dy = area.y + area.h / 2 - cy * dh;
  dx = Math.min(area.x, Math.max(area.x + area.w - dw, dx));
  dy = Math.min(area.y, Math.max(area.y + area.h - dh, dy));
  if (dw <= area.w) dx = area.x + (area.w - dw) / 2;
  if (dh <= area.h) dy = area.y + (area.h - dh) / 2;
  x.drawImage(img, dx, dy, dw, dh);
  if (sc.part) {
    const px = dx + sc.part.x * dw, py = dy + sc.part.y * dh;
    const r = 34 + 10 * Math.sin(local * 6.28);
    x.beginPath(); x.arc(px, py, r, 0, 6.29);
    x.lineWidth = 7; x.strokeStyle = "#e2497f"; x.stroke();
    x.beginPath(); x.arc(px, py, 9, 0, 6.29);
    x.fillStyle = "#e2497f"; x.fill();
    const ay = Math.min(area.y + area.h - 30, py + r + 64);
    x.beginPath(); x.moveTo(px, ay); x.lineTo(px, py + r + 8);
    x.lineWidth = 6; x.strokeStyle = "#2563eb"; x.stroke();
    x.beginPath(); x.moveTo(px - 13, py + r + 24); x.lineTo(px + 13, py + r + 24);
    x.lineTo(px, py + r + 4); x.closePath(); x.fillStyle = "#2563eb"; x.fill();
  }
  x.restore();
  const grad = x.createLinearGradient(0, 0, W, 0);
  grad.addColorStop(0, "#2563eb"); grad.addColorStop(.55, "#7b4ddb");
  grad.addColorStop(1, "#e2497f");
  x.fillStyle = grad; x.fillRect(0, 0, W, 10);
  x.textAlign = "center"; x.textBaseline = "middle";
  x.fillStyle = "#ffffff";
  x.font = "800 44px system-ui, sans-serif";
  explainWrap(x, explainState.title || sc.head, W - 120)
    .forEach((ln, i) => x.fillText(ln, W / 2, 78 + i * 52));
  x.font = "800 52px system-ui, sans-serif";
  explainWrap(x, sc.head, W - 110)
    .forEach((ln, i) => x.fillText(ln, W / 2, 985 + i * 62));
  x.font = "600 38px system-ui, sans-serif"; x.fillStyle = "#dbeafe";
  explainWrap(x, sc.note, W - 120)
    .forEach((ln, i) => x.fillText(ln, W / 2, 1125 + i * 50));
  const totalDur = scenes.reduce((n, x) => n + x.dur, 0);
  x.fillStyle = "rgba(255,255,255,.25)"; x.fillRect(64, 18, W - 128, 8);
  x.fillStyle = grad;
  x.fillRect(64, 18, (W - 128) * Math.min(1, t / totalDur), 8);
  if (idx === scenes.length - 1 && local > .55) {
    const cta = mdzPick("احفظه وشاركه مع من يحتاج إليه",
      "Enregistre-le et partage-le", "Save it and share it");
    x.font = "800 34px system-ui, sans-serif";
    const cw = Math.min(W - 120, x.measureText(cta).width + 64);
    x.fillStyle = grad; x.beginPath();
    if (x.roundRect) x.roundRect(W / 2 - cw / 2, 1168, cw, 68, 34);
    else x.rect(W / 2 - cw / 2, 1168, cw, 68);
    x.fill(); x.fillStyle = "#ffffff"; x.fillText(cta, W / 2, 1203);
  }
}
async function explainMakeVideo() {
  const parts = explainCleanParts(explainState.parts).filter(p => p.name);
  if (!explainState.img || !parts.length || explainState.busy) {
    explainStatus(mdzPick("اكتب اسم جزء واحد على الأقل أولاً.",
      "Écris d’abord le nom d’au moins une partie.",
      "Write at least one part name first."));
    return;
  }
  explainState.busy = true;
  explainStatus(mdzPick("نصنع الفيديو على جهازك…", "Création de la vidéo sur ton appareil…", "Making the video on your device…"));
  try {
    const scenes = [{ head: explainState.title || parts[0].name, note: "", dur: 2.2 },
      ...parts.map(p => ({ head: p.name, note: p.note, part: p, dur: 2.6 })),
      { head: mdzPick("الخلاصة", "Conclusion", "Summary"),
        note: explainState.summary || parts.map(p => p.name).join(" · "), dur: 3.4 }];
    const total = scenes.reduce((n, x) => n + x.dur, 0), W = 720, H = 1280;
    const canvas = document.createElement("canvas");
    canvas.width = W; canvas.height = H;
    const x = canvas.getContext("2d");
    explainDrawFrame(x, W, H, 0, scenes);
    const stream = canvas.captureStream(30);
    /* Generated rights-free music: soft pad chords, no audio files. */
    let audioCtx = null;
    try {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      const dest = audioCtx.createMediaStreamDestination();
      const master = audioCtx.createGain(); master.gain.value = .11;
      const lp = audioCtx.createBiquadFilter(); lp.type = "lowpass";
      lp.frequency.value = 620; lp.Q.value = .35;
      master.connect(lp); lp.connect(dest);
      const roots = [220, 196, 261.63, 233.08];
      let musicAt = 0;
      scenes.forEach((sc, i) => {
        const t0 = audioCtx.currentTime + musicAt;
        musicAt += sc.dur;
        [1, 1.189, 1.498].forEach(ratio => {
          const o = audioCtx.createOscillator(), g = audioCtx.createGain();
          o.type = "sine"; o.frequency.value = roots[i % roots.length] * ratio / 2;
          g.gain.setValueAtTime(0, t0);
          g.gain.linearRampToValueAtTime(.42, t0 + .5);
          g.gain.linearRampToValueAtTime(0, t0 + sc.dur);
          o.connect(g); g.connect(master); o.start(t0); o.stop(t0 + sc.dur);
        });
      });
      dest.stream.getAudioTracks().forEach(tr => stream.addTrack(tr));
    } catch (e) { audioCtx = null; }
    const mime = ["video/mp4;codecs=avc1,mp4a.40.2", "video/mp4",
      "video/webm;codecs=vp9,opus", "video/webm"]
      .find(m => window.MediaRecorder && MediaRecorder.isTypeSupported(m)) || "";
    if (!mime) throw new Error("recorder");
    const rec = new MediaRecorder(stream, { mimeType: mime,
      videoBitsPerSecond: 3500000, audioBitsPerSecond: 96000 });
    const chunks = [];
    rec.ondataavailable = e => { if (e.data && e.data.size) chunks.push(e.data); };
    const done = new Promise(resolve => { rec.onstop = resolve; });
    rec.start(250);
    const blend = document.createElement("canvas");
    blend.width = W; blend.height = H;
    const bx = blend.getContext("2d");
    const t0 = performance.now();
    await new Promise(resolve => {
      const tick = () => {
        const t = (performance.now() - t0) / 1000;
        if (t >= total) { explainDrawFrame(x, W, H, total - .01, scenes); resolve(); return; }
        explainDrawFrame(x, W, H, t, scenes);
        if (t >= total - .45) {
          explainDrawFrame(bx, W, H, 0, scenes);
          x.save();
          x.globalAlpha = Math.min(1, (t - (total - .45)) / .45) * .92;
          x.drawImage(blend, 0, 0); x.restore();
        }
        requestAnimationFrame(tick);
      };
      tick();
    });
    rec.stop(); await done;
    if (audioCtx) audioCtx.close().catch(() => {});
    const type = mime.split(";")[0];
    const blob = new Blob(chunks, { type });
    if (!blob.size) throw new Error("empty");
    const url = URL.createObjectURL(blob);
    const name = "madindz-explain." + (type.includes("mp4") ? "mp4" : "webm");
    const shown = publishResult(blob, name, type, url, "explainCard");
    explainStatus(mdzPick("الفيديو جاهز. نزّله أو شاركه.",
      "La vidéo est prête. Télécharge-la ou partage-la.",
      "Your video is ready. Download or share it."));
    if (shown) $("resultActions").scrollIntoView({ behavior: "smooth", block: "center" });
  } catch (e) {
    explainStatus(mdzPick("لم يكتمل الفيديو في هذا المتصفح. جرّب متصفحاً أحدث، وصورتك وأجزاؤك باقية هنا.",
      "La vidéo n’a pas pu être créée dans ce navigateur. Essaie un navigateur plus récent ; ton image et tes parties restent ici.",
      "The video could not be made in this browser. Try a newer browser; your image and parts stay here."));
  } finally { explainState.busy = false; }
}
{ const f = $("explainFile");
  if (f) f.addEventListener("change", async () => {
    const file = f.files && f.files[0]; f.value = "";
    if (!file) return;
    try {
      explainState.img = await createImageBitmap(file);
    } catch (e) {
      explainState.img = await new Promise((resolve, reject) => {
        const im = new Image(), u = URL.createObjectURL(file);
        im.onload = () => resolve(im); im.onerror = reject; im.src = u;
      });
    }
    explainState.parts = []; explainState.title = ""; explainState.summary = "";
    $("explainPreview").hidden = false;
    $("explainAnalyze").hidden = false;
    explainRenderParts(); explainDrawPreview();
    explainStatus(mdzPick("اضغط «افهم الأجزاء» أو أضفها بنفسك.",
      "Touche « Comprendre les parties » ou ajoute-les toi-même.",
      "Tap “Understand the parts” or add them yourself."));
  });
  const prev = $("explainPreview");
  if (prev) prev.addEventListener("click", e => {
    const p = explainState.parts[explainState.focus], b = explainState.box;
    if (!p || !b) return;
    const r = prev.getBoundingClientRect();
    const px = (e.clientX - r.left) * prev.width / r.width;
    const py = (e.clientY - r.top) * prev.height / r.height;
    p.x = Math.max(.03, Math.min(.97, (px - b.ox) / b.w));
    p.y = Math.max(.03, Math.min(.97, (py - b.oy) / b.h));
    explainDrawPreview();
  });
  const an = $("explainAnalyze"); if (an) an.onclick = explainAnalyze;
  const mk = $("explainMake"); if (mk) mk.onclick = explainMakeVideo;
  const add = $("explainAdd");
  if (add) add.onclick = () => {
    if (explainState.parts.length >= 6) return;
    explainState.parts.push({ name: "", x: .5, y: .5, note: "" });
    explainState.focus = explainState.parts.length - 1;
    explainRenderParts(); explainDrawPreview();
  };
}

