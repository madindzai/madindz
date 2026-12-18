"use strict";
const $ = id => document.getElementById(id);
const logEl = $("log"), statusEl = $("status"), bar = $("bar"), prog = $("prog");
let file = null, files = [], meta = {duration:0, width:0, height:0};
let ffmpeg = null, loading = null, running = false, cancelled = false;
let previewUrl = null, outUrl = null, ramWarnAck = false, logBuffer = [];
/*env-start*/
/* Pure environment logic (unit-tested): in-app browser detection, Safari/iOS,
   and a device-capability tier from deviceMemory + hardwareConcurrency.
   Goal: guide, never block — normal Chrome path is unchanged. */
function detectInApp(ua){
  ua = String(ua || "");
  if (/FBAN|FBAV|FB_IAB|FBIOS|FB4A/i.test(ua)) return "Facebook";
  if (/Instagram/i.test(ua)) return "Instagram";
  if (/musical_ly|TikTok|BytedanceWebview/i.test(ua)) return "TikTok";
  if (/Telegram/i.test(ua)) return "Telegram";
  if (/WhatsApp/i.test(ua)) return "WhatsApp";
  return "";
}
function detectIOS(ua){
  return /iPhone|iPad|iPod/i.test(ua || "") ||
    (/Macintosh/i.test(ua || "") && typeof navigator !== "undefined" && navigator.maxTouchPoints > 1);
}
function deviceTier(o){
  const mem = o.deviceMemory || 0;          /* GB, Chrome-only, capped at 8 */
  const cores = o.cores || 0;
  if (o.mobile) {
    if ((mem && mem <= 2) || (cores && cores <= 4)) return {name:"low", softMB:60, hardMB:150};
    if ((mem && mem <= 4) || !mem) return {name:"mid", softMB:150, hardMB:200};
    return {name:"high", softMB:150, hardMB:300};
  }
  if (mem && mem <= 4) return {name:"desktop-low", softMB:200, hardMB:300};
  return {name:"desktop", softMB:300, hardMB:500};
}
function isHeavyOp(text){
  return /عكس|reverse|دمج|merge|صمت|silence|ترجمة|فرغ|فرّغ|محاضرة|بلا وجه|ضبابية|blur|قالب|tiktok|shorts|youtube|مربع|square/i
    .test(String(text || ""));
}
/*env-end*/
const UA = navigator.userAgent || "";
const IN_APP = detectInApp(UA);
const IS_IOS = detectIOS(UA);
const IS_MOBILE = (navigator.userAgentData && navigator.userAgentData.mobile) || /Android|iPhone|iPad|Mobile/i.test(UA);
const TIER = deviceTier({mobile: IS_MOBILE, deviceMemory: navigator.deviceMemory || 0,
                         cores: navigator.hardwareConcurrency || 0});
const MAX_BYTES = TIER.hardMB * 1048576;        /* dynamic hard cap by device */
const MOBILE_SOFT_BYTES = TIER.softMB * 1048576; /* warn + confirm above this */
const MEDIA_EXT = ["mp4","mov","mkv","webm","avi","m4v","3gp","mpg","mpeg","ts","wmv","flv","mp3","wav","m4a","aac","ogg","opus","flac"];
function fileExt(f){
  const m = /\.([a-z0-9]{2,5})$/i.exec(f.name || "");
  const ext = m ? m[1].toLowerCase() : "";
  if (MEDIA_EXT.includes(ext)) return ext;
  const sub = ((f.type || "").split("/")[1] || "").toLowerCase().replace("x-matroska","mkv").replace("quicktime","mov").replace("mpeg","mp3");
  return MEDIA_EXT.includes(sub) ? sub : "mp4";
}
function applyTheme(t){
  const theme = t === "light" ? "light" : "dark";
  document.documentElement.dataset.theme = theme;
  try { localStorage.setItem("madindz-theme", theme); } catch (e) {}
  $("backBtn").href = "https://madindz.eu.org/?theme=" + theme;
  $("themeBtn").textContent = theme === "light" ? "المظهر الداكن" : "المظهر الفاتح";
  $("themeColor").content = theme === "light" ? "#e9f0fb" : "#081426";
}
applyTheme(document.documentElement.dataset.theme);
/* In-app browsers (Facebook/TikTok/…) limit downloads, workers and RAM.
   Gentle Darija guidance + copy link + Android Chrome intent; the studio
   stays fully usable here — never a hard block. iOS single-thread note too. */
(function envGuide(){
  const isolated = window.crossOriginIsolated && typeof SharedArrayBuffer !== "undefined";
  const show = (title, sub, chrome) => {
    $("envBannerTitle").textContent = title;
    $("envBannerSub").textContent = sub;
    $("envOpenChrome").hidden = !chrome;
    $("envBanner").hidden = false;
  };
  if (IN_APP) {
    const android = /Android/i.test(UA);
    if (android) {
      const bare = location.href.replace(/^https?:\/\//, "");
      $("envOpenChrome").href = "intent://" + bare +
        "#Intent;scheme=https;package=com.android.chrome;S.browser_fallback_url=" +
        encodeURIComponent(location.href) + ";end";
    }
    show("راك داخل متصفح " + IN_APP + " الداخلي",
      "المعالجة تقدر تثقل ولا التحميل يتعطل هنا. الأحسن تفتح الرابط في " +
      (IS_IOS ? "Safari ولا Chrome من قائمة المشاركة" : "Chrome") +
      " — ولا كمّل هنا، الأستوديو يخدم عادي.",
      android);
  } else if (IS_IOS && !isolated) {
    show("متصفحك يخدم بمحرك خفيف",
      "Safari ما يدعمش تعدد الخيوط هنا، المعالجة تخدم عادي بصح أبطأ شوية. جرّب مقاطع قصيرة لنتيجة أسرع.",
      false);
  } else if (TIER.name === "low") {
    show("جهازك خفيف، نعاونوك",
      "المعالجة في ذاكرة المتصفح: الأحسن مقاطع تحت " + TIER.softMB +
      " ميغا. القص والضغط والتصغير يخففو بزاف قبل العمليات الثقيلة.",
      false);
  }
  $("envDismiss").onclick = () => { $("envBanner").hidden = true; };
  $("envCopyLink").onclick = async () => {
    try { await navigator.clipboard.writeText(location.href); }
    catch (e) {
      const t = document.createElement("textarea");
      t.value = location.href; document.body.appendChild(t);
      t.select(); try { document.execCommand("copy"); } catch (e2) {}
      t.remove();
    }
    $("envCopyLink").textContent = "تنسخ ✓ الصقو في Chrome";
  };
  $("ramNote").textContent = "حد ذاكرة جهازك (RAM): الأحسن تحت " + TIER.softMB +
    " ميغا، والحد الأقصى " + TIER.hardMB + " ميغا. فوق الأحسن يجيك تنبيه قبل البدء، والقص ولا التصغير يخففو المعالجة.";
  log("env: inApp=" + (IN_APP || "no") + " ios=" + IS_IOS + " mobile=" + !!IS_MOBILE +
      " tier=" + TIER.name + " soft=" + TIER.softMB + "MB hard=" + TIER.hardMB + "MB" +
      " isolated=" + !!isolated);
})();
$("themeBtn").onclick = () => applyTheme(document.documentElement.dataset.theme === "light" ? "dark" : "light");
const preParams = new URLSearchParams(location.search);
const preCmd = preParams.get("cmd");
if (preCmd) {
  $("cmd").value = preCmd.slice(0, 200);
  /* Direct link from the assistant (قص/ضغط/صوت…): visually select the
     matching tool and highlight step 2, without overwriting the command
     or scrolling — user just picks the video and presses «نفّذ». */
  const tool = /استخرج|استخراج|الصوت|mp3|audio/i.test(preCmd) ? "audio"
    : /ضغط|compress/i.test(preCmd) ? "compress"
    : /قص|trim|cut/i.test(preCmd) ? "trim"
    : /ترجمة|caption|subtitle/i.test(preCmd) ? "captions" : "";
  const b = tool && document.querySelector('[data-tool="' + tool + '"]');
  if (b) { b.classList.add("selected"); b.setAttribute("aria-pressed", "true"); }
  $("step2").classList.add("highlight");
}
/* Smart direct link from the assistant: ?captions= / ?subtitle= (plain or
   timed text) or ?segments= / ?srt= (timed segments: JSON, SRT, or
   [start-end] lines). The hash form (#captions=…) works too, so long text
   never reaches any server. Prefill + banner + step 2 highlighted; the user
   only picks the video and presses «نفّذ». */
let assistantCaption = false;
const hashParams = (() => {
  try { return new URLSearchParams(location.hash.replace(/^#/, "")); }
  catch (e) { return new URLSearchParams(); }
})();
const getPreParam = names => {
  for (const n of names) {
    const v = preParams.get(n) || hashParams.get(n);
    if (v && v.trim()) return v;
  }
  return "";
};
const preCaptionRaw =
  getPreParam(["segments", "segment", "segs", "timed", "srt"]) ||
  getPreParam(["captions", "caption", "subtitle", "subtitles", "subs"]);
if (preCaptionRaw) {
  const norm = normalizeCaptionInput(preCaptionRaw);
  if (norm.text) {
    assistantCaption = true;
    $("captionText").value = norm.text.slice(0, 12000);
    if (!$("cmd").value) $("cmd").value = "ترجمة على الفيديو";
    $("captionBox").open = true;
    $("step2").classList.add("highlight");
    if ($("cmd").value === "ترجمة على الفيديو") selectCaptionsTool();
    $("assistantBannerSub").textContent = norm.timed
      ? norm.count + " مقطع موقّت جاهز في الخطوة 2، والنص يقدر يتعدّل قبل التنفيذ."
      : "النص جاهز في الخطوة 2، ويقدر يتعدّل قبل التنفيذ.";
    /* Visual confirmation: first two lines right in the banner, so the
       user sees the caption arrived without scrolling to step 2. Timing
       brackets are stripped for display only; the box keeps them. */
    const previewLines = norm.text.split(/\r?\n/)
      .map(l => l.replace(/^\s*\[\d+(?:\.\d+)?-\d+(?:\.\d+)?\]\s*/, "").trim())
      .filter(Boolean).slice(0, 2);
    if (previewLines.length) {
      const pv = $("assistantBannerPreview");
      pv.textContent = "";
      previewLines.forEach(l => {
        const d = document.createElement("div");
        d.textContent = "«" + (l.length > 90 ? l.slice(0, 90) + "…" : l) + "»";
        pv.appendChild(d);
      });
      pv.hidden = false;
    }
    $("assistantBanner").hidden = false;
  }
}
/* «عاين النص»: smooth-scroll from the banner to the caption box in
   step 2, open it, flash it, and focus the textarea. */
$("assistantPreviewBtn").onclick = () => {
  if (videoMode === "story") setVideoMode("video", true);
  const box = $("captionBox");
  box.open = true;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  box.scrollIntoView({behavior: reduce ? "auto" : "smooth", block: "center"});
  box.classList.remove("flash");
  void box.offsetWidth;
  box.classList.add("flash");
  setTimeout(() => { try { $("captionText").focus({preventScroll: true}); } catch (e) {} },
             reduce ? 0 : 550);
};
const preWf = {lecture:"محاضرة ملخص مراجعة 9:16", faceless:"محتوى بلا وجه",
               capfr:"ترجمة فرنسية محروقة", capen:"ترجمة انجليزية محروقة",
               autocap:"فرغ واحرق الترجمة", automontage:"مونتاج آلي"}[preParams.get("wf") || ""];
if (preWf) {
  $("cmd").value = preWf; $("captionBox").open = true;
  const capBtn = document.querySelector('[data-tool="captions"]');
  if (capBtn) { capBtn.classList.remove("selected"); capBtn.setAttribute("aria-pressed", "false"); }
}
function log(m){
  logEl.textContent += "\n" + m;
  if (logEl.textContent.length > 20000) logEl.textContent = logEl.textContent.slice(-12000);
  logEl.scrollTop = logEl.scrollHeight;
}
function status(m){ statusEl.innerHTML = "<small></small>"; statusEl.firstChild.textContent = m; }
function setBar(p){
  const v = Math.max(0, Math.min(100, Math.round(p || 0)));
  bar.style.width = v + "%"; prog.setAttribute("aria-valuenow", String(v));
}
/* One flow, one status, one progress, one fix button, one result —
   whichever tool the user picked. */
let videoMode = "story";
const resultState = { blob:null, name:"madindz-result.mp4", mime:"video/mp4" };
function setFlowStep(n){
  [1,2,3].forEach(i => {
    const el = $("flowStep"+i); if (!el) return;
    el.classList.toggle("active", i === n);
    el.classList.toggle("done", i < n || n > 3);
    el.querySelector("b").textContent = (i < n || n > 3) ? "✓" : String(i);
  });
}
function showFix(label, fn){
  const b = $("fixBtn"); if (!b) return;
  if (!label) { b.hidden = true; b.onclick = null; return; }
  b.textContent = label; b.hidden = false;
  b.onclick = () => { showFix(null); if (fn) fn(); };
}
function setVideoMode(mode, keepResult){
  if (!["story","video","auto"].includes(mode)) mode = "story";
  videoMode = mode;
  document.querySelectorAll("[data-video-mode]").forEach(b => {
    const on = b.dataset.videoMode === mode;
    b.classList.toggle("selected", on);
    b.setAttribute("aria-pressed", String(on));
  });
  $("storyCard").hidden = mode !== "story";
  $("step1").hidden = mode === "story";
  $("step2").hidden = mode === "story";
  $("step2").classList.toggle("autoOnly", mode === "auto");
  $("autoNote").hidden = mode !== "auto";
  $("step2Title").textContent = mode === "auto" ? "ترجمة اختيارية" : "قول واش تحب بالدارجة";
  if (mode === "auto") { $("cmd").value = "مونتاج آلي"; $("captionBox").open = false; }
  $("flowHint").textContent = mode === "story"
    ? "اختر 3 صور، وبعدها نفّذ من تحت. كل شيء يبقى في جهازك."
    : mode === "auto"
    ? "اختر فيديو، والباقي آلي: حذف صمت وقالب 9:16. الترجمة اختيارية."
    : "اختر فيديو، قول واش تحب بالدارجة ولا اختر أداة، وبعدها نفّذ.";
  $("runCmd").textContent = mode === "story" && storyState && storyState.kind === "ad" ? "اصنع الإعلان" : "نفّذ";
  if (!keepResult) hideResult();
  showFix(null); setBar(0); setFlowStep(1);
  status(mode === "story" ? "اختر 3 صور واضغط «نفّذ» من تحت."
    : mode === "auto" ? "اختر الفيديو واضغط «نفّذ» من تحت."
    : "اختر الفيديو أولاً.");
}
document.querySelectorAll("[data-video-mode]").forEach(b =>
  b.onclick = () => { if (!running) setVideoMode(b.dataset.videoMode); });
function setStep(n){
  [1,2,3].forEach(i => {
    const c = $("step"+i);
    c.classList.toggle("active", i === n);
    c.classList.toggle("done", i < n);
    c.querySelector(".badge").textContent = i < n ? "✓" : String(i);
  });
  setFlowStep(Math.min(n, 4));
}
/* «لخّص/ترجم في المساعد» stay hidden and disabled until a verified
   result exists — they only ever act on that result's text. */
function setAssistantLinks(enabled){
  ["toMainSummary","toMainTranslate"].forEach(id => {
    const el = $(id);
    el.hidden = !enabled;
    el.setAttribute("aria-disabled", enabled ? "false" : "true");
    if (enabled) el.removeAttribute("tabindex");
    else { el.setAttribute("tabindex", "-1"); el.removeAttribute("href"); }
  });
}
function hideResult(){
  /* Step 3 preview stays completely hidden (display:none via [hidden])
     until processing actually finishes — no empty/broken media icons,
     and no stale result from a previous run shown as the new one. */
  $("outCard").hidden = true;
  ["outVideo","outAudio","outImg"].forEach(id => {
    const el = $(id); el.hidden = true; el.removeAttribute("src");
  });
  $("download").removeAttribute("href");
  resultState.blob = null;
  const sh = $("storyShare"); if (sh) sh.hidden = true;
  setAssistantLinks(false);
}
/* Probe before edit: duration/dimensions measured from the media itself,
   never guessed from the file name. */
function probeBlob(blob){
  return new Promise(resolve => {
    const url = URL.createObjectURL(blob);
    const v = document.createElement("video");
    const done = r => { URL.revokeObjectURL(url); resolve(r); };
    const timer = setTimeout(() => done({duration:0, width:0, height:0}), 4000);
    v.preload = "metadata"; v.muted = true;
    v.onloadedmetadata = () => { clearTimeout(timer);
      done({duration: isFinite(v.duration) ? v.duration : 0,
            width: v.videoWidth || 0, height: v.videoHeight || 0}); };
    v.onerror = () => { clearTimeout(timer); done({duration:0, width:0, height:0}); };
    v.src = url;
  });
}

/* Smart video: upload -> automatic analysis -> one-click result.
   Local facts first (duration/resolution/orientation), then 3 small
   frames for vision scenes/title. Failure keeps local suggestions. */
async function videoFramesSheet(f){
  const url = URL.createObjectURL(f);
  try {
    const v = document.createElement("video");
    v.muted = true; v.playsInline = true; v.preload = "auto"; v.src = url;
    await new Promise((res, rej) => {
      v.onloadedmetadata = res; v.onerror = rej;
      setTimeout(rej, 6000);
    });
    const dur = isFinite(v.duration) && v.duration > 0 ? v.duration : 3;
    const c = document.createElement("canvas"); c.width = 1080; c.height = 640;
    const x = c.getContext("2d"); x.fillStyle = "#081426"; x.fillRect(0,0,1080,640);
    for (let i = 0; i < 3; i++) {
      const t = Math.min(dur - 0.05, dur * [0.1, 0.5, 0.9][i]);
      await new Promise(res => {
        const done = () => res();
        v.onseeked = done; setTimeout(done, 2500);
        try { v.currentTime = Math.max(0, t); } catch { done(); }
      });
      x.drawImage(v, i * 360, 0, 360, 640);
    }
    return c.toDataURL("image/jpeg", 0.72);
  } finally { URL.revokeObjectURL(url); }
}
async function analyzeVideoSmart(){
  const card = $("smartCard"), info = $("smartInfo");
  if (!card || !file || files.length !== 1 || !meta.width) {
    if (card) card.hidden = true;
    return;
  }
  card.hidden = false;
  const orient = meta.height > meta.width ? "عمودي 9:16" :
    meta.width > meta.height ? "أفقي" : "مربع";
  const local = meta.duration.toFixed(0) + " ثانية · " + meta.width + "x" +
    meta.height + " · " + orient + " — اختر النتيجة بنقرة:";
  info.textContent = local + " راني نفهم المشاهد…";
  try {
    const image = await videoFramesSheet(file);
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 30000);
    const res = await fetch("https://madindz.eu.org/api/story-vision", {
      method: "POST", headers: {"content-type": "application/json"},
      signal: ctrl.signal,
      body: JSON.stringify({ image, kind: "ad",
        turnstile: await turnstileToken() }) });
    clearTimeout(timer);
    const j = await res.json().catch(() => ({}));
    if (!res.ok || !j.ok || !Array.isArray(j.scenes) || j.scenes.length < 3)
      throw new Error("story-vision " + res.status);
    if (j.title && !$("overlayText").value.trim())
      $("overlayText").value = String(j.title).slice(0, 80);
    if (!$("captionText").value.trim()) {
      const d = meta.duration > 0 ? meta.duration : 9;
      $("captionText").value = j.scenes.slice(0,3).map((s,i) =>
        "[" + (d*i/3).toFixed(1) + "-" + (d*(i+1)/3).toFixed(1) + "] " + s).join("\n");
    }
    info.textContent = local + " فهمت المشاهد ✓ " +
      (j.title ? "«" + j.title + "»" : "");
  } catch (e) {
    log("ERROR smart-video " + String(e && e.message || e));
    info.textContent = local + " التحليل البصري ما كملش، الاقتراحات باقية وتخدم.";
  }
}
document.querySelectorAll("[data-smart]").forEach(btn => {
  btn.onclick = () => {
    const k = btn.dataset.smart;
    document.querySelectorAll("[data-smart]").forEach(b =>
      b.classList.toggle("selected", b === btn));
    if (k === "montage") {
      setVideoMode("auto", true);
      status("مونتاج مختار ✓ اضغط «نفّذ» من تحت.");
    } else {
      if (videoMode === "story") setVideoMode("video", true);
      $("cmd").value = k === "ad" ? "مونتاج آلي"
        : k === "summary" ? "محاضرة ملخص مراجعة 9:16"
        : "فرغ واحرق الترجمة";
      if (k !== "ad") $("captionBox").open = true;
      setFlowStep(3);
      status((k === "ad" ? "إعلان" : k === "summary" ? "ملخص" : "ترجمة") +
        " مختار ✓ اضغط «نفّذ» من تحت.");
    }
    $("step3").scrollIntoView({behavior:"smooth", block:"center"});
  };
});

async function pickFiles(list){
  if (running) return;
  const picked = Array.from(list || []).filter(Boolean).slice(0, 8);
  if (!picked.length) return;
  for (const f of picked) {
    const extOk = MEDIA_EXT.includes((/\.([a-z0-9]{2,5})$/i.exec(f.name || "") || [])[1]?.toLowerCase());
    const typeOk = /^(video|audio)\//.test(f.type || "");
    if (!extOk && !typeOk) { status("«" + f.name + "» ماشي فيديو ولا صوت. اختر ملفات فيديو."); return; }
    if (!f.size) { status("«" + f.name + "» فارغ. اختر ملف آخر."); return; }
  }
  const total = picked.reduce((a, f) => a + f.size, 0);
  if (total > MAX_BYTES) {
    status("وقفنا هنا لحماية متصفحك: المجموع " + (total/1048576).toFixed(0) +
      " ميغا، وحد جهازك " + TIER.hardMB + " ميغا لأن المعالجة تصير في ذاكرة المتصفح (RAM) والملف الأكبر يقدر ينهّرو. قصّ المقطع، صغّرو، ولا اختر ملفاً أصغر.");
    return;
  }
  files = picked; file = picked[0]; ramWarnAck = false;
  hideResult();
  if (previewUrl) URL.revokeObjectURL(previewUrl);
  previewUrl = URL.createObjectURL(file);
  $("preview").src = previewUrl; $("preview").hidden = false;
  meta = await probeBlob(file);
  const dims = meta.width ? " — " + meta.width + "x" + meta.height : "";
  const dur = meta.duration ? " — " + meta.duration.toFixed(1) + " ثانية" : "";
  $("fileInfo").innerHTML = "<small></small>";
  $("fileInfo").firstChild.textContent = file.name + " — " + (file.size/1048576).toFixed(1) + " ميغا" + dims + dur +
    (total > MOBILE_SOFT_BYTES ? " — ⚠️ فوق " + TIER.softMB + " ميغا الموصى بها لجهازك: المعالجة تاكل ذاكرة المتصفح وتقدر تثقل ولا تنهار، الأحسن مقطع أصغر ولا قصّو" :
     total > 200 * 1048576 ? " (كبير، المعالجة تقدر تطوّل)" : "");
  $("fileList").firstChild.textContent = files.length > 1
    ? files.length + " مقاطع للدمج: " + files.map(f => f.name).join(" + ") : "";
  $("step2").classList.remove("highlight");
  /* Caption arrived from the assistant and the video is now picked:
     nothing left but «نفّذ» in step 3. */
  const readyToRun = assistantCaption && files.length === 1 &&
                     !(total > MOBILE_SOFT_BYTES);
  setFlowStep(videoMode === "auto" ? 3 : 2);
  status(total > MOBILE_SOFT_BYTES
    ? "تنبيه ذاكرة: الملف " + (total/1048576).toFixed(0) + " ميغا، فوق " + TIER.softMB + " ميغا الموصى بها لجهازك. تقدر تكمل، بصح المعالجة تقدر تثقل المتصفح — ولا قصّ المقطع ولا صغّرو أولاً."
    : files.length > 1 ? "المقاطع جاهزة، اختر «دمج المقاطع» في الخطوة 2"
    : readyToRun ? "الفيديو والترجمة جاهزين — اضغط «نفّذ» في الخطوة 3"
                          : "الفيديو جاهز، روّح للخطوة 2 وقول واش تحب");
  setStep(readyToRun ? 3 : 2);
  if (files.length === 1 && meta.width) {
    analyzeVideoSmart();
    $("smartCard").scrollIntoView({behavior:"smooth", block:"center"});
  } else {
    $(readyToRun ? "step3" : "step2").scrollIntoView({behavior:"smooth", block:"center"});
  }
}
$("file").addEventListener("change", e => { pickFiles(e.target.files); e.target.value = ""; });
const drop = $("drop");
let dragDepth = 0;
const dropBig = $("dropBig"), dropBigDefault = dropBig.textContent;
drop.addEventListener("dragenter", e => { e.preventDefault(); dragDepth++; drop.classList.add("over"); dropBig.textContent = "طيّح الفيديو هنا 👇"; });
drop.addEventListener("dragover", e => e.preventDefault());
drop.addEventListener("dragleave", () => { if (--dragDepth <= 0) { dragDepth = 0; drop.classList.remove("over"); dropBig.textContent = dropBigDefault; } });
drop.addEventListener("drop", e => {
  e.preventDefault(); dragDepth = 0; drop.classList.remove("over"); dropBig.textContent = dropBigDefault;
  pickFiles(e.dataTransfer.files);
});
/* Dropping outside the frame must not navigate away and lose the work. */
["dragover","drop"].forEach(ev => window.addEventListener(ev, e => e.preventDefault()));
document.addEventListener("paste", e => {
  const f = e.clipboardData && e.clipboardData.files;
  if (f && f.length) pickFiles(f);
});
window.addEventListener("beforeunload", e => { if (running) e.preventDefault(); });
function loadScript(src, integrity){
  return new Promise((resolve, reject) => {
    const el = document.createElement("script");
    el.src = src;
    /* CORS mode: satisfies COEP require-corp even if the CDN ever drops its
       Cross-Origin-Resource-Policy header (jsDelivr sends CORP: cross-origin
       today, verified live). SRI pins the exact pinned-version bytes. */
    el.crossOrigin = "anonymous";
    if (integrity) el.integrity = integrity;
    el.onload = resolve;
    el.onerror = () => reject(new Error("load " + src));
    document.head.appendChild(el);
  });
}
let engineCachedParts = 0, engineTotalParts = 0;
function engineProgress(pct){
  const v = Math.max(0, Math.min(100, Math.round(pct)));
  setBar(v);
  status(engineCachedParts > 0
    ? "جاري تحضير المحرك من ذاكرة جهازك " + v + "%… بلا تحميل جديد"
    : "جاري تحضير المحرك " + v + "%… يتحمّل أول مرة ويتخزن في جهازك، ما تسكّرش الصفحة");
}
/* FFmpeg core (~31MB wasm) cached in Cache API after first load, versioned
   by core version; old mdz-ffmpeg-* caches cleaned. Any Cache API failure
   (in-app browser, quota, private mode) falls back to plain network. */
const ENGINE_CACHE = "mdz-ffmpeg-core-0.12.6-v1";
async function engineCache(){
  if (!("caches" in window)) return null;
  try {
    const keys = await caches.keys();
    await Promise.all(keys.filter(k => k.startsWith("mdz-ffmpeg-") && k !== ENGINE_CACHE)
                          .map(k => caches.delete(k)));
    return await caches.open(ENGINE_CACHE);
  } catch (e) { return null; }
}
async function fetchBlobURL(url, mime, onBytes){
  engineTotalParts++;
  let res = null, cache = await engineCache();
  if (cache) {
    try { res = await cache.match(url); } catch (e) { res = null; }
    if (res) { engineCachedParts++; log("engine cache hit: " + url.split("/").pop()); }
  }
  if (!res) {
    res = await fetch(url);
    if (!res.ok) throw new Error("load " + url);
    if (cache) {
      try { await cache.put(url, res.clone()); log("engine cached: " + url.split("/").pop()); }
      catch (e) { log("engine cache put failed (quota?): " + (e && e.message)); }
    }
  }
  const total = Number(res.headers.get("content-length")) || 0;
  if (!res.body || !res.body.getReader) {
    const buf = await res.arrayBuffer();
    if (onBytes) onBytes(buf.byteLength, total || buf.byteLength);
    return URL.createObjectURL(new Blob([buf], {type: mime}));
  }
  const reader = res.body.getReader(), chunks = [];
  let got = 0;
  for (;;) {
    const {done, value} = await reader.read();
    if (done) break;
    chunks.push(value); got += value.length;
    if (onBytes) onBytes(got, total);
  }
  return URL.createObjectURL(new Blob(chunks, {type: mime}));
}
async function loadFFmpeg(){
  if (ffmpeg) return ffmpeg;
  if (loading) return loading;
  loading = (async () => {
    engineProgress(2);
    const ffBase = "https://cdn.jsdelivr.net/npm/@ffmpeg/ffmpeg@0.12.10/dist/umd";
    await Promise.all([
      loadScript(ffBase + "/ffmpeg.js",
        "sha384-HJcOheArWWImG8iIDY0pbuK4nyRXZYGkzfaCq+ghw2CcjBlDShKWGpC9sTL42Lcu"),
      loadScript("https://cdn.jsdelivr.net/npm/@ffmpeg/util@0.12.1/dist/umd/index.js",
        "sha384-77TSno5UBOIFbP0dHjJN2umKfrf22jDQ8tKw2BfJqKvoJfUsWnmtW6a5LlkDVdNu"),
    ]);
    engineProgress(12);
    if (!window.FFmpegWASM || !window.FFmpegUtil) throw new Error("ffmpeg globals missing");
    const { FFmpeg } = window.FFmpegWASM;
    /* Multi-thread core (@ffmpeg/core-mt + SharedArrayBuffer) when the page
       is cross-origin isolated (COOP same-origin + COEP require-corp are set
       by studio/_worker.js); single-thread core as automatic fallback.
       CRITICAL: without classWorkerURL, @ffmpeg/ffmpeg builds its Worker from
       the cross-origin CDN URL and browsers throw SecurityError — workers
       must be same-origin, so class/core/wasm/worker all go through blob:. */
    const isolated = window.crossOriginIsolated && typeof SharedArrayBuffer !== "undefined";
    const tryCore = async mt => {
      const coreBase = "https://cdn.jsdelivr.net/npm/@ffmpeg/" +
        (mt ? "core-mt" : "core") + "@0.12.6/dist/umd";
      /* Real byte progress: the ~31MB wasm dominates (12% -> 92%). */
      const parts = {};
      const onPart = name => (got, total) => {
        parts[name] = [got, total];
        let g = 0, t = 0;
        for (const k in parts) { g += parts[k][0]; t += parts[k][1]; }
        if (t > 0) engineProgress(12 + 80 * Math.min(1, g / t));
      };
      const jobs = [
        fetchBlobURL(ffBase + "/814.ffmpeg.js", "text/javascript", onPart("worker")),
        fetchBlobURL(coreBase + "/ffmpeg-core.js", "text/javascript", onPart("core")),
        fetchBlobURL(coreBase + "/ffmpeg-core.wasm", "application/wasm", onPart("wasm")),
      ];
      if (mt) jobs.push(fetchBlobURL(coreBase + "/ffmpeg-core.worker.js", "text/javascript", onPart("pthread")));
      const [classWorkerURL, coreURL, wasmURL, workerURL] = await Promise.all(jobs);
      engineProgress(94);
      const ff = new FFmpeg();
      ff.on("log", ({message}) => { logBuffer.push(message); log(message); });
      ff.on("progress", ({progress}) => {
        const v = Math.max(0, Math.min(100, Math.round(progress * 100)));
        setBar(v);
        if (running) status("راني نعالج… " + v + "%");
      });
      await ff.load(mt ? { classWorkerURL, coreURL, wasmURL, workerURL }
                       : { classWorkerURL, coreURL, wasmURL });
      return ff;
    };
    let ff, mode;
    if (isolated) {
      try { ff = await tryCore(true); mode = "multi-thread"; }
      catch (e) {
        log("multi-thread core failed, falling back: " + (e && e.message));
        ff = await tryCore(false); mode = "single-thread (fallback)";
      }
    } else {
      /* Safari/iOS + in-app browsers: no SharedArrayBuffer — single-thread
         core automatically, with a clear Darija note (slower, not broken). */
      log("no SharedArrayBuffer/crossOriginIsolated: single-thread engine");
      status("متصفحك ما يدعمش تعدد الخيوط، نخدم بمحرك خفيف — أبطأ شوية بصح يكمل عادي…");
      ff = await tryCore(false); mode = "single-thread (not isolated)";
    }
    ffmpeg = ff;
    engineProgress(100);
    log("ffmpeg ready: " + mode + ", crossOriginIsolated=" + !!window.crossOriginIsolated +
        ", cores=" + (navigator.hardwareConcurrency || "?"));
    status("المحرك جاهز، راني نعالج…");
    return ffmpeg;
  })().catch(e => { loading = null; ffmpeg = null; throw e; });
  return loading;
}
/*parse-start*/
/* Darija / Arabic / French command builder -> ffmpeg args.
   Returns {args,out,mime} or {error:"…"} — never silently guesses. */
function normalizeCmd(text){
  return (text || "").toLowerCase()
    .replace(/[٠-٩]/g, d => "٠١٢٣٤٥٦٧٨٩".indexOf(d))
    .replace(/[۰-۹]/g, d => "۰۱۲۳۴۵۶۷۸۹".indexOf(d))
    .replace(/[ً-ٰٟـ]/g, "");
}
/*caption-parse-start*/
/* Timed caption lines: "[12.30-15.10] نص" per line (Whisper segments).
   Plain text returns [] and falls back to even distribution. */
function parseTimedCaptions(text){
  const out = [];
  for (const line of String(text || "").split(/\n+/)) {
    const m = /^\s*\[(\d+(?:[.,]\d+)?)\s*-\s*(\d+(?:[.,]\d+)?)\]\s*(.+)$/.exec(line);
    if (!m) continue;
    const start = Number(m[1].replace(",", ".")), end = Number(m[2].replace(",", "."));
    const t = m[3].trim();
    if (t && end > start) out.push({start, end, text:t});
  }
  out.sort((a,b) => a.start - b.start);
  /* Merge neighbours down to 40 overlays max, keeping first start/last end. */
  let segs = out;
  while (segs.length > 40) {
    const merged = [];
    for (let i = 0; i < segs.length; i += 2) {
      const a = segs[i], b = segs[i+1];
      merged.push(b ? {start:a.start, end:b.end, text:a.text + " " + b.text} : a);
    }
    segs = merged;
  }
  return segs;
}
function formatTimedCaptions(segs){
  return (segs || []).map(g =>
    "[" + Number(g.start).toFixed(2) + "-" + Number(g.end).toFixed(2) + "] " + g.text).join("\n");
}
/*caption-parse-end*/
/*srt-start*/
/* SRT + timed-segment helpers (pure, no DOM). All numbers stay western. */
function parseTimeValue(v){
  if (typeof v === "number") return v;
  const s = String(v == null ? "" : v).trim()
    .replace(/[٠-٩]/g, d => "٠١٢٣٤٥٦٧٨٩".indexOf(d))
    .replace(",", ".");
  if (!s) return NaN;
  if (s.includes(":")) return s.split(":").reduce((a, p) => a * 60 + Number(p), 0);
  return Number(s);
}
function parseSRT(text){
  const clean = String(text || "").replace(/^\ufeff/, "").replace(/\r\n?/g, "\n");
  const out = [];
  for (const block of clean.split(/\n{2,}/)) {
    const lines = block.split("\n").map(s => s.trim()).filter(Boolean);
    const ti = lines.findIndex(l => l.includes("-->"));
    if (ti < 0) continue;
    const m = /([\d:.]+[.,]?\d*)\s*-->\s*([\d:.]+[.,]?\d*)/.exec(lines[ti]);
    if (!m) continue;
    const start = parseTimeValue(m[1]), end = parseTimeValue(m[2]);
    const t = lines.slice(ti + 1).join(" ")
      .replace(/<[^>]+>/g, "").replace(/\{\\[^}]+\}/g, "").trim();
    if (t && isFinite(start) && end > start) out.push({start, end, text:t});
  }
  return out.sort((a, b) => a.start - b.start);
}
/* Every [start-end] line, unmerged (export/import keep full granularity;
   parseTimedCaptions above merges to 40 only for the burn step). */
function parseTimedLines(text){
  const out = [];
  for (const line of String(text || "").split(/\n+/)) {
    const m = /^\s*\[(\d+(?:[.,]\d+)?)\s*-\s*(\d+(?:[.,]\d+)?)\]\s*(.+)$/.exec(line);
    if (!m) continue;
    const start = Number(m[1].replace(",", ".")), end = Number(m[2].replace(",", "."));
    const t = m[3].trim();
    if (t && end > start) out.push({start, end, text:t});
  }
  return out.sort((a, b) => a.start - b.start);
}
function timedResult(segs){
  const clean = (segs || []).filter(g =>
    g && g.text && isFinite(g.start) && isFinite(g.end) && g.end > g.start)
    .sort((a, b) => a.start - b.start);
  return clean.length
    ? { text: formatTimedCaptions(clean), count: clean.length, timed: true }
    : null;
}
/* One entry point for assistant params: JSON segments, SRT text,
   [start-end] lines, "start|end|text" lines, or plain caption text. */
function normalizeCaptionInput(rawInput){
  const raw = String(rawInput || "")
    .replace(/[٠-٩]/g, d => "٠١٢٣٤٥٦٧٨٩".indexOf(d)).trim();
  if (!raw) return { text:"", count:0, timed:false };
  if (raw[0] === "[" || raw[0] === "{") {
    try {
      const j = JSON.parse(raw);
      const arr = Array.isArray(j) ? j : (j.segments || j.captions || j.subtitles);
      if (Array.isArray(arr) && arr.length) {
        if (arr.every(x => typeof x === "string"))
          return { text: arr.join("\n"), count: arr.length, timed:false };
        const r = timedResult(arr.map(o => o && {
          start: parseTimeValue(o.start ?? o.from ?? o.begin ?? o.s ?? o.startTime),
          end: parseTimeValue(o.end ?? o.to ?? o.e ?? o.endTime),
          text: String(o.text ?? o.caption ?? o.content ?? o.t ?? "").trim() }));
        if (r) return r;
      }
    } catch (e) { /* not JSON: fall through to the text forms */ }
  }
  if (raw.includes("-->")) {
    const r = timedResult(parseSRT(raw));
    if (r) return r;
  }
  const bracket = parseTimedLines(raw);
  if (bracket.length) return timedResult(bracket);
  const lines = raw.split(/\n+/).map(s => s.trim()).filter(Boolean);
  const piped = [];
  for (const line of lines) {
    const m = /^([\d:.]+)\s*[|;]\s*([\d:.]+)\s*[|;]\s*(.+)$/.exec(line);
    if (m) piped.push({ start: parseTimeValue(m[1]), end: parseTimeValue(m[2]),
                        text: m[3].trim() });
  }
  if (piped.length && piped.length >= Math.ceil(lines.length / 2)) {
    const r = timedResult(piped);
    if (r) return r;
  }
  return { text: raw, count: 0, timed: false };
}
function srtTimestamp(sec){
  const ms = Math.max(0, Math.round((Number(sec) || 0) * 1000));
  const pad = (n, w) => String(n).padStart(w, "0");
  return pad(Math.floor(ms / 3600000), 2) + ":" +
         pad(Math.floor(ms / 60000) % 60, 2) + ":" +
         pad(Math.floor(ms / 1000) % 60, 2) + "," + pad(ms % 1000, 3);
}
/* Caption box -> SRT. Timed lines keep their times; plain text is split
   by line/sentence and spread over the video duration (3s each if the
   duration is not known yet, e.g. no video picked). */
function captionToSRT(text, duration){
  let segs = parseTimedLines(text);
  if (!segs.length) {
    let parts = String(text || "").split(/\n+/).map(s => s.trim()).filter(Boolean);
    if (parts.length <= 1)
      parts = ((parts[0] || "").match(/[^.!؟?]+[.!؟?]?/g) || [])
        .map(s => s.trim()).filter(Boolean);
    const chunked = [];
    for (const p of parts) {
      const words = p.split(/\s+/).filter(Boolean);
      if (words.length <= 10) chunked.push(p);
      else for (let i = 0; i < words.length; i += 10)
        chunked.push(words.slice(i, i + 10).join(" "));
    }
    if (!chunked.length) return "";
    const each = (duration > 0 ? duration : chunked.length * 3) / chunked.length;
    segs = chunked.map((t, i) => ({ start: i * each, end: (i + 1) * each, text: t }));
  }
  return segs.map((g, i) => (i + 1) + "\n" + srtTimestamp(g.start) + " --> " +
    srtTimestamp(Math.max(g.end, g.start + 0.5)) + "\n" + g.text).join("\n\n") + "\n";
}
/*srt-end*/
function selectCaptionsTool(){
  const b = document.querySelector('[data-tool="captions"]');
  if (b) { b.classList.add("selected"); b.setAttribute("aria-pressed", "true"); }
}
$("srtImportBtn").onclick = () => $("srtFile").click();
$("srtFile").addEventListener("change", async e => {
  const f = e.target.files && e.target.files[0];
  e.target.value = "";
  if (!f) return;
  if (f.size > 1048576) { status("ملف SRT كبير بزاف. اختر ملف ترجمة أصغر."); return; }
  try {
    const buf = await f.arrayBuffer();
    let text;
    /* Arabic SRT files are often Windows-1256, not UTF-8. */
    try { text = new TextDecoder("utf-8", {fatal:true}).decode(buf); }
    catch (err) { text = new TextDecoder("windows-1256").decode(buf); }
    const segs = parseSRT(text);
    if (!segs.length) {
      status("ما لقيتش مقاطع موقّتة في هذا الملف. تأكد بلي هو SRT صحيح.");
      return;
    }
    const formatted = formatTimedCaptions(segs);
    $("captionText").value = formatted.slice(0, 12000);
    $("captionBox").open = true;
    if (!$("cmd").value || $("cmd").value === "ترجمة على الفيديو") {
      $("cmd").value = "ترجمة على الفيديو"; selectCaptionsTool();
    }
    const note = formatted.length > 12000 ? " (النص طويل وتقصّ في الصندوق)" : "";
    if (file) {
      $("step2").classList.remove("highlight"); setStep(3);
      status("استوردت " + segs.length + " مقطع من SRT" + note +
             " — اضغط «نفّذ» في الخطوة 3.");
    } else {
      $("step2").classList.add("highlight");
      status("استوردت " + segs.length + " مقطع من SRT" + note +
             " — اختر الفيديو في الخطوة 1 واضغط «نفّذ».");
    }
  } catch (err) {
    status("ما قدرتش نقرا ملف SRT. عاود جرّب ملف آخر.");
  }
});
$("srtExportBtn").onclick = () => {
  const srt = captionToSRT($("captionText").value, meta.duration);
  if (!srt) {
    $("captionBox").open = true;
    status("صندوق الترجمة فارغ. الصق النص ولا استورد SRT أولاً.");
    $("captionText").focus();
    return;
  }
  /* BOM so Windows players read the Arabic as UTF-8. */
  const url = URL.createObjectURL(
    new Blob(["\ufeff" + srt], {type:"text/plain;charset=utf-8"}));
  const a = document.createElement("a");
  const base = file
    ? (file.name.replace(/\.[^.]+$/, "") || "madindz").slice(0, 40) : "madindz";
  a.href = url; a.download = base + "-captions.srt";
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
  const n = parseTimedLines($("captionText").value).length;
  status("ملف SRT جاهز" + (n ? " فيه " + n + " مقطع موقّت" : "") + ".");
};
function timeVal(tok){
  if (tok.includes(":")) return tok.split(":").reduce((a, p) => a * 60 + Number(p), 0);
  return Number(tok.replace(",", "."));
}
function buildCommand(text, input, opts){
  opts = opts || {};
  const t = normalizeCmd(text).trim();
  const mp4 = extra => ({ args:["-i",input].concat(extra,
    ["-c:v","libx264","-preset","veryfast","-pix_fmt","yuv420p","-c:a","aac","-b:a","128k",
     "-movflags","+faststart","out.mp4"]), out:"out.mp4", mime:"video/mp4" });
  const crf = (c, v) => { c.args.splice(c.args.indexOf("-preset") + 2, 0, "-crf", String(v)); return c; };
  if (!t) return { error:"اكتب واش تحب في الخطوة 2، ولا اختر عملية جاهزة." };
  const wantsAudio = /استخرج|استخراج|الصوت|audio|mp3|son\b/.test(t);
  /* --- Montage expansion (checked before trim/audio so words like صوت
         in «توحيد الصوت» are never read as plain extraction) --- */
  if (/دمج|اجمع المقاطع|merge|join/.test(t)) {
    const inputs = opts.inputs || [];
    if (inputs.length < 2)
      return { error:"للدمج اختر زوج مقاطع ولا أكثر في الخطوة 1 (اضغط Ctrl وانت تختار)، وبعدها «دمج المقاطع»." };
    const parts = [], labels = [];
    inputs.forEach((inp, i) => {
      parts.push("[" + i + ":v]scale=1280:720:force_original_aspect_ratio=decrease," +
        "pad=1280:720:(ow-iw)/2:(oh-ih)/2,fps=30,format=yuv420p,setsar=1[v" + i + "]");
      parts.push("[" + i + ":a]aresample=48000[a" + i + "]");
      labels.push("[v" + i + "][a" + i + "]");
    });
    parts.push(labels.join("") + "concat=n=" + inputs.length + ":v=1:a=1[v][a]");
    const args = [];
    inputs.forEach(inp => args.push("-i", inp));
    args.push("-filter_complex", parts.join(";"), "-map", "[v]", "-map", "[a]",
      "-c:v","libx264","-preset","veryfast","-crf","20","-pix_fmt","yuv420p",
      "-c:a","aac","-b:a","128k","-movflags","+faststart","out.mp4");
    return { args, out:"out.mp4", mime:"video/mp4", multi:true };
  }
  if (/مونتاج آلي|مونتاج الي|auto.?montage/.test(t))
    /* Auto-montage in browser: silence cut + 9:16 in one pass. Captions
       stay the autocap flow (timing) or the bridge Footage Raw pipeline. */
    return { silence:true, vertical:true,
             overlay:(opts.captionText && opts.captionText.trim())
               ? {kind:"captions", vertical:true} : null,
             out:"out.mp4", mime:"video/mp4" };
  if (/حذف الصمت|احذف الصمت|الصمت|السكات|silence/.test(t))
    return { silence:true, out:"out.mp4", mime:"video/mp4" };
  if (/فرغ واحرق|فرّغ واحرق|autocap/.test(t))
    return { autocap:{mode:"captions"}, overlay:{kind:"captions"}, out:"out.mp4", mime:"video/mp4" };
  if (/محاضرة|ملخص.*مراجعة|مراجعة.*9|lecture/.test(t))
    return { autocap:{mode:"lecture"}, overlay:{kind:"captions", vertical:true}, out:"out.mp4", mime:"video/mp4" };
  if (/بلا وجه|faceless|تعليق صوتي/.test(t))
    return { autocap:{mode:"faceless"}, overlay:{kind:"captions", vertical:true}, out:"out.mp4", mime:"video/mp4" };
  if (/ترجمة فرنسية|فرنسية محروقة|capfr/.test(t))
    return { autocap:{mode:"translate", to:"fr"}, overlay:{kind:"captions"}, out:"out.mp4", mime:"video/mp4" };
  if (/ترجمة انجليزية|ترجمة إنجليزية|انجليزية محروقة|capen/.test(t))
    return { autocap:{mode:"translate", to:"en"}, overlay:{kind:"captions"}, out:"out.mp4", mime:"video/mp4" };
  if (/ترجمة|كابشن|caption|subtitle|sous-titre/.test(t)) {
    if (!opts.captionText || !opts.captionText.trim())
      return { error:"افتح «نص الترجمة والعنوان» في الخطوة 2 والصق نص الترجمة، وبعدها نفّذ." };
    return { overlay:{kind:"captions"}, out:"out.mp4", mime:"video/mp4" };
  }
  if (/علامة مائية|واترمارك|watermark|شعار/.test(t))
    return { overlay:{kind:"watermark", text:(opts.overlayText || "").trim() || "MADINDZ"},
             out:"out.mp4", mime:"video/mp4" };
  if (/عنوان|title/.test(t)) {
    if (!opts.overlayText || !opts.overlayText.trim())
      return { error:"اكتب العنوان في «نص الترجمة والعنوان» في الخطوة 2، وبعدها نفّذ." };
    return { overlay:{kind:"title", text:opts.overlayText.trim()},
             out:"out.mp4", mime:"video/mp4" };
  }
  if (/توحيد الصوت|تنظيف الصوت|نظف الصوت|ضجيج|loudnorm|normalize/.test(t))
    return crf(mp4(["-af","highpass=f=80,afftdn=nf=-25,loudnorm=I=-14:TP=-1.5:LRA=11"]), 20);
  if (/كتم|بلا صوت|احذف الصوت|mute/.test(t))
    return { args:["-i",input,"-an","-c:v","libx264","-preset","veryfast","-crf","20",
      "-pix_fmt","yuv420p","-movflags","+faststart","out.mp4"],
      out:"out.mp4", mime:"video/mp4" };
  const fadeVf = () => opts.duration > 2
    ? ",fade=t=in:st=0:d=0.5,fade=t=out:st=" + Math.max(0, opts.duration - 0.5).toFixed(2) + ":d=0.5" : "";
  if (/tiktok|تيك\s*توك/.test(t))
    /* TikTok template: 9:16 cover-crop + loudness clean + fades. */
    return crf(mp4(["-vf","scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,setsar=1" + fadeVf(),
      "-af","highpass=f=80,loudnorm=I=-14:TP=-1.5:LRA=11"]), 20);
  if (/خلفية ضبابية|ضبابية|blur/.test(t))
    return { args:["-i",input,"-filter_complex",
      "[0:v]split[a][b];[a]scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,gblur=sigma=40[bg];" +
      "[b]scale=1080:-2[fg];[bg][fg]overlay=(W-w)/2:(H-h)/2,setsar=1[v]",
      "-map","[v]","-map","0:a?","-c:v","libx264","-preset","veryfast","-crf","20",
      "-pix_fmt","yuv420p","-c:a","aac","-b:a","128k","-movflags","+faststart","out.mp4"],
      out:"out.mp4", mime:"video/mp4" };
  if (/يوتيوب|youtube|16\s*[:\/]\s*9/.test(t))
    return crf(mp4(["-vf","scale=1920:1080:force_original_aspect_ratio=decrease,pad=1920:1080:(ow-iw)/2:(oh-ih)/2,setsar=1"]), 20);
  if (/مربع|1\s*[:\/]\s*1|square/.test(t))
    return crf(mp4(["-vf","scale=1080:1080:force_original_aspect_ratio=increase,crop=1080:1080,setsar=1"]), 20);
  if (/سرعة|speed|بطيء|slow/.test(t)) {
    const m = /([\d]+(?:[.,]\d+)?)\s*x/.exec(t);
    let f = m ? Number(m[1].replace(",", ".")) : (/بطيء|slow/.test(t) ? 0.5 : 2);
    if (!(f >= 0.25 && f <= 4)) return { error:"السرعة بين 0.25x و4x، مثلا «سرعة 2x»." };
    return crf(mp4(["-vf","setpts=PTS/" + f, "-af","atempo=" + f]), 20);
  }
  if (/عكس|reverse/.test(t))
    return crf(mp4(["-vf","reverse","-af","areverse"]), 20);
  if (/ابيض واسود|أبيض وأسود|bw|noir/.test(t))
    return crf(mp4(["-vf","hue=s=0,eq=contrast=1.05"]), 20);
  if (/فلتر|الوان|ألوان|filter|vivid/.test(t))
    return crf(mp4(["-vf","eq=saturation=1.35:contrast=1.08:brightness=0.02,unsharp=5:5:0.6"]), 20);
  if (/تلاشي|fade/.test(t)) {
    if (!(opts.duration > 2)) return { error:"التلاشي يحتاج فيديو أطول من ثانيتين." };
    return crf(mp4(["-vf","fade=t=in:st=0:d=0.5,fade=t=out:st=" +
      (opts.duration - 0.5).toFixed(2) + ":d=0.5"]), 20);
  }
  if (/تدوير|دوّر|دور الفيديو|rotate/.test(t))
    return crf(mp4(["-vf","transpose=1"]), 20);
  if (/قلب|مرآة|مراة|flip|mirror/.test(t))
    return crf(mp4(["-vf","hflip"]), 20);
  if (/صورة مصغرة|مصغرة|thumbnail|لقطة/.test(t)) {
    const at = opts.duration > 2 ? (opts.duration / 2).toFixed(2) : "0.5";
    return { args:["-ss",at,"-i",input,"-frames:v","1","-q:v","2","out.jpg"],
             out:"out.jpg", mime:"image/jpeg" };
  }
  /* Shorts vertical 9:16 (1080x1920): scale to cover, center-crop.
     Checked before trim/resize so "9:16" is never read as a time/height;
     an optional trim range in the same command still applies. */
  if (/shorts|شورتس|9\s*[:\/]\s*16|عمودي|ريلز|reels|تيك\s*توك|tiktok/.test(t)) {
    const range = /من\s*([\d]+(?::\d{1,2}){0,2}(?:[.,]\d+)?)\s*(?:ل|إلى|الى|حتى|-|–|—)\s*([\d]+(?::\d{1,2}){0,2}(?:[.,]\d+)?)/.exec(t);
    let seek = [];
    if (range) {
      const a = timeVal(range[1]), b = timeVal(range[2]);
      if (!(b > a)) return { error:"وقت القص ما صحيحش: النهاية لازم تكون بعد البداية، مثلا «قص من 5 ل 20 وحول Shorts»." };
      seek = ["-ss", String(a), "-to", String(b)];
    }
    const c = mp4(["-vf", "scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,setsar=1"]);
    c.args = seek.concat(c.args);
    c.args.splice(c.args.indexOf("-preset") + 2, 0, "-crf", "20");
    return c;
  }
  /* Trim first: "قص الصوت من 5 ل 20" is a trim, not a plain extraction. */
  if (/قص|اقطع|قطع|trim|coupe|couper/.test(t) || /من\s*[\d:]+\s*(ل|إلى|الى|حتى|-)/.test(t)) {
    const range = /([\d]+(?::\d{1,2}){0,2}(?:[.,]\d+)?)\s*(?:ل|إلى|الى|حتى|-|–|—)\s*([\d]+(?::\d{1,2}){0,2}(?:[.,]\d+)?)/.exec(t);
    const times = (t.match(/\d+(?::\d{1,2}){1,2}|\d+(?:[.,]\d+)?/g) || []).map(timeVal);
    let start, end = null;
    if (range) { start = timeVal(range[1]); end = timeVal(range[2]); }
    else if (times.length >= 2) { start = times[0]; end = times[1]; }
    else if (times.length === 1 && /من/.test(t)) start = times[0];
    else if (times.length === 1) { start = 0; end = times[0]; }
    else { start = 0; end = 15; }
    if (!(start >= 0) || (end !== null && !(end > start)))
      return { error:"وقت القص ما صحيحش: النهاية لازم تكون بعد البداية، مثلا «قص من 5 ل 20»." };
    const seek = ["-ss", String(start)].concat(end !== null ? ["-to", String(end)] : []);
    if (wantsAudio)
      return { args:seek.concat(["-i",input,"-vn","-codec:a","libmp3lame","-q:a","2","out.mp3"]),
               out:"out.mp3", mime:"audio/mpeg" };
    /* Re-encode (not -c copy): accurate cut, no black frames, works when the
       source codec cannot live in MP4 (VP9/Opus from WebM/MKV). */
    const c = mp4([]); c.args = seek.concat(c.args);
    c.args.splice(c.args.indexOf("-preset") + 2, 0, "-crf", "20");
    return c;
  }
  if (wantsAudio)
    return { args:["-i",input,"-vn","-codec:a","libmp3lame","-q:a","2","out.mp3"],
             out:"out.mp3", mime:"audio/mpeg" };
  if (/gif/.test(t))
    return { args:["-i",input,"-filter_complex",
      "[0:v]fps=10,scale=480:-2:flags=lanczos,split[a][b];[a]palettegen[p];[b][p]paletteuse",
      "out.gif"], out:"out.gif", mime:"image/gif" };
  if (/webm/.test(t))
    /* realtime deadline + cpu-used: VP9 in single-thread WASM is otherwise
       far too slow to ever finish. */
    return { args:["-i",input,"-c:v","libvpx-vp9","-b:v","0","-crf","34",
      "-deadline","realtime","-cpu-used","5","-c:a","libopus","-b:a","96k","out.webm"],
      out:"out.webm", mime:"video/webm" };
  const height = [2160,1440,1080,720,480,360,240].find(v => t.includes(String(v)));
  if (height || /تصغير|صغر(?!\s*الحجم)|الأبعاد|الابعاد|resize/.test(t)) {
    const h = height || 720;
    /* min(h,ih): "تصغير" must never upscale a smaller video. */
    const c = mp4(["-vf", "scale=-2:min(" + h + "\\,ih)"]);
    c.args.splice(c.args.indexOf("-preset") + 2, 0, "-crf", "23");
    return c;
  }
  if (/ضغط|صغر\s*الحجم|قلل\s*الحجم|compress|rédui|redui/.test(t)) {
    const c = mp4([]);
    c.args.splice(c.args.indexOf("-preset") + 2, 0, "-crf", "28");
    return c;
  }
  if (/mp4|حول|تحويل|convert/.test(t)) {
    const bad = /\b(avi|mov|mkv|wmv|flv)\b/.exec(t);
    if (bad) return { error:"التحويل لـ " + bad[1].toUpperCase() + " ما كانش. المتاح: MP4 وWebM وGIF وMP3." };
    const c = mp4([]);
    c.args.splice(c.args.indexOf("-preset") + 2, 0, "-crf", "23");
    return c;
  }
  return { error:"ما فهمتش الطلب. جرّب: «قص من 5 ل 20»، «حذف الصمت»، «دمج المقاطع»، «ترجمة على الفيديو»، «توحيد الصوت»، «قالب TikTok»، «سرعة 2x»، «ضغط»." };
}
/*parse-end*/
function setRunning(on){
  running = on;
  $("runCmd").disabled = on;
  $("cancelBtn").hidden = !on;
  document.querySelectorAll("[data-video-mode]").forEach(b => b.disabled = on);
  document.querySelectorAll("#storyCard input, #storyCard textarea, #storyCard button, #storyCard select")
    .forEach(b => b.disabled = on);
  $("cmd").disabled = on;
  $("file").disabled = on;
  document.querySelectorAll("[data-tool]").forEach(b => b.disabled = on);
  /* Theme button stays usable while processing. */
}
$("cancelBtn").onclick = () => {
  if (!running) return;
  cancelled = true;
  if (ffmpeg) { try { ffmpeg.terminate(); } catch (e) {} }
  ffmpeg = null; loading = null;
  status("أوقفت المعالجة.");
};
/* Text overlays are rendered with Canvas 2D (the browser shapes Arabic
   correctly) to transparent PNGs, then composited by FFmpeg overlay.
   drawtext in the WASM core cannot be trusted for Arabic shaping. */
function makeTextPNG(text, w, h, fontPx, align){
  return new Promise((resolve, reject) => {
    const c = document.createElement("canvas"); c.width = w; c.height = h;
    const x = c.getContext("2d");
    /* Arabic shaping + bidi order: explicit RTL direction so mixed
       Arabic/Latin/numbers/punctuation keep their logical order
       (canvas default direction is LTR and can flip trailing marks). */
    const rtl = /[\u0590-\u08FF]/.test(text);
    x.direction = rtl ? "rtl" : "ltr";
    x.textAlign = align || "center"; x.textBaseline = "middle";
    /* Wrap to <=2 lines and shrink the font instead of fillText maxWidth,
       which squashes long captions horizontally and distorts shaping. */
    const maxTextW = w - 64, maxLines = h >= 150 ? 2 : 1;
    let px = fontPx, lines = [text];
    const wrap = () => {
      const out = []; let line = "";
      for (const word of text.split(/\s+/).filter(Boolean)) {
        const trial = line ? line + " " + word : word;
        if (line && x.measureText(trial).width > maxTextW) { out.push(line); line = word; }
        else line = trial;
      }
      if (line) out.push(line);
      return out.length ? out : [text];
    };
    while (px > 26) {
      x.font = "800 " + px + "px 'Segoe UI', Tahoma, Arial, sans-serif";
      lines = wrap();
      if (lines.length <= maxLines &&
          lines.every(l => x.measureText(l).width <= maxTextW)) break;
      px -= 4;
    }
    x.font = "800 " + px + "px 'Segoe UI', Tahoma, Arial, sans-serif";
    lines = wrap().slice(0, maxLines);
    const lineH = px * 1.3;
    const tx = align === "right" ? w - 18 : w / 2;
    const tw = Math.min(w - 24,
      Math.max(...lines.map(l => x.measureText(l).width)) + 44);
    const bx = align === "right" ? w - tw - 6 : (w - tw) / 2;
    const bh = Math.min(h - 8, lines.length * lineH + px * 0.55);
    x.fillStyle = "rgba(4,12,28,0.62)";
    x.beginPath();
    if (x.roundRect) x.roundRect(bx, h/2 - bh/2, tw, bh, 18);
    else x.rect(bx, h/2 - bh/2, tw, bh);
    x.fill();
    x.fillStyle = "#ffffff";
    x.shadowColor = "rgba(0,0,0,0.55)"; x.shadowBlur = 6; x.shadowOffsetY = 2;
    lines.forEach((l, i) =>
      x.fillText(l, tx, h/2 + 2 + (i - (lines.length - 1) / 2) * lineH));
    c.toBlob(async b => {
      if (!b) return reject(new Error("canvas png"));
      resolve(new Uint8Array(await b.arrayBuffer()));
    }, "image/png");
  });
}
async function buildOverlay(ff, cmd, input, captionText){
  const kind = cmd.overlay.kind;
  const vw = meta.width || 1080;
  let items = []; /* {png, x, y, enable} */
  if (kind === "captions") {
    const timed = parseTimedCaptions(captionText);
    if (timed.length) {
      for (const g of timed) {
        items.push({ png: await makeTextPNG(g.text, Math.min(1280, cmd.overlay.vertical ? 1080 : vw), 190, 52),
          x:"(W-w)/2", y:"H-h-36",
          enable:"between(t," + g.start.toFixed(2) + "," + g.end.toFixed(2) + ")" });
      }
    } else {
    const words = captionText.trim().split(/\s+/).filter(Boolean);
    let chunks = [];
    for (let i = 0; i < words.length; i += 7) chunks.push(words.slice(i, i + 7).join(" "));
    if (chunks.length > 24) { /* merge down to 24 timed chunks max */
      const per = Math.ceil(chunks.length / 24), merged = [];
      for (let i = 0; i < chunks.length; i += per) merged.push(chunks.slice(i, i + per).join(" "));
      chunks = merged;
    }
    const dur = meta.duration > 0 ? meta.duration : chunks.length * 3;
    const each = dur / chunks.length;
    for (let i = 0; i < chunks.length; i++) {
      items.push({ png: await makeTextPNG(chunks[i], Math.min(1280, vw), 190, 52),
        x:"(W-w)/2", y:"H-h-36",
        enable:"between(t," + (i*each).toFixed(2) + "," + ((i+1)*each).toFixed(2) + ")" });
    }
    }
  } else if (kind === "watermark") {
    items.push({ png: await makeTextPNG(cmd.overlay.text, 460, 110, 44, "right"),
      x:"W-w-18", y:"H-h-18", enable:null });
  } else { /* title */
    items.push({ png: await makeTextPNG(cmd.overlay.text, Math.min(1280, vw), 170, 60),
      x:"(W-w)/2", y:"28", enable:null });
  }
  const args = ["-i", input], parts = [];
  let prev = "[0:v]";
  if (cmd.overlay.vertical) {
    parts.push("[0:v]scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,setsar=1[base]");
    prev = "[base]";
  }
  for (let i = 0; i < items.length; i++) {
    const name = "ov" + i + ".png";
    await ff.writeFile(name, items[i].png);
    args.push("-i", name);
    const last = i === items.length - 1;
    const out = last ? "[v]" : "[v" + i + "]";
    parts.push(prev + "[" + (i+1) + ":v]overlay=" + items[i].x + ":" + items[i].y +
      (items[i].enable ? ":enable='" + items[i].enable + "'" : "") + out);
    prev = out;
  }
  if (cmd.cleanAudio) parts.push("[0:a]highpass=f=80,afftdn=nf=-25,loudnorm=I=-14:TP=-1.5:LRA=11[aout]");
  args.push("-filter_complex", parts.join(";"), "-map", "[v]",
    "-map", cmd.cleanAudio ? "[aout]" : "0:a?",
    "-c:v","libx264","-preset","veryfast","-crf","20","-pix_fmt","yuv420p",
    "-c:a","aac","-b:a","128k","-movflags","+faststart","out.mp4");
  return args;
}
async function buildSilence(ff, input, vertical){
  /* Pass 1: detect. Pass 2: keep speech segments (jump cuts), margin 0.08s. */
  logBuffer = [];
  status("راني نكشف الصمت…");
  const ret = await ff.exec(["-i", input, "-af", "silencedetect=noise=-35dB:d=0.4",
                             "-f", "null", "-"]);
  if (ret !== 0) throw new Error("silencedetect exit " + ret);
  const silences = []; let start = null;
  for (const line of logBuffer) {
    let m = /silence_start:\s*([\d.]+)/.exec(line);
    if (m) start = Number(m[1]);
    m = /silence_end:\s*([\d.]+)/.exec(line);
    if (m && start !== null) { silences.push([start, Number(m[1])]); start = null; }
  }
  const dur = meta.duration > 0 ? meta.duration : 0;
  if (start !== null && dur) silences.push([start, dur]);
  if (!silences.length) throw new Error("no-silence");
  const keep = []; let cursor = 0;
  for (const [a, b] of silences) {
    if (a - cursor > 0.15) keep.push([cursor, Math.min(a + 0.08, dur || a + 0.08)]);
    cursor = Math.max(cursor, b - 0.08);
  }
  if (!dur || dur - cursor > 0.15) keep.push([cursor, dur || cursor + 1]);
  const segs = keep.filter(([a, b]) => b - a > 0.1);
  if (!segs.length) throw new Error("all-silence");
  if (segs.length > 80) throw new Error("too-many-segments");
  silenceSegs = segs;
  log("silence: " + silences.length + " silent spans, keeping " + segs.length + " speech segments");
  const expr = segs.map(([a, b]) =>
    "between(t\\," + a.toFixed(2) + "\\," + b.toFixed(2) + ")").join("+");
  return ["-i", input,
    "-vf", "select='" + expr + "',setpts=N/FRAME_RATE/TB" +
      (vertical ? ",scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,setsar=1" : ""),
    "-af", "aselect='" + expr + "',asetpts=N/SR/TB",
    "-c:v","libx264","-preset","veryfast","-crf","20","-pix_fmt","yuv420p",
    "-c:a","aac","-b:a","128k","-movflags","+faststart","out.mp4"];
}
let silenceSegs = [];
let tsId = null, tsQueue = Promise.resolve();
function turnstileToken(){
  const job = () => new Promise(resolve => {
    let done = false;
    const finish = t => { if (!done) { done = true; resolve(t || ""); } };
    const started = Date.now();
    const tick = () => {
      if (window.__mdzTsFailed) finish("");
      else if (window.turnstile) {
        try {
          if (tsId === null)
            tsId = turnstile.render("#turnstileBox", {
              sitekey: "0x4AAAAAAGzCIG4gfYKCul8Q", size: "invisible",
              callback: finish, "error-callback": () => finish(""),
              "expired-callback": () => finish(""), "timeout-callback": () => finish("") });
          else turnstile.reset(tsId);
          turnstile.execute(tsId);
        } catch { finish(""); }
        setTimeout(() => finish(""), 8000);
      } else if (Date.now() - started > 8000) finish("");
      else setTimeout(tick, 150);
    };
    tick();
  });
  const runJob = tsQueue.then(job, job);
  tsQueue = runJob.then(() => {}, () => {});
  return runJob;
}
function bytesToBase64(bytes){
  let bin = "";
  for (let i = 0; i < bytes.length; i += 32768)
    bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 32768));
  return btoa(bin);
}
/* One-click autocap: extract audio locally, Whisper timed segments via
   /api/transcribe (Turnstile), prefill caption box, then burn in sync.
   Lecture: summary captions on 9:16. Faceless: voice = 2nd file if given
   (background = 1st), clean+loudnorm audio. Translate: fr/en segments. */
async function autocapCaptions(ff, cmd, input, voiceName){
  status("راني نستخرج الصوت في جهازك…");
  try { await ff.deleteFile("cap.mp3"); } catch (e) {}
  const src = voiceName || input;
  const ret = await ff.exec(["-i", src, "-vn", "-ac", "1", "-ar", "16000",
                             "-b:a", "32k", "cap.mp3"]);
  if (ret !== 0) throw new Error("no-audio");
  const audio = await ff.readFile("cap.mp3");
  try { await ff.deleteFile("cap.mp3"); } catch (e) {}
  if (!audio || !audio.length) throw new Error("no-audio");
  if (audio.length > 8 * 1048576) throw new Error("audio-too-big");
  status("راني نفرّغ الصوت بـWhisper مع التوقيت… (" +
         (audio.length/1048576).toFixed(1) + " ميغا صوت برك)");
  const mode = cmd.autocap.mode;
  const res = await fetch("https://madindz.eu.org/api/transcribe", {
    method: "POST", headers: {"content-type": "application/json"},
    body: JSON.stringify({
      audio: "data:audio/mpeg;base64," + bytesToBase64(audio),
      turnstile: await turnstileToken(), lang: "ar",
      correct: $("correctDarija").checked && mode !== "translate",
      translateTo: mode === "translate" ? cmd.autocap.to : undefined,
      summarize: mode === "lecture" }) });
  const j = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error("transcribe-" + res.status + "-" + (j.error || ""));
  const segs = Array.isArray(j.segments) ? j.segments : [];
  if (mode === "lecture" && j.summary) {
    /* Summary points become captions spread over the video duration. */
    const pts = j.summary.split(/\n+/).map(x => x.replace(/^[-•*\d.)\s]+/, "").trim())
      .filter(Boolean).slice(0, 12);
    const dur = meta.duration > 0 ? meta.duration : pts.length * 4;
    const each = dur / Math.max(1, pts.length);
    const timed = pts.map((t, i) => ({start: i*each, end: (i+1)*each, text: t}));
    $("captionText").value = formatTimedCaptions(timed);
    log("lecture summary: " + pts.length + " points, transcript " +
        (j.text || "").length + " chars");
  } else if (segs.length) {
    $("captionText").value = formatTimedCaptions(segs);
    log("whisper: " + segs.length + " timed segments" +
        (j.corrected ? ", darija-corrected" : "") +
        (j.translated ? ", translated " + j.translated : ""));
  } else if (j.text) {
    $("captionText").value = j.text;
    log("whisper: text only, no segments — even distribution fallback");
  } else throw new Error("transcribe-empty");
  $("captionBox").open = true;
  status("التفريغ جاهز في صندوق الترجمة، راني نحرقها متزامنة…");
}
async function run(text){
  if (running) return;
  if (!file) { status("اختر الفيديو أولاً في الخطوة 1"); setStep(1);
    showFix("اختر الفيديو", () => $("file").click()); return; }
  const total = files.reduce((a, f) => a + f.size, 0);
  const heavy = isHeavyOp(text);
  if (!ramWarnAck && (total > MOBILE_SOFT_BYTES ||
      (heavy && total > MOBILE_SOFT_BYTES * 0.5))) {
    ramWarnAck = true;
    status("تنبيه ذاكرة (RAM): الملف " + (total/1048576).toFixed(0) + " ميغا" +
      (heavy ? " والعملية ثقيلة على جهازك" : "") +
      "، والمعالجة في المتصفح تقدر تثقّلو ولا تنهّرو. اضغط «نفّذ» مرة أخرى إذا حبيت تكمل، ولا قصّ المقطع ولا صغّرو أولاً (الأحسن تحت " +
      TIER.softMB + " ميغا).");
    showFix("كمّل رغم الحجم", () => run(text));
    return;
  }
  const input = "input." + fileExt(file);
  const inputs = files.map((f, i) => "input" + i + "." + fileExt(f));
  const cmd = buildCommand(text, input, {
    duration: meta.duration, inputs,
    captionText: $("captionText").value, overlayText: $("overlayText").value });
  if (cmd.error) { /* Validate before downloading the 31MB engine. */
    if (/ترجمة|عنوان/.test(cmd.error)) $("captionBox").open = true;
    status(cmd.error); setStep(2);
    showFix(/ترجمة|عنوان/.test(cmd.error) ? "افتح صندوق الترجمة" : "اختر عملية",
      () => { if (/ترجمة|عنوان/.test(cmd.error)) { $("captionBox").open = true; $("captionText").focus(); }
              else $("cmd").focus(); });
    return;
  }
  if (/عكس|reverse/.test(normalizeCmd(text)) && meta.duration > 120) {
    status("العكس ياكل ذاكرة كبيرة: جرّب مقطع أقصر من دقيقتين.");
    showFix("قصّ أولاً", () => { $("cmd").value = "قص من 0 ل 60"; run($("cmd").value); });
    return;
  }
  cancelled = false;
  hideResult(); showFix(null);
  setStep(3); setRunning(true); setBar(0);
  const written = [];
  try {
    const ff = await loadFFmpeg();
    if (cancelled) { /* Cancel pressed while the engine was downloading. */
      try { ff.terminate(); } catch (e) {}
      ffmpeg = null; loading = null;
      throw new Error("cancelled");
    }
    const { fetchFile } = window.FFmpegUtil;
    if (cmd.multi) {
      for (let i = 0; i < files.length; i++) {
        await ff.writeFile(inputs[i], await fetchFile(files[i])); written.push(inputs[i]);
      }
    } else {
      await ff.writeFile(input, await fetchFile(file)); written.push(input);
    }
    /* Remove any stale output: a failed run must never offer the previous
       run's file as if it were the new result. */
    try { await ff.deleteFile(cmd.out); } catch (e) {}
    let args = cmd.args;
    if (cmd.autocap) {
      if (!meta.width && cmd.autocap.mode !== "faceless")
        throw new Error("need-video");
      let voiceName = null;
      if (cmd.autocap.mode === "faceless" && files.length > 1) {
        voiceName = "voice." + fileExt(files[1]);
        await ff.writeFile(voiceName, await fetchFile(files[1]));
        written.push(voiceName);
        cmd.cleanAudio = true;
      } else if (cmd.autocap.mode === "faceless") cmd.cleanAudio = true;
      await autocapCaptions(ff, cmd, input, voiceName);
      if (voiceName) {
        /* Background loops under the voice; voice audio cleaned+levelled,
           captions burned, 9:16. Duration = voice length (-shortest). */
        const timed = parseTimedCaptions($("captionText").value);
        const items = [];
        for (const g of timed.slice(0, 40))
          items.push({png: await makeTextPNG(g.text, 1080, 190, 52),
            enable: "between(t," + g.start.toFixed(2) + "," + g.end.toFixed(2) + ")"});
        const parts = ["[0:v]scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,setsar=1[base]",
                       "[1:a]highpass=f=80,afftdn=nf=-25,loudnorm=I=-14:TP=-1.5:LRA=11[aout]"];
        args = ["-stream_loop", "-1", "-i", input, "-i", voiceName];
        let prev = "[base]";
        for (let i = 0; i < items.length; i++) {
          const name = "ov" + i + ".png";
          await ff.writeFile(name, items[i].png); written.push(name);
          args.push("-i", name);
          const last = i === items.length - 1;
          const out = last ? "[v]" : "[v" + i + "]";
          parts.push(prev + "[" + (i+2) + ":v]overlay=(W-w)/2:H-h-36:enable='" +
                     items[i].enable + "'" + out);
          prev = out;
        }
        if (!items.length) parts.push("[base]null[v]");
        args.push("-filter_complex", parts.join(";"), "-map", "[v]", "-map", "[aout]",
          "-shortest", "-c:v", "libx264", "-preset", "veryfast", "-crf", "20",
          "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "128k",
          "-movflags", "+faststart", "out.mp4");
      } else {
        args = await buildOverlay(ff, cmd, input, $("captionText").value);
      }
    } else if (cmd.silence) {
      args = await buildSilence(ff, input, cmd.vertical);
      if (cmd.overlay) {
        /* Auto-montage + captions: cut first, retime timed captions onto
           the cut timeline, then burn — one pass for the user. */
        const stepArgs = args.map(a => a === "out.mp4" ? "auto-step.mp4" : a);
        status("راني نقص الصمت ونجهّز الترجمة…");
        const r1 = await ff.exec(stepArgs);
        if (r1 !== 0) throw new Error("ffmpeg exit " + r1);
        written.push("auto-step.mp4");
        let cap = $("captionText").value;
        const timed = parseTimedCaptions(cap);
        if (timed.length && silenceSegs.length) {
          const mapT = t => { let acc = 0;
            for (const [a,b] of silenceSegs) {
              if (t <= a) return acc;
              if (t <= b) return acc + (t - a);
              acc += b - a;
            } return acc; };
          cap = timed.map(g => "[" + mapT(g.start).toFixed(2) + "-" +
            Math.max(mapT(g.start) + 0.4, mapT(g.end)).toFixed(2) + "] " + g.text).join("\n");
        }
        args = await buildOverlay(ff, cmd, "auto-step.mp4", cap);
      }
    } else if (cmd.overlay) args = await buildOverlay(ff, cmd, input, $("captionText").value);
    log("ffmpeg " + args.join(" "));
    setBar(0); status("راني نعالج… 0%");
    const ret = await ff.exec(args);
    if (ret !== 0) throw new Error("ffmpeg exit " + ret);
    const data = await ff.readFile(cmd.out);
    if (!data || !data.length) throw new Error("empty output");
    const blob = new Blob([data], {type: cmd.mime});
    /* Verify before success: probe the written output itself. */
    const check = cmd.mime.startsWith("image/") ? {duration:0,width:0,height:0}
                                                 : await probeBlob(blob);
    log("verify: " + (data.length/1048576).toFixed(2) + "MB" +
        (check.width ? ", " + check.width + "x" + check.height : "") +
        (check.duration ? ", " + check.duration.toFixed(1) + "s" : ""));
    if (outUrl) URL.revokeObjectURL(outUrl);
    outUrl = URL.createObjectURL(blob);
    $("outCard").hidden = false;
    const isImg = cmd.mime.startsWith("image/"), isAud = cmd.mime.startsWith("audio/");
    $("outVideo").hidden = isImg || isAud;
    $("outAudio").hidden = !isAud;
    $("outImg").hidden = !isImg;
    if (isImg) $("outImg").src = outUrl;
    else if (isAud) $("outAudio").src = outUrl;
    else $("outVideo").src = outUrl;
    const dl = $("download");
    const base = (file.name.replace(/\.[^.]+$/, "") || "video").slice(0, 40);
    dl.href = outUrl;
    dl.download = base + "-madindz." + cmd.out.split(".").pop();
    resultState.blob = blob; resultState.name = dl.download; resultState.mime = cmd.mime;
    $("storyShare").hidden = false;
    const capText = $("captionText").value.replace(/\[\d+(?:\.\d+)?-\d+(?:\.\d+)?\]\s*/g, "").trim();
    const theme = document.documentElement.dataset.theme || "dark";
    const ctx = capText ? capText.slice(0, 1500) : ("فيديو: " + file.name);
    $("toMainSummary").href = "https://madindz.eu.org/?theme=" + theme +
      "&q=" + encodeURIComponent("لخّص لي هذا النص بالدارجة في نقاط قصيرة:\n" + ctx);
    $("toMainTranslate").href = "https://madindz.eu.org/?theme=" + theme +
      "&q=" + encodeURIComponent("ترجم لي هذا النص إلى الفرنسية:\n" + ctx);
    setAssistantLinks(true);
    setBar(100);
    status("كملت ومتحقق منها" +
      (check.width ? ": " + check.width + "x" + check.height : "") +
      (check.duration ? "، " + check.duration.toFixed(1) + " ثانية" : "") +
      " — النتيجة جاهزة");
    setStep(4);
    for (const name of written.concat([cmd.out])) {
      try { await ff.deleteFile(name); } catch (e) {}
    }
  } catch (e) {
    const msg = String(e && e.message || e);
    if (cancelled) { log("cancelled by user"); status("أوقفت المعالجة. تقدر تعاود وقت ما تحب."); }
    else if (msg === "no-silence") { status("ما لقيتش صمت واضح في هذا الفيديو، ما كانش واش يتحذف.");
      if (videoMode === "auto") showFix("حوّل 9:16 برك", () => { $("cmd").value = "حول shorts 9:16"; run($("cmd").value); }); }
    else if (msg === "all-silence") status("الفيديو كامل صمت تقريباً، ما بقى حتى كلام يتحفظ.");
    else if (msg === "too-many-segments") status("الصمت متقطع بزاف في هذا الفيديو، جرّب مقطع أقصر.");
    else if (msg === "need-video") { status("هذا يحتاج فيديو بصورة، ماشي صوت برك. اختر فيديو في الخطوة 1.");
      showFix("اختر فيديو", () => $("file").click()); }
    else if (msg === "no-audio") status("ما لقيتش صوت في الملف باش نفرّغو.");
    else if (msg === "audio-too-big") status("هذا المقطع طويل شوية للتفريغ. قصّو أولاً ولا جرّب جزء أقصر.");
    else if (msg.startsWith("transcribe-403")) status("التحقق الأمني ما كملش، عاود اضغط «نفّذ».");
    else if (msg.startsWith("transcribe-429")) status("حصة الذكاء اليومية كملت ولا بزاف طلبات. عاود بعد شوية.");
    else if (msg.startsWith("transcribe-")) { status("التفريغ ما كملش درك. عاود، ولا الصق النص يدوياً في صندوق الترجمة.");
      showFix("الصق الترجمة يدوياً", () => { $("captionBox").open = true; $("captionText").focus(); }); }
    else if (msg === "transcribe-empty") status("ما سمعتش كلام واضح في الصوت.");
    else {
      log("ERROR " + msg);
      status(/load |globals|fetch|network/i.test(msg)
        ? "ما قدرتش نحمّل محرك الفيديو. شوف الاتصال وعاود."
        : "صرا مشكل في المعالجة (يمكن الملف ما فيهش صوت ولا الصيغة ما تتدعمش)، شوف السجل.");
      showFix("عاود المحاولة", () => run(text));
    }
    setBar(0); setStep(3);
  } finally {
    setRunning(false);
  }
}
$("runCmd").onclick = () => {
  const photoCount = [0,1,2].filter(i => $("storyImg"+i).files && $("storyImg"+i).files[0]).length;
  if (photoCount > 0 && (videoMode === "story" || !file)) {
    if (videoMode !== "story") setVideoMode("story", true);
    runStory(false);
  } else if (videoMode === "story" && file && photoCount === 0) {
    setVideoMode("video", true);
    run($("cmd").value);
  } else if (videoMode === "story") runStory(false);
  else run($("cmd").value);
};
$("cmd").addEventListener("keydown", e => { if (e.key === "Enter") run($("cmd").value); });
$("cmd").addEventListener("input", () =>
  document.querySelectorAll("[data-tool]").forEach(b => {
    b.classList.remove("selected"); b.setAttribute("aria-pressed", "false");
  }));
document.querySelectorAll("[data-tool]").forEach(b => b.onclick = () => {
  const map = {trim:"قص من 0 ل 15", compress:"ضغط الفيديو", audio:"استخرج الصوت mp3",
               resize:"صغر ل 720", webm:"حول webm", gif:"حول gif", thumb:"صورة مصغرة",
               silence:"حذف الصمت", merge:"دمج المقاطع", captions:"ترجمة على الفيديو",
               autocap:"فرغ واحرق الترجمة", lecture:"محاضرة ملخص مراجعة 9:16",
               faceless:"محتوى بلا وجه", capfr:"ترجمة فرنسية محروقة",
               capen:"ترجمة انجليزية محروقة",
               loud:"توحيد وتنظيف الصوت", tiktok:"قالب tiktok", shorts:"حول shorts 9:16",
               blurbg:"خلفية ضبابية 9:16", youtube:"قالب youtube 16:9", square:"مربع 1:1",
               watermark:"علامة مائية", title:"عنوان على الفيديو", speed2:"سرعة 2x",
               slow:"بطيء 0.5x", reverse:"عكس الفيديو", filter:"فلتر ألوان",
               bw:"أبيض وأسود", fade:"تلاشي", rotate:"تدوير", flip:"قلب مرآة",
               mute:"كتم الصوت"};
  if (["captions","title","watermark","autocap","lecture","faceless","capfr","capen"]
      .includes(b.dataset.tool)) $("captionBox").open = true;
  if (b.dataset.tool === "faceless")
    status("بلا وجه: اختر في الخطوة 1 فيديو الخلفية أولاً ثم ملف التعليق الصوتي (زوج ملفات)، ولا فيديو واحد بصوتك. بعدها «نفّذ».");
  if (b.dataset.tool === "lecture")
    status("محاضرة: سجّل الأستاذ، اختر الفيديو، وبعدها «نفّذ» — تلخيص بالدارجة محروق على مراجعة 9:16.");
  $("cmd").value = map[b.dataset.tool];
  document.querySelectorAll("[data-tool]").forEach(x => {
    const on = x === b;
    x.classList.toggle("selected", on);
    x.setAttribute("aria-pressed", String(on));
  });
  status("العملية مختارة، اضغط «نفّذ» في الخطوة 3");
  $("step2").classList.remove("highlight");
  setStep(3);
  $("step3").scrollIntoView({behavior:"smooth", block:"center"});
});


/* Lazy feature packs: fetched from KV only on click, data never code.
   localStorage cache 24h + sha256 fingerprint verify; stale cache is the
   offline fallback. First page ships only this loader. */
function mdzCanonical(v){
  if (Array.isArray(v)) return "[" + v.map(mdzCanonical).join(",") + "]";
  if (v && typeof v === "object")
    return "{" + Object.keys(v).sort().map(k =>
      JSON.stringify(k) + ":" + mdzCanonical(v[k])).join(",") + "}";
  return JSON.stringify(v);
}
async function mdzPackOk(pack){
  if (!pack || !/^[a-f0-9]{64}$/.test(pack.sha256 || "")) return false;
  const body = { ...pack }; delete body.sha256;
  try {
    const buf = await crypto.subtle.digest("SHA-256",
      new TextEncoder().encode("madz-feature-v1\n" + mdzCanonical(body)));
    const hex = [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2,"0")).join("");
    return hex === pack.sha256;
  } catch { return false; }
}
async function loadFeaturePack(id){
  const key = "mdz-feature:" + id;
  let cached = null;
  try { cached = JSON.parse(localStorage.getItem(key) || "null"); } catch {}
  if (cached && Date.now() - cached.at < 86400000 && await mdzPackOk(cached.pack))
    return cached.pack;
  try {
    const ctl = new AbortController();
    const timer = setTimeout(() => ctl.abort(), 4000);
    const r = await fetch("https://madindz.eu.org/api/feature?id=" +
      encodeURIComponent(id), { signal: ctl.signal });
    clearTimeout(timer);
    if (!r.ok) throw new Error("feature " + r.status);
    const j = await r.json();
    if (!await mdzPackOk(j.pack)) throw new Error("fingerprint");
    try { localStorage.setItem(key, JSON.stringify({ at: Date.now(), pack: j.pack })); } catch {}
    return j.pack;
  } catch {
    return cached && await mdzPackOk(cached.pack) ? cached.pack : null;
  }
}

/* ---- Smart Storyboard Capsule: 3 images + Darija text -> Reels ----
   100% in-browser (Zero-Egress): images/logo/voice never upload.
   No server Darija TTS exists, so voice is the user's own recording/file
   or honest silence. No watermark is added. */
function storyExt(f){
  const m = /\.([a-z0-9]{2,5})$/i.exec(f.name || "");
  const ext = m ? m[1].toLowerCase() : "";
  if (["jpg","jpeg","png","webp","gif","bmp","avif"].includes(ext)) return ext;
  const sub = ((f.type || "").split("/")[1] || "").toLowerCase();
  return ["jpeg","png","webp","gif","bmp","avif"].includes(sub) ? sub : "jpg";
}
const storyState = { voiceBlob:null, recorder:null, chunks:[], recTimer:null, outBlob:null, template:null, kind:"video" };
/* Simple-first feedback inside the card itself: one Darija line + at most
   one fix button. The far step-3 status stays as a mirror. */
function storySay(m){ status(m); }
function storyFixBtn(label, fn){ showFix(label, fn); }
/* Decode + cover-crop + resize BEFORE FFmpeg. Phone photos (4032px, HEIC)
   fed raw into WASM were the main failure: HEIC bytes renamed .jpg cannot
   decode, and 1620x2880 zoompan on full-size inputs OOMs/times out on
   single-thread browsers. Canvas decode handles HEIC where the browser
   supports it (Safari/iOS); undecodable files get a named, fixable error.
   Output is a bounded 1215x2160 JPEG (~hundreds of KB) every time. */
async function storyPrepareImage(file, idx){
  let bmp = null;
  try {
    if (window.createImageBitmap) {
      try { bmp = await createImageBitmap(file, {imageOrientation:"from-image"}); }
      catch (e) { bmp = await createImageBitmap(file); }
    }
  } catch (e) { bmp = null; }
  if (!bmp) {
    bmp = await new Promise((resolve, reject) => {
      const url = URL.createObjectURL(file), img = new Image();
      img.onload = () => { URL.revokeObjectURL(url); resolve(img); };
      img.onerror = () => { URL.revokeObjectURL(url); reject(new Error("decode")); };
      img.src = url;
    }).catch(() => null);
  }
  const iw = bmp && (bmp.width || bmp.naturalWidth), ih = bmp && (bmp.height || bmp.naturalHeight);
  if (!iw || !ih) throw new Error("photo" + (idx + 1));
  const W = 1215, H = 2160, c = document.createElement("canvas");
  c.width = W; c.height = H;
  const x = c.getContext("2d");
  const scale = Math.max(W / iw, H / ih), dw = iw * scale, dh = ih * scale;
  x.drawImage(bmp, (W - dw) / 2, (H - dh) / 2, dw, dh);
  if (bmp.close) bmp.close();
  const blob = await new Promise(r => c.toBlob(r, "image/jpeg", 0.85));
  if (!blob) throw new Error("photo" + (idx + 1));
  return new Uint8Array(await blob.arrayBuffer());
}
async function storyBlankPNG(){
  const c = document.createElement("canvas"); c.width = 1080; c.height = 190;
  const blob = await new Promise(r => c.toBlob(r, "image/png"));
  return new Uint8Array(await blob.arrayBuffer());
}

/* Instant result: as soon as 3 photos exist, an animated preview plays
   in the card (1-2s, no engine load). The heavy render continues behind
   it with progress — never a frozen empty wait. */
function storyLivePreview(){
  const urls = [0,1,2].map(i => $("storyPrev"+i).dataset.url);
  const box = $("storyPreview");
  if (!box) return;
  if (urls.some(u => !u)) { box.hidden = true; return; }
  urls.forEach((u,i) => { $("storyPv"+i).src = u; });
  $("storyPvCap").textContent = $("storyText").value.trim().slice(0, 80);
  box.hidden = false;
  setFlowStep(3);
  storySay("هادي المعاينة ✓ اضغط «" + (storyState.kind === "ad" ? "اصنع الإعلان" : "نفّذ") + "» من تحت ويتصنع " + (storyState.kind === "ad" ? "الإعلان" : "الفيديو") + ".");
}
function storySplitText(text){
  const clean = String(text || "").replace(/\s+/g, " ").trim();
  if (!clean) return ["", "", ""];
  let parts = clean.split(/(?<=[.!؟?])\s+|[،,؛;]\s*/).map(x => x.trim()).filter(Boolean);
  if (parts.length === 1) {
    const w = parts[0].split(" ");
    if (w.length >= 6) {
      const a = Math.ceil(w.length / 3);
      parts = [w.slice(0,a).join(" "), w.slice(a,2*a).join(" "), w.slice(2*a).join(" ")];
    } else parts = [parts[0], parts[0], parts[0]];
  } else if (parts.length === 2) {
    const w = parts[1].split(" "), a = Math.ceil(w.length / 2);
    parts = [parts[0], w.slice(0,a).join(" ") || parts[1], w.slice(a).join(" ") || parts[1]];
  } else if (parts.length > 3) {
    parts = [parts[0], parts[1], parts.slice(2).join("، ")];
  }
  return parts.map(x => x.slice(0, 120));
}
function storyScenes(){
  /* Text is optional: empty means a clean video with no captions. */
  let scenes = [0,1,2].map(i => $("storyScene"+i).value.trim());
  if (scenes.some(x => !x) && $("storyText").value.trim()) {
    scenes = storySplitText($("storyText").value);
    scenes.forEach((x,i) => { $("storyScene"+i).value = x; });
  }
  return scenes;
}
const STORY_TEMPLATES = {
  commerce: { rhythm:"balanced", badge:"توصيل 58 ولاية",
    text:"واش راك خويا؟ هذا المنتج وصل، جودة مليحة وسعر مناسب، والتوصيل 58 ولاية. اطلب درك!" },
  beforeafter: { rhythm:"balanced", badge:"قبل / بعد",
    text:"قبل: كانت الحالة هكذا. بعد: شوف الفرق بعينيك، النتيجة واضحة. جرّب بنفسك درك!" },
  shorts: { rhythm:"fast", badge:"",
    text:"وقف! هادي أهم حاجة تعرفها اليوم. السر في خطوة وحدة برك، طبّقها وشاركها مع صاحبك!" },
  voicerhythm: { rhythm:"balanced", badge:"", voice:true,
    text:"سجّل صوتك بالدارجة، والمشاهد تتبدل على إيقاع كلامك. اهدر براحتك وخلّي الباقي علينا." },
  multilang: { rhythm:"balanced", badge:"AR · FR · EN",
    text:"مرحبا بيك عندنا! Bienvenue chez nous, qualité et bon prix. Welcome, order now!" },
  lesson: { rhythm:"calm", badge:"ملخص درس",
    text:"درس اليوم في ثلاث نقاط: الفكرة الأساسية أولاً، مثال يوضحها ثانياً، وخلاصة تحفظها للمراجعة." },
};
document.querySelectorAll("[data-story-template]").forEach(btn => {
  btn.onclick = () => {
    const t = STORY_TEMPLATES[btn.dataset.storyTemplate];
    if (!t) return;
    storyState.template = btn.dataset.storyTemplate;
    if (btn.dataset.storyTemplate === "commerce") {
      const adBtn = document.querySelector('[data-story-kind="ad"]');
      if (adBtn && storyState.kind !== "ad") adBtn.click();
    }
    $("storyRhythm").value = t.rhythm;
    $("storyBadge").value = t.badge || "";
    $("storyText").value = t.text;
    $("storySplit").click();
    status(t.voice ? "سجّل صوتك أولاً، وبعدها اختر 3 صور واضغط اصنع — المشاهد على إيقاعك." : "البطاقة جاهزة: بدّل الكلمات، اختر 3 صور، واضغط اصنع.");
  };
});
/* One-click acceptance path: 3 photos + optional sentence -> ad or
   video -> instant preview -> execute -> download/share. Choosing a
   kind never overwrites the user's own sentence. */
document.querySelectorAll("[data-story-kind]").forEach(btn => {
  btn.onclick = () => {
    storyState.kind = btn.dataset.storyKind;
    document.querySelectorAll("[data-story-kind]").forEach(b => {
      const on = b === btn;
      b.classList.toggle("selected", on);
      b.setAttribute("aria-pressed", String(on));
    });
    if (storyState.kind === "ad") {
      storyState.template = "commerce";
      if (!$("storyBadge").value.trim()) $("storyBadge").value = "توصيل 58 ولاية";
      if (!$("storyText").value.trim()) {
        $("storyText").value = STORY_TEMPLATES.commerce.text;
        $("storySplit").click();
      }
    } else {
      if (storyState.template === "commerce") storyState.template = null;
      if ($("storyBadge").value.trim() === "توصيل 58 ولاية") $("storyBadge").value = "";
    }
    $("runCmd").textContent = storyState.kind === "ad" ? "اصنع الإعلان" : "نفّذ";
    storyLivePreview();
    if ($("storyPreview").hidden)
      storySay(storyState.kind === "ad"
        ? "إعلان مختار ✓ اختر 3 صور واضغط «اصنع الإعلان» من تحت."
        : "فيديو مختار ✓ اختر 3 صور واضغط «نفّذ» من تحت.");
  };
});
$("storyShare").onclick = async () => {
  if (!resultState.blob) return;
  const f = new File([resultState.blob], resultState.name, {type:resultState.mime});
  try {
    if (navigator.canShare && navigator.canShare({files:[f]})) {
      await navigator.share({files:[f], title:"فيديو MADINDZ"});
      status("تشاركت النتيجة. بالتوفيق!");
    } else {
      status("المشاركة المباشرة ما تخدمش هنا. نزّل النتيجة وشاركها من جهازك.");
      $("download").click();
    }
  } catch (e) {
    if (e && e.name !== "AbortError")
      status("المشاركة ما كملتش. النتيجة باقية عندك، نزّلها وشاركها يدوياً.");
  }
};
if ($("storyExample")) $("storyExample").onclick = () => {
  $("storyText").value = "واش راك خويا؟ هذا الصباط وصل، جودة مليحة وسعر مناسب، والتوصيل 58 ولاية. اطلب درك!";
  $("storySplit").click();
  status("المثال جاهز: اختر 3 صور واضغط «اصنع الفيديو درك».");
};
$("storySplit").onclick = () => {
  const scenes = storySplitText($("storyText").value);
  if (!scenes[0]) { status("اكتب جملة بالدارجة أولاً، وبعدها قسّمها."); $("storyText").focus(); return; }
  scenes.forEach((x,i) => { $("storyScene"+i).value = x; });
  status("تقسمت لثلاثة مشاهد. عدّل أي مشهد إذا حبيت، وبعدها اصنع Reels.");
};
[0,1,2].forEach(i => {
  $("storyImg"+i).addEventListener("change", e => {
    const f = e.target.files && e.target.files[0], img = $("storyPrev"+i);
    if (!f) { img.hidden = true; img.removeAttribute("src"); return; }
    if (img.dataset.url) URL.revokeObjectURL(img.dataset.url);
    img.dataset.url = URL.createObjectURL(f);
    img.onerror = () => storySay("الصورة " + (i + 1) + " ما تبانش هنا، بصح نجربو نقراوها وقت التنفيذ. إذا فشلت بدّلها.");
    img.src = img.dataset.url; img.hidden = false;
    if (videoMode !== "story") setVideoMode("story", true);
    storySay("الصورة " + (i + 1) + " جاهزة ✓");
    storyLivePreview();
  });
});
$("storyRec").onclick = async () => {
  const btn = $("storyRec");
  if (storyState.recorder && storyState.recorder.state === "recording") {
    storyState.recorder.stop(); return;
  }
  if (!navigator.mediaDevices || !window.MediaRecorder) {
    status("التسجيل ما يخدمش في هذا المتصفح. اختر ملف صوت ولا كمّل صامتاً."); return;
  }
  try {
    const stream = await navigator.mediaDevices.getUserMedia({audio:true});
    storyState.chunks = [];
    const rec = new MediaRecorder(stream);
    storyState.recorder = rec;
    rec.ondataavailable = e => { if (e.data && e.data.size) storyState.chunks.push(e.data); };
    rec.onstop = () => {
      clearTimeout(storyState.recTimer);
      stream.getTracks().forEach(t => t.stop());
      storyState.voiceBlob = new Blob(storyState.chunks, {type: rec.mimeType || "audio/webm"});
      btn.textContent = "🎙️ عاود التسجيل";
      status("تسجل صوتك في جهازك. اصنع Reels درك.");
    };
    rec.start(); btn.textContent = "⏹ وقّف التسجيل";
    status("راني نسجل… اهدر بالدارجة، أقصى حد 15 ثانية.");
    storyState.recTimer = setTimeout(() => { if (rec.state === "recording") rec.stop(); }, 15000);
  } catch (e) {
    status("الميكروفون ترفض ولا ما كانش. اسمح بيه من المتصفح، ولا اختر ملف صوت، ولا كمّل صامتاً.");
  }
};

/* JSON-to-FFmpeg compiler: the director emits a scene JSON plan; only this
   allowlist compiler turns it into FFmpeg args. No free text, shell, filter
   strings, URLs or paths from the plan are ever executed. */
function compileStoryPlan(plan){
  const fail = m => { throw new Error("plan:" + m); };
  if (!plan || plan.version !== 1) fail("version");
  const lite = plan.quality === "lite";
  const W = lite ? 720 : 1080, H = lite ? 1280 : 1920, FPS = lite ? 24 : 30;
  const SW = lite ? 810 : 1215, SH = lite ? 1440 : 2160;
  if (!Array.isArray(plan.scenes) || plan.scenes.length !== 3) fail("scenes");
  const MOTION = {
    "zoom-in": f => "zoompan=z='min(zoom+0.0012,1.14)':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=" + f,
    "zoom-out": f => "zoompan=z='if(eq(on,1),1.14,max(zoom-0.0012,1.0))':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=" + f,
    "pan": f => "zoompan=z='1.08':x='(iw-iw/zoom)*on/" + Math.max(1, f - 1) + "':y='ih/2-(ih/zoom/2)':d=" + f,
    "none": f => "zoompan=z='1':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=" + f,
  };
  const TRANS = ["fade","slideleft","slideright","wipeleft","circleopen"];
  const args = [], parts = [];
  let total = 0;
  plan.scenes.forEach((sc, i) => {
    if (!new RegExp("^story" + i + "\\.(jpg|jpeg|png|webp|gif|bmp|avif)$").test(sc.input || "")) fail("input" + i);
    if (sc.caption !== "storycap" + i + ".png") fail("caption" + i);
    if (!MOTION[sc.motion]) fail("motion" + i);
    const dur = Number(sc.duration);
    if (!(dur >= 1 && dur <= 10)) fail("duration" + i);
    total += dur;
    /* Single still frame: zoompan d=frames expands it. Looping the input
       made zoompan generate frames-per-input-frame x looped frames
       (~87x105) then trim — the main slowness/OOM cause in WASM. */
    args.push("-i",sc.input);
  });
  plan.scenes.forEach(sc => args.push("-i", sc.caption));
  let next = 6, logoIdx = -1, badgeIdx = -1, audioIdx = -1;
  if (plan.logo) {
    if (!/^storylogo\.(jpg|jpeg|png|webp|gif|bmp|avif)$/.test(plan.logo.input || "")) fail("logo");
    args.push("-i", plan.logo.input); logoIdx = next++;
  }
  if (plan.badge) {
    if (plan.badge.input !== "storybadge.png") fail("badge");
    args.push("-i", plan.badge.input); badgeIdx = next++;
  }
  const audio = plan.audio || {};
  if (audio.kind === "user") {
    if (!/^storyvoice\.[a-z0-9]{2,5}$/.test(audio.input || "")) fail("voice");
    args.push("-i", audio.input);
  } else if (audio.kind === "silence") {
    args.push("-f","lavfi","-t","60","-i","anullsrc=channel_layout=stereo:sample_rate=48000");
  } else fail("audio");
  audioIdx = next;
  const trans = Array.isArray(plan.transitions) ? plan.transitions : [];
  if (trans.length !== 2) fail("transitions");
  let transTotal = 0;
  trans.forEach((t, i) => {
    if (!TRANS.includes(t.type)) fail("transition" + i);
    const d = Number(t.duration);
    if (!(d >= 0.1 && d <= 2)) fail("transition_duration" + i);
    transTotal += d;
  });
  const totalDur = total - transTotal;
  plan.scenes.forEach((sc, i) => {
    const frames = Math.round(Number(sc.duration) * FPS);
    parts.push("[" + i + ":v]scale=" + SW + ":" + SH + ":force_original_aspect_ratio=increase," +
      "crop=" + SW + ":" + SH + "," + MOTION[sc.motion](frames) +
      ":s=" + W + "x" + H + ":fps=" + FPS + ",trim=duration=" + Number(sc.duration) +
      ",setpts=PTS-STARTPTS,format=yuv420p[v" + i + "]");
    parts.push("[v" + i + "][" + (i + 3) + ":v]overlay=(W-w)/2:H-h-120[s" + i + "]");
  });
  const d0 = Number(plan.scenes[0].duration), d1 = Number(plan.scenes[1].duration);
  const td0 = Number(trans[0].duration), td1 = Number(trans[1].duration);
  parts.push("[s0][s1]xfade=transition=" + trans[0].type + ":duration=" + td0 +
    ":offset=" + (d0 - td0).toFixed(2) + "[x1]");
  parts.push("[x1][s2]xfade=transition=" + trans[1].type + ":duration=" + td1 +
    ":offset=" + (d0 + d1 - td0 - td1).toFixed(2) + "[vx]");
  let vlabel = "[vx]";
  if (badgeIdx >= 0) {
    parts.push("[vx][" + badgeIdx + ":v]overlay=(W-w)/2:48[vb]"); vlabel = "[vb]";
  }
  if (logoIdx >= 0) {
    parts.push("[" + logoIdx + ":v]scale=180:-1[logo]");
    parts.push(vlabel + "[logo]overlay=36:36[v]"); vlabel = "[v]";
  }
  parts.push("[" + audioIdx + ":a]aresample=48000,apad,atrim=0:" + totalDur.toFixed(2) +
    (audio.kind === "user" && !lite ? ",loudnorm=I=-14:TP=-1.5:LRA=11" : "") + "[aout]");
  args.push("-filter_complex", parts.join(";"), "-map", vlabel, "-map", "[aout]",
    "-t", totalDur.toFixed(2), "-c:v","libx264","-preset", lite ? "ultrafast" : "superfast","-crf", lite ? "24" : "21",
    "-pix_fmt","yuv420p","-c:a","aac","-b:a","128k",
    "-movflags","+faststart","out.mp4");
  return { args, totalDur };
}


async function storyContactSheet(prepared){
  const c = document.createElement("canvas"); c.width = 1080; c.height = 640;
  const x = c.getContext("2d"); x.fillStyle = "#081426"; x.fillRect(0,0,1080,640);
  for (let i = 0; i < 3; i++) {
    const bmp = await createImageBitmap(new Blob([prepared[i]], {type:"image/jpeg"}));
    x.drawImage(bmp, i * 360, 0, 360, 640);
    if (bmp.close) bmp.close();
  }
  return c.toDataURL("image/jpeg", 0.72);
}
async function storyAutoText(prepared){
  /* No sentence from the user: vision reads the 3 photos and writes the
     scenes. Any failure falls back to honest generic Darija and the
     render continues — never a silent stop, never a demanded video. */
  storySay("راني نفهم الصور ونكتب المشاهد…");
  try {
    const image = await storyContactSheet(prepared);
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 30000);
    const res = await fetch("https://madindz.eu.org/api/story-vision", {
      method: "POST", headers: {"content-type": "application/json"},
      signal: ctrl.signal,
      body: JSON.stringify({ image, kind: storyState.kind,
        turnstile: await turnstileToken() }) });
    clearTimeout(timer);
    const j = await res.json().catch(() => ({}));
    if (!res.ok || !j.ok || !Array.isArray(j.scenes) || j.scenes.length < 3)
      throw new Error("story-vision " + res.status);
    j.scenes.slice(0,3).forEach((s,i) => { $("storyScene"+i).value = String(s).slice(0,120); });
    if (j.title) $("storyText").value = String(j.title).slice(0,600);
    if (j.badge && !$("storyBadge").value.trim()) $("storyBadge").value = String(j.badge).slice(0,40);
    storyLivePreview();
    storySay("فهمت الصور ✓ المشاهد جاهزة، راني نصنع " +
      (storyState.kind === "ad" ? "الإعلان" : "الفيديو") + "…");
    return j.scenes.slice(0,3);
  } catch (e) {
    log("ERROR story-vision " + String(e && e.message || e));
    const generic = storyState.kind === "ad"
      ? ["شوف هذا بعينيك!", "جودة تبان في التفاصيل.", "اطلب درك قبل ما يخلص!"]
      : ["هادي البداية…", "شوف التفاصيل مليح.", "والخاتمة تستاهلها."];
    generic.forEach((s,i) => { $("storyScene"+i).value = s; });
    storySay("تحليل الصور ما كملش، درنا نصاً عاماً وكملنا بلا ما نوقفوك.");
    return generic;
  }
}

async function runStory(forceLite){
  if (running) return;
  const imgs = [0,1,2].map(i => $("storyImg"+i).files && $("storyImg"+i).files[0]);
  const missing = imgs.findIndex(f => !f);
  if (missing >= 0) {
    storySay("بقات صورة " + (missing + 1) + ". اضغط عليها واخترها، وبعدها نفّذ.");
    storyFixBtn("اختر الصورة " + (missing + 1), () => $("storyImg" + missing).click());
    setFlowStep(1);
    $("storyImg" + missing).focus();
    $("storyCard").scrollIntoView({behavior:"smooth"});
    return;
  }
  const logo = $("storyLogo").files && $("storyLogo").files[0];
  const voiceFile = $("storyVoice").files && $("storyVoice").files[0];
  let voice = voiceFile || storyState.voiceBlob;
  if (voice && voice.size > 25 * 1048576) {
    storySay("الصوت كبير بزاف. اختر صوت أقصر، ولا كمّل بلا صوت.");
    storyFixBtn("كمّل بلا صوت", () => { $("storyVoice").value = ""; storyState.voiceBlob = null; storyFixBtn(null); runStory(forceLite); });
    return;
  }
  let scenes = storyScenes();
  storyFixBtn(null);
  const pack = await loadFeaturePack("story-3-pics").catch(() => null);
  const pcfg = (pack && pack.config) || {};
  const RHYTHM = { calm:{dur:4, trans:["fade","fade"]},
    balanced:{dur:3.5, trans:["fade","slideleft"]},
    fast:{dur:2.5, trans:["slideleft","wipeleft"]} };
  const rhythm = RHYTHM[$("storyRhythm").value] || RHYTHM.balanced;
  let dur = rhythm.dur;
  const durSel = Number($("storyDur").value);
  if (durSel && durSel !== 3.5) dur = durSel;
  if (storyState.template === "voicerhythm" && voice) {
    const vd = await probeBlob(voice).catch(() => null);
    if (vd && vd.duration > 3) dur = Math.min(6, Math.max(2, vd.duration / 3));
  }
  if (dur === 3.5 && Number(pcfg.scene_seconds) >= 1 && Number(pcfg.scene_seconds) <= 10)
    dur = Number(pcfg.scene_seconds);
  cancelled = false; hideResult(); showFix(null);
  setFlowStep(3); setRunning(true); setBar(0);
  const written = [];
  let ff = null;
  try {
    /* 1) Prepare bounded images first — this is what makes phone photos work. */
    const prepared = [];
    for (let i = 0; i < 3; i++) {
      storySay("راني نجهّز الصورة " + (i + 1) + " من 3…");
      try { prepared.push(await storyPrepareImage(imgs[i], i)); }
      catch (e) {
        storySay("الصورة " + (i + 1) + " ما قدرناش نقراوها. بدّلها بصورة أخرى وعاود.");
        storyFixBtn("بدّل الصورة " + (i + 1), () => { storyFixBtn(null); $("storyImg" + i).click(); });
        setRunning(false); return;
      }
    }
    log("story prepared: " + prepared.map(p => Math.round(p.length/1024) + "KB").join("+"));
    if (scenes.every(s => !s)) scenes = await storyAutoText(prepared);
    if (cancelled) throw new Error("cancelled");
    storySay("راني نجهّز المحرك… أول مرة يتحمّل ويتخزن في جهازك.");
    ff = await loadFFmpeg();
    if (cancelled) throw new Error("cancelled");
    const { fetchFile } = window.FFmpegUtil;
    const imgNames = [], capNames = [];
    for (let i = 0; i < 3; i++) {
      const name = "story" + i + ".jpg";
      await ff.writeFile(name, prepared[i]); written.push(name); imgNames.push(name);
    }
    for (let i = 0; i < 3; i++) {
      const name = "storycap" + i + ".png";
      await ff.writeFile(name, scenes[i] ? await makeTextPNG(scenes[i], 1080, 190, 52) : await storyBlankPNG());
      written.push(name); capNames.push(name);
    }
    let logoName = null, voiceName = null;
    if (logo) {
      try {
        await ff.writeFile("storylogo.jpg", await storyPrepareImage(logo, 0));
        logoName = "storylogo.jpg"; written.push(logoName);
      } catch (e) { log("story logo skipped: undecodable"); }
    }
    if (voice) {
      voiceName = "storyvoice." + (voiceFile ? fileExt(voiceFile) : "webm");
      await ff.writeFile(voiceName, await fetchFile(voice)); written.push(voiceName);
    }
    const motions = ["zoom-in","zoom-out","pan"]
      .filter(m => (pcfg.motion || []).includes(m));
    const trans = rhythm.trans;
    const td = Math.min(2, Math.max(0.1, Number(pcfg.transition_seconds) || 0.5));
    let badgeName = null;
    const badgeText = $("storyBadge").value.trim().slice(0, 40);
    if (badgeText) {
      badgeName = "storybadge.png";
      await ff.writeFile(badgeName, await makeTextPNG(badgeText, 720, 130, 48));
      written.push(badgeName);
    }
    const mkPlan = (quality, withVoice) => ({ version: 1, quality,
      scenes: imgNames.map((input, i) => ({ input, caption: capNames[i],
        duration: dur, motion: motions[i] || ["zoom-in","zoom-out","pan"][i] })),
      transitions: [{ type: trans[0] || "fade", duration: td },
                    { type: trans[1] || trans[0] || "slideleft", duration: td }],
      logo: logoName ? { input: logoName } : null,
      badge: badgeName ? { input: badgeName } : null,
      audio: (withVoice && voiceName) ? { kind: "user", input: voiceName } : { kind: "silence" } });
    /* 2) Attempt ladder: standard -> lite -> lite+silent. The user never
       has to understand why; each step is announced in one Darija line. */
    /* Phones/in-app/Safari single-thread: lite first (720x1280) so it
       finishes; desktop gets 1080x1920 with lite as automatic fallback. */
    const lowTier = TIER.name === "low" || IN_APP || IS_MOBILE;
    const attempts = forceLite || lowTier
      ? [["lite", true]]
      : [["std", true], ["lite", true]];
    if (voiceName) attempts.push(["lite", false]);
    let data = null, usedQuality = "", usedVoice = true, lastErr = null;
    for (const [quality, withVoice] of attempts) {
      if (cancelled) throw new Error("cancelled");
      const compiled = compileStoryPlan(mkPlan(quality, withVoice));
      try { await ff.deleteFile("out.mp4"); } catch (e) {}
      log("story attempt " + quality + " voice=" + (withVoice && voiceName ? "user" : "silent") +
          " dur=" + compiled.totalDur.toFixed(1) + "s");
      setBar(0);
      storySay(quality === "lite"
        ? "راني نصنع الفيديو بخفيف باش يكمل في جهازك…"
        : "راني نصنع الفيديو في جهازك…");
      try {
        const ret = await ff.exec(compiled.args);
        if (ret !== 0) throw new Error("ffmpeg exit " + ret);
        data = await ff.readFile("out.mp4");
        if (!data || !data.length) throw new Error("empty output");
        usedQuality = quality; usedVoice = withVoice;
        break;
      } catch (e) {
        lastErr = e; data = null;
        log("ERROR story attempt " + quality + " " + String(e && e.message || e));
        if (cancelled) throw e;
      }
    }
    if (!data) throw lastErr || new Error("story failed");
    const blob = new Blob([data], {type:"video/mp4"});
    const check = await probeBlob(blob);
    log("verify story: " + (data.length/1048576).toFixed(2) + "MB, " +
        check.width + "x" + check.height + ", " + check.duration.toFixed(1) + "s, " + usedQuality);
    if (outUrl) URL.revokeObjectURL(outUrl);
    outUrl = URL.createObjectURL(blob);
    $("outCard").hidden = false;
    $("outVideo").hidden = false; $("outAudio").hidden = true; $("outImg").hidden = true;
    $("outVideo").src = outUrl;
    const dl = $("download");
    dl.href = outUrl;
    dl.download = storyState.kind === "ad" ? "madindz-ad.mp4" : "madindz-story-reels.mp4";
    storyState.outBlob = blob;
    resultState.blob = blob; resultState.name = dl.download; resultState.mime = "video/mp4";
    $("storyShare").hidden = false;
    const theme = document.documentElement.dataset.theme || "dark";
    const ctx = scenes.filter(Boolean).join("\n");
    $("toMainSummary").href = "https://madindz.eu.org/?theme=" + theme +
      "&q=" + encodeURIComponent("لخّص لي هذا النص بالدارجة في نقاط قصيرة:\n" + ctx);
    $("toMainTranslate").href = "https://madindz.eu.org/?theme=" + theme +
      "&q=" + encodeURIComponent("ترجم لي هذا النص إلى الفرنسية:\n" + ctx);
    setAssistantLinks(!!ctx);
    setBar(100); setFlowStep(4);
    storySay((storyState.kind === "ad" ? "الإعلان جاهز ✓ " : "الفيديو جاهز ✓ ") + check.width + "x" + check.height + "، " +
      check.duration.toFixed(0) + " ثوانٍ" +
      (voiceName && !usedVoice ? " — الصوت ما خدمش، خرج صامتاً." : "") +
      " نزّلو ولا شاركو من تحت.");
    $("step3").scrollIntoView({behavior:"smooth", block:"center"});
  } catch (e) {
    const msg = String(e && e.message || e);
    log("ERROR story " + msg);
    if (cancelled) {
      storySay("أوقفت. الصور باقية، اضغط نفّذ وقت ما تحب.");
    } else {
      storySay("ما كملش الفيديو في جهازك. عاود بخفيف، غالباً يكمل.");
      storyFixBtn("عاود بخفيف", () => { storyFixBtn(null); runStory(true); });
    }
    setBar(0);
  } finally {
    if (ff) for (const name of written.concat(["out.mp4"])) {
      try { await ff.deleteFile(name); } catch (e) {}
    }
    setRunning(false);
  }
}
$("storyText").addEventListener("input", () => {
  const cap = $("storyPvCap");
  if (cap && !$("storyPreview").hidden) cap.textContent = $("storyText").value.trim().slice(0, 80);
});
/* Assistant/capsule entry: ?wf=story3&story=<Darija text> */
if (preParams.get("wf") === "story3" || preParams.get("story")) {
  const t = preParams.get("story") || "";
  if (t) { $("storyText").value = t.slice(0, 600); $("storySplit").click(); }
  setVideoMode("story");
  $("storyCard").classList.add("highlight");
  setTimeout(() => $("storyCard").scrollIntoView({behavior:"smooth", block:"start"}), 80);
} else if (preParams.get("wf") === "automontage") {
  setVideoMode("auto");
} else if (preWf || preCmd || preCaptionRaw) {
  setVideoMode("video", true);
  if (preWf) $("cmd").value = preWf;
} else {
  setVideoMode("story");
}
