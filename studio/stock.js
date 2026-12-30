/* Lazy Studio module: licensed stock images, ready templates,
   live voice meter. Loaded only when options/record/create need it,
   so the first Studio load stays light. */
'use strict';
/* Ready video templates: original MADINDZ scripts in the open CC0
   prompt-library spirit (role + hook + payoff + CTA), never copied
   text and never invented facts. One tap fills a complete script. */
const VIDEO_TEMPLATES = {
  product: { query: "small business shop customer product",
    text: "علاش الزبون يشوف وما يشريش؟ لأن الفائدة ما بانتش من أول ثانية. ورّي النتيجة، قرّب الكاميرا، وقل الثمن بلا لف. الثقة تبيع قبل المنتج" },
  lesson: { query: "student studying books library",
    text: "اشرح الدرس في ثلاث خطوات برك. ابدأ بالمثال الساهل، زيد القاعدة، وخلّي تمرين صغير في الأخير. هكذا المعلومة تثبت وما تتنساش" },
  travel: { query: "Algeria city sea mountains travel",
    text: "بلاصة في الجزائر تستاهل تتشاف بعينيك. البحر قدامك، الجبل وراك، والهواء يبدّل المزاج. احفظ الفيديو وخطط لرحلتك الجاية" },
  food: { query: "traditional food cooking kitchen",
    text: "سر الأكلة ماشي في كثرة المقادير. السر في الترتيب والصبر على النار. شم الريحة، ذوق، وعدّل الملح في الأخير. النتيجة تفرح الدار كاملة" },
  sport: { query: "healthy lifestyle exercise outdoors",
    text: "ما تحتاجش ساعة باش تبدأ. عشر دقائق حركة كل يوم خير من نية كبيرة ما تتنفذش. ابدأ خفيف، كمّل ثابت، وخلي جسمك يشكرك" },
  tech: { query: "person smartphone technology city",
    text: "هاتفك يقدر يربحك الوقت إذا عرفت تستعمله. نظم ملفاتك، فعّل النسخ الاحتياطي، واقفل حساباتك بخطوتين. دقيقة ضبط توفر عليك مشاكل كثيرة" },
  money: { query: "money savings planning desk",
    text: "الشهرية تروح لأنها ما تقسمتش من الأول. خلّي للكراء والأكل والنقل، وادخر مبلغ صغير قبل ما تصرف. النظام الصغير يصنع راحة كبيرة" },
  nature: { query: "nature river sunlight landscape",
    text: "أحياناً الحل ماشي تزيد السرعة. الحل توقف، تتنفس، وتشوف الطريق بوضوح. الهدوء ماشي ضعف، الهدوء قوة ترجعك لروحك" },
};
function videoTemplate(key){
  return Object.prototype.hasOwnProperty.call(VIDEO_TEMPLATES, key)
    ? VIDEO_TEMPLATES[key] : null;
}
/* Licensed stock visuals: fetched only on tap/create, never while
   typing. Failure keeps the drawn video exactly as before. */
function stockStatus(msg){ const el = $("stockStatus");
  if (el) el.textContent = msg; }
function stockClear(say){
  stockState.key = ""; stockState.images = []; stockState.credits = [];
  stockState.buffers = []; stockState.madeWith = "";
  for (const b of stockState.bitmaps) { try { b.close(); } catch (e) {} }
  stockState.bitmaps = [];
  if (say) stockStatus(mdzPick(
    "الصور المرخصة طافية، الفيديو المرسوم يكمل عادي.",
    "Images licenciées désactivées, vidéo dessinée normale.",
    "Licensed images off, drawn video continues as usual."));
}
async function stockTurnstileToken(){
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
    let done = false;
    const finish = t => { if (!done) { done = true; resolve(t || ""); } };
    try {
      const id = turnstile.render("#stockTs", {
        sitekey: "0x4AAAAAAGzCIG4gfYKCul8Q", size: "flexible",
        language: MDZ_LANG, action: "madindz", execution: "execute",
        appearance: "interaction-only", retry: "never",
        callback: finish, "error-callback": () => finish(""),
        "expired-callback": () => finish(""),
        "timeout-callback": () => finish("") });
      turnstile.execute(id); setTimeout(() => finish(""), 60000);
    } catch (e) { finish(""); }
  });
}
function stockDataBlob(img){
  const bin = atob(img.data), bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return { bytes, blob: new Blob([bytes], { type: img.mime }) };
}
async function stockEnsure(scenes, prompt){
  if (!stockState.enabled) return false;
  const key = (stockState.query || "") + "|" + prompt + "|" +
    scenes.join("|");
  if (stockState.key === key && stockState.bitmaps.length) return true;
  if (stockState.busy) return false;
  stockState.busy = true;
  stockStatus(mdzPick(
    "نجيب صور حقيقية مرخصة…",
    "Recherche d’images réelles licenciées…",
    "Fetching licensed real images…"));
  try {
    const token = await stockTurnstileToken();
    const r = await fetch("https://madindz.eu.org/api/stock-images", {
      method: "POST", headers: { "content-type": "application/json" },
      body: JSON.stringify({ query: stockState.query || prompt,
        scenes, turnstile: token }) });
    const d = await r.json().catch(() => null);
    if (!r.ok || !d || !d.ok || !Array.isArray(d.images) || !d.images.length)
      throw new Error("stock");
    stockClear(false);
    stockState.images = d.images;
    stockState.madeWith = d.madeWith || "";
    stockState.credits = d.images.map(stockCreditLine);
    for (const img of d.images) {
      const { bytes, blob } = stockDataBlob(img);
      stockState.buffers.push({ buf: bytes.buffer, mime: img.mime });
      stockState.bitmaps.push(await createImageBitmap(blob));
    }
    stockState.key = key;
    stockStatus(mdzPick(
      "صور مرخصة واجدة ✓ المصدر والترخيص يظهران في الفيديو والوصف.",
      "Images licenciées prêtes ✓ source et licence affichées.",
      "Licensed images ready ✓ source and licence shown."));
    textPreviewDraw();
    return true;
  } catch (e) {
    stockClear(false);
    stockStatus(mdzPick(
      "الصور المرخصة ما وصلتش درك، الفيديو المرسوم يكمل عادي.",
      "Images licenciées indisponibles, vidéo dessinée normale.",
      "Licensed images unavailable, drawn video continues."));
    return false;
  } finally { stockState.busy = false; }
}
if ($("stockBtn")) $("stockBtn").onclick = async () => {
  stockState.enabled = !stockState.enabled;
  $("stockBtn").setAttribute("aria-pressed", String(stockState.enabled));
  $("stockBtn").classList.toggle("selected", stockState.enabled);
  if (!stockState.enabled) { stockClear(true); textPreviewDraw(); return; }
  const prompt = $("textPrompt").value.trim();
  if (!prompt) { stockStatus(mdzPick(
    "اكتب جملة، والصور المرخصة تجي مع إنشاء الفيديو.",
    "Écris une phrase, les images viendront à la création.",
    "Write a sentence; images will come at creation.")); return; }
  const style = textState.style === "auto"
    ? textStyleFromPrompt(prompt) : textState.style;
  await stockEnsure(currentScenes(prompt, style), prompt);
};
document.querySelectorAll("[data-template]").forEach(b => b.onclick = () => {
  const t = videoTemplate(b.dataset.template);
  if (!t) return;
  const promptEl = $("textPrompt");
  promptEl.value = t.text;
  document.querySelectorAll("[data-template]").forEach(o => {
    const on = o === b;
    o.classList.toggle("selected", on);
    o.setAttribute("aria-pressed", String(on));
  });
  promptEl.dispatchEvent(new Event("input", { bubbles: true }));
  stockState.query = t.query;
  stockStatus(mdzPick(
    "القالب واجد، بدّل فيه كما تحب وسجّل صوتك أو اصنع مباشرة.",
    "Modèle prêt, modifie-le puis enregistre ou crée.",
    "Template ready; edit it, record your voice or create now."));
  promptEl.scrollIntoView({ block: "center", behavior: "smooth" });
});

function meterStart(){
  const meter = $("voiceMeter"), fill = $("voiceMeterFill");
  if (!meter || !fill || !voiceState.stream) return;
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    voiceState.meterCtx = new AC();
    const src = voiceState.meterCtx.createMediaStreamSource(voiceState.stream);
    voiceState.analyser = voiceState.meterCtx.createAnalyser();
    voiceState.analyser.fftSize = 2048;
    src.connect(voiceState.analyser); /* analyser only, no speaker feedback */
    meter.hidden = false;
    const data = new Float32Array(voiceState.analyser.fftSize);
    const tick = () => {
      if (!voiceState.recording || !voiceState.analyser) return;
      voiceState.analyser.getFloatTimeDomainData(data);
      let sum = 0, peak = 0;
      for (const v of data) { sum += v * v; peak = Math.max(peak, Math.abs(v)); }
      const rms = Math.sqrt(sum / data.length);
      const db = 20 * Math.log10(Math.max(rms, 1e-6));
      const pct = Math.max(2, Math.min(100, (db + 50) / 50 * 100));
      fill.style.width = pct.toFixed(0) + "%";
      const state = voiceLevelState(db, peak);
      meter.dataset.level = state;
      voiceState.levelText = state === "clip"
        ? mdzPick("الصوت عالٍ بزاف، بعّد شوية", "Trop fort, éloigne-toi", "Too loud, move back")
        : state === "loud"
        ? mdzPick("الصوت قوي، بعّد قليلاً", "Voix forte, recule un peu", "Strong voice, move back a little")
        : state === "quiet"
        ? mdzPick("الصوت خفيف، قرّب من الميكرو", "Voix faible, rapproche-toi", "Quiet voice, move closer")
        : mdzPick("مستوى الصوت ممتاز", "Niveau de voix excellent", "Voice level excellent");
      voiceState.meterRaf = requestAnimationFrame(tick);
    };
    tick();
  } catch (e) { meter.hidden = true; }
}
function meterStop(){
  cancelAnimationFrame(voiceState.meterRaf);
  voiceState.analyser = null; voiceState.levelText = "";
  const meter = $("voiceMeter"); if (meter) meter.hidden = true;
  if (voiceState.meterCtx) {
    try { voiceState.meterCtx.close(); } catch (e) {}
    voiceState.meterCtx = null;
  }
}

function enhanceVoicePCM(ch, sr){
  if (!ch || !ch.length) return new Float32Array(0);
  /* Pro voice chain, on device: 75Hz high-pass, soft noise gate from
     the measured room floor, gentle presence, envelope compressor
     (fast attack, slow release), loudness makeup to about -16dBFS
     RMS with a -1dB peak ceiling. Pitch and speed never change. */
  const n = ch.length, hp = new Float32Array(n);
  const rc = 1 / (2 * Math.PI * 75), dt = 1 / sr, alpha = rc / (rc + dt);
  let y = 0, prev = 0, lp = 0;
  for (let i = 0; i < n; i++) {
    y = alpha * (y + ch[i] - prev); prev = ch[i];
    lp += .16 * (y - lp); /* presence shelf approximation */
    hp[i] = y + .16 * (y - lp);
  }
  const win = Math.max(1, Math.floor(sr * .02)), blocks = [];
  for (let b = 0; b < n; b += win) {
    let sum = 0; const e = Math.min(n, b + win);
    for (let i = b; i < e; i++) sum += hp[i] * hp[i];
    blocks.push(Math.sqrt(sum / Math.max(1, e - b)));
  }
  const sorted = [...blocks].sort((a, b) => a - b);
  const floor = sorted[Math.floor(sorted.length * .2)] || 0;
  const speechRef = sorted[Math.floor(sorted.length * .75)] || floor;
  const gateThr = Math.min(Math.max(.0035, floor * 2.1),
    Math.max(.002, speechRef * .55));
  const out = new Float32Array(n);
  let gate = 0, env = 0;
  const gateAtk = 1 - Math.exp(-1 / (sr * .004));
  const gateRel = 1 - Math.exp(-1 / (sr * .12));
  const compAtk = 1 - Math.exp(-1 / (sr * .003));
  const compRel = 1 - Math.exp(-1 / (sr * .18));
  let activeSum = 0, activeN = 0, peak = 0;
  for (let i = 0; i < n; i++) {
    const a = Math.abs(hp[i]);
    const gTarget = a > gateThr ? 1 : Math.max(.06, a / gateThr * .25);
    gate += (gTarget - gate) * (gTarget > gate ? gateAtk : gateRel);
    let v = hp[i] * gate;
    env += (Math.abs(v) - env) * (Math.abs(v) > env ? compAtk : compRel);
    const thr = .14;
    const comp = env > thr ? Math.pow(thr / env, 1 - 1 / 3) : 1;
    v *= comp;
    out[i] = v; peak = Math.max(peak, Math.abs(v));
    if (gate > .5) { activeSum += v * v; activeN++; }
  }
  const rms = activeN ? Math.sqrt(activeSum / activeN) : 0;
  const gain = Math.max(.5, Math.min(14,
    rms ? .17 / rms : 1, peak ? .89 / peak : 14));
  for (let i = 0; i < n; i++) {
    const v = out[i] * gain;
    out[i] = Math.abs(v) <= .89 ? v
      : Math.sign(v) * (.89 + Math.min(.06, (Math.abs(v) - .89) * .25));
  }
  return out;
}
function voiceLevelState(db, peak){
  if (peak >= .98) return "clip";
  if (db < -42) return "quiet";
  if (db > -9) return "loud";
  return "good";
}

async function decodeVoiceBlob(blob, keepRate){
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) throw new Error("audio-context-missing");
  const ctx = keepRate ? new AC() : new AC({ sampleRate: 44100 });
  try {
    const buf = await ctx.decodeAudioData(await blob.arrayBuffer());
    const sr = buf.sampleRate, n = buf.length;
    const mono = new Float32Array(n);
    for (let c = 0; c < buf.numberOfChannels; c++) {
      const d = buf.getChannelData(c);
      for (let i = 0; i < n; i++) mono[i] += d[i] / buf.numberOfChannels;
    }
    if (keepRate || sr === 44100) return { sr, ch: mono };
    const out = new Float32Array(Math.floor(n * 44100 / sr));
    for (let i = 0; i < out.length; i++) {
      const x = i * sr / 44100, j = Math.floor(x), f = x - j;
      out[i] = (mono[j] || 0) * (1 - f) + (mono[j + 1] || 0) * f;
    }
    return { sr: 44100, ch: out };
  } finally { try { ctx.close(); } catch (e) {} }
}
async function finishVoice(){
  const blob = new Blob(voiceState.chunks,
    { type: voiceState.recorder && voiceState.recorder.mimeType || "audio/webm" });
  voiceState.chunks = [];
  try {
    const dec = await decodeVoiceBlob(blob);
    const capped = capVoicePCM(dec.ch, dec.sr, VOICE_MAX_SEC);
    const trimmed = trimSilencePCM(capped, dec.sr);
    if (trimmed.length < dec.sr * .3) throw new Error("voice-too-quiet");
    voiceState.pcm = enhanceVoicePCM(trimmed, dec.sr);
    voiceState.sr = dec.sr;
    if (voiceState.url) URL.revokeObjectURL(voiceState.url);
    voiceState.url = URL.createObjectURL(new Blob(
      [pcmToWAV(dec.sr, voiceState.pcm)], { type: "audio/wav" }));
    const secs = Math.max(1, Math.round(voiceState.pcm.length / dec.sr));
    voiceStatus(mdzPick(
      "صوتك واجد ✓ " + secs + " ثوانٍ، تنظيف احترافي وتوازن مستوى على جهازك. الموسيقى تنقص كي تهدر.",
      "Voix prête ✓ " + secs + " s, nettoyée sur ton appareil.",
      "Voice ready ✓ " + secs + "s, cleaned on your device."));
  } catch (e) {
    voiceState.pcm = null;
    voiceStatus(mdzPick(
      "ما تسمعش صوت واضح، عاود قرّب من الميكرو. الفيديو يكمل بالموسيقى المولّدة.",
      "Voix pas claire, réessaie près du micro. Musique générée quand même.",
      "Voice not clear, retry near the mic. Music still works."));
  }
  voiceUi();
}

async function startVoice(){
  if (voiceState.recording) return;
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia ||
      !window.MediaRecorder) {
    voiceStatus(mdzPick(
      "التسجيل ما يخدمش في هذا المتصفح. الفيديو يكمل بالموسيقى المولّدة، ولا جرّب Chrome.",
      "Enregistrement indisponible ici. Musique générée quand même.",
      "Recording unavailable here. Generated music still works."));
    return;
  }
  try {
    /* Pro capture: 48kHz mono, echo/noise cleanup on, browser AGC
       off (it pumps); our measured loudness chain does the gain. */
    voiceState.stream = await navigator.mediaDevices.getUserMedia({
      audio: { echoCancellation: { ideal: true },
        noiseSuppression: { ideal: true },
        autoGainControl: { ideal: false },
        channelCount: { ideal: 1 }, sampleRate: { ideal: 48000 },
        sampleSize: { ideal: 16 } } });
  } catch (e) {
    voiceStatus(mdzPick(
      "ما عطيتش إذن الميكروفون، معليش. الفيديو يكمل بالموسيقى المولّدة برك.",
      "Micro refusé, pas grave. Musique générée seulement.",
      "Mic permission denied, no problem. Generated music only."));
    return;
  }
  voiceState.chunks = [];
  const mime = ["audio/webm;codecs=opus", "audio/webm", "audio/mp4"]
    .find(m => { try { return MediaRecorder.isTypeSupported(m); }
      catch (e) { return false; } });
  voiceState.recorder = new MediaRecorder(voiceState.stream,
    mime ? { mimeType: mime, audioBitsPerSecond: 128000 }
      : { audioBitsPerSecond: 128000 });
  meterStart();
  voiceState.recorder.ondataavailable = e => {
    if (e.data && e.data.size) voiceState.chunks.push(e.data);
  };
  voiceState.recorder.onstop = () => {
    voiceState.recording = false;
    meterStop();
    clearInterval(voiceState.timer);
    if (voiceState.stream)
      voiceState.stream.getTracks().forEach(t => t.stop());
    voiceState.stream = null;
    finishVoice();
  };
  voiceState.recording = true;
  voiceState.started = Date.now();
  voiceState.recorder.start(250);
  voiceUi();
  const tick = () => {
    const s = Math.floor((Date.now() - voiceState.started) / 1000);
    voiceStatus(mdzPick("راني نسجّل… " + s + " / " + VOICE_MAX_SEC +
      " ثوانٍ. " + (voiceState.levelText || "صوتك يبقى في جهازك، ما يترفعش."),
      "Enregistrement… " + s + " / " + VOICE_MAX_SEC + " s.",
      "Recording… " + s + " / " + VOICE_MAX_SEC + "s."));
    if (s >= VOICE_MAX_SEC) stopVoice();
  };
  tick();
  voiceState.timer = setInterval(tick, 500);
}
function stopVoice(){
  if (voiceState.recorder && voiceState.recording)
    try { voiceState.recorder.stop(); } catch (e) {}
}

window.MDZ_STOCK={ensure:stockEnsure,clear:stockClear,meterStart,meterStop,videoTemplate,VIDEO_TEMPLATES,startVoice,stopVoice};
