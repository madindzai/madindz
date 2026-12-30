"use strict";
const $ = id => document.getElementById(id);
/* Language: Arabic/Darija first, clear saved FR/EN choice. User media and
   typed text are never rewritten when the interface language changes. */
const MDZ_LANGS = ["ar", "fr", "en"];
let MDZ_LANG = (() => { try {
  const q = new URLSearchParams(location.search).get("lang");
  const s = q || localStorage.getItem("madindz-lang") || "ar";
  return MDZ_LANGS.includes(s) ? s : "ar";
} catch { return "ar"; } })();
const mdzPick = (ar, fr, en) => MDZ_LANG === "fr" ? fr : MDZ_LANG === "en" ? en : ar;
const MDZ_UI_TEXT = {};
let mdzKeys=null, mdzDictReady=false, mdzDictPromise=null;
function mdzEnsureDict(){
  if (mdzDictReady || MDZ_LANG === "ar") return Promise.resolve(mdzDictReady);
  if (mdzDictPromise) return mdzDictPromise;
  mdzDictPromise = new Promise(res => { const s = document.createElement('script');
    s.src='dict-studio.js?v=7185e4a6188a';s.integrity='sha384-6n36yfwTtUGXgLA/ojfiPzHfNvjxcMuniJ3udZp86D9WXc8QHO1eOCRL3QZcNbhc';s.crossOrigin='anonymous';
    s.onload=()=>{ try{ Object.assign(MDZ_UI_TEXT, window.MDZ_UI_TEXT_DATA||{}); mdzKeys=null; mdzDictReady=true; }catch(e){}
      if (mdzDictReady && MDZ_LANG !== "ar") mdzTranslateTree(document.body); res(mdzDictReady); };
    s.onerror=()=>{ mdzDictPromise=null; res(false); };
    document.head.append(s); });
  return mdzDictPromise;
}
function mdzTranslateValue(v) {
  if (MDZ_LANG === "ar") return v;
  const key = String(v || "").trim(), hit = MDZ_UI_TEXT[key];
  const pick = h => h[MDZ_LANG === "fr" ? 0 : 1];
  if (hit) return String(v).replace(key, pick(hit));
  if (!/[\u0600-\u06FF]/.test(key)) return v;
  if (!mdzKeys) mdzKeys = Object.keys(MDZ_UI_TEXT).sort((a,b)=>b.length-a.length);
  let out = String(v);
  for (const k of mdzKeys) {
    if ((k.length < 3 && k !== "،") || !out.includes(k)) continue;
    let res = '', idx = 0;
    while (true) {
      const at = out.indexOf(k, idx);
      if (at < 0) { res += out.slice(idx); break; }
      const before = at > 0 ? out[at-1] : '', after = out[at+k.length] || '';
      if (/[\u0600-\u06FF]/.test(before) || /[\u0600-\u06FF]/.test(after)) { res += out.slice(idx, at+k.length); idx = at+k.length; continue; }
      res += out.slice(idx, at) + pick(MDZ_UI_TEXT[k]); idx = at+k.length;
    }
    out = res;
  }
  return out;
}
const mdzOrigText=new WeakMap(),mdzOrigAttr=new WeakMap();
function mdzTranslateTree(root) {
  root = root || document.body; if (!root) return;
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), nodes = [];
  while (walker.nextNode()) nodes.push(walker.currentNode);
  for (const node of nodes) {
    const parent = node.parentElement; if (!parent) continue;
    if (parent.closest("script,style,textarea,#log,#langSelect")) continue;
    if (!mdzOrigText.has(node)) mdzOrigText.set(node, node.nodeValue);
    const original = mdzOrigText.get(node);
    node.nodeValue = MDZ_LANG !== "ar" ? mdzTranslateValue(original) : original;
  }
  const els = root.querySelectorAll ? root.querySelectorAll("[placeholder],[aria-label],[title]") : [];
  els.forEach(el => {
    if (el.id === "langSelect") return;
    let saved = mdzOrigAttr.get(el);
    if (!saved) { saved = {}; mdzOrigAttr.set(el, saved); }
    for (const attr of ["placeholder", "aria-label", "title"]) {
      if (!el.hasAttribute(attr)) continue;
      if (!(attr in saved)) saved[attr] = el.getAttribute(attr);
      el.setAttribute(attr, mdzTranslateValue(saved[attr]));
    }
  });
}
function mdzApplyLanguage(next, announce) {
  if (MDZ_LANGS.includes(next)) MDZ_LANG = next;
  try { localStorage.setItem("madindz-lang", MDZ_LANG); } catch {}
  document.documentElement.lang = MDZ_LANG;
  document.documentElement.dir = MDZ_LANG === "ar" ? "rtl" : "ltr";
  document.title = mdzPick("Studio MADINDZ — فيديو من نص برك", "Studio MADINDZ — vidéo depuis un texte", "Studio MADINDZ — video from text only");
  const sel = $("langSelect"); if (sel) sel.value = MDZ_LANG;
  const log0=document.getElementById('log');if(log0&&/^جاهز\.|^Prêt\.|^Ready\./.test(log0.textContent.trim()))log0.textContent=log0.textContent.replace(/^جاهز\.|^Prêt\.|^Ready\./,mdzPick('جاهز.','Prêt.','Ready.'));
  if (MDZ_LANG !== "ar") mdzEnsureDict();
  mdzTranslateTree(document.body);
  if (typeof applyTheme === "function") applyTheme(document.documentElement.dataset.theme);
  if (typeof textPreviewDraw === "function") textPreviewDraw();
  if (announce && typeof status === "function")
    status(mdzPick("اللغة: العربية", "Langue : français", "Language: English"));
}
const logEl = $("log"), statusEl = $("status"), bar = $("bar"), prog = $("prog");
let ffmpeg = null, loading = null, running = false, cancelled = false;
let outUrl = null;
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
/*env-end*/
const UA = navigator.userAgent || "";
const IN_APP = detectInApp(UA);
const IS_IOS = detectIOS(UA);
const IS_MOBILE = (navigator.userAgentData && navigator.userAgentData.mobile) || /Android|iPhone|iPad|Mobile/i.test(UA);
const TIER = deviceTier({mobile: IS_MOBILE, deviceMemory: navigator.deviceMemory || 0,
                         cores: navigator.hardwareConcurrency || 0});
function applyTheme(t){
  const theme = t === "light" ? "light" : "dark";
  document.documentElement.dataset.theme = theme;
  try { localStorage.setItem("madindz-theme", theme); } catch (e) {}
  $("backBtn").href = "https://madindz.eu.org/?lang=" + MDZ_LANG + "&theme=" + theme;
  $("themeBtn").textContent = mdzPick("المظهر","Thème","Theme");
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
    show(mdzPick("راك داخل متصفح " + IN_APP + " الداخلي",
        "Tu es dans le navigateur intégré " + IN_APP,
        "You are in the " + IN_APP + " in-app browser"),
      mdzPick("المعالجة تقدر تثقل ولا التحميل يتعطل هنا. الأحسن تفتح الرابط في " +
        (IS_IOS ? "Safari ولا Chrome من قائمة المشاركة" : "Chrome") +
        " — ولا كمّل هنا، الأستوديو يخدم عادي.",
        "Le traitement peut ralentir ou le téléchargement échouer ici. Ouvre plutôt le lien dans " +
        (IS_IOS ? "Safari ou Chrome depuis le menu Partager" : "Chrome") +
        " — ou continue ici, le Studio fonctionne.",
        "Processing may slow down or downloads may fail here. Better open the link in " +
        (IS_IOS ? "Safari or Chrome from the Share menu" : "Chrome") +
        " — or continue here, Studio still works."),
      android);
  } else if (IS_IOS && !isolated) {
    show(mdzPick("متصفحك يخدم بمحرك خفيف","Ton navigateur utilise le moteur léger","Your browser uses the light engine"),
      mdzPick("Safari ما يدعمش تعدد الخيوط هنا، المعالجة تخدم عادي بصح أبطأ شوية. التوليد يخدم عادي.",
        "Safari ne prend pas en charge le multithread ici; ça fonctionne, un peu plus lentement. La génération fonctionne.",
        "Safari does not support multithreading here; it works, a bit slower. Generation still works."),
      false);
  } else if (TIER.name === "low") {
    show(mdzPick("جهازك خفيف، نعاونوك","Appareil léger, on t’aide","Light device, we will help"),
      mdzPick("التوليد في ذاكرة المتصفح بمحرك خفيف، والنتيجة تخرج على جهازك.",
        "Génération légère dans le navigateur, résultat sur ton appareil.",
        "Light generation in the browser, result on your device."),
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
    $("envCopyLink").textContent = mdzTranslateValue("تنسخ ✓ الصقو في Chrome");
  };
  log("env: inApp=" + (IN_APP || "no") + " ios=" + IS_IOS + " mobile=" + !!IS_MOBILE +
      " tier=" + TIER.name + " soft=" + TIER.softMB + "MB hard=" + TIER.hardMB + "MB" +
      " isolated=" + !!isolated);
})();
$("themeBtn").onclick = () => applyTheme(document.documentElement.dataset.theme === "light" ? "dark" : "light");
const preParams = new URLSearchParams(location.search);
function log(m){
  logEl.textContent += "\n" + m;
  if (logEl.textContent.length > 20000) logEl.textContent = logEl.textContent.slice(-12000);
  logEl.scrollTop = logEl.scrollHeight;
}
function mdzStatusText(m){ return mdzTranslateValue(String(m || "")); }
function status(m){ statusEl.innerHTML = "<small></small>"; statusEl.firstChild.textContent = mdzStatusText(m); }
function setBar(p){
  const v = Math.max(0, Math.min(100, Math.round(p || 0)));
  bar.style.width = v + "%"; prog.setAttribute("aria-valuenow", String(v));
  /* Processing log mirrors the same real percentage with its own clear
     bar, so the page never looks frozen; 100% ends on «جاهز.» */
  const lb = $("logBar"), lp = $("logPct");
  if (lb) lb.style.width = v + "%";
  if (lp) lp.textContent = v >= 100 ? "100% · جاهز." : v + "%";
}
let lastLogPhase = "", lastLogPct = -10;
function logProgress(phase, pct){
  const v = Math.max(0, Math.min(100, Math.round(pct || 0)));
  setBar(v);
  if (phase !== lastLogPhase || v >= lastLogPct + 10 || v === 100) {
    lastLogPhase = phase; lastLogPct = v;
    log(phase + " " + v + "%");
  }
  if (running) status(phase + " " + v + "%");
}
const resultState = { blob:null, name:"madindz-text-video.mp4", mime:"video/mp4" };
/* One result per tool: switching tools never loses or mixes results. */
const resultByTool = {};
const toolOfHost = h => h === "reframeCard" ? "reframe"
  : h === "selfieCard" ? "selfie" : h === "explainCard" ? "explain" : "video";
const hostOfTool = t => t === "reframe" ? "reframeCard"
  : t === "selfie" ? "selfieCard" : t === "explain" ? "explainCard" : "step3";
function publishResult(blob, name, mime, url, hostId){
  resultState.blob = blob; resultState.name = name; resultState.mime = mime;
  resultByTool[toolOfHost(hostId)] = { blob, name, mime, url };
  /* The shared result card lives inside the active tool tab, so a
     reframe/selfie result never hides in the video panel. */
  const host = $(hostId || "step3"), oc = $("outCard");
  if (host && oc && oc.parentElement !== host) host.appendChild(oc);
  const dl = $("download");
  dl.href = url; dl.download = name;
  dl.textContent = mime.startsWith("video/") ? mdzTranslateValue("نزّل الفيديو")
    : mime.startsWith("image/") ? mdzTranslateValue("نزّل الصورة")
    : mdzTranslateValue("نزّل النتيجة");
  $("resultName").textContent = "";
  $("shareBtn").hidden = false;
  $("outCard").hidden = false;
}
function downloadResult(){
  if (!resultState.blob || !resultState.blob.size) {
    status("التنزيل ما لقاش النتيجة. عاود التنفيذ، والنتيجة تظهر هنا مع زر التنزيل.");
    showFix("عاود التنفيذ", () => $("runCmd").click());
    return false;
  }
  try {
    const url = URL.createObjectURL(resultState.blob);
    const a = document.createElement("a");
    a.href = url; a.download = resultState.name; a.rel = "noopener";
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 60000);
    status(mdzPick("بدأ التنزيل. إن لم يظهر في جهازك فاضغط «شارك النتيجة».","Téléchargement commencé. S’il n’apparaît pas, touche « Partager le résultat ».","Download started. If it does not appear, tap “Share result”."));
    return true;
  } catch (e) {
    status("التنزيل تعطل في هذا المتصفح. جرّب «شارك النتيجة» ولا افتح الأستوديو في Chrome.");
    showFix(mdzTranslateValue("شارك النتيجة"), () => $("shareBtn").click());
    return false;
  }
}
function setFlowStep(n){
  [1,2,3].forEach(i => {
    const el = $("flowStep"+i); if (!el) return;
    el.classList.toggle("active", i === n);
    el.classList.toggle("done", i < n || n > 3);
    el.querySelector("b").textContent = (i < n || n > 3) ? "" : String(i);
  });
}
function showFix(label, fn){
  const b = $("fixBtn"); if (!b) return;
  if (!label) { b.hidden = true; b.onclick = null; return; }
  b.textContent = mdzStatusText(label); b.hidden = false;
  b.onclick = () => { showFix(null); if (fn) fn(); };
}

/* Tool tabs: one heavy tool visible at a time (owner UI list 28 Dec
   2026). Deep link by #selfie/#video/#reframe or ?tool=, existing
   links keep working; assistant handoff/autostart opens video. */
const TOOL_TABS = ["selfie", "video", "explain", "reframe"];
let activeTool = "selfie";
function activateTool(name){
  if (!TOOL_TABS.includes(name)) name = "selfie";
  activeTool = name;
  document.querySelectorAll("[data-tool-panel]").forEach(el => {
    el.hidden = el.dataset.toolPanel !== name;
  });
  document.querySelectorAll("[data-tool-tab]").forEach(b => {
    const on = b.dataset.toolTab === name;
    b.classList.toggle("selected", on);
    b.setAttribute("aria-selected", String(on));
  });
  try {
    if (location.hash !== "#" + name)
      history.replaceState(null, "", location.pathname + location.search + "#" + name);
  } catch (e) {}
  /* Show this tool's own result, or none — never another tool's. */
  const own = resultByTool[name];
  if (own && own.blob) {
    publishResult(own.blob, own.name, own.mime, own.url, hostOfTool(name));
    const v = $("outVideo");
    if (v && own.mime.startsWith("video/")) { v.src = own.url; v.hidden = false; }
  } else if (resultState.blob) {
    $("outCard").hidden = true;
  }
}
document.querySelectorAll("[data-tool-tab]").forEach(b => {
  b.onclick = () => activateTool(b.dataset.toolTab);
});
window.addEventListener("hashchange", () => {
  const h = location.hash.replace("#", "");
  if (TOOL_TABS.includes(h) && h !== activeTool) activateTool(h);
});
/* Approved Tech result arrives once via handoff token: goal fills the
   sentence, result shows for review. Nothing publishes itself. */
(async () => {
  const token = new URLSearchParams(location.search).get("handoff") || "";
  if (!/^[a-f0-9]{32}$/.test(token)) return;
  try {
    const r = await fetch("https://madindz.eu.org/api/tech/handoff?token=" + token);
    const d = await r.json().catch(() => ({}));
    if (!r.ok || !d.ok) throw new Error("handoff");
    activateTool("video");
    if (d.goal) $("textPrompt").value = d.goal.slice(0, 300);
    const hc = $("hookCard"), ht = $("hookText");
    if (hc && ht && d.result) { ht.textContent = d.result.slice(0, 2000); hc.hidden = false; }
    status(mdzPick("وصلت نتيجة تقني المعتمدة. راجعها ثم اصنع الفيديو.",
      "Résultat Tech approuvé reçu. Relisez-le puis créez la vidéo.",
      "Approved Tech result received. Review it, then create the video."));
    history.replaceState(null, "", location.pathname + "#video");
  } catch (e) {
    status(mdzPick("لم تصل نتيجة تقني. ارجع إلى تقني ووافق مجدداً.",
      "Le résultat Tech n'est pas arrivé. Retournez à Tech et approuvez à nouveau.",
      "The Tech result did not arrive. Go back to Tech and approve again."));
  }
})();
activateTool((location.hash || "").replace("#", "") ||
  new URLSearchParams(location.search).get("tool") || "selfie");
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
/* FFmpeg engine sources: same pinned npm packages from two trusted CDNs.
   jsDelivr first, unpkg only if the first source/import fails. Core is
   aligned with @ffmpeg/ffmpeg 0.12.10 (official usage docs), replacing the
   older 0.12.6 core that could surface as "failed to import ffmpeg-core.js".
   Scripts keep SRI; fetched worker/core/wasm bytes pass pinned SHA-384 before
   Cache API storage or blob execution, so a truncated/HTML cache entry can
   never poison every later attempt. */
const ENGINE_SOURCES = (() => {
  const hash = (globalThis.document?.querySelector('meta[name="mdz-r2-assets"]')?.content || "").trim();
  return [
    ...(/^[a-f0-9]{64}$/.test(hash)
      ? [{name:"MADINDZ R2", base:"/engine/" + hash + "/"}]
      : []),
    {name:"jsDelivr", base:"https://cdn.jsdelivr.net/npm/"},
    {name:"unpkg", base:"https://unpkg.com/"},
  ];
})();
const ENGINE_CACHE = "mdz-ffmpeg-core-0.12.10-v3";
const ENGINE_HASHES = {
  "@ffmpeg/ffmpeg@0.12.10/dist/umd/814.ffmpeg.js":
    "FbQ8Kru8R64sYInfholnDBqLYOCaBYZ4dig9JygFkoVZfRBndt7WQJo6CSCeono9",
  "@ffmpeg/core@0.12.10/dist/umd/ffmpeg-core.js":
    "sKfkiFtvUk+vexk+0EUhEh366190/4WpgUAsUvaxEfyg7+E1Zt5Y5hrsU808g8Q9",
  "@ffmpeg/core@0.12.10/dist/umd/ffmpeg-core.wasm":
    "U1VDhkPYrM3wTCT4/vjSpSsKqG/UjljYrYCI4hBSJ02svbCkxuCi6U6u/peg5vpW",
  "@ffmpeg/core-mt@0.12.10/dist/umd/ffmpeg-core.js":
    "91GpZ3Ow5AIa5wmICIKrQaOAmJPc0sPFNaeuZKtD1Dx7Xr/F8kfGZHM++VOj308v",
  "@ffmpeg/core-mt@0.12.10/dist/umd/ffmpeg-core.wasm":
    "IXnr5PE2UFcQ5DvI5LyubPqmMF46EkyIMlbdn4CNQR1iQ8/2irEkyhDFnVDxv4f/",
  "@ffmpeg/core-mt@0.12.10/dist/umd/ffmpeg-core.worker.js":
    "h19AXK35916sCbdJrzAeYw2kl/zEt4B6PTy94TTPup7kgO7r/7mwb43Orcu+xTW1",
};
async function verifyEngineHash(path, bytes){
  const expected = ENGINE_HASHES[path];
  if (!expected || !globalThis.crypto?.subtle) return false;
  const digest = await crypto.subtle.digest("SHA-384", bytes);
  let bin = "";
  for (const b of new Uint8Array(digest)) bin += String.fromCharCode(b);
  return btoa(bin) === expected;
}
function engineURL(source, path){ return source.base + path; }
function loadScript(src, integrity){
  return new Promise((resolve, reject) => {
    const el = document.createElement("script");
    el.src = src;
    /* CORS mode satisfies COEP require-corp; SRI pins exact package bytes. */
    el.crossOrigin = "anonymous";
    el.referrerPolicy = "no-referrer";
    if (integrity) el.integrity = integrity;
    el.onload = resolve;
    el.onerror = () => { el.remove(); reject(new Error("load " + src)); };
    document.head.appendChild(el);
  });
}
async function loadEngineScript(path, integrity){
  let lastErr = null;
  for (const source of ENGINE_SOURCES) {
    try {
      await loadScript(engineURL(source, path), integrity);
      log("engine script ready: " + path.split("/").pop() + " via " + source.name);
      return;
    } catch (e) {
      lastErr = e;
      log("engine script failed via " + source.name + ": " + path);
    }
  }
  throw new Error("ffmpeg-engine-load:script:" + path + ":" + (lastErr && lastErr.message || lastErr));
}
let engineCachedParts = 0, engineTotalParts = 0;
function engineProgress(pct){
  const v = Math.max(0, Math.min(100, Math.round(pct)));
  setBar(v);
  if ("تحضير المحرك" !== lastLogPhase || v >= lastLogPct + 10 || v === 100) {
    lastLogPhase = "تحضير المحرك"; lastLogPct = v;
    log("تحضير المحرك " + v + "%");
  }
  status(engineCachedParts > 0
    ? "جاري تحضير المحرك من ذاكرة جهازك " + v + "%… بلا تحميل جديد"
    : "جاري تحضير المحرك " + v + "%… يتحمّل أول مرة ويتخزن في جهازك، خلي الصفحة مفتوحة");
}
async function engineCache(){
  if (!("caches" in window)) return null;
  try {
    const keys = await caches.keys();
    await Promise.all(keys.filter(k => k.startsWith("mdz-ffmpeg-") && k !== ENGINE_CACHE)
                          .map(k => caches.delete(k)));
    return await caches.open(ENGINE_CACHE);
  } catch (e) { return null; }
}
function validateEnginePart(kind, bytes){
  if (!bytes || !bytes.length) return false;
  if (kind === "wasm") {
    return bytes.length > 1000000 &&
      bytes[0] === 0x00 && bytes[1] === 0x61 && bytes[2] === 0x73 && bytes[3] === 0x6d;
  }
  const head = new TextDecoder().decode(bytes.subarray(0, Math.min(bytes.length, 262144))).trimStart();
  if (!head || head[0] === "<") return false;
  if (kind === "core") return bytes.length > 50000 && head.includes("createFFmpegCore");
  return bytes.length > 1000;
}
async function readEngineResponse(res, onBytes){
  const total = Number(res.headers.get("content-length")) || 0;
  if (!res.body || !res.body.getReader) {
    const buf = new Uint8Array(await res.arrayBuffer());
    if (onBytes) onBytes(buf.byteLength, total || buf.byteLength);
    return buf;
  }
  const reader = res.body.getReader(), chunks = [];
  let got = 0;
  for (;;) {
    const {done, value} = await reader.read();
    if (done) break;
    chunks.push(value); got += value.length;
    if (onBytes) onBytes(got, total);
  }
  const bytes = new Uint8Array(got);
  let offset = 0;
  for (const chunk of chunks) { bytes.set(chunk, offset); offset += chunk.length; }
  return bytes;
}
async function fetchBlobURL(path, mime, kind, onBytes){
  engineTotalParts++;
  const cacheKey = engineURL(ENGINE_SOURCES[0], path);
  const cache = await engineCache();
  if (cache) {
    try {
      const cached = await cache.match(cacheKey);
      if (cached) {
        const bytes = await readEngineResponse(cached, onBytes);
        if (validateEnginePart(kind, bytes) &&
            await verifyEngineHash(path, bytes)) {
          engineCachedParts++;
          log("engine cache hit: " + path.split("/").pop());
          return URL.createObjectURL(new Blob([bytes], {type:mime}));
        }
        await cache.delete(cacheKey);
        log("engine cache invalid, refetching: " + path.split("/").pop());
      }
    } catch (e) { log("engine cache read failed: " + (e && e.message)); }
  }
  let lastErr = null;
  for (const source of ENGINE_SOURCES) {
    const url = engineURL(source, path);
    try {
      const res = await fetch(url, {mode:"cors", credentials:"omit", cache:"reload", referrerPolicy:"no-referrer", integrity:"sha384-" + ENGINE_HASHES[path]});
      if (!res.ok) throw new Error("HTTP " + res.status);
      const bytes = await readEngineResponse(res, onBytes);
      if (!validateEnginePart(kind, bytes) ||
          !(await verifyEngineHash(path, bytes)))
        throw new Error("invalid " + kind + " bytes " + bytes.length);
      if (cache) {
        try {
          await cache.put(cacheKey, new Response(bytes, {headers:{"content-type":mime}}));
          log("engine cached: " + path.split("/").pop());
        } catch (e) { log("engine cache put failed (quota?): " + (e && e.message)); }
      }
      log("engine part ready: " + path.split("/").pop() + " via " + source.name);
      return URL.createObjectURL(new Blob([bytes], {type:mime}));
    } catch (e) {
      lastErr = e;
      log("engine part failed via " + source.name + ": " + path + " " + (e && e.message || e));
    }
  }
  throw new Error("ffmpeg-engine-load:" + kind + ":" + path + ":" + (lastErr && lastErr.message || lastErr));
}
async function loadFFmpeg(){
  if (ffmpeg) return ffmpeg;
  if (loading) return loading;
  loading = (async () => {
    engineCachedParts = 0; engineTotalParts = 0;
    engineProgress(2);
    await Promise.all([
      loadEngineScript("@ffmpeg/ffmpeg@0.12.10/dist/umd/ffmpeg.js",
        "sha384-HJcOheArWWImG8iIDY0pbuK4nyRXZYGkzfaCq+ghw2CcjBlDShKWGpC9sTL42Lcu"),
      loadEngineScript("@ffmpeg/util@0.12.1/dist/umd/index.js",
        "sha384-77TSno5UBOIFbP0dHjJN2umKfrf22jDQ8tKw2BfJqKvoJfUsWnmtW6a5LlkDVdNu"),
    ]);
    engineProgress(12);
    if (!window.FFmpegWASM || !window.FFmpegUtil) throw new Error("ffmpeg-engine-load:globals missing");
    const { FFmpeg } = window.FFmpegWASM;
    /* Multi-thread core when cross-origin isolated (COOP+COEP), otherwise
       single-thread. Class/core/wasm/pthread all run from validated blob:
       URLs because Workers must be same-origin. */
    const isolated = window.crossOriginIsolated && typeof SharedArrayBuffer !== "undefined";
    const tryCore = async mt => {
      const corePath = "@ffmpeg/" + (mt ? "core-mt" : "core") + "@0.12.10/dist/umd";
      const parts = {};
      const onPart = name => (got, total) => {
        parts[name] = [got, total];
        let g = 0, t = 0;
        for (const k in parts) { g += parts[k][0]; t += parts[k][1]; }
        if (t > 0) engineProgress(12 + 80 * Math.min(1, g / t));
      };
      const jobs = [
        fetchBlobURL("@ffmpeg/ffmpeg@0.12.10/dist/umd/814.ffmpeg.js", "text/javascript", "worker", onPart("worker")),
        fetchBlobURL(corePath + "/ffmpeg-core.js", "text/javascript", "core", onPart("core")),
        fetchBlobURL(corePath + "/ffmpeg-core.wasm", "application/wasm", "wasm", onPart("wasm")),
      ];
      if (mt) jobs.push(fetchBlobURL(corePath + "/ffmpeg-core.worker.js", "text/javascript", "pthread", onPart("pthread")));
      const [classWorkerURL, coreURL, wasmURL, workerURL] = await Promise.all(jobs);
      engineProgress(94);
      const ff = new FFmpeg();
      ff.on("log", ({message}) => { logBuffer.push(message); log(message); });
      ff.on("progress", ({progress}) => {
        const v = Math.max(0, Math.min(100, Math.round(progress * 100)));
        if (running) logProgress("راني نعالج بوضع التوافق…", v);
        else setBar(v);
      });
      let timer = null;
      try {
        await Promise.race([
          ff.load(mt ? { classWorkerURL, coreURL, wasmURL, workerURL }
                     : { classWorkerURL, coreURL, wasmURL }),
          new Promise((_, reject) => { timer = setTimeout(
            () => reject(new Error("ffmpeg-engine-load:import timeout")), 60000); }),
        ]);
      } catch (e) {
        try { ff.terminate(); } catch (_) {}
        throw e;
      } finally { if (timer) clearTimeout(timer); }
      return ff;
    };
    let ff, mode;
    if (isolated) {
      try { ff = await tryCore(true); mode = "multi-thread"; }
      catch (e) {
        log("multi-thread core failed, falling back: " + (e && e.message));
        status("المحرك السريع ما تحمّلش، نعاود بمحرك خفيف من مصدر آخر…");
        ff = await tryCore(false); mode = "single-thread (fallback)";
      }
    } else {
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
function setRunning(on){
  running = on;
  $("runCmd").disabled = on;
  $("cancelBtn").hidden = !on;
  document.querySelectorAll("#textCard textarea, #textCard button, #textCard input")
    .forEach(b => b.disabled = on);
  if (on) { const lb = $("logBox"); if (lb) lb.open = false;
    lastLogPhase = ""; lastLogPct = -10; }
}
$("cancelBtn").onclick = () => {
  if (!running) return;
  cancelled = true;
  if (ffmpeg) { try { ffmpeg.terminate(); } catch (e) {} }
  ffmpeg = null; loading = null;
  status("أوقفت المعالجة. يمكنك البدء من جديد.");
};

$("download").addEventListener("click", e => {
  e.preventDefault();
  downloadResult();
});
/* Platform buttons open the device share sheet with the ready file;
   the user picks TikTok/Reels/WhatsApp there — honest, no fake direct
   posting. Download is the clear fallback when sharing is unavailable. */
async function shareResult(platform){
  if (!resultState.blob) return;
  const f = new File([resultState.blob], resultState.name, {type:resultState.mime});
  const kind = resultState.mime.startsWith("image/") ? "صورة" : "فيديو";
  try {
    if (navigator.canShare && navigator.canShare({files:[f]})) {
      if (platform)
        status(mdzPick("تفتح قائمة مشاركة جهازك، اختر منها.","La liste de partage de ton appareil s’ouvre, choisis-y.","Your device share list opens; choose from it."));
      await navigator.share({files:[f], title:kind + " MADINDZ",
        text: platform ? kind + " جاهز لـ " + platform : kind + " جاهز"});
      status(mdzPick("تمت مشاركة النتيجة.","Résultat partagé.","Result shared."));
    } else {
      status(mdzPick("المشاركة المباشرة لا تعمل هنا. نزّل النتيجة وشاركها من جهازك.",
        "Le partage direct ne fonctionne pas ici. Télécharge le résultat et partage-le depuis ton appareil.",
        "Direct sharing does not work here. Download the result and share it from your device."));
      downloadResult();
    }
  } catch (e) {
    if (e && e.name !== "AbortError")
      status(mdzPick("لم تكتمل المشاركة. النتيجة باقية عندك، نزّلها وشاركها بنفسك.","Le partage n’a pas abouti. Le résultat reste chez toi, télécharge-le et partage-le toi-même.","Sharing did not finish. The result stays with you; download and share it yourself."));
  }
}
$("shareBtn").onclick = () => shareResult("");
/* ===== Text-only video: one sentence -> 3 drawn scenes + generated
   music, rendered by the same FFmpeg plan compiler. No upload, no
   server, no stock media: Canvas draws, WebAudio composes. ===== */
/*textgen-start*/
function textStyleFromPrompt(prompt){
  const t = String(prompt || "");
  if (/اشرح|شرح|كيفاش|علاش|واش هي|واش هو|فهمّني|فهمني|explain/i.test(t)) return "explain";
  if (/نقاط|خطوات|أسباب|فوائد|معلوم|درس|تعلّم|تعلم|إنفوجرافيك/.test(t)) return "info";
  if (/بودكاست|اقتباس|نصيحة|قال|صوت|موجات/.test(t)) return "wave";
  if (/حكمة|قصة|تاريخ|صبر|دعاء|شعر|عتيق|مخطوط|نجاح/.test(t)) return "manuscript";
  return "cards";
}
function textScenes(prompt){
  const clean = String(prompt || "").replace(/\s+/g, " ").trim().slice(0, 300);
  const parts = clean.split(/[.!؟?،,؛;\n]+/).map(s => s.trim()).filter(Boolean);
  if (parts.length >= 3)
    return [parts[0], parts.slice(1, -1).join("، "), parts[parts.length - 1]];
  if (parts.length === 2) {
    const w = parts[1].split(" ");
    if (w.length >= 4) {
      const h = Math.ceil(w.length / 2);
      return [parts[0], w.slice(0, h).join(" "), w.slice(h).join(" ")];
    }
    return [parts[0], parts[1], parts[0]];
  }
  const words = clean.split(" ").filter(Boolean);
  if (words.length >= 3) {
    const a = Math.ceil(words.length / 3), b = Math.ceil((words.length - a) / 2);
    return [words.slice(0, a).join(" "), words.slice(a, a + b).join(" "),
      words.slice(a + b).join(" ") || words[words.length - 1]];
  }
  return [clean, clean, clean];
}
/* Explainer for the public: any topic, one journey to the goal.
   Studio structures the user's/assistant's own words only — it never
   invents facts. A bare topic gets honest framing, not fake content. */
function textExplainScenes(prompt){
  const clean = String(prompt || "").replace(/\s+/g, " ").trim().slice(0, 300)
    .replace(/^(اشرح|شرح)( لي|لي)?[:\s]*/i, "").trim();
  const topic = clean || "الموضوع";
  const parts = clean.split(/[.!؟?،,؛;:\n]+|\s+ثم\s+|\s+وبعدها\s+/)
    .map(x => x.trim()).filter(Boolean);
  const labels = ["ما هذا؟", "لماذا يهم؟", "كيف يعمل؟", "الهدف"];
  let bodies;
  if (parts.length >= 4)
    bodies = [parts[0], parts[1], parts.slice(2, -1).join("، "), parts[parts.length - 1]];
  else if (parts.length === 3)
    bodies = [parts[0], parts[1], parts[2], "تفهمه وتطبقه ببساطة"];
  else if (parts.length === 2)
    bodies = [parts[0], parts[1], "خطوة بخطوة دون تعقيد", "تفهمه وتطبقه ببساطة"];
  else
    bodies = [topic, "لتفهمه جيداً قبل أن تبدأ",
      "نقسمه خطوة بخطوة دون تعقيد", "تفهم " + topic + " ببساطة"];
  return labels.map((label, i) => label + "\n" + bodies[i]);
}
function textKeyword(scene){
  const words = String(scene || "").split(/\s+/).filter(Boolean);
  const num = words.find(w => /[0-9٠-٩%]/.test(w));
  if (num) return num;
  return words.filter(w => w.length >= 4).sort((x, y) => y.length - x.length)[0] || "";
}
/* Structured handoff (assistant -> Studio): hook + 3 scenes, built
   deterministically from the user's own words — nothing invented.
   Stored once on the same origin, read once, then erased. */
const HANDOFF_KEY = "madindz-studio-handoff";
const HANDOFF_STYLES = ["manuscript", "cards", "wave", "info", "explain"];
function buildStudioHandoff(prompt){
  const clean = String(prompt || "").replace(/\s+/g, " ").trim().slice(0, 300);
  if (!clean) return null;
  const style = /دين|قرآن|حديث|إيمان|تاريخ|حضارة/.test(clean) ? "manuscript"
    : textStyleFromPrompt(clean);
  const ex = style === "explain" ? textExplainScenes(clean) : null;
  const scenes = ex ? [ex[0], ex[1], ex[3]] : textScenes(clean);
  const first = clean.split(/[.!؟?،,؛;:\n]+/).map(x => x.trim()).filter(Boolean)[0] || clean;
  return { hook: first.slice(0, 90), scenes, style,
    cta: "شاركه مع من يحتاج إليه", autostart: false };
}
function cleanStudioHandoff(d){
  if (!d || typeof d !== "object" || !Array.isArray(d.scenes)) return null;
  const scenes = d.scenes.slice(0, 3)
    .map(x => String(x || "").replace(/\s+/g, " ").trim().slice(0, 160));
  if (scenes.length !== 3 || scenes.some(x => !x)) return null;
  const hook = String(d.hook || scenes[0]).replace(/\s+/g, " ").trim().slice(0, 90);
  return { hook, scenes,
    style: HANDOFF_STYLES.includes(d.style) ? d.style : "",
    cta: String(d.cta || "").replace(/\s+/g, " ").trim().slice(0, 60),
    autostart: d.autostart === true };
}
/* Saved visual identity: account name only, on this device only.
   Sanitised hard (length, symbols, bidi controls) — it is drawn on
   canvas as text, never injected as HTML. Our lens logo stays. */
const BRAND_KEY = "madindz-studio-brand";
const brandIdentity = { name: "", show: true };
function cleanBrandName(v){
  return String(v || "")
    .replace(/[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069<>"'`\\]/g, "")
    .replace(/[^\p{L}\p{N} _.\-@]/gu, "")
    .replace(/\s+/g, " ").trim().slice(0, 24).replace(/^@+$/, "");
}
function loadBrandIdentity(storage){
  try {
    const d = JSON.parse(storage.getItem(BRAND_KEY) || "null");
    if (!d || typeof d !== "object") return { name: "", show: true };
    return { name: cleanBrandName(d.name), show: d.show !== false };
  } catch (e) { return { name: "", show: true }; }
}
function saveBrandIdentity(storage, name, show){
  const clean = { name: cleanBrandName(name), show: show !== false };
  try { storage.setItem(BRAND_KEY, JSON.stringify(clean)); } catch (e) {}
  return clean;
}
function clearBrandIdentity(storage){
  try { storage.removeItem(BRAND_KEY); } catch (e) {}
  return { name: "", show: true };
}
function progressPct(done, total){
  if (!(total > 0)) return 0;
  return Math.max(0, Math.min(100, Math.round(done / total * 100)));
}

/* Natural motion: easing, keyword->visual units (1.5-2.5s each). */
function easeOutCubic(t){ t=Math.max(0,Math.min(1,t)); return 1-Math.pow(1-t,3); }
function easeOutBack(t){ t=Math.max(0,Math.min(1,t));
  const c=1.70158; return 1+(c+1)*Math.pow(t-1,3)+c*Math.pow(t-1,2); }
const KEYWORD_VISUALS=[
  ["clock",/وقت|ساعة|دقيقة|يوم|صباح|ليل/],
  ["speed",/سرعة|سريع|بسرعة|مندفع/],
  ["coin",/مال|دراهم|فلوس|سعر|دينار|دج/],
  ["question",/سؤال|علاش|كيفاش|واش|؟|\?/],
  ["check",/نجاح|صح|تمام|كمل|هدف|وصل/],
  ["list",/خدمة|خدمتك|مهام|قائمة|تنظيم|خطوات/],
  ["chart",/صعود|يصعد|نمو|زيادة|تطور|تقدم/],
  ["phone",/هاتف|تيليفون|واتساب|اتصال/],
  ["tag",/بيع|تخفيض|عرض|سلعة|متجر|محل/],
  ["book",/تعلم|درس|قراءة|كتاب|علم|دراسة/],
  ["heart",/حب|قلب|صحة|راحة|هدوء|صبر/],
  ["sun",/شمس|طاقة|ضوء|نهار/]];
function keywordVisuals(text){
  const t=String(text||""); const found=[];
  for(const [kind,re] of KEYWORD_VISUALS){
    const m=t.match(re); if(m) found.push({kind,at:m.index});
  }
  found.sort((a,b)=>a.at-b.at);
  let kinds=found.map(f=>f.kind).filter((k,i,a)=>a.indexOf(k)===i);
  /* Owner example order: clock -> task list -> rising chart. */
  if(kinds.includes("clock")&&kinds.includes("list"))
    kinds=["clock","list","chart"]; /* ربح الوقت في خدمتك -> chart rises */
  return kinds.slice(0,3);
}
function visualAt(text,at){
  const kinds=keywordVisuals(text);
  if(!kinds.length) return "";
  const seg=Math.min(kinds.length-1,
    Math.floor(Math.max(0,Math.min(.999,at))*kinds.length));
  return kinds[seg];
}
function drawKeywordVisual(x,kind,at,style,grad,cx,cy,pulse){
  if(!kind) return;
  const segT=(at*3)%1, pop=easeOutBack(Math.min(1,segT*3+.25))*pulseScale(pulse);
  const ink=style==="manuscript"?"#8a5a2b":"#ffffff";
  x.save(); x.translate(cx,cy); x.scale(pop,pop);
  x.globalAlpha=.92; x.lineCap="round"; x.lineJoin="round";
  x.strokeStyle=ink; x.fillStyle=grad; x.lineWidth=13;
  const circ=r=>{x.beginPath();x.arc(0,0,r,0,6.29);x.stroke();};
  if(kind==="clock"){ circ(86);
    const a=at*12.56;
    x.beginPath();x.moveTo(0,0);x.lineTo(Math.sin(a)*58,-Math.cos(a)*58);x.stroke();
    x.beginPath();x.moveTo(0,0);x.lineTo(Math.sin(a/12)*40,-Math.cos(a/12)*40);x.stroke();
  }else if(kind==="speed"){
    x.beginPath();x.moveTo(-110,0);x.lineTo(70,0);x.stroke();
    x.beginPath();x.moveTo(30,-52);x.lineTo(112,0);x.lineTo(30,52);x.stroke();
    x.lineWidth=8;
    for(const dy of[-64,64]){x.beginPath();x.moveTo(-130,dy);x.lineTo(-30,dy);x.stroke();}
  }else if(kind==="coin"){ circ(84); circ(62);
    x.fillStyle=ink;x.font="800 84px system-ui,Arial";x.textAlign="center";x.textBaseline="middle";x.fillText("د",0,4);
  }else if(kind==="question"){
    x.fillStyle=ink;x.font="800 190px system-ui,Arial";x.textAlign="center";x.textBaseline="middle";
    x.fillText("؟",0,Math.sin(at*6.28)*10);
  }else if(kind==="check"){ circ(86);
    x.beginPath();x.moveTo(-48,2);x.lineTo(-14,38);x.lineTo(56,-42);x.stroke();
  }else if(kind==="list"){
    if(x.roundRect){x.beginPath();x.roundRect(-84,-104,168,208,22);x.stroke();}
    else x.strokeRect(-84,-104,168,208);
    for(let i=0;i<3;i++){const y=-56+i*56;
      x.beginPath();x.moveTo(-58,y);x.lineTo(-42,y+14);x.lineTo(-14,y-18);x.stroke();
      x.beginPath();x.moveTo(6,y);x.lineTo(58,y);x.stroke();}
  }else if(kind==="chart"){
    x.beginPath();x.moveTo(-104,84);x.lineTo(-104,-84);x.moveTo(-104,84);x.lineTo(104,84);x.stroke();
    const g=easeOutCubic(Math.min(1,segT*1.6+.2));
    x.strokeStyle=grad;x.lineWidth=17;x.beginPath();
    x.moveTo(-84,58);x.lineTo(-30,58-52*g);x.lineTo(18,58-30*g);x.lineTo(82,58-118*g);x.stroke();
    x.fillStyle=grad;x.beginPath();x.arc(82,58-118*g,15,0,6.29);x.fill();
  }else if(kind==="phone"){
    if(x.roundRect){x.beginPath();x.roundRect(-52,-104,104,208,26);x.stroke();}
    else x.strokeRect(-52,-104,104,208);
    x.beginPath();x.moveTo(-24,72);x.lineTo(24,72);x.stroke();
  }else if(kind==="tag"){
    x.beginPath();x.moveTo(-88,-40);x.lineTo(20,-88);x.lineTo(96,-12);x.lineTo(-12,96);x.lineTo(-88,20);x.closePath();x.stroke();
    circ(0); x.beginPath();x.arc(38,-38,15,0,6.29);x.stroke();
  }else if(kind==="book"){
    x.beginPath();x.moveTo(0,-84);x.quadraticCurveTo(-70,-112,-104,-84);
    x.lineTo(-104,84);x.quadraticCurveTo(-52,58,0,84);
    x.quadraticCurveTo(52,58,104,84);x.lineTo(104,-84);
    x.quadraticCurveTo(70,-112,0,-84);x.stroke();
    x.beginPath();x.moveTo(0,-84);x.lineTo(0,84);x.stroke();
  }else if(kind==="heart"){
    x.beginPath();x.moveTo(0,86);
    x.bezierCurveTo(-128,8,-84,-96,-28,-96);
    x.bezierCurveTo(-6,-96,0,-78,0,-62);
    x.bezierCurveTo(0,-78,6,-96,28,-96);
    x.bezierCurveTo(84,-96,128,8,0,86);x.stroke();
  }else if(kind==="sun"){ circ(54);
    for(let i=0;i<8;i++){const a=i*Math.PI/4+at*.6;
      x.beginPath();x.moveTo(Math.cos(a)*72,Math.sin(a)*72);
      x.lineTo(Math.cos(a)*104,Math.sin(a)*104);x.stroke();}
  }
  x.restore();
}

/* Optional voice layer (28 Dec 2026): pure PCM helpers, on-device only.
   Silence trim + light enhance + ducking mix into the SAME unified PCM
   that feeds Pro (AAC) and FFmpeg (WAV). No voice = music only. */
const VOICE_MAX_SEC = 30;
function capVoicePCM(ch, sr, maxSec){
  const max = Math.floor((maxSec || VOICE_MAX_SEC) * sr);
  return ch.length > max ? ch.slice(0, max) : ch;
}
function trimSilencePCM(ch, sr){
  if (!ch || !ch.length) return new Float32Array(0);
  const win = Math.max(1, Math.floor(sr * .02));
  let peak = 0;
  for (let i = 0; i < ch.length; i++) peak = Math.max(peak, Math.abs(ch[i]));
  if (!peak) return new Float32Array(0);
  const thr = Math.max(.008, peak * .07);
  const active = [];
  for (let s = 0; s < ch.length; s += win) {
    let sum = 0; const e = Math.min(ch.length, s + win);
    for (let i = s; i < e; i++) sum += ch[i] * ch[i];
    active.push(Math.sqrt(sum / Math.max(1, e - s)) > thr);
  }
  let first = active.indexOf(true), last = active.lastIndexOf(true);
  if (first < 0) return new Float32Array(0);
  const pad = Math.floor(sr * .12);
  const start = Math.max(0, first * win - pad);
  const end = Math.min(ch.length, (last + 1) * win + pad);
  /* compress long internal pauses (>0.9s) down to ~0.35s, light touch */
  const keepGap = Math.floor(sr * .35), maxGap = Math.floor(sr * .9);
  const out = []; let gapStart = -1;
  for (let i = start; i < end; i++) {
    const a = active[Math.floor(i / win)];
    if (!a && gapStart < 0) gapStart = i;
    if (a && gapStart >= 0) {
      const gap = i - gapStart;
      const from = gap > maxGap ? i - keepGap : gapStart;
      for (let j = from; j < i; j++) out.push(ch[j]);
      gapStart = -1;
    }
    if (a) out.push(ch[i]);
  }
  if (gapStart >= 0) for (let j = gapStart; j < end; j++) out.push(ch[j]);
  return Float32Array.from(out);
}
function enhanceVoicePCM(ch, sr){
  if (!ch || !ch.length) return new Float32Array(0);
  const out = new Float32Array(ch.length);
  const rc = 1 / (2 * Math.PI * 80), dt = 1 / sr, alpha = rc / (rc + dt);
  let y = 0, prev = 0, peak = 0, sum = 0;
  for (let i = 0; i < ch.length; i++) {
    y = alpha * (y + ch[i] - prev); prev = ch[i]; /* gentle highpass */
    let v = y;
    const a = Math.abs(v); /* soft compressor above -18dB-ish */
    if (a > .12) v = Math.sign(v) * (.12 + (a - .12) * .45);
    out[i] = v; peak = Math.max(peak, Math.abs(v)); sum += v * v;
  }
  const rms = Math.sqrt(sum / out.length) || 1;
  const gain = Math.min(.89 / Math.max(peak, 1e-6), .18 / rms, 16);
  for (let i = 0; i < out.length; i++)
    out[i] = Math.max(-.95, Math.min(.95, out[i] * gain));
  return out;
}
function mixVoiceMusicPCM(music, voice, sr, totalSec){
  const n = Math.floor(totalSec * sr);
  const out = new Float32Array(n);
  if (!voice || !voice.length) {
    for (let i = 0; i < n; i++) out[i] = music && music[i] || 0;
    return out;
  }
  const win = Math.max(1, Math.floor(sr * .03));
  let duck = 1;
  for (let i = 0; i < n; i++) {
    if (i % win === 0) {
      let sum = 0; const e = Math.min(voice.length, i + win);
      for (let j = i; j < e; j++) sum += voice[j] * voice[j];
      const rms = e > i ? Math.sqrt(sum / (e - i)) : 0;
      const target = rms > .02 ? .22 : 1; /* music dips while speaking */
      duck += (target - duck) * .55; /* smoothed, no pumping clicks */
    }
    const v = (music && music[i] || 0) * duck + (voice[i] || 0);
    out[i] = Math.max(-.98, Math.min(.98, v));
  }
  return out;
}
/* Split screen + audio-reactive zoom (28 Dec 2026): pure helpers.
   The pulse envelope is precomputed ONCE from the same unified PCM
   that feeds Pro (AAC) and FFmpeg (WAV), so preview and both engines
   breathe identically. Small cap, smoothed attack/release: no jitter,
   no shaking. Split is one optional toggle; off = exactly as before. */
function splitLayout(){
  return { splitY: 960, visualCy: 560, textY: 1420 };
}
function audioPulseEnvelope(ch, sr, hopSec){
  const hop = hopSec || .05;
  if (!ch || !ch.length || !(sr > 0)) return { hop, values: new Float32Array(0) };
  const win = Math.max(1, Math.floor(sr * hop));
  const n = Math.ceil(ch.length / win), rms = new Float32Array(n);
  for (let b = 0; b < n; b++) {
    let sum = 0; const e = Math.min(ch.length, (b + 1) * win);
    for (let i = b * win; i < e; i++) sum += ch[i] * ch[i];
    rms[b] = Math.sqrt(sum / Math.max(1, e - b * win));
  }
  const sorted = Float32Array.from(rms).sort();
  const ref = Math.max(sorted[Math.floor(sorted.length * .9)] || 0, 1e-6);
  const values = new Float32Array(n); let cur = 0;
  for (let b = 0; b < n; b++) {
    const target = Math.max(0, Math.min(1, rms[b] / ref));
    cur += (target - cur) * (target > cur ? .55 : .18); /* smooth, no jitter */
    values[b] = cur;
  }
  return { hop, values };
}
function pulseAt(env, t){
  if (!env || !env.values || !env.values.length || !(env.hop > 0)) return 0;
  const pos = Math.max(0, t) / env.hop;
  const i = Math.min(env.values.length - 1, Math.floor(pos));
  const j = Math.min(env.values.length - 1, i + 1);
  const f = Math.max(0, Math.min(1, pos - i));
  return Math.max(0, Math.min(1, env.values[i] * (1 - f) + env.values[j] * f));
}
function pulseScale(p){
  return 1 + .035 * Math.max(0, Math.min(1, p || 0)); /* cap +3.5% */
}
/*textgen-end*/
const textState = { style: "auto", split: false };
const voiceState = { pcm: null, sr: 44100, url: "", recording: false,
  stream: null, recorder: null, chunks: [], timer: null, started: 0 };
function textSeedRand(seed){
  let a = seed >>> 0;
  return () => { a |= 0; a = a + 0x6D2B79F5 | 0;
    let t = Math.imul(a ^ a >>> 15, 1 | a);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}
function textWrap(x, text, maxW){
  const words = String(text || "").split(/\s+/).filter(Boolean);
  const lines = []; let line = [];
  for (const w of words) {
    const trial = line.concat(w).join(" ");
    if (line.length && x.measureText(trial).width > maxW) { lines.push(line); line = [w]; }
    else line.push(w);
  }
  if (line.length) lines.push(line);
  return lines.length ? lines : [[String(text || "")]];
}
function textDrawWords(x, lines, cx, cy, lh, base, hi, keyword, t, act){
  const space = x.measureText(" ").width;
  const total = lines.reduce((n, l) => n + l.length, 0) || 1;
  /* Interactive captions: the active word follows scene time word by
     word (RTL order = reading order here), coloured + slightly bigger.
     Static renders (t null: preview, thumbs, FFmpeg still) keep only
     the keyword highlight — no fake motion claimed there. */
  const activeIdx = t == null ? -1
    : Math.min(total - 1, Math.floor(Math.max(0, Math.min(1, t)) * total));
  let seen = 0;
  let y = cy - (lines.length - 1) * lh / 2;
  x.textAlign = "right"; x.textBaseline = "middle";
  for (const line of lines) {
    const widths = line.map(w => x.measureText(w).width);
    let px = cx + (widths.reduce((s, w) => s + w, 0) + space * (line.length - 1)) / 2;
    line.forEach((w, i) => {
      /* Kinetic typography: words land one by one in the first 45% of
         the scene with a soft pop; t>=1 is exactly the static look. */
      const at = total > 1 ? seen / total : 0;
      const isActive = seen === activeIdx;
      const local = t == null ? 1
        : Math.max(0, Math.min(1, (t - at * .45) / .18));
      seen++;
      if (local > 0) {
        const pop = easeOutBack(local) * (isActive ? 1.14 : 1);
        x.save();
        x.globalAlpha *= local;
        x.translate(px - widths[i] / 2, y + (1 - local) * 26);
        x.scale(pop, pop);
        x.fillStyle = isActive ? (act || hi)
          : keyword && w === keyword ? hi : base;
        x.fillText(w, widths[i] / 2, 0);
        if (isActive) { /* small underline, same active colour */
          x.globalAlpha *= .9;
          x.fillRect(-widths[i] / 2, lh * .34, widths[i], 6);
        }
        x.restore();
      }
      px -= widths[i] + space;
    });
    y += lh;
  }
}
/* Small lens/cloud brand mark at the top of every frame (owner order:
   logo only, no MADINDZ word, small, never distracting). ~64px on the
   1216x2160 canvas = 57 units here; centred under the progress bar
   (y=44) and above the explainer label pill (y=150). */
function drawBrandMark(x){
  const cx = 540, cy = 112;
  x.save(); x.globalAlpha = .88;
  const g = x.createLinearGradient(cx - 32, cy - 24, cx + 32, cy + 24);
  g.addColorStop(0, "#0b5ed7"); g.addColorStop(.55, "#7b4ddb");
  g.addColorStop(1, "#e2497f");
  x.fillStyle = g;
  x.beginPath(); x.arc(cx - 17, cy + 7, 15, 0, 6.29); x.fill();
  x.beginPath(); x.arc(cx, cy - 5, 20, 0, 6.29); x.fill();
  x.beginPath(); x.arc(cx + 18, cy + 8, 14, 0, 6.29); x.fill();
  x.beginPath();
  if (x.roundRect) x.roundRect(cx - 31, cy + 2, 62, 20, 10);
  else x.rect(cx - 31, cy + 2, 62, 20);
  x.fill();
  x.strokeStyle = "#ffffff"; x.lineWidth = 4;
  x.beginPath(); x.arc(cx, cy + 3, 11, 0, 6.29); x.stroke();
  x.fillStyle = "#ffffff";
  x.beginPath(); x.arc(cx, cy + 3, 4, 0, 6.29); x.fill();
  x.restore();
}
function drawBrandName(x, style){
  const name = brandIdentity.show ? cleanBrandName(brandIdentity.name) : "";
  if (!name) return;
  x.save();
  x.font = "700 34px system-ui,Arial,sans-serif";
  x.textAlign = "center"; x.textBaseline = "middle";
  const w = Math.min(760, x.measureText(name).width + 56);
  x.globalAlpha = .82;
  x.fillStyle = style === "manuscript"
    ? "rgba(90,58,20,.55)" : "rgba(8,16,38,.55)";
  x.beginPath();
  if (x.roundRect) x.roundRect(540 - w / 2, 1786, w, 58, 29);
  else x.rect(540 - w / 2, 1786, w, 58);
  x.fill();
  x.fillStyle = style === "manuscript" ? "#f7e8c8" : "#ffffff";
  x.fillText(name, 540, 1816);
  x.restore();
}
/* Poster eye-catch (owner order 28 Dec 2026): backlight halo, glowing
   smoke, light rays and rich trico-inspired layers (emerald / white /
   red) blended with the locked identity gradient — no club logos, no
   copied posters. One drawPosterFX inside drawTextScene, so preview,
   Pro and FFmpeg frames match exactly. Weak-phone budget: capped
   particles/smoke, radial gradients only, NO per-frame blur filter. */
/*poster-start*/
const POSTER_PARTICLE_CAP = 28, POSTER_SMOKE_CAP = 10;
function posterHook(sec, idx){
  if (idx !== 0) return .35;
  if (sec == null) return .8; /* static thumb/poster still catches eye */
  return Math.max(.3, Math.min(1, 1.25 - Math.max(0, sec) * .75));
}
function posterSmokePuffs(sec){
  const t = sec == null ? .35 : Math.max(0, sec), out = [];
  for (let i = 0; i < POSTER_SMOKE_CAP; i++) {
    const u = (i / POSTER_SMOKE_CAP + t * (.03 + (i % 4) * .008)) % 1;
    out.push({ x: 120 + ((i * 173) % 840) + Math.sin(t * .7 + i * 1.7) * 46,
      y: 1840 - u * 1560, r: 150 + (i % 5) * 52,
      a: .05 + .07 * Math.sin(u * Math.PI), c: i % 3 });
  }
  return out;
}
function drawPosterFX(x, style, idx, at, sec, split, word, fontFam, textY){
  const W = 1080, H = 1920, hook = posterHook(sec, idx);
  const light = style === "manuscript";
  const cy = split ? 540 : style === "explain" ? 760 : 800;
  x.save();
  if (!light) x.globalCompositeOperation = "lighter";
  /* Backlight: identity halo centre, emerald left, red right (trico
     layers), strongest in the first second, then a calm glow. */
  const halos = [[W / 2, cy, 640, "123,77,219", .20],
    [90, 420, 560, "10,150,90", .16], [990, 460, 560, "200,16,46", .15],
    [W / 2, 1760, 620, "11,94,215", .13]];
  for (const [hx, hy, hr, rgb, ha] of halos) {
    const g = x.createRadialGradient(hx, hy, 0, hx, hy, hr);
    const a = (light ? ha * .45 : ha) * (.55 + hook);
    g.addColorStop(0, "rgba(" + rgb + "," + a.toFixed(3) + ")");
    g.addColorStop(1, "rgba(" + rgb + ",0)");
    x.fillStyle = g; x.fillRect(0, 0, W, H);
  }
  /* Light rays fanning slowly from the halo, capped and cheap. */
  x.lineCap = "round";
  for (let i = 0; i < 12; i++) {
    const a = i * Math.PI / 6 + at * .22 + (sec || 0) * .05;
    x.strokeStyle = i % 3 === 0 ? "rgba(16,185,129,.55)"
      : i % 3 === 1 ? "rgba(255,255,255,.5)" : "rgba(226,73,127,.55)";
    x.globalAlpha = (light ? .035 : .05) + .075 * hook;
    x.lineWidth = 20;
    x.beginPath(); x.moveTo(W / 2, cy);
    x.lineTo(W / 2 + Math.cos(a) * 980, cy + Math.sin(a) * 980);
    x.stroke();
  }
  x.globalAlpha = 1;
  /* Glowing smoke: capped puffs drifting up, tinted trico/identity. */
  const tints = light ? ["176,122,46", "90,120,70", "154,52,18"]
    : ["16,185,129", "255,255,255", "226,73,127"];
  for (const p of posterSmokePuffs(sec)) {
    const g = x.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r);
    const a = p.a * (light ? .6 : 1) * (.6 + hook * .8);
    g.addColorStop(0, "rgba(" + tints[p.c] + "," + a.toFixed(3) + ")");
    g.addColorStop(1, "rgba(" + tints[p.c] + ",0)");
    x.fillStyle = g;
    x.beginPath(); x.arc(p.x, p.y, p.r, 0, 6.29); x.fill();
  }
  x.restore();
  /* Readability plate behind captions: glow never eats the words. */
  x.save();
  const plate = x.createRadialGradient(W / 2, textY, 0, W / 2, textY, 560);
  plate.addColorStop(0, light ? "rgba(247,232,200,.34)"
    : "rgba(4,10,28,.42)");
  plate.addColorStop(1, "rgba(4,10,28,0)");
  x.fillStyle = plate; x.fillRect(0, textY - 560, W, 1120);
  x.restore();
  /* First-second hook word: huge, easeOutBack pop, then fades back so
     word-by-word captions stay the readable hero. */
  if (word && hook > .3) {
    const pop = easeOutBack(sec == null ? 1 : Math.min(1, sec * 2.4 + .15));
    x.save();
    x.translate(W / 2, split ? 500 : style === "explain" ? 700 : 420);
    x.scale(pop, pop);
    x.font = "900 158px " + fontFam;
    x.textAlign = "center"; x.textBaseline = "middle";
    x.globalAlpha = .10 + .5 * Math.max(0, hook - .3) / .7;
    x.strokeStyle = light ? "rgba(138,90,43,.8)" : "rgba(255,255,255,.85)";
    x.lineWidth = 3; if (x.strokeText) x.strokeText(word, 0, 0);
    x.fillStyle = light ? "rgba(58,36,16,.55)" : "rgba(255,255,255,.6)";
    x.fillText(word, 0, 0);
    x.restore();
  }
}
/*poster-end*/
function drawTextScene(canvas, scene, style, idx, anim, opts){
  const x = canvas.getContext("2d");
  const k = canvas.width / 1080;
  const at = anim ? Math.max(0, Math.min(1, anim.t)) : 1;
  x.save(); x.scale(k, k);
  if (anim) { /* slow continuous zoom, centred, no layout jump */
    const z = 1 + .12 * easeOutCubic(at); /* Ken Burns 1.0 -> 1.12 */
    x.translate(540 + (at - .5) * 26, 960); x.scale(z, z);
    x.translate(-540, -960);
  }
  const W = 1080, H = 1920, rnd = textSeedRand(1234 + idx * 777);
  const grad = x.createLinearGradient(0, 0, W, H);
  grad.addColorStop(0, "#0b5ed7"); grad.addColorStop(.55, "#7b4ddb");
  grad.addColorStop(1, "#e2497f");
  let base = "#ffffff", hi = "#ff7aa8", fontFam = "system-ui,'Segoe UI',Arial,sans-serif";
  let textY = 960, maxW = 880, sceneText = scene;
  const split = !!(opts && opts.split), lay = splitLayout();
  const pulse = anim && anim.pulse || 0;
  if (style === "manuscript") {
    const bg = x.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, "#f4e3bc"); bg.addColorStop(1, "#dfc088");
    x.fillStyle = bg; x.fillRect(0, 0, W, H);
    x.fillStyle = "rgba(122,82,32,.16)";
    for (let i = 0; i < 900; i++) x.fillRect(rnd() * W, rnd() * H, 2.4, 2.4);
    x.strokeStyle = "#8a5a2b"; x.lineWidth = 6; x.strokeRect(56, 56, W - 112, H - 112);
    x.lineWidth = 2; x.strokeRect(84, 84, W - 168, H - 168);
    x.fillStyle = "#8a5a2b";
    for (const [cx, cy] of [[56,56],[W-56,56],[56,H-56],[W-56,H-56]]) {
      x.save(); x.translate(cx, cy); x.rotate(Math.PI / 4);
      x.fillRect(-17, -17, 34, 34); x.restore();
    }
    base = "#3a2410"; hi = "#9a3412";
    fontFam = "Georgia,'Times New Roman',serif"; maxW = 800;
  } else if (style === "wave") {
    x.fillStyle = "#070d24"; x.fillRect(0, 0, W, H);
    for (let i = 0; i < 56; i++) {
      const bx = 70 + i * (W - 140) / 55;
      const bh = (90 + Math.abs(Math.sin(i * .55 + idx + at * 9)) * 330 +
        Math.abs(Math.sin(i * .13 + at * 4)) * 120) * (1 + .18 * pulse);
      x.fillStyle = grad; x.globalAlpha = .5 + .5 * Math.abs(Math.sin(i * .4));
      const bw = 9;
      x.beginPath();
      const wcy = split ? 620 : 1280;
      if (x.roundRect) x.roundRect(bx - bw / 2, wcy - bh / 2, bw, bh, 5);
      else x.rect(bx - bw / 2, wcy - bh / 2, bw, bh);
      x.fill();
    }
    x.globalAlpha = 1; textY = 700;
  } else if (style === "info") {
    x.fillStyle = "#0a1128"; x.fillRect(0, 0, W, H);
    x.strokeStyle = "rgba(255,255,255,.07)"; x.lineWidth = 1;
    for (let gx = 90; gx < W; gx += 90) { x.beginPath(); x.moveTo(gx, 0); x.lineTo(gx, H); x.stroke(); }
    for (let gy = 90; gy < H; gy += 90) { x.beginPath(); x.moveTo(0, gy); x.lineTo(W, gy); x.stroke(); }
    x.fillStyle = grad; x.textAlign = "center"; x.textBaseline = "middle";
    x.font = "800 " + (split ? 240 : 330) + "px " + fontFam;
    x.fillText("0" + (idx + 1), W / 2, split ? 380 : 520);
    textY = 1180;
  } else if (style === "explain") {
    /* ONE background for the whole video: same sky, same winding path.
       It scrolls (parallax hills/stars) and the traveller dot walks the
       path to the goal flag as global progress advances — scene changes
       never restart the world. Static renders use idx, Pro uses anim.g. */
    const prog = Math.max(0, Math.min(1,
      anim && anim.g != null ? anim.g : idx / 3));
    const sky = x.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, "#081426"); sky.addColorStop(.6, "#141038");
    sky.addColorStop(1, "#2a0f2e");
    x.fillStyle = sky; x.fillRect(0, 0, W, H);
    const srnd = textSeedRand(4242);
    for (let i = 0; i < 90; i++) {
      const sx = srnd() * W;
      const sy = (srnd() * H + prog * 260 * (0.4 + srnd())) % H;
      x.globalAlpha = .25 + srnd() * .55; x.fillStyle = "#ffffff";
      x.beginPath(); x.arc(sx, sy, 1.6 + srnd() * 2.6, 0, 6.29); x.fill();
    }
    x.globalAlpha = 1;
    for (const [baseY, amp, col, par] of
        [[1560, 90, "rgba(11,94,215,.20)", 140],
         [1720, 70, "rgba(123,77,219,.24)", 260]]) {
      x.fillStyle = col; x.beginPath(); x.moveTo(0, H);
      for (let hx = 0; hx <= W; hx += 60)
        x.lineTo(hx, baseY + Math.sin((hx + prog * par) / 190) * amp);
      x.lineTo(W, H); x.closePath(); x.fill();
    }
    const P = [[300, 1820], [920, 1420], [170, 920], [700, 330]];
    const pathPt = u => {
      const v = 1 - u;
      return [v*v*v*P[0][0] + 3*v*v*u*P[1][0] + 3*v*u*u*P[2][0] + u*u*u*P[3][0],
              v*v*v*P[0][1] + 3*v*v*u*P[1][1] + 3*v*u*u*P[2][1] + u*u*u*P[3][1]];
    };
    x.lineCap = "round";
    for (const [wdt, col, dash] of [[26, "rgba(255,255,255,.14)", []],
                                    [7, grad, [2, 26]]]) {
      x.strokeStyle = col; x.lineWidth = wdt; x.setLineDash(dash);
      x.beginPath(); x.moveTo(P[0][0], P[0][1]);
      x.bezierCurveTo(P[1][0], P[1][1], P[2][0], P[2][1], P[3][0], P[3][1]);
      x.stroke();
    }
    x.setLineDash([]);
    /* travelled part glows solid */
    x.strokeStyle = grad; x.lineWidth = 9; x.beginPath();
    for (let u = 0; u <= prog; u += .02) {
      const [px3, py3] = pathPt(u);
      if (u === 0) x.moveTo(px3, py3); else x.lineTo(px3, py3);
    }
    x.stroke();
    for (let m = 0; m < 4; m++) {
      const [mx, my] = pathPt(m / 3), done = prog >= m / 3 - .001;
      x.beginPath(); x.arc(mx, my, m === idx ? 46 : 36, 0, 6.29);
      x.fillStyle = done ? grad : "rgba(255,255,255,.14)"; x.fill();
      x.strokeStyle = "rgba(255,255,255,.55)"; x.lineWidth = 3; x.stroke();
      x.fillStyle = "#ffffff"; x.textAlign = "center"; x.textBaseline = "middle";
      x.font = "800 38px " + fontFam; x.fillText(String(m + 1), mx, my + 2);
    }
    /* goal flag at the end of the same path */
    const [gx, gy] = pathPt(1);
    x.strokeStyle = "#ffffff"; x.lineWidth = 7;
    x.beginPath(); x.moveTo(gx, gy); x.lineTo(gx, gy - 150); x.stroke();
    x.fillStyle = grad; x.beginPath();
    x.moveTo(gx, gy - 150); x.lineTo(gx - 118, gy - 112);
    x.lineTo(gx, gy - 74); x.closePath(); x.fill();
    const [tx, ty] = pathPt(prog);
    const pulse = 20 + 6 * Math.sin(at * 6.28);
    const glow = x.createRadialGradient(tx, ty, 0, tx, ty, 90);
    glow.addColorStop(0, "rgba(255,255,255,.95)");
    glow.addColorStop(.35, "rgba(226,73,127,.65)");
    glow.addColorStop(1, "rgba(226,73,127,0)");
    x.fillStyle = glow; x.beginPath(); x.arc(tx, ty, 90, 0, 6.29); x.fill();
    x.fillStyle = "#ffffff"; x.beginPath();
    x.arc(tx, ty, Math.max(12, pulse), 0, 6.29); x.fill();
    const nl = String(scene || "").indexOf("\n");
    const label = nl > 0 ? String(scene).slice(0, nl) : "";
    sceneText = nl > 0 ? String(scene).slice(nl + 1) : scene;
    if (label) {
      x.font = "800 52px " + fontFam;
      const lw = x.measureText(label).width + 84;
      x.fillStyle = grad; x.beginPath();
      if (x.roundRect) x.roundRect((W - lw) / 2, 150, lw, 96, 48);
      else x.rect((W - lw) / 2, 150, lw, 96);
      x.fill();
      x.fillStyle = "#ffffff"; x.textAlign = "center"; x.textBaseline = "middle";
      x.fillText(label, W / 2, 200);
    }
    x.fillStyle = "rgba(8,16,38,.62)";
    x.strokeStyle = "rgba(255,255,255,.30)"; x.lineWidth = 2;
    x.beginPath();
    if (x.roundRect) x.roundRect(80, 1150, W - 160, 470, 44);
    else x.rect(80, 1150, W - 160, 470);
    x.fill(); x.stroke();
    textY = 1385; maxW = 800;
  } else { /* cards */
    x.fillStyle = "#0b1226"; x.fillRect(0, 0, W, H);
    const blobs = [[180, 320, "#0b5ed7"], [920, 620, "#7b4ddb"], [240, 1560, "#e2497f"]];
    blobs.forEach(([bx0, by, col], bi) => {
      const bx = bx0 + (at - .5) * (40 + bi * 46); /* parallax layers */
      const rg = x.createRadialGradient(bx, by, 0, bx, by, 520);
      rg.addColorStop(0, col + "aa"); rg.addColorStop(1, col + "00");
      x.fillStyle = rg; x.fillRect(0, 0, W, H);
    });
    x.fillStyle = "rgba(255,255,255,.09)";
    x.strokeStyle = "rgba(255,255,255,.28)"; x.lineWidth = 2;
    const cardY = split ? 1040 : 560, cardH = split ? 760 : 800;
    x.beginPath();
    if (x.roundRect) x.roundRect(90, cardY, W - 180, cardH, 48);
    else x.rect(90, cardY, W - 180, cardH);
    x.fill(); x.stroke();
    x.fillStyle = grad; x.fillRect(90, cardY, W - 180, 10);
    maxW = 780;
  }
  drawPosterFX(x, style, idx, at, anim ? anim.sec : null, split,
    String(sceneText || "").trim().split(/\s+/)[0] || "", fontFam,
    split ? lay.textY : textY);
  if (split) {
    /* Elegant divider: gradient line + small diamond, no clutter.
       Upper half = animated visuals, lower = text/captions. */
    textY = lay.textY;
    x.save();
    x.fillStyle = grad; x.globalAlpha = .9;
    x.beginPath();
    if (x.roundRect) x.roundRect(90, lay.splitY - 3, W - 180, 6, 3);
    else x.rect(90, lay.splitY - 3, W - 180, 6);
    x.fill();
    x.translate(W / 2, lay.splitY); x.rotate(Math.PI / 4);
    x.fillRect(-13, -13, 26, 26);
    x.restore();
  }
  let px = 88, lines = [];
  while (px > 40) {
    x.font = "800 " + px + "px " + fontFam;
    lines = textWrap(x, sceneText, maxW);
    if (lines.length <= 5) break;
    px -= 8;
  }
  textDrawWords(x, lines, W / 2, textY, px * 1.45, base, hi,
    textKeyword(sceneText), anim ? at : null,
    style === "manuscript" ? "#b91c1c" : "#ffd166");
  drawKeywordVisual(x, visualAt(sceneText, anim ? at : .5), anim ? at : .5,
    style, grad, W / 2, split ? lay.visualCy : style === "explain" ? 985 : 330,
    pulse);
  if (anim && idx === (anim.n || 3) - 1 && at > .62) {
    /* Ending: clear CTA + identity, fades in with easing. */
    const cta = (opts && opts.cta) || "شاركه مع من يحتاج إليه";
    x.save(); x.globalAlpha = easeOutCubic((at - .62) / .3);
    x.font = "800 46px " + fontFam; x.textAlign = "center";
    x.textBaseline = "middle";
    const cw = Math.min(840, x.measureText(cta).width + 90);
    x.fillStyle = grad; x.beginPath();
    if (x.roundRect) x.roundRect(W / 2 - cw / 2, 1648, cw, 92, 46);
    else x.rect(W / 2 - cw / 2, 1648, cw, 92);
    x.fill(); x.fillStyle = "#ffffff"; x.fillText(cta, W / 2, 1696);
    x.restore();
  }
  drawBrandMark(x);
  if (!opts || !opts.noBrand) drawBrandName(x, style);
  if (anim) {
    /* Light particles drifting up + smart top progress (scene ticks). */
    const prnd = textSeedRand(9871 + idx * 131);
    for (let i = 0; i < POSTER_PARTICLE_CAP; i++) {
      const px2 = prnd() * W, speed = .25 + prnd() * .75;
      const py2 = (prnd() * H - at * H * speed) % H;
      const r = 2 + prnd() * 5;
      x.globalAlpha = .12 + .3 * Math.abs(Math.sin(at * 6.28 + i));
      x.fillStyle = style === "manuscript" ? "#b07a2e" : "#ffffff";
      x.beginPath(); x.arc(px2, py2 < 0 ? py2 + H : py2, r, 0, 6.29); x.fill();
    }
    x.globalAlpha = 1;
    const g = Math.max(0, Math.min(1, anim.g == null ? at : anim.g));
    x.fillStyle = style === "manuscript"
      ? "rgba(122,82,32,.25)" : "rgba(255,255,255,.22)";
    x.fillRect(64, 44, W - 128, 9);
    x.fillStyle = grad;
    x.fillRect(64, 44, (W - 128) * g, 9);
    for (let i = 1; i < (anim.n || 3); i++) {
      x.fillStyle = style === "manuscript" ? "#f4e3bc" : "#0b1226";
      x.fillRect(64 + (W - 128) * i / (anim.n || 3) - 2, 42, 4, 13);
    }
  }
  x.restore();
}
/* Unified renderer: ONE drawFrame(t) for preview, Pro and FFmpeg.
   Only compression differs — same frames, same motion, same captions. */
function drawFrame(canvas, blend, scenes, style, t, totalDur, dur, td, opts){
  const start = i => i * (dur - td);
  let idx = 0;
  while (idx < scenes.length - 1 && t >= start(idx + 1)) idx++;
  const local = Math.max(0, Math.min(1, (t - start(idx)) / dur));
  const pulse = pulseAt(opts && opts.pulse, t);
  drawTextScene(canvas, scenes[idx], style, idx,
    { t: local, sec: t, g: totalDur ? t / totalDur : 0, n: scenes.length, pulse }, opts);
  const nextAt = idx < scenes.length - 1 ? start(idx + 1) : Infinity;
  if (blend && style !== "explain" && idx < scenes.length - 1 &&
      t >= nextAt - td) { /* 0.3s crossfade into next scene */
    const a = easeOutCubic((t - (nextAt - td)) / td);
    drawTextScene(blend, scenes[idx + 1], style, idx + 1,
      { t: 0, sec: t, g: totalDur ? t / totalDur : 0, n: scenes.length, pulse }, opts);
    const bx = canvas.getContext("2d");
    bx.save(); bx.globalAlpha = a; bx.drawImage(blend, 0, 0); bx.restore();
  }
  return idx;
}
/* Music composed mathematically: soft chord pad + pentatonic plucks +
   a filtered-noise whoosh at each scene change. No audio files. */
async function textMusicRender(style, totalDur, sceneDur){
  const OC = window.OfflineAudioContext || window.webkitOfflineAudioContext;
  if (!OC) return null;
  const sr = 44100, ctx = new OC(1, Math.ceil(sr * totalDur), sr);
  const master = ctx.createGain(); master.gain.value = .8;
  const lp = ctx.createBiquadFilter(); lp.type = "lowpass";
  lp.frequency.value = 800; lp.Q.value = .4; /* warm, no harshness */
  const comp = ctx.createDynamicsCompressor();
  master.connect(lp); lp.connect(comp); comp.connect(ctx.destination);
  const roots = { manuscript: 196, cards: 220, wave: 174.61, info: 261.63, explain: 233.08 };
  const root = roots[style] || 220;
  const chords = [[1, 1.189, 1.498], [0.891, 1.122, 1.335],
    [1.122, 1.335, 1.682], [0.749, 0.944, 1.122]];
  for (let s = 0; s * sceneDur < totalDur; s++) {
    const t0 = s * sceneDur, chord = chords[s % chords.length];
    for (const ratio of chord) {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = "sine"; o.frequency.value = root * ratio / 2; /* warm low */
      /* ADSR envelope: soft attack/decay, no clicks */
      g.gain.setValueAtTime(0, t0);
      g.gain.linearRampToValueAtTime(.055, t0 + .45);
      g.gain.exponentialRampToValueAtTime(.038, t0 + 1.1);
      g.gain.setValueAtTime(.038, Math.max(t0 + 1.1, t0 + sceneDur - .55));
      g.gain.linearRampToValueAtTime(0, t0 + sceneDur);
      o.connect(g); g.connect(master);
      o.start(t0); o.stop(t0 + sceneDur + .05);
    }
    if (s > 0) { /* whoosh */
      const len = Math.floor(sr * .35), buf = ctx.createBuffer(1, len, sr);
      const d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
      const src = ctx.createBufferSource(); src.buffer = buf;
      const bp = ctx.createBiquadFilter(); bp.type = "bandpass"; bp.Q.value = 1.2;
      bp.frequency.setValueAtTime(400, t0 - .15);
      bp.frequency.exponentialRampToValueAtTime(2400, t0 + .2);
      const g = ctx.createGain(); g.gain.value = .07;
      src.connect(bp); bp.connect(g); g.connect(master);
      src.start(t0 - .15);
    }
  }
  const scale = [1, 1.122, 1.26, 1.498, 1.682, 2];
  for (let t = .25, i = 0; t < totalDur - .3; t += .5, i++) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = "sine";
    o.frequency.value = root * scale[(i * 2 + (i % 3)) % scale.length];
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(.045, t + .02);
    g.gain.exponentialRampToValueAtTime(.0001, t + .45);
    o.connect(g); g.connect(master);
    o.start(t); o.stop(t + .5);
  }
  for (let s = 1; s * sceneDur < totalDur; s++) { /* soft check click */
    const t0 = s * sceneDur, o = ctx.createOscillator(), g = ctx.createGain();
    o.type = "sine"; o.frequency.setValueAtTime(880, t0);
    o.frequency.exponentialRampToValueAtTime(660, t0 + .09);
    g.gain.setValueAtTime(0, t0);
    g.gain.linearRampToValueAtTime(.035, t0 + .012);
    g.gain.exponentialRampToValueAtTime(.0001, t0 + .12);
    o.connect(g); g.connect(master); o.start(t0); o.stop(t0 + .14);
  }
  const rendered = await ctx.startRendering();
  return { sr, ch: rendered.getChannelData(0) };
}
/* ONE unified PCM for both engines: generated music, ducked under the
   optional recorded voice when present. No voice = music only. */
async function textAudioPCM(style, totalDur, sceneDur){
  const music = await textMusicRender(style, totalDur, sceneDur);
  if (!music) return null;
  const voice = voiceState.pcm && voiceState.pcm.length
    ? voiceState.pcm : null;
  if (!voice) return { sr: music.sr, ch: music.ch, voice: false };
  return { sr: music.sr, voice: true,
    ch: mixVoiceMusicPCM(music.ch, voice, music.sr, totalDur) };
}
function pcmToWAV(sr, ch){
  const n = ch.length;
  const wav = new DataView(new ArrayBuffer(44 + n * 2));
  const wstr = (off, s) => { for (let i = 0; i < s.length; i++) wav.setUint8(off + i, s.charCodeAt(i)); };
  wstr(0, "RIFF"); wav.setUint32(4, 36 + n * 2, true); wstr(8, "WAVEfmt ");
  wav.setUint32(16, 16, true); wav.setUint16(20, 1, true);
  wav.setUint16(22, 1, true); wav.setUint32(24, sr, true);
  wav.setUint32(28, sr * 2, true); wav.setUint16(32, 2, true);
  wav.setUint16(34, 16, true); wstr(36, "data");
  wav.setUint32(40, n * 2, true);
  for (let i = 0; i < n; i++) {
    const v = Math.max(-1, Math.min(1, ch[i]));
    wav.setInt16(44 + i * 2, v * 32767, true);
  }
  return new Uint8Array(wav.buffer);
}
/* Handoff scenes, once applied, are the source of truth for preview
   and export (lightly editable in 3 short fields). Editing the main
   sentence by hand clears them — the newest words win, no stale mix. */
const handoffState = { hook: "", scenes: null, cta: "", autostart: false };
function currentScenes(prompt, style){
  if (handoffState.scenes) {
    const edited = [1, 2, 3].map(i => $("scene" + i).value.trim());
    if (edited.every(Boolean)) return edited;
  }
  return style === "explain" ? textExplainScenes(prompt) : textScenes(prompt);
}
function applyHandoff(d){
  const clean = cleanStudioHandoff(d);
  if (!clean) return false;
  handoffState.hook = clean.hook;
  handoffState.scenes = clean.scenes;
  handoffState.cta = clean.cta || "";
  handoffState.autostart = clean.autostart === true;
  $("hookText").textContent = clean.hook;
  $("hookCard").hidden = false;
  clean.scenes.forEach((sc, i) => { $("scene" + (i + 1)).value = sc; });
  $("sceneFields").hidden = false;
  $("textPrompt").value = clean.scenes
    .map(sc => sc.includes("\n") ? sc.split("\n").slice(1).join(" ") : sc)
    .join("، ").slice(0, 300);
  if (clean.style) {
    textState.style = clean.style;
    document.querySelectorAll("[data-text-style]").forEach(o => {
      const on = o.dataset.textStyle === clean.style;
      o.classList.toggle("selected", on);
      o.setAttribute("aria-pressed", String(on));
    });
  }
  textPreviewDraw();
  status(mdzPick("وصل السيناريو ✓ العنوان والمشاهد جاهزين، اضغط «اصنع الفيديو».",
    "Scénario reçu ✓ titre et scènes prêts, touche « Créer la vidéo ».",
    "Scenario received ✓ hook and scenes ready, tap “Create video”."));
  return true;
}
function frameOpts(pulseEnv){
  return { cta: handoffState.cta || "", split: textState.split,
    pulse: pulseEnv || null };
}
/* Preview pulse: same unified PCM, computed once per style/duration/
   voice (debounced while typing), then the preview breathes exactly
   like the export. Until it lands the pulse is honestly 0. */
let previewPulse = { key: "", env: null, timer: 0 };
function schedulePreviewPulse(style, totalDur, dur){
  const key = style + "|" + totalDur.toFixed(2) + "|" +
    (voiceState.pcm ? voiceState.pcm.length : 0);
  if (previewPulse.key === key) return;
  previewPulse.key = key;
  clearTimeout(previewPulse.timer);
  previewPulse.timer = setTimeout(async () => {
    try {
      const a = await textAudioPCM(style, totalDur + .5, dur);
      if (previewPulse.key !== key) return;
      previewPulse.env = a ? audioPulseEnvelope(a.ch, a.sr) : null;
      textPreviewDraw();
    } catch (e) { /* pulse stays 0, preview unchanged */ }
  }, 500);
}
let previewBlend = null, previewRaf = 0, previewT0 = 0;
function textPreviewDraw(){
  const cv = $("textPreview"); if (!cv) return;
  const prompt = $("textPrompt").value.trim() ||
    "حكمة جزائرية عن الصبر والنجاح";
  const style = textState.style === "auto"
    ? textStyleFromPrompt(prompt) : textState.style;
  const scenes = currentScenes(prompt, style);
  const dur = 3.5, td = 0.3;
  const totalDur = dur * scenes.length - td * (scenes.length - 1);
  schedulePreviewPulse(style, totalDur, dur);
  if (!previewBlend) { previewBlend = document.createElement("canvas");
    previewBlend.width = cv.width; previewBlend.height = cv.height; }
  /* Live preview = same unified drawFrame, looping, paused when the
     page is hidden or a render is running (battery honesty). */
  cancelAnimationFrame(previewRaf); previewT0 = performance.now();
  const tick = now => {
    if (document.hidden || running) { previewRaf = 0; return; }
    const t = ((now - previewT0) / 1000) % (totalDur + .6);
    drawFrame(cv, previewBlend, scenes, style,
      Math.min(t, totalDur - .01), totalDur, dur, td,
      frameOpts(previewPulse.env));
    previewRaf = requestAnimationFrame(tick);
  };
  drawFrame(cv, previewBlend, scenes, style, .4, totalDur, dur, td,
    frameOpts(previewPulse.env));
  previewRaf = requestAnimationFrame(tick);
}
/* Style thumbnails: tiny canvases drawn by the same drawTextScene —
   a real miniature of the result, no external images, drawn once. */
function drawStyleThumbs(){
  const sample = { manuscript: "حكمة عن الصبر", cards: "عرضك يبان هنا",
    wave: "نصيحة تهدّي البال", info: "نقاط واضحة 01",
    explain: "الهدف \nتوصل ببساطة" };
  document.querySelectorAll("[data-thumb]").forEach(cv => {
    try { drawTextScene(cv, sample[cv.dataset.thumb] || "جملتك هنا",
      cv.dataset.thumb, 0, null, { noBrand: true }); } catch (e) {}
  });
}
document.querySelectorAll("[data-text-style]").forEach(b => b.onclick = () => {
  textState.style = b.dataset.textStyle;
  document.querySelectorAll("[data-text-style]").forEach(o => {
    const on = o === b;
    o.classList.toggle("selected", on);
    o.setAttribute("aria-pressed", String(on));
  });
  textPreviewDraw();
});
if ($("splitBtn")) $("splitBtn").onclick = () => {
  textState.split = !textState.split;
  $("splitBtn").classList.toggle("selected", textState.split);
  $("splitBtn").setAttribute("aria-pressed", String(textState.split));
  textPreviewDraw();
};
if ($("textPrompt")) $("textPrompt").addEventListener("input", () => {
  if (handoffState.scenes) {
    handoffState.scenes = null; handoffState.hook = "";
    $("hookCard").hidden = true; $("sceneFields").hidden = true;
  }
  textPreviewDraw();
});
[1, 2, 3].forEach(i => {
  const el = $("scene" + i);
  if (el) el.addEventListener("input", textPreviewDraw);
});
/* Ready hooks (Viral Hooks بالدارجة): one tap fills a strong Darija
   sentence and the live preview starts at once. Moral/advice/riddle
   only — no invented facts, no fake numbers. User edits freely. */
/*hooks-start*/
const HOOK_TEXTS = {
  story: "قصة عبرة: راجل تعب سنين وما شافش نتيجة، بصح ما حبسش. نهار وصل، فهم بلي الصبر ما كانش وقت ضايع، كان هو الطريق. العبرة: كمّل، راك أقرب مما تظن",
  wow: "معلومة تصدمك: أغلب الناس تحبس قبل خطوة وحدة من الهدف، ماشي لأنها ما تقدرش، بصح لأنها تعبت في الطريق. الخطوة الجاية تقدر تبدّل كلش، ما تحبسش درك",
  biz: "نصيحة للمشاريع: ما تبيعش المنتج، بيع النتيجة لي يحس بيها الزبون. صوّر مليح، اكتب بالدارجة، ورد بسرعة. الثقة تجيب الزبون، والجودة تخليه يرجع",
  riddle: "لغز سريع: عندي مدن بلا ديار، وغابات بلا شجر، وأنهار بلا ماء. شكون أنا؟ فكّر مليح قبل ما تجاوب… الجواب: الخريطة",
};
function hookText(key){
  return Object.prototype.hasOwnProperty.call(HOOK_TEXTS, key)
    ? HOOK_TEXTS[key] : "";
}
/*hooks-end*/
document.querySelectorAll("[data-hook]").forEach(b => b.onclick = () => {
  const text = hookText(b.dataset.hook);
  if (!text) return;
  const promptEl = $("textPrompt");
  promptEl.value = text;
  document.querySelectorAll("[data-hook]").forEach(o => {
    const on = o === b;
    o.classList.toggle("selected", on);
    o.setAttribute("aria-pressed", String(on));
  });
  /* Same path as typing by hand: clears any stale handoff scenes and
     restarts the live preview immediately. */
  promptEl.dispatchEvent(new Event("input", { bubbles: true }));
  promptEl.scrollIntoView({ block: "center", behavior: "smooth" });
});
/* Saved identity wiring: device-only, sanitised on every keystroke. */
{
  const saved = loadBrandIdentity(localStorage);
  brandIdentity.name = saved.name; brandIdentity.show = saved.show;
  const nameEl = $("brandName"), showEl = $("brandShow");
  if (nameEl) nameEl.value = saved.name;
  if (showEl) showEl.checked = saved.show;
  const syncBrand = () => {
    const clean = saveBrandIdentity(localStorage,
      nameEl ? nameEl.value : "", showEl ? showEl.checked : true);
    brandIdentity.name = clean.name; brandIdentity.show = clean.show;
    textPreviewDraw();
  };
  if (nameEl) nameEl.addEventListener("input", syncBrand);
  if (showEl) showEl.addEventListener("change", syncBrand);
  const clearEl = $("brandClear");
  if (clearEl) clearEl.onclick = () => {
    const clean = clearBrandIdentity(localStorage);
    brandIdentity.name = clean.name; brandIdentity.show = clean.show;
    if (nameEl) nameEl.value = "";
    if (showEl) showEl.checked = true;
    textPreviewDraw();
    status(mdzPick("تمسحت الهوية من جهازك.",
      "Identité effacée de ton appareil.", "Identity cleared from your device."));
  };
}
/* ===== Pro engine: WebCodecs hardware encode + own MP4 muxer =====
   Frames are drawn and encoded faster than real time (no MediaRecorder,
   no waiting the video duration). No external muxer library: the boxes
   below are ours, pure and unit-tested. Any failure anywhere in this
   path falls back to the FFmpeg plan compiler — never a dead end. */
/*promux-start*/
function mp4Box(type, ...parts){
  let size = 8;
  for (const p of parts) size += p.length;
  const out = new Uint8Array(size), dv = new DataView(out.buffer);
  dv.setUint32(0, size);
  for (let i = 0; i < 4; i++) out[4 + i] = type.charCodeAt(i);
  let off = 8;
  for (const p of parts) { out.set(p, off); off += p.length; }
  return out;
}
function mp4U8(...vals){ return new Uint8Array(vals); }
function mp4U16(v){ const b = new Uint8Array(2); new DataView(b.buffer).setUint16(0, v); return b; }
function mp4U32(v){ const b = new Uint8Array(4); new DataView(b.buffer).setUint32(0, v >>> 0); return b; }
function mp4FullBox(type, version, flags, ...parts){
  return mp4Box(type, mp4U8(version, (flags >> 16) & 255,
    (flags >> 8) & 255, flags & 255), ...parts);
}
function mp4Stts(samples){
  const runs = [];
  for (const s of samples) {
    const last = runs[runs.length - 1];
    if (last && last[1] === s.duration) last[0]++;
    else runs.push([1, s.duration]);
  }
  const parts = [mp4U32(runs.length)];
  for (const [count, delta] of runs) parts.push(mp4U32(count), mp4U32(delta));
  return mp4FullBox("stts", 0, 0, ...parts);
}
function mp4Track(track, chunkOffset){
  const dur = track.samples.reduce((n, s) => n + s.duration, 0);
  const movieDur = Math.round(dur * 1000 / track.timescale);
  const isVideo = track.kind === "video";
  const tkhd = mp4FullBox("tkhd", 0, 3,
    mp4U32(0), mp4U32(0), mp4U32(track.id), mp4U32(0), mp4U32(movieDur),
    mp4U32(0), mp4U32(0), mp4U16(0), mp4U16(0),
    mp4U16(isVideo ? 0 : 0x0100), mp4U16(0),
    mp4U32(0x00010000), mp4U32(0), mp4U32(0),
    mp4U32(0), mp4U32(0x00010000), mp4U32(0),
    mp4U32(0), mp4U32(0), mp4U32(0x40000000),
    mp4U32(isVideo ? track.width << 16 : 0),
    mp4U32(isVideo ? track.height << 16 : 0));
  const mdhd = mp4FullBox("mdhd", 0, 0,
    mp4U32(0), mp4U32(0), mp4U32(track.timescale), mp4U32(dur),
    mp4U16(0x55c4), mp4U16(0));
  const hdlr = mp4FullBox("hdlr", 0, 0, mp4U32(0),
    mp4U8(...[...(isVideo ? "vide" : "soun")].map(c => c.charCodeAt(0))),
    mp4U32(0), mp4U32(0), mp4U32(0),
    mp4U8(...[...(isVideo ? "VideoHandler" : "SoundHandler")]
      .map(c => c.charCodeAt(0)), 0));
  const mediaHeader = isVideo
    ? mp4FullBox("vmhd", 0, 1, mp4U16(0), mp4U16(0), mp4U16(0), mp4U16(0))
    : mp4FullBox("smhd", 0, 0, mp4U16(0), mp4U16(0));
  const dinf = mp4Box("dinf", mp4Box("dref",
    mp4U8(0, 0, 0, 0), mp4U32(1), mp4FullBox("url ", 0, 1)));
  let entry;
  if (isVideo) {
    entry = mp4Box("avc1",
      mp4U8(0,0,0,0,0,0, 0,1), mp4U16(0), mp4U16(0),
      mp4U32(0), mp4U32(0), mp4U32(0),
      mp4U16(track.width), mp4U16(track.height),
      mp4U32(0x00480000), mp4U32(0x00480000), mp4U32(0), mp4U16(1),
      mp4U8(0, ...new Array(31).fill(0)),
      mp4U16(0x18), mp4U16(0xffff),
      mp4Box("avcC", track.description));
  } else {
    entry = mp4Box("mp4a",
      mp4U8(0,0,0,0,0,0, 0,1), mp4U32(0), mp4U32(0),
      mp4U16(track.channels), mp4U16(16), mp4U16(0), mp4U16(0),
      mp4U32(track.sampleRate << 16),
      mp4Box("esds", track.description));
  }
  const stblParts = [
    mp4FullBox("stsd", 0, 0, mp4U32(1), entry),
    mp4Stts(track.samples),
  ];
  const keys = track.samples
    .map((s, i) => s.key ? i + 1 : 0).filter(Boolean);
  if (isVideo && keys.length && keys.length < track.samples.length)
    stblParts.push(mp4FullBox("stss", 0, 0, mp4U32(keys.length),
      ...keys.map(mp4U32)));
  stblParts.push(
    mp4FullBox("stsc", 0, 0, mp4U32(1), mp4U32(1),
      mp4U32(track.samples.length), mp4U32(1)),
    mp4FullBox("stsz", 0, 0, mp4U32(0), mp4U32(track.samples.length),
      ...track.samples.map(s => mp4U32(s.data.length))),
    mp4FullBox("stco", 0, 0, mp4U32(1), mp4U32(chunkOffset)));
  const minf = mp4Box("minf", mediaHeader, dinf, mp4Box("stbl", ...stblParts));
  return mp4Box("trak", tkhd, mp4Box("mdia", mdhd, hdlr, minf));
}
function mp4Esds(asc){
  /* esds wrapping the AudioSpecificConfig from the encoder (or ours). */
  const decSpecific = mp4U8(0x05, asc.length, ...asc);
  const decConfig = mp4U8(0x04, 13 + decSpecific.length,
    0x40, 0x15, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, ...decSpecific);
  const slConfig = mp4U8(0x06, 1, 0x02);
  const es = mp4U8(0x03, 3 + decConfig.length + slConfig.length,
    0, 2, 0, ...decConfig, ...slConfig);
  return mp4U8(0, 0, 0, 0, ...es);
}
function muxMP4(video, audio){
  const ftyp = mp4Box("ftyp",
    mp4U8(...[..."isom"].map(c => c.charCodeAt(0))), mp4U32(512),
    mp4U8(...[..."isomiso2avc1mp41"].map(c => c.charCodeAt(0))));
  const tracks = audio && audio.samples.length ? [video, audio] : [video];
  const movieDur = Math.max(...tracks.map(t =>
    t.samples.reduce((n, s) => n + s.duration, 0) * 1000 / t.timescale));
  const mvhd = mp4FullBox("mvhd", 0, 0,
    mp4U32(0), mp4U32(0), mp4U32(1000), mp4U32(Math.round(movieDur)),
    mp4U32(0x00010000), mp4U16(0x0100), mp4U16(0),
    mp4U32(0), mp4U32(0),
    mp4U32(0x00010000), mp4U32(0), mp4U32(0),
    mp4U32(0), mp4U32(0x00010000), mp4U32(0),
    mp4U32(0), mp4U32(0), mp4U32(0x40000000),
    mp4U32(0), mp4U32(0), mp4U32(0), mp4U32(0), mp4U32(0), mp4U32(0),
    mp4U32(tracks.length + 1));
  /* Two passes: moov size is offset-independent (32-bit stco), so measure
     once, then rebuild with real chunk offsets. moov before mdat =
     faststart, plays while downloading. */
  const build = offsets => mp4Box("moov", mvhd,
    ...tracks.map((t, i) => mp4Track(t, offsets[i])));
  const moovSize = build(tracks.map(() => 0)).length;
  const offsets = [];
  let cursor = ftyp.length + moovSize + 8;
  for (const t of tracks) {
    offsets.push(cursor);
    cursor += t.samples.reduce((n, s) => n + s.data.length, 0);
  }
  const moov = build(offsets);
  const mdatSize = cursor - (ftyp.length + moov.length);
  const out = new Uint8Array(ftyp.length + moov.length + mdatSize);
  out.set(ftyp, 0); out.set(moov, ftyp.length);
  const dv = new DataView(out.buffer);
  dv.setUint32(ftyp.length + moov.length, mdatSize);
  out.set(mp4U8(..."mdat".split("").map(c => c.charCodeAt(0))),
    ftyp.length + moov.length + 4);
  tracks.forEach((t, i) => {
    let off = offsets[i];
    for (const s of t.samples) { out.set(s.data, off); off += s.data.length; }
  });
  return out;
}
/*promux-end*/
async function proEncodeTextVideo(scenes, style, dur, td, totalDur, lite){
  if (!window.VideoEncoder || !window.VideoFrame)
    throw new Error("webcodecs-missing");
  const W = lite ? 720 : 1080, H = lite ? 1280 : 1920, FPS = 30;
  const codecs = lite
    ? ["avc1.64001f", "avc1.4d401f", "avc1.42001f"]
    : ["avc1.640028", "avc1.4d4028", "avc1.64001f"];
  let vcfg = null;
  for (const codec of codecs) {
    const cfg = { codec, width: W, height: H, bitrate: lite ? 3500000 : 7000000,
      framerate: FPS, latencyMode: "quality",
      avc: { format: "avc" },
      colorSpace: { primaries: "bt709", transfer: "bt709",
        matrix: "bt709", fullRange: false } };
    try {
      const sup = await VideoEncoder.isConfigSupported(cfg);
      if (sup && sup.supported) { vcfg = sup.config; break; }
    } catch (e) { /* try next codec */ }
  }
  if (!vcfg) throw new Error("webcodecs-avc-unsupported");
  const vSamples = [];
  let vDesc = null, vError = null;
  const venc = new VideoEncoder({
    output: (chunk, meta) => {
      if (meta && meta.decoderConfig && meta.decoderConfig.description)
        vDesc = new Uint8Array(meta.decoderConfig.description);
      const data = new Uint8Array(chunk.byteLength);
      chunk.copyTo(data);
      vSamples.push({ data, key: chunk.type === "key",
        duration: Math.round(90000 / FPS) });
    },
    error: e => { vError = e; },
  });
  venc.configure(vcfg);
  const canvas = document.createElement("canvas");
  canvas.width = W; canvas.height = H;
  const blend = document.createElement("canvas");
  blend.width = W; blend.height = H;
  /* Unified PCM first: its pulse envelope drives the frames, then the
     same PCM is AAC-encoded — preview/Pro/FFmpeg breathe identically. */
  let music = null, musicVoice = false;
  try {
    music = await textAudioPCM(style, totalDur + .5, dur);
    musicVoice = !!(music && music.voice);
  } catch (e) { log("pro music render skipped: " + (e && e.message || e)); }
  const pulseEnv = music ? audioPulseEnvelope(music.ch, music.sr) : null;
  const frames = Math.round(totalDur * FPS);
  const sceneStart = i => i * (dur - td);
  for (let f = 0; f < frames; f++) {
    if (cancelled) { try { venc.close(); } catch (e) {} throw new Error("cancelled"); }
    if (vError) throw vError;
    const t = f / FPS;
    drawFrame(canvas, blend, scenes, style, t, totalDur, dur, td,
      frameOpts(pulseEnv));
    const frame = new VideoFrame(canvas, {
      timestamp: Math.round(f * 1000000 / FPS),
      duration: Math.round(1000000 / FPS),
      colorSpace: { primaries: "bt709", transfer: "bt709",
        matrix: "bt709", fullRange: false } });
    venc.encode(frame, { keyFrame: f % 90 === 0 });
    frame.close();
    if (f % 15 === 0) {
      logProgress(mdzPick("معالجة سريعة… إطارات",
        "Traitement rapide… images", "Fast processing… frames"),
        Math.round(progressPct(f, frames) * .85));
      while (venc.encodeQueueSize > 8 && !vError)
        await new Promise(r => setTimeout(r, 4));
    }
  }
  await venc.flush();
  venc.close();
  if (vError) throw vError;
  if (!vSamples.length || !vDesc) throw new Error("webcodecs-empty");
  /* Generated music through WebAudio -> AAC when supported; silent MP4
     is still a win, FFmpeg remains the fallback for everything else. */
  let audio = null;
  try {
    if (!window.AudioEncoder || !window.AudioData)
      throw new Error("webcodecs-audio-missing");
    if (!music) throw new Error("music-null");
    const acfg = { codec: "mp4a.40.2", sampleRate: music.sr,
      numberOfChannels: 2, bitrate: 128000 };
    const sup = await AudioEncoder.isConfigSupported(acfg);
    if (!sup || !sup.supported) throw new Error("aac-unsupported");
    const aSamples = [];
    let aDesc = null, aError = null;
    const aenc = new AudioEncoder({
      output: (chunk, meta) => {
        if (meta && meta.decoderConfig && meta.decoderConfig.description)
          aDesc = new Uint8Array(meta.decoderConfig.description);
        const data = new Uint8Array(chunk.byteLength);
        chunk.copyTo(data);
        aSamples.push({ data, key: true,
          duration: Math.max(1, Math.round(
            (chunk.duration || 1024 * 1000000 / music.sr) *
            music.sr / 1000000)) });
      },
      error: e => { aError = e; },
    });
    aenc.configure(sup.config);
    const total = Math.floor(totalDur * music.sr);
    for (let off = 0; off < total; off += 1024) {
      const n = Math.min(1024, total - off);
      const planar = new Float32Array(n * 2);
      for (let i = 0; i < n; i++) {
        planar[i] = music.ch[off + i] || 0;
        planar[n + i] = music.ch[off + i] || 0;
      }
      const ad = new AudioData({ format: "f32-planar",
        sampleRate: music.sr, numberOfFrames: n, numberOfChannels: 2,
        timestamp: Math.round(off * 1000000 / music.sr), data: planar });
      aenc.encode(ad);
      ad.close();
      if (off % (1024 * 24) === 0)
        logProgress(mdzPick("راني نولّد الموسيقى…",
          "Musique générée…", "Generating music…"),
          85 + Math.round(progressPct(off, total) * .1));
      if (aenc.encodeQueueSize > 16)
        await new Promise(r => setTimeout(r, 2));
    }
    await aenc.flush();
    aenc.close();
    if (aError) throw aError;
    if (aSamples.length)
      audio = { kind: "audio", id: 2, timescale: music.sr,
        sampleRate: music.sr, channels: 2, samples: aSamples,
        description: mp4Esds(aDesc && aDesc.length ? aDesc
          : new Uint8Array([0x12, 0x10])) };
  } catch (e) {
    log("pro audio skipped: " + (e && e.message || e));
    audio = null;
  }
  logProgress(mdzPick("راني نجمع الفيديو…",
    "Assemblage de la vidéo…", "Assembling the video…"), 97);
  const bytes = muxMP4(
    { kind: "video", id: 1, timescale: 90000, width: W, height: H,
      samples: vSamples, description: vDesc }, audio);
  return { bytes, width: W, height: H, music: !!audio,
    voice: !!(audio && musicVoice) };
}

/* FFmpeg path: same unified frames, only compression differs.
   Frames render in a Web Worker + OffscreenCanvas when supported;
   any failure falls back to the main thread honestly (log says so). */
async function renderFramesMain(scenes, style, dur, td, totalDur, W, H, fps, pulseEnv){
  const canvas = document.createElement("canvas");
  canvas.width = W; canvas.height = H;
  const blend = document.createElement("canvas");
  blend.width = W; blend.height = H;
  const total = Math.round(totalDur * fps), out = [];
  for (let f = 0; f < total; f++) {
    if (cancelled) throw new Error("cancelled");
    drawFrame(canvas, blend, scenes, style, f / fps, totalDur, dur, td,
      frameOpts(pulseEnv));
    const blob = await new Promise(r => canvas.toBlob(r, "image/jpeg", .82));
    if (!blob) throw new Error("frame-blob");
    out.push(new Uint8Array(await blob.arrayBuffer()));
    if (f % 10 === 0) {
      logProgress(mdzPick("راني نرسم الإطارات…", "Je dessine les images…",
        "Drawing frames…"), Math.round(progressPct(f, total) * .35));
      await new Promise(r => setTimeout(r, 0));
    }
  }
  return out;
}
async function renderFramesWorker(scenes, style, dur, td, totalDur, W, H, fps, pulseEnv){
  if (!window.Worker || !window.OffscreenCanvas)
    throw new Error("worker-unsupported");
  const fns = [easeOutCubic, easeOutBack, posterHook, posterSmokePuffs,
    drawPosterFX, keywordVisuals, visualAt,
    drawKeywordVisual, textSeedRand, textWrap, textDrawWords,
    drawBrandMark, drawBrandName, textKeyword, splitLayout, pulseAt,
    pulseScale, drawTextScene, drawFrame];
  const src = "let brandIdentity=" + JSON.stringify(brandIdentity) + ";\n" +
    "const POSTER_PARTICLE_CAP=" + POSTER_PARTICLE_CAP +
    ",POSTER_SMOKE_CAP=" + POSTER_SMOKE_CAP + ";\n" +
    "const KEYWORD_VISUALS=" + JSON.stringify(KEYWORD_VISUALS.map(
      ([k, re]) => [k, re.source])) + ".map(([k,s])=>[k,new RegExp(s)]);\n" +
    fns.map(f => f.toString()).join("\n") + "\n" +
    "onmessage=async e=>{try{const d=e.data;" +
    "const c=new OffscreenCanvas(d.W,d.H),b=new OffscreenCanvas(d.W,d.H);" +
    "const total=Math.round(d.totalDur*d.fps),bufs=[];" +
    "for(let f=0;f<total;f++){" +
    "drawFrame(c,b,d.scenes,d.style,f/d.fps,d.totalDur,d.dur,d.td,{cta:d.cta,split:d.split,pulse:d.pulse});" +
    "const blob=await c.convertToBlob({type:'image/jpeg',quality:.82});" +
    "bufs.push(await blob.arrayBuffer());" +
    "if(f%15===0)postMessage({type:'progress',done:f,total});}" +
    "postMessage({type:'done',bufs},bufs);" +
    "}catch(err){postMessage({type:'error',message:String(err&&err.message||err)});}};";
  const url = URL.createObjectURL(new Blob([src], { type: "text/javascript" }));
  try {
    return await new Promise((resolve, reject) => {
      const wk = new Worker(url);
      const timer = setTimeout(() => { wk.terminate();
        reject(new Error("worker-timeout")); }, 120000);
      const poll = setInterval(() => {
        if (cancelled) { clearInterval(poll); clearTimeout(timer);
          wk.terminate(); reject(new Error("cancelled")); }
      }, 300);
      wk.onmessage = e => {
        const d = e.data || {};
        if (d.type === "progress")
          logProgress(mdzPick("راني نرسم الإطارات في الخلفية…",
            "Images en arrière-plan…", "Drawing frames in background…"),
            Math.round(progressPct(d.done, d.total) * .35));
        else if (d.type === "done") { clearInterval(poll);
          clearTimeout(timer); wk.terminate();
          resolve(d.bufs.map(b => new Uint8Array(b))); }
        else if (d.type === "error") { clearInterval(poll);
          clearTimeout(timer); wk.terminate();
          reject(new Error("worker:" + d.message)); }
      };
      wk.onerror = e => { clearInterval(poll); clearTimeout(timer);
        wk.terminate(); reject(new Error("worker-error")); };
      wk.postMessage({ scenes, style, dur, td, totalDur, W, H, fps,
        cta: handoffState.cta || "", split: textState.split,
        pulse: pulseEnv ? { hop: pulseEnv.hop,
          values: Array.from(pulseEnv.values) } : null });
    });
  } finally { URL.revokeObjectURL(url); }
}
async function renderFrames(scenes, style, dur, td, totalDur, W, H, fps, pulseEnv){
  try {
    const frames = await renderFramesWorker(scenes, style, dur, td,
      totalDur, W, H, fps, pulseEnv);
    log("frames rendered in worker (OffscreenCanvas): " + frames.length);
    return frames;
  } catch (e) {
    if (cancelled) throw e;
    log("worker frames unavailable (" + (e && e.message || e) +
      "), main thread frames");
    return renderFramesMain(scenes, style, dur, td, totalDur, W, H, fps, pulseEnv);
  }
}
function compileFramesPlan(plan){
  const fail = m => { throw new Error("plan:" + m); };
  if (!plan || plan.version !== 2) fail("version");
  const lite = plan.quality === "lite";
  const W = lite ? 720 : 1080, H = lite ? 1280 : 1920;
  const fps = Number(plan.fps);
  if (![12, 15, 18, 20, 24].includes(fps)) fail("fps");
  const totalDur = Number(plan.totalDur);
  if (!(totalDur >= 2 && totalDur <= 30)) fail("duration");
  const audio = plan.audio || {}, args = ["-framerate", String(fps), "-start_number", "0",
    "-i", "f%04d.jpg"];
  if (audio.kind === "generated") {
    if (!/^textvoice\.[a-z0-9]{2,5}$/.test(audio.input || "")) fail("voice");
    args.push("-i", audio.input);
  } else if (audio.kind === "silence") {
    args.push("-f", "lavfi", "-t", "60", "-i",
      "anullsrc=channel_layout=stereo:sample_rate=48000");
  } else fail("audio");
  args.push("-map", "0:v", "-map", "1:a", "-t", totalDur.toFixed(2),
    "-r", String(fps), "-c:v", "libx264",
    "-preset", lite ? "ultrafast" : "superfast",
    "-crf", lite ? "24" : "21", "-pix_fmt", "yuv420p",
    "-vf", "scale=" + W + ":" + H,
    "-c:a", "aac", "-b:a", "128k", "-movflags", "+faststart", "out.mp4");
  return { args, totalDur };
}
async function runTextVideo(forceLite, skipPro){
  if (running) return;
  if (voiceState.recording) stopVoice();
  const prompt = $("textPrompt").value.trim().slice(0, 300);
  if (!prompt) {
    status(mdzPick("اكتب جملة برك، والباقي علينا.",
      "Écris une phrase, on s’occupe du reste.",
      "Write one sentence, we do the rest."));
    $("textPrompt").focus();
    $("textCard").scrollIntoView({behavior:"smooth"});
    return;
  }
  const style = textState.style === "auto"
    ? textStyleFromPrompt(prompt) : textState.style;
  const scenes = currentScenes(prompt, style);
  const dur = 3.5, td = 0.3; /* 0.3s crossfade */
  const totalDur = dur * scenes.length - td * (scenes.length - 1);
  cancelled = false; showFix(null);
  setFlowStep(3); setRunning(true); setBar(0); $("step3").scrollIntoView({behavior:"smooth",block:"start"});
  const written = [];
  let ff = null;
  try {
    if (!skipPro) {
      try {
        log("engine: pro-webcodecs (معالجة سريعة)");
        status(mdzPick("راني نصنع بمعالجة سريعة على جهازك…",
          "Création rapide sur ton appareil…",
          "Creating with fast processing on your device…"));
        const t0 = performance.now();
        const lowTier = TIER.name === "low" || IN_APP || IS_MOBILE;
        const pro = await proEncodeTextVideo(scenes, style, dur, td,
          totalDur, forceLite || lowTier);
        if (cancelled) throw new Error("cancelled");
        const blob = new Blob([pro.bytes], {type:"video/mp4"});
        const check = await probeBlob(blob);
        if (!check.width || !(check.duration > 2))
          throw new Error("pro-verify-failed");
        const secs = Math.max(1, Math.round((performance.now() - t0) / 1000));
        log("verify pro: " + (pro.bytes.length/1048576).toFixed(2) +
          "MB, " + check.width + "x" + check.height + ", " +
          check.duration.toFixed(1) + "s, made in " + secs + "s, " + style);
        if (outUrl) URL.revokeObjectURL(outUrl);
        outUrl = URL.createObjectURL(blob);
        $("outCard").hidden = false;
        $("outVideo").hidden = false;
        $("outVideo").src = outUrl;
        publishResult(blob, "madindz-text-video.mp4", "video/mp4", outUrl);
        setBar(100); setFlowStep(4);
        status(mdzPick("الفيديو جاهز. نزّله أو شاركه.","La vidéo est prête. Télécharge-la ou partage-la.","Your video is ready. Download or share it."));
        $("resultActions").scrollIntoView({behavior:"smooth", block:"center"});
        setTimeout(() => $("download").focus({preventScroll:true}), 350);
        setRunning(false);
        return;
      } catch (e) {
        if (cancelled) throw e;
        log("pro engine fallback to ffmpeg: " + (e && e.message || e));
        setBar(0);
      }
    }
    status(mdzPick("راني نرسم الإطارات ونولّد الموسيقى على جهازك…",
      "Je dessine les images et compose la musique sur ton appareil…",
      "Drawing frames and composing music on your device…"));
    const audioPCM = await textAudioPCM(style, totalDur + .5, dur).catch(() => null);
    const music = audioPCM ? pcmToWAV(audioPCM.sr, audioPCM.ch) : null;
    const pulseEnv = audioPCM ? audioPulseEnvelope(audioPCM.ch, audioPCM.sr) : null;
    if (cancelled) throw new Error("cancelled");
    status("راني نجهّز وضع التوافق… أول مرة يتحمّل ويتخزن في جهازك.");
    log("engine: ffmpeg-compat (وضع التوافق)");
    ff = await loadFFmpeg();
    if (cancelled) throw new Error("cancelled");
    let voiceName = null;
    if (music) {
      voiceName = "textvoice.wav";
      await ff.writeFile(voiceName, music); written.push(voiceName);
    }
    const lowTier = TIER.name === "low" || IN_APP || IS_MOBILE;
    const attempts = forceLite || lowTier
      ? [["lite", true]] : [["std", true], ["lite", true]];
    if (voiceName) attempts.push(["lite", false]);
    let data = null, usedQuality = "", usedMusic = true, lastErr = null;
    for (const [quality, withMusic] of attempts) {
      if (cancelled) throw new Error("cancelled");
      const lite = quality === "lite";
      const W = lite ? 720 : 1080, H = lite ? 1280 : 1920;
      const fps = lite ? 15 : 20;
      let frameNames = [];
      try {
        const frames = await renderFrames(scenes, style, dur, td,
          totalDur, W, H, fps, pulseEnv);
        for (let i = 0; i < frames.length; i++) {
          const name = "f" + String(i).padStart(4, "0") + ".jpg";
          await ff.writeFile(name, frames[i]);
          written.push(name); frameNames.push(name);
        }
        const compiled = compileFramesPlan({ version: 2, quality, fps,
          totalDur, audio: (withMusic && voiceName)
            ? { kind: "generated", input: voiceName }
            : { kind: "silence" } });
        try { await ff.deleteFile("out.mp4"); } catch (e) {}
        log("text frames attempt " + quality + " fps=" + fps +
          " frames=" + frames.length + " style=" + style +
          " music=" + (withMusic && voiceName ? "generated" : "none"));
        setBar(35);
        status(quality === "lite"
          ? "راني نضغط الفيديو بخفيف باش يكمل في جهازك…"
          : "راني نضغط الفيديو في جهازك…");
        const ret = await ff.exec(compiled.args);
        if (ret !== 0) throw new Error("ffmpeg exit " + ret);
        data = await ff.readFile("out.mp4");
        if (!data || !data.length) throw new Error("empty output");
        usedQuality = quality; usedMusic = withMusic;
        break;
      } catch (e) {
        lastErr = e; data = null;
        log("ERROR text attempt " + quality + " " + String(e && e.message || e));
        if (cancelled) throw e;
      } finally {
        for (const name of frameNames) {
          try { await ff.deleteFile(name); } catch (e) {}
        }
      }
    }
    if (!data) throw lastErr || new Error("text failed");
    const blob = new Blob([data], {type:"video/mp4"});
    const check = await probeBlob(blob);
    log("verify text: " + (data.length/1048576).toFixed(2) + "MB, " +
      check.width + "x" + check.height + ", " +
      check.duration.toFixed(1) + "s, " + usedQuality + ", " + style);
    if (outUrl) URL.revokeObjectURL(outUrl);
    outUrl = URL.createObjectURL(blob);
    $("outCard").hidden = false;
    $("outVideo").hidden = false;
    $("outVideo").src = outUrl;
    publishResult(blob, "madindz-text-video.mp4", "video/mp4", outUrl);
    setBar(100); setFlowStep(4);
    status(mdzPick("الفيديو جاهز. نزّله أو شاركه.","La vidéo est prête. Télécharge-la ou partage-la.","Your video is ready. Download or share it."));
    $("resultActions").scrollIntoView({behavior:"smooth", block:"center"});
    setTimeout(() => $("download").focus({preventScroll:true}), 350);
  } catch (e) {
    const msg = String(e && e.message || e);
    log("ERROR text " + msg);
    if (cancelled) {
      status("أوقفت. جملتك باقية، اضغط اصنع وقت ما تحب.");
    } else if (/ffmpeg-engine-load|failed to import/i.test(msg)) {
      status("محرك الفيديو ما تحمّلش من المصدرين. شوف الاتصال وعاود، جملتك باقية.");
      showFix("عاود تحميل المحرك", () => runTextVideo(false));
    } else {
      status("ما كملش الفيديو في جهازك. عاود بخفيف، غالباً يكمل.");
      showFix("عاود بخفيف", () => runTextVideo(true));
    }
    setBar(0);
  } finally {
    if (ff) for (const name of written.concat(["out.mp4"])) {
      try { await ff.deleteFile(name); } catch (e) {}
    }
    setRunning(false);
  }
}

/* JSON-to-FFmpeg compiler: the director emits a scene JSON plan; only this
   allowlist compiler turns it into FFmpeg args. No free text, shell, filter
   strings, URLs or paths from the plan are ever executed. */
function compileTextPlan(plan){
  const fail = m => { throw new Error("plan:" + m); };
  if (!plan || plan.version !== 1) fail("version");
  const lite = plan.quality === "lite";
  const W = lite ? 720 : 1080, H = lite ? 1280 : 1920, FPS = lite ? 24 : 30;
  const SW = lite ? 810 : 1216, SH = lite ? 1440 : 2160;
  if (!Array.isArray(plan.scenes) || plan.scenes.length < 3 || plan.scenes.length > 5) fail("scenes");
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
    if (!new RegExp("^scene" + i + "\\.(jpg|jpeg|png|webp|gif|bmp|avif)$").test(sc.input || "")) fail("input" + i);
    if (sc.overlay !== "scenecap" + i + ".png") fail("overlay" + i);
    if (!MOTION[sc.motion]) fail("motion" + i);
    const dur = Number(sc.duration);
    if (!(dur >= 1 && dur <= 10)) fail("duration" + i);
    total += dur;
    /* Single still frame: zoompan d=frames expands it. Looping the input
       made zoompan generate frames-per-input-frame x looped frames
       (~87x105) then trim — the main slowness/OOM cause in WASM. */
    args.push("-i",sc.input);
  });
  plan.scenes.forEach(sc => args.push("-i", sc.overlay));
  let audioIdx = plan.scenes.length * 2;
  const audio = plan.audio || {};
  if (audio.kind === "generated") {
    if (!/^textvoice\.[a-z0-9]{2,5}$/.test(audio.input || "")) fail("voice");
    args.push("-i", audio.input);
  } else if (audio.kind === "silence") {
    args.push("-f","lavfi","-t","60","-i","anullsrc=channel_layout=stereo:sample_rate=48000");
  } else fail("audio");
  const trans = Array.isArray(plan.transitions) ? plan.transitions : [];
  if (trans.length !== plan.scenes.length - 1) fail("transitions");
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
    parts.push("[v" + i + "][" + (i + plan.scenes.length) + ":v]overlay=(W-w)/2:H-h-120[s" + i + "]");
  });
  let acc = Number(plan.scenes[0].duration), prev = "[s0]";
  trans.forEach((t, i) => {
    const out = i === trans.length - 1 ? "[vx]" : "[x" + (i + 1) + "]";
    parts.push(prev + "[s" + (i + 1) + "]xfade=transition=" + t.type +
      ":duration=" + Number(t.duration) + ":offset=" +
      (acc - Number(t.duration)).toFixed(2) + out);
    acc += Number(plan.scenes[i + 1].duration) - Number(t.duration);
    prev = out;
  });
  const vlabel = "[vx]";
  parts.push("[" + audioIdx + ":a]aresample=48000,apad,atrim=0:" + totalDur.toFixed(2) +
    (audio.kind === "generated" && !lite ? ",loudnorm=I=-14:TP=-1.5:LRA=11" : "") + "[aout]");
  args.push("-filter_complex", parts.join(";"), "-map", vlabel, "-map", "[aout]",
    "-t", totalDur.toFixed(2), "-c:v","libx264","-preset", lite ? "ultrafast" : "superfast","-crf", lite ? "24" : "21",
    "-pix_fmt","yuv420p","-c:a","aac","-b:a","128k",
    "-movflags","+faststart","out.mp4");
  return { args, totalDur };
}


$("runCmd").onclick = () => runTextVideo(false);
{ const sel = $("langSelect");
  if (sel) sel.onchange = () => mdzApplyLanguage(sel.value, true);
  mdzApplyLanguage(MDZ_LANG, false); }
/* Assistant handoff: the idea/text arrives, Studio renders it. Private
   text by postMessage from the exact assistant origin, never in a URL;
   ?text= is scrubbed at once. Legacy params are dropped, not honoured. */
{
  const clean = new URLSearchParams(location.search);
  let changed = false;
  for (const k of ["story","cmd","captions","caption","subtitle","subtitles","subs","segments","segment","segs","timed","srt","wf","text","handoff","autostart","goal"])
    if (clean.has(k)) { clean.delete(k); changed = true; }
  const keepHash = ["#selfie", "#video", "#reframe"].includes(location.hash)
    ? location.hash : "";
  if (changed || (location.hash && !keepHash))
    history.replaceState(null, "", location.pathname +
      (clean.toString() ? "?" + clean.toString() : "") + keepHash);
  const applyText = t => {
    if (typeof t !== "string" || !t.trim()) return;
    $("textPrompt").value = t.trim().slice(0, 300);
    textPreviewDraw();
    status(mdzPick("وصلتك الفكرة ✓ اضغط «اصنع الفيديو».",
      "Idée reçue ✓ touche « Créer la vidéo ».",
      "Idea received ✓ tap “Create video”."));
  };
  /* Structured handoff stored once by the assistant (same origin):
     read it, erase it at once, then apply hook + scenes. */
  let handed = false;
  try {
    const raw = localStorage.getItem(HANDOFF_KEY);
    if (raw) {
      localStorage.removeItem(HANDOFF_KEY);
      handed = applyHandoff(JSON.parse(raw));
    }
  } catch (e) { try { localStorage.removeItem(HANDOFF_KEY); } catch (e2) {} }
  if (handed || (preParams.get("text") || "").trim() || (preParams.get("goal") || "").trim() ||
      preParams.get("autostart") === "1") activateTool("video");
  if (!handed) applyText(preParams.get("text") || preParams.get("goal") || "");
  if ((handed && handoffState.autostart) ||
      preParams.get("autostart") === "1") {
    status(mdzPick("وافقنا ✓ راني نصنع الفيديو وحدي…",
      "Approuvé ✓ je crée la vidéo…", "Approved ✓ creating your video…"));
    setTimeout(() => runTextVideo(false), 400);
  }
  const nonce = preParams.get("handoff") || "";
  if (nonce && window.opener) {
    const onText = e => {
      if (e.origin !== "https://madindz.eu.org" || e.source !== window.opener) return;
      const d = e.data;
      if (!d || typeof d !== "object" || d.nonce !== nonce) return;
      if (d.type === "mdz-handoff" && d.payload) {
        window.removeEventListener("message", onText);
        activateTool("video"); applyHandoff(d.payload);
      } else if ((d.type === "mdz-text" || d.type === "mdz-story") &&
          typeof (d.text || d.story) === "string") {
        window.removeEventListener("message", onText);
        activateTool("video"); applyText(d.text || d.story);
      }
    };
    window.addEventListener("message", onText);
    setTimeout(() => window.removeEventListener("message", onText), 20000);
    window.opener.postMessage({ type: "mdz-studio-ready", nonce },
      "https://madindz.eu.org");
  }
}
drawStyleThumbs();
textPreviewDraw();
if (!handoffState.scenes) status(mdzPick("اكتب جملة واضغط «اصنع الفيديو».",
  "Écris une phrase, puis crée ci-dessous.",
  "Write a sentence, then create below."));


/* Optional voice recording: permission only when the button is tapped,
   voice stays on this device, never uploaded. Failure = honest Darija
   message and the video continues with generated music only. */
function voiceStatus(msg){ const el = $("voiceStatus"); if (el) el.textContent = msg; }
function voiceUi(){
  const has = !!(voiceState.pcm && voiceState.pcm.length);
  $("voiceBtn").hidden = voiceState.recording;
  $("voiceStop").hidden = !voiceState.recording;
  $("voicePlay").hidden = !has || voiceState.recording;
  $("voiceClear").hidden = !has || voiceState.recording;
  $("voiceBtn").textContent = has
    ? mdzPick("عاود سجّل صوتك", "Réenregistrer", "Re-record voice")
    : mdzPick("سجّل صوتك بالدارجة (اختياري)",
        "Enregistre ta voix (optionnel)",
        "Record your voice (optional)");
}
function clearVoice(silent){
  voiceState.pcm = null;
  if (voiceState.url) URL.revokeObjectURL(voiceState.url);
  voiceState.url = "";
  const a = $("voiceAudio"); if (a) { a.pause(); a.removeAttribute("src"); }
  voiceUi();
  if (!silent) voiceStatus(mdzPick(
    "تمسح الصوت من جهازك. الفيديو يكمل بالموسيقى المولّدة برك.",
    "Voix effacée de l’appareil. Musique générée seulement.",
    "Voice erased from this device. Generated music only."));
}
async function decodeVoiceBlob(blob){
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) throw new Error("audio-context-missing");
  const ctx = new AC({ sampleRate: 44100 });
  try {
    const buf = await ctx.decodeAudioData(await blob.arrayBuffer());
    const sr = buf.sampleRate, n = buf.length;
    const mono = new Float32Array(n);
    for (let c = 0; c < buf.numberOfChannels; c++) {
      const d = buf.getChannelData(c);
      for (let i = 0; i < n; i++) mono[i] += d[i] / buf.numberOfChannels;
    }
    if (sr === 44100) return { sr, ch: mono };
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
      "صوتك واجد ✓ " + secs + " ثوانٍ، تنقّى الصمت وتحسّن على جهازك. الموسيقى تنقص كي تهدر.",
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
    voiceState.stream = await navigator.mediaDevices.getUserMedia({
      audio: { echoCancellation: true, noiseSuppression: true,
        autoGainControl: true } });
  } catch (e) {
    voiceStatus(mdzPick(
      "ما عطيتش إذن الميكروفون، معليش. الفيديو يكمل بالموسيقى المولّدة برك.",
      "Micro refusé, pas grave. Musique générée seulement.",
      "Mic permission denied, no problem. Generated music only."));
    return;
  }
  voiceState.chunks = [];
  voiceState.recorder = new MediaRecorder(voiceState.stream);
  voiceState.recorder.ondataavailable = e => {
    if (e.data && e.data.size) voiceState.chunks.push(e.data);
  };
  voiceState.recorder.onstop = () => {
    voiceState.recording = false;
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
      " ثوانٍ. صوتك يبقى في جهازك، ما يترفعش.",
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
$("voiceBtn").onclick = startVoice;
$("voiceStop").onclick = stopVoice;
$("voiceClear").onclick = () => clearVoice(false);
$("voicePlay").onclick = () => {
  const a = $("voiceAudio");
  if (!a || !voiceState.url) return;
  a.src = voiceState.url; a.hidden = false; a.play().catch(() => {});
};
voiceUi();


/* ===== Smart reframe 16:9 -> 9:16, on device only. MediaPipe
   Tasks Vision FaceDetector (Apache-2.0, Copyright The MediaPipe
   Authors; notice kept here) lazy-loads ONLY when a video is chosen
   for conversion, pinned + SHA-384 verified like the FFmpeg engine;
   native FaceDetector next, then motion centre, then an honest
   centre crop, said plainly. The video never uploads; only the
   tracking engine/model download once. ===== */
const MP_VERSION = "0.10.14";
const MP_BUNDLE = "@mediapipe/tasks-vision@" + MP_VERSION + "/vision_bundle.mjs";
const MP_WASM = "@mediapipe/tasks-vision@" + MP_VERSION + "/wasm";
const MP_BUNDLE_SHA384 = "pv/a53slpd9r+c7gv5R/Yx+690OjBKfh44t0YEEQi74uhGupAjv0NpiHrzlmhiVn";
const MP_MODEL_URL = "https://storage.googleapis.com/mediapipe-models/face_detector/blaze_face_short_range/float16/1/blaze_face_short_range.tflite";
const MP_MODEL_SHA384 = "DK7LKyczaWlQp0NJO4TTv5wARoWlAWz57/exd62cy3KJJNpayeiX3cT7q3iANQSy";
const MP_SEG_MODEL_URL = "https://storage.googleapis.com/mediapipe-models/image_segmenter/selfie_segmenter/float16/1/selfie_segmenter.tflite";
const MP_SEG_MODEL_SHA384 = "A2bQ8+iZyQM3KIGVBUf0FyetqxuynyKpjsjCE8uzoJEnj1ghCu6ge2daiRffAiS5";
const MP_LOAD_TIMEOUT_MS = 20000;
let mpFacePromise = null, mpSegPromise = null, mpModulePromise = null;
async function mpFetchVerified(url, sha384){
  const res = await fetch(url, { mode: "cors", credentials: "omit",
    referrerPolicy: "no-referrer" });
  if (!res.ok) throw new Error("mp fetch " + res.status);
  const bytes = new Uint8Array(await res.arrayBuffer());
  const digest = await crypto.subtle.digest("SHA-384", bytes);
  let bin = "";
  for (const b of new Uint8Array(digest)) bin += String.fromCharCode(b);
  if (btoa(bin) !== sha384) throw new Error("mp hash mismatch");
  return bytes;
}
async function loadMediaPipeModule(){
  /* One verified bundle + WASM for every MediaPipe task (face +
     selfie segmentation): no second runtime download. Chosen over
     MODNet/RMBG/u2netp after comparison 28 Dec 2026: 249,537-byte
     Apache-2.0 portrait model vs 13-26MB MODNet + ONNX runtime,
     non-commercial RMBG, saliency u2netp with hole defects. */
  if (mpModulePromise) return mpModulePromise;
  mpModulePromise = (async () => {
    let lastErr = null;
    for (const source of ENGINE_SOURCES) {
      if (!source.base.startsWith("https://")) continue;
      try {
        const bundle = await mpFetchVerified(engineURL(source, MP_BUNDLE),
          MP_BUNDLE_SHA384);
        const blobUrl = URL.createObjectURL(
          new Blob([bundle], { type: "text/javascript" }));
        let mod;
        try { mod = await import(blobUrl); }
        finally { URL.revokeObjectURL(blobUrl); }
        const vision = await mod.FilesetResolver.forVisionTasks(
          engineURL(source, MP_WASM));
        return { mod, vision };
      } catch (e) { lastErr = e; log("mediapipe via " + source.name +
        " failed: " + (e && e.message || e)); }
    }
    throw lastErr || new Error("mediapipe load failed");
  })();
  try { return await mpModulePromise; }
  catch (e) { mpModulePromise = null; throw e; }
}
async function loadMediaPipeFace(){
  if (mpFacePromise) return mpFacePromise;
  mpFacePromise = (async () => {
    const { mod, vision } = await loadMediaPipeModule();
    const model = await mpFetchVerified(MP_MODEL_URL, MP_MODEL_SHA384);
    let lastErr = null;
    for (const delegate of ["GPU", "CPU"]) {
      try {
        return await mod.FaceDetector.createFromOptions(vision, {
          baseOptions: { modelAssetBuffer: model, delegate },
          runningMode: "VIDEO", minDetectionConfidence: .5 });
      } catch (e) { lastErr = e; }
    }
    throw lastErr || new Error("mp face create failed");
  })();
  try { return await mpFacePromise; }
  catch (e) { mpFacePromise = null; throw e; }
}
async function loadMediaPipeSegmenter(){
  /* Lazy person cutout for the selfie poster only: same verified
     bundle/WASM as face tracking, plus the 249,537-byte Apache-2.0
     selfie segmenter model, SHA-384 checked before use. */
  if (mpSegPromise) return mpSegPromise;
  mpSegPromise = (async () => {
    const { mod, vision } = await loadMediaPipeModule();
    const model = await mpFetchVerified(MP_SEG_MODEL_URL,
      MP_SEG_MODEL_SHA384);
    let lastErr = null;
    for (const delegate of ["GPU", "CPU"]) {
      try {
        return await mod.ImageSegmenter.createFromOptions(vision, {
          baseOptions: { modelAssetBuffer: model, delegate },
          runningMode: "IMAGE", outputCategoryMask: false,
          outputConfidenceMasks: true });
      } catch (e) { lastErr = e; }
    }
    throw lastErr || new Error("mp segmenter create failed");
  })();
  try { return await mpSegPromise; }
  catch (e) { mpSegPromise = null; throw e; }
}
function mpFaceCenter(detector, video, vw){
  const out = detector.detectForVideo(video, performance.now());
  const dets = (out && out.detections) || [];
  if (!dets.length) return null;
  const b = dets.map(d => d.boundingBox).filter(Boolean)
    .sort((a, b2) => b2.width * b2.height - a.width * a.height)[0];
  if (!b) return null;
  return Math.max(0, Math.min(1, (b.originX + b.width / 2) / vw));
}
/*reframe-start*/
const REFRAME_MAX_SEC = 60; /* duration governs; size alone never rejects (owner defect 28 Dec) */
function reframeCrop(vw, vh, cx){
  /* Largest 9:16 window inside the frame, centred on cx (0..1),
     clamped so it never leaves the picture. */
  vw = Math.max(2, vw | 0); vh = Math.max(2, vh | 0);
  let w = Math.min(vw, Math.round(vh * 9 / 16)), h = Math.round(w * 16 / 9);
  if (h > vh) { h = vh; w = Math.round(h * 9 / 16); }
  const c = Math.max(0, Math.min(1, (cx == null || isNaN(cx)) ? .5 : cx));
  const x = Math.max(0, Math.min(vw - w, Math.round(c * vw - w / 2)));
  const y = Math.max(0, Math.min(vh - h, Math.round((vh - h) / 2)));
  return { x, y, w, h };
}
function smoothCropX(prev, target, dt){
  /* Exponential smoothing with a speed cap: follows the subject
     without jumps, ~0.35s time constant. */
  if (prev == null || isNaN(prev)) return target;
  const k = 1 - Math.exp(-Math.max(0, dt || 0) / .35);
  let next = prev + (target - prev) * k;
  const cap = .45 * Math.max(0, dt || 0); /* max 45% of width / second */
  if (next - prev > cap) next = prev + cap;
  if (prev - next > cap) next = prev - cap;
  return Math.max(0, Math.min(1, next));
}
function motionCenter(prev, cur, w, h){
  /* Centre of change between two small grayscale frames. Returns
     null when nothing moved enough: caller falls back honestly. */
  if (!prev || !cur || prev.length !== cur.length || !w || !h) return null;
  let sx = 0, sw = 0;
  for (let i = 0; i < cur.length; i++) {
    const d = Math.abs(cur[i] - prev[i]);
    if (d > 18) { sx += (i % w) * d; sw += d; }
  }
  if (sw < w * h * 2) return null;
  return Math.max(0, Math.min(1, (sx / sw) / Math.max(1, w - 1)));
}
function reframeReject(size, dur){
  /* Streamed via object URL, never read whole into memory, so a
     big-but-short clip converts; only duration is the limit. */
  if (dur > REFRAME_MAX_SEC + .5) return "duration";
  return "";
}
/*reframe-end*/
const reframeState = { busy: false, stop: false, lastFile: null, pct: -1 };
function reframeStatus(m){
  const el = $("reframeStatus"); if (el) el.textContent = mdzStatusText(m);
  status(m);
}
async function runReframe(file){
  if (reframeState.busy || running) return;
  if (!file) return;
  reframeState.lastFile = file; reframeState.pct = -1;
  const goBtn = $("reframeGo"); if (goBtn) goBtn.hidden = true;
  const card = $("reframeCard");
  if (card) card.scrollIntoView({ block: "center", behavior: "smooth" });
  if (!window.MediaRecorder || !HTMLCanvasElement.prototype.captureStream) {
    reframeStatus("التحويل ما يخدمش في هذا المتصفح. جرّب Chrome، وخدمة فيديو النص تبقى خدامة عادي.");
    return;
  }
  reframeState.busy = true; reframeState.stop = false;
  reframeStatus("وصل الفيديو ✓ راني نقرا المدة والأبعاد على جهازك…"
    + (file.size > 100 * 1024 * 1024
      ? " ملف كبير، بصح الحجم وحدو ما يرفضش؛ المدة هي الحد." : ""));
  setBar(2); logProgress("تحويل لعمودي", 2);
  $("reframeCancel").hidden = false; $("runCmd").disabled = true;
  setFlowStep(2);
  const url = URL.createObjectURL(file);
  const v = document.createElement("video");
  v.src = url; v.muted = true; v.playsInline = true; v.preload = "auto";
  let audioCtx = null;
  try {
    await new Promise((res, rej) => {
      v.onloadedmetadata = res;
      v.onerror = () => rej(new Error("badfile"));
      setTimeout(() => rej(new Error("badfile")), 15000);
    });
    if (reframeState.stop) {
      reframeStatus("أوقفت التحويل قبل ما يبدا. فيديوك الأصلي ما تمسّش.");
      setBar(0); return;
    }
    const dur = v.duration, vw = v.videoWidth, vh = v.videoHeight;
    if (!vw || !vh || !isFinite(dur) || dur <= 0) throw new Error("badfile");
    if (reframeReject(file.size, dur) === "duration") {
      reframeStatus("الفيديو أطول من 60 ثانية. قصّ منو مقطع حتى دقيقة وعاود، باش يبقى التحويل خفيف على جهازك.");
      if (goBtn) goBtn.hidden = false;
      return;
    }
    reframeStatus("تقرا الفيديو ✓ المدة " + Math.round(dur) + " ثانية، الحجم "
      + Math.max(1, Math.round(file.size / 1048576)) + "MB. راني نجهز التحويل…");
    const already = vw / vh <= 9 / 16 + .02;
    const outH = Math.min(1920, Math.max(640, vh - vh % 2));
    const outW = Math.round(outH * 9 / 16 / 2) * 2;
    const canvas = document.createElement("canvas");
    canvas.width = outW; canvas.height = outH;
    const ctx = canvas.getContext("2d");
    const stream = canvas.captureStream(30);
    /* Original sound when the browser allows routing it; video-only
       is stated, never silent pretence. */
    let withAudio = false;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC && v.captureStream) {
        audioCtx = new AC();
        const src = audioCtx.createMediaStreamSource(v.captureStream());
        const dest = audioCtx.createMediaStreamDestination();
        src.connect(dest);
        dest.stream.getAudioTracks().forEach(t => stream.addTrack(t));
        withAudio = dest.stream.getAudioTracks().length > 0;
      }
    } catch (e) { withAudio = false; }
    const mime = ["video/mp4;codecs=avc1,mp4a.40.2", "video/mp4",
      "video/webm;codecs=vp9,opus", "video/webm"]
      .find(m => { try { return MediaRecorder.isTypeSupported(m); }
        catch (e) { return false; } }) || "";
    const rec = new MediaRecorder(stream,
      mime ? { mimeType: mime, videoBitsPerSecond: 6000000 } : undefined);
    const chunks = [];
    rec.ondataavailable = e => { if (e.data && e.data.size) chunks.push(e.data); };
    const done = new Promise(res => { rec.onstop = res; });
    /* Subject tracking: MediaPipe face first (lazy, timed, honest
       fallback), native face second, motion third, centre last. */
    let mpDetector = null;
    if (!already) {
      reframeStatus("راني نجهز التتبع الذكي على جهازك… يتحمّل أول مرة برك، والفيديو ما يترفعش.");
      log("tracking: mediapipe (تتبع ذكي)");
      try {
        mpDetector = await Promise.race([loadMediaPipeFace(),
          new Promise((_, rej) => setTimeout(
            () => rej(new Error("mp timeout")), MP_LOAD_TIMEOUT_MS))]);
      } catch (e) {
        mpDetector = null;
        log("mediapipe unavailable, honest fallback: " + (e && e.message || e));
      }
      if (reframeState.stop) {
        reframeStatus("أوقفت التحويل قبل ما يبدا. فيديوك الأصلي ما تمسّش.");
        setBar(0); return;
      }
    }
    let detector = null;
    try {
      if ("FaceDetector" in window)
        detector = new FaceDetector({ fastMode: true, maxDetectedFaces: 3 });
    } catch (e) { detector = null; }
    const probe = document.createElement("canvas");
    probe.width = 96; probe.height = Math.max(16, Math.round(96 * vh / vw));
    const pctx = probe.getContext("2d", { willReadFrequently: true });
    let prevGray = null, cx = .5, mode = "centre", lastT = 0, lastProbe = -1;
    reframeStatus(already
      ? "الفيديو عمودي أصلاً، راني نجهزو 9:16 كيما هو…"
      : "راني نحوّل على جهازك، القصّ يتبع الموضوع… خلي الصفحة مفتوحة.");
    rec.start(250);
    v.currentTime = 0;
    await v.play();
    await new Promise(resolve => {
      const step = async () => {
        if (reframeState.stop || v.ended || v.currentTime >= dur - .03) {
          resolve(); return;
        }
        const t = v.currentTime, dt = Math.max(0, t - lastT); lastT = t;
        if (!already && t - lastProbe >= .25) {
          lastProbe = t;
          let target = null;
          if (mpDetector) {
            try {
              target = mpFaceCenter(mpDetector, v, vw);
              if (target != null) mode = "mediapipe";
            } catch (e) { mpDetector = null; }
          }
          if (target == null && detector) {
            try {
              const faces = await detector.detect(v);
              if (faces && faces.length) {
                const b = faces.map(f => f.boundingBox)
                  .sort((a, b2) => b2.width * b2.height - a.width * a.height)[0];
                target = (b.x + b.width / 2) / vw; mode = "face";
              }
            } catch (e) { detector = null; }
          }
          if (target == null) {
            try {
              pctx.drawImage(v, 0, 0, probe.width, probe.height);
              const px = pctx.getImageData(0, 0, probe.width, probe.height).data;
              const gray = new Uint8Array(probe.width * probe.height);
              for (let i = 0; i < gray.length; i++)
                gray[i] = (px[i * 4] * 3 + px[i * 4 + 1] * 5 + px[i * 4 + 2] * 2) / 10;
              target = motionCenter(prevGray, gray, probe.width, probe.height);
              prevGray = gray;
              if (target != null && mode !== "face" && mode !== "mediapipe") mode = "motion";
            } catch (e) { target = null; }
          }
          if (target != null) cx = smoothCropX(cx, target, .25);
        }
        const c = reframeCrop(vw, vh, cx);
        ctx.drawImage(v, c.x, c.y, c.w, c.h, 0, 0, outW, outH);
        /* Identity integration: the saved account name lands on the
           cropped video by itself (small capsule, same renderer
           coordinates as text videos); with no name, only the small
           lens logo stays at the top — no MADINDZ word in frames. */
        ctx.save();
        ctx.scale(outW / 1080, outH / 1920);
        drawBrandMark(ctx);
        drawBrandName(ctx, "cards");
        ctx.restore();
        const pct = Math.round(t / dur * 100);
        logProgress("تحويل لعمودي", pct);
        if (pct !== reframeState.pct && pct % 10 === 0) {
          reframeState.pct = pct;
          reframeStatus("راني نحوّل على جهازك… " + pct + "%، خلي الصفحة مفتوحة.");
        }
        requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });
    v.pause();
    if (reframeState.stop) {
      try { rec.stop(); } catch (e) {}
      await done;
      reframeStatus("أوقفت التحويل. فيديوك الأصلي ما تمسّش، وخدمة النص باقية.");
      if (goBtn) goBtn.hidden = false;
      setBar(0); return;
    }
    try { rec.stop(); } catch (e) {}
    await done;
    const type = (rec.mimeType || mime || "video/webm").split(";")[0];
    const blob = new Blob(chunks, { type });
    if (!blob.size) throw new Error("empty");
    const ext = type.includes("mp4") ? "mp4" : "webm";
    const name = "madindz-vertical." + ext;
    const outUrl = URL.createObjectURL(blob);
    publishResult(blob, name, type, outUrl, "reframeCard");
    const ov = $("outVideo"); ov.src = outUrl; ov.hidden = false;
    setFlowStep(4); logProgress("تحويل لعمودي", 100);
    const how = already ? "كان عمودياً أصلاً"
      : mode === "mediapipe" ? "القصّ تبع الوجه بالتتبع الذكي على جهازك"
      : mode === "face" ? "القصّ تبع الوجه"
      : mode === "motion" ? "القصّ تبع الحركة (محرك الوجه ما وصلش ولا ما لقاش وجه واضح)"
      : "ما بانش موضوع واضح، فقصّينا من الوسط";
    reframeStatus("جاهز ✓ " + how + (withAudio
      ? "، والصوت الأصلي معاه." : "، الصوت الأصلي ما قدرناش نمرروه في متصفحك.") +
      " اسم حسابك المحفوظ يتحط وحدو صغير لتحت، وبلا اسم اللوجو الصغير برك الفوق.");
    const oc = $("outCard");
    if (oc) oc.scrollIntoView({ block: "center", behavior: "smooth" });
    log("reframe " + vw + "x" + vh + " -> " + outW + "x" + outH +
      " mode=" + mode + " audio=" + withAudio);
  } catch (e) {
    reframeStatus("ما قدرناش نقراو هذا الفيديو في المتصفح. جرّب فيديو MP4 آخر ولا Chrome، وخدمة النص تبقى خدامة.");
    if (goBtn) goBtn.hidden = false;
    setBar(0);
  } finally {
    reframeState.busy = false;
    $("reframeCancel").hidden = true; $("runCmd").disabled = false;
    $("reframeFile").value = "";
    try { v.pause(); v.removeAttribute("src"); } catch (e) {}
    if (audioCtx) audioCtx.close().catch(() => {});
    URL.revokeObjectURL(url);
  }
}
$("reframeFile").addEventListener("change", e => {
  const f = e.target.files && e.target.files[0];
  if (f) runReframe(f);
});
$("reframeCancel").onclick = () => { reframeState.stop = true; };
$("reframeGo").onclick = () => {
  if (reframeState.lastFile) runReframe(reframeState.lastFile);
  else $("reframeFile").click();
};

/* ===== Selfie poster: one button, team colours, quick styles =====
   Owner order 28 Dec 2026. Honest on-device Canvas composition (no
   generative AI claim, no upload, no official club logos): the user's
   real face stays untouched inside a drawn night-stadium poster with
   backlight, glowing smoke and sparks in the chosen team's colours,
   a striped trico drawn below the photo, saved identity capsule and
   the small logo only. Internal strong template for any team:
   2027 sports-ad vertical portrait, packed night stadium, clean
   neon team-colour backlight, modern volumetric haze + sparks,
   striped/solid trico in team colours with no official crest,
   real face unchanged, 2027 ad sharpness, small logo. */
/*selfie-start*/
const SELFIE_TEAMS = {
  /* Real-kit patterns as code data (researched 28 Dec 2026 from
     public kit references; colours/pattern/collar/sleeves only —
     no emblems, no copied images). Each team reads differently:
     national white solid green trim, Mouloudia green/red stripes,
     USMA red/black stripes, CRB solid red white shoulders, ESS
     thin black/white stripes, JSK yellow green sleeves+hoop,
     Harrach wide yellow/black stripes. */
  national:  { label: "المنتخب الوطني", c1: "#006233", c2: "#ffffff", glow: "16,185,129", accent: "#d21034",
    kit: { base: "#f6f8f4", pattern: "solid", stripe: "#006233", sleeves: "#f6f8f4", collar: "crew", trim: "#006233", smoke: "16,185,129" } },
  mouloudia: { label: "مولودية الجزائر", c1: "#0a7a44", c2: "#d21034", glow: "16,185,129", accent: "#d21034",
    kit: { base: "#0a7a44", pattern: "stripes", stripe: "#d21034", stripeW: .16, sleeves: "#0a7a44", collar: "v", trim: "#d21034", smoke: "16,185,129" } },
  usma:      { label: "اتحاد العاصمة", c1: "#d21034", c2: "#141414", glow: "226,73,127", accent: "#141414",
    kit: { base: "#c8102e", pattern: "stripes", stripe: "#141414", stripeW: .20, sleeves: "#141414", collar: "crew", trim: "#141414", smoke: "226,40,60" } },
  crb:       { label: "شباب بلوزداد", c1: "#d21034", c2: "#ffffff", glow: "226,73,127", accent: "#ffffff",
    kit: { base: "#cf102d", pattern: "solid", stripe: "#ffffff", sleeves: "#ffffff", collar: "v", trim: "#ffffff", smoke: "226,40,60" } },
  ess:       { label: "وفاق سطيف", c1: "#141414", c2: "#ffffff", glow: "255,255,255", accent: "#ffffff",
    kit: { base: "#f2f2f2", pattern: "stripes", stripe: "#141414", stripeW: .11, sleeves: "#141414", collar: "v", trim: "#141414", smoke: "200,210,230" } },
  jsk:       { label: "شبيبة القبائل", c1: "#f5c518", c2: "#0a7a44", glow: "245,197,24", accent: "#0a7a44",
    kit: { base: "#f7c500", pattern: "hoop", stripe: "#0a7a44", sleeves: "#0a7a44", collar: "crew", trim: "#0a7a44", smoke: "245,197,24" } },
  harrach:   { label: "اتحاد الحراش", c1: "#f5c518", c2: "#141414", glow: "245,197,24", accent: "#141414",
    kit: { base: "#f7c500", pattern: "stripes", stripe: "#141414", stripeW: .24, sleeves: "#141414", collar: "v", trim: "#141414", smoke: "245,180,24" } },
};
const SELFIE_STYLES = {
  fire:      { label: "ملحمي ناري", smoke: "255,110,40", sparks: 110, rays: .5 },
  cinematic: { label: "أسطوري سينمائي", smoke: "123,77,219", sparks: 55, rays: 1 },
  stands:    { label: "وسط المدرجات", smoke: "255,255,255", sparks: 40, rays: .35 },
  galaxy:    { label: "عالم خيالي", smoke: "168,85,247", sparks: 90, rays: .6 },
};
function selfieTeam(key){
  return Object.prototype.hasOwnProperty.call(SELFIE_TEAMS, key)
    ? SELFIE_TEAMS[key] : SELFIE_TEAMS.national;
}
function selfieStyle(key){
  return Object.prototype.hasOwnProperty.call(SELFIE_STYLES, key)
    ? SELFIE_STYLES[key] : SELFIE_STYLES.fire;
}
function selfiePrompt(teamKey, styleKey){
  /* Internal prompt (owner rule): English, ordered main subject >
     environment > camera angle and lighting > art style, no filler
     words. UI stays Darija; this text is never shown as copy. */
  const t = selfieTeam(teamKey), st = selfieStyle(styleKey);
  const mood = { fire: "glowing embers and warm smoke",
    cinematic: "clean neon rays and volumetric haze",
    stands: "packed stands and plain colour flags",
    galaxy: "starfield sky and purple nebula haze" }[styleKey] || "volumetric haze";
  return "one football supporter in a striped " + t.c1 + " and " + t.c2 +
    " jersey with no crest, real face unchanged, head and shoulders; " +
    "packed night stadium, " + mood + "; vertical 9:16 poster framing, " +
    "low angle, strong backlight halo in team colours, clean neon " +
    "lighting; modern 2027 sports advertising style, small logo at top";
}
function selfieCoverCrop(iw, ih, tw, th, focusY){
  iw = Math.max(1, iw || 1); ih = Math.max(1, ih || 1);
  const scale = Math.max(tw / iw, th / ih);
  const w = tw / scale, h = th / scale;
  const x = Math.max(0, Math.min(iw - w, (iw - w) / 2));
  const fy = focusY == null ? .3 : Math.max(0, Math.min(1, focusY));
  const y = Math.max(0, Math.min(ih - h, ih * fy - h / 2));
  return { x, y, w, h };
}
function selfieFaceCrop(iw, ih, tw, th, box){
  /* Head-and-shoulders crop around a detected face (normalized box).
     No box -> honest centre cover crop. Face centre sits ~32% from
     the top so head + shoulders fill the frame, never the whole photo. */
  if (!box || !(box.w > 0) || !(box.h > 0))
    return selfieCoverCrop(iw, ih, tw, th, .30);
  iw = Math.max(1, iw || 1); ih = Math.max(1, ih || 1);
  const aspect = tw / th;
  let w = Math.min(iw, Math.max(box.w * iw * 2.7, iw * .34));
  let h = w / aspect;
  if (h > ih) { h = ih; w = h * aspect; }
  const cx = (box.x + box.w / 2) * iw, cy = (box.y + box.h / 2) * ih;
  const x = Math.max(0, Math.min(iw - w, cx - w / 2));
  const y = Math.max(0, Math.min(ih - h, cy - h * .32));
  return { x, y, w, h, face: true };
}
function selfieBodyLayout(faceBox, crop, iw, ih, px, py, pw, ph){
  /* Integrated lower body geometry from the real face: neck line,
     shoulder width and collar follow the person, so the trico is a
     torso (not a flat sticker over the jacket). No face -> honest
     head-and-shoulders estimate. All values in poster pixels. */
  const clamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));
  let neckY=py+ph*.66, shoulderW=860, collarHalf=150, cx=540;
  if(faceBox&&faceBox.w>0&&faceBox.h>0&&crop&&crop.w>0){
    const fw=faceBox.w*iw/crop.w*pw, fh=faceBox.h*ih/crop.h*ph;
    cx=px+((faceBox.x+faceBox.w/2)*iw-crop.x)/crop.w*pw;
    const chin=py+((faceBox.y+faceBox.h)*ih-crop.y)/crop.h*ph;
    neckY=clamp(chin+fh*.30,py+ph*.42,py+ph*.78);
    shoulderW=clamp(fw*3.15,620,950);
    collarHalf=clamp(fw*.58,105,195);
    cx=clamp(cx,430,650);
  }
  return { cx, neckY, shoulderY:neckY+96, shoulderW,
    torsoW:shoulderW*.90, collarHalf, vDepth:158, bottom:1812 };
}
function selfiePersonLayer(src,crop,pw,ph,filter,body,px,py){
  /* Person mask layer with the jacket cut below the neckline: the
     trico torso replaces it, collar meets the neck with no gap.
     Returns null without a document (tests) -> direct-draw fallback. */
  try{
    if(typeof document==="undefined")return null;
    const c=document.createElement("canvas");
    c.width=Math.round(pw);c.height=Math.round(ph);
    const g=c.getContext("2d");
    try{g.filter=filter;}catch(e){}
    g.drawImage(src,crop.x,crop.y,crop.w,crop.h,0,0,pw,ph);
    try{g.filter="none";}catch(e){}
    /* Side stadium light on the face: cool scene light from one
       side, warm fill from the other, centre untouched/sharp. */
    g.globalCompositeOperation="source-atop";
    const side=g.createLinearGradient(0,0,pw,0);
    side.addColorStop(0,"rgba(190,220,255,.20)");
    side.addColorStop(.38,"rgba(255,255,255,0)");
    side.addColorStop(.68,"rgba(255,255,255,0)");
    side.addColorStop(1,"rgba(255,176,102,.16)");
    g.fillStyle=side;g.fillRect(0,0,pw,ph);
    const top=g.createLinearGradient(0,0,0,ph*.55);
    top.addColorStop(0,"rgba(255,255,255,.10)");
    top.addColorStop(1,"rgba(255,255,255,0)");
    g.fillStyle=top;g.fillRect(0,0,pw,ph*.55);
    g.globalCompositeOperation="source-over";
    const lx=body.cx-body.shoulderW/2-px, rx=body.cx+body.shoulderW/2-px;
    const sy=body.shoulderY-py, ny=body.neckY-py;
    g.globalCompositeOperation="destination-out";
    g.beginPath();
    g.moveTo(lx-30,sy+26);
    g.quadraticCurveTo(body.cx-px-body.collarHalf,ny+34,body.cx-px,ny+58);
    g.quadraticCurveTo(body.cx-px+body.collarHalf,ny+34,rx+30,sy+26);
    g.lineTo(rx+30,ph);g.lineTo(lx-30,ph);g.closePath();g.fill();
    return c;
  }catch(e){return null;}
}
function selfieMaskAlpha(conf){
  /* Confidence -> soft alpha: smoothstep feather between .35 and
     .65 hides mask stair-steps on hair/shoulders (smart layer). */
  const out = new Uint8ClampedArray(conf ? conf.length : 0);
  for (let i = 0; i < out.length; i++) {
    let t = ((conf[i] || 0) - .35) / .30;
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    out[i] = Math.round(t * t * (3 - 2 * t) * 255);
  }
  return out;
}
function selfieMaskCoverage(alpha){
  if (!alpha || !alpha.length) return 0;
  let n = 0;
  for (let i = 0; i < alpha.length; i++) if (alpha[i] > 128) n++;
  return n / alpha.length;
}
function selfieRand(seed){
  let a = seed >>> 0;
  return () => { a = (a * 1664525 + 1013904223) >>> 0; return a / 4294967296; };
}
function selfieRGB(v){
  if (Array.isArray(v) && v.length >= 3)
    return v.slice(0, 3).map(n => Math.max(0, Math.min(255, +n || 0)));
  const m = String(v || "").match(/(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/);
  if (m) return [+m[1], +m[2], +m[3]];
  const h = String(v || "").replace("#", "");
  if (/^[0-9a-f]{6}$/i.test(h))
    return [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16));
  return [120, 140, 200];
}
function selfieSceneLight(teamKey, styleKey, bgStats){
  /* Measure the scene light on-device: team glow + style smoke for
     the drawn stadium, blended with sampled pixels when a generated
     background exists. No image ever leaves the device. */
  const t = selfieTeam(teamKey), st = selfieStyle(styleKey);
  const a = selfieRGB(t.glow), b = selfieRGB(st.smoke);
  let rgb = a.map((v, i) => v * .62 + b[i] * .38);
  if (bgStats && isFinite(bgStats.r))
    rgb = rgb.map((v, i) => v * .45 + [bgStats.r, bgStats.g, bgStats.b][i] * .55);
  const lum = (.2126 * rgb[0] + .7152 * rgb[1] + .0722 * rgb[2]) / 255;
  return { r: rgb[0], g: rgb[1], b: rgb[2],
    rgb: rgb.map(v => Math.round(v)).join(","),
    lum, warmth: (rgb[0] - rgb[2]) / 255 };
}
function selfieHarmonize(scene, person){
  /* Gentle colour match only: bounded brightness/contrast/saturation
     and a whisper of warmth. Geometry and facial features untouched. */
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const target = clamp(scene ? scene.lum : .42, .30, .58);
  const personLum = person && isFinite(person.lum) ? person.lum : .45;
  const brightness = clamp(1.03 + (target - personLum) * .20, .94, 1.10);
  const contrast = clamp(1.07 + Math.abs(target - personLum) * .05, 1.05, 1.12);
  const saturate = clamp(1.10 + Math.abs(scene ? scene.warmth : 0) * .10, 1.06, 1.16);
  const sepia = clamp(Math.max(0, scene ? scene.warmth : 0) * .16, 0, .10);
  const hue = clamp(Math.min(0, scene ? scene.warmth : 0) * 10, -6, 0);
  const f = n => n.toFixed(3);
  return { brightness, contrast, saturate, sepia, hue,
    filter: "brightness(" + f(brightness) + ") contrast(" + f(contrast) +
      ") saturate(" + f(saturate) + ") sepia(" + f(sepia) +
      ") hue-rotate(" + f(hue) + "deg)" };
}
function selfieSampleStats(src, crop){
  /* Tiny 24x24 on-device sample for light measurement only. */
  try {
    if (typeof document === "undefined" || !src) return null;
    const c = document.createElement("canvas"); c.width = 24; c.height = 24;
    const g = c.getContext("2d", { willReadFrequently: true });
    if (crop) g.drawImage(src, crop.x, crop.y, crop.w, crop.h, 0, 0, 24, 24);
    else g.drawImage(src, 0, 0, 24, 24);
    const d = g.getImageData(0, 0, 24, 24).data;
    let r = 0, gg = 0, b = 0, n = 0;
    for (let i = 0; i < d.length; i += 4) {
      if (d[i + 3] < 32) continue;
      r += d[i]; gg += d[i + 1]; b += d[i + 2]; n++;
    }
    if (!n) return null;
    r /= n; gg /= n; b /= n;
    return { r, g: gg, b,
      lum: (.2126 * r + .7152 * gg + .0722 * b) / 255 };
  } catch (e) { return null; }
}
function selfieTintedSilhouette(src, crop, pw, ph, rgb){
  /* Light wrap: the person's own alpha, tinted with scene light and
     blurred behind them, so edges belong to the stadium. */
  try {
    if (typeof document === "undefined") return null;
    const c = document.createElement("canvas");
    c.width = Math.max(2, Math.round(pw / 2));
    c.height = Math.max(2, Math.round(ph / 2));
    const g = c.getContext("2d");
    g.drawImage(src, crop.x, crop.y, crop.w, crop.h, 0, 0, c.width, c.height);
    g.globalCompositeOperation = "source-in";
    g.fillStyle = "rgba(" + rgb + ",1)"; g.fillRect(0, 0, c.width, c.height);
    return c;
  } catch (e) { return null; }
}
function drawSelfieDepth(x, W, H, scene){
  /* Soft background depth: darker edges + scene-colour haze low. */
  const v = x.createRadialGradient(540, 900, 320, 540, 960, 1180);
  v.addColorStop(0, "rgba(2,6,20,0)"); v.addColorStop(1, "rgba(2,6,20,.42)");
  x.fillStyle = v; x.fillRect(0, 0, W, H);
  const haze = x.createLinearGradient(0, 1180, 0, H);
  haze.addColorStop(0, "rgba(" + scene.rgb + ",0)");
  haze.addColorStop(1, "rgba(" + scene.rgb + ",.16)");
  x.fillStyle = haze; x.fillRect(0, 1180, W, H - 1180);
}
function drawSelfieGrade(x, W, H, scene, rnd, look){
  /* One 2027 grade over person + background together: split tone,
     identity wash, vignette and unified fine grain. This is what
     makes two layers read as one photograph. */
  x.save();
  try { x.globalCompositeOperation = "soft-light"; } catch (e) {}
  const split = x.createLinearGradient(0, 0, 0, H);
  split.addColorStop(0, look === "cartoon" ? "rgba(255,190,120,.75)" : "rgba(255,176,102,.55)");
  split.addColorStop(.52, "rgba(" + scene.rgb + ",.35)");
  split.addColorStop(1, "rgba(10,80,120,.55)");
  x.fillStyle = split; x.fillRect(0, 0, W, H);
  const wash = x.createLinearGradient(0, 0, W, H);
  wash.addColorStop(0, "rgba(11,94,215,.30)");
  wash.addColorStop(.55, "rgba(123,77,219,.22)");
  wash.addColorStop(1, "rgba(226,73,127,.30)");
  x.fillStyle = wash; x.fillRect(0, 0, W, H);
  x.restore();
  const v = x.createRadialGradient(540, 880, 360, 540, 960, 1220);
  v.addColorStop(0, "rgba(0,0,0,0)"); v.addColorStop(1, "rgba(0,0,0,.30)");
  x.fillStyle = v; x.fillRect(0, 0, W, H);
  x.save();
  for (let i = 0; i < (look === "cartoon" ? 350 : 1100); i++) {
    x.globalAlpha = .018 + rnd() * .030;
    x.fillStyle = i % 2 ? "#ffffff" : "#000000";
    x.fillRect(rnd() * W, rnd() * H, 1.6, 1.6);
  }
  x.globalAlpha = 1; x.restore();
}
function drawSelfieGeneratedBg(x, bgImg, W, H){
  /* Generated stadium with real depth: blurred/dimmed base, sharp
     centre feathered over it. Falls back to a plain cover draw. */
  const bc = selfieCoverCrop(bgImg.naturalWidth || bgImg.width,
    bgImg.naturalHeight || bgImg.height, W, H, .42);
  try {
    if (typeof document === "undefined") throw new Error("no document");
    x.save();
    try { x.filter = "blur(18px) brightness(.76) saturate(1.12)"; } catch (e) {}
    x.drawImage(bgImg, bc.x, bc.y, bc.w, bc.h, -30, -30, W + 60, H + 60);
    try { x.filter = "none"; } catch (e) {}
    x.restore();
    const c = document.createElement("canvas"); c.width = W; c.height = H;
    const g = c.getContext("2d");
    g.drawImage(bgImg, bc.x, bc.y, bc.w, bc.h, 0, 0, W, H);
    g.globalCompositeOperation = "destination-in";
    const mask = g.createRadialGradient(540, 880, 180, 540, 920, 980);
    mask.addColorStop(0, "rgba(0,0,0,1)");
    mask.addColorStop(.72, "rgba(0,0,0,.92)");
    mask.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = mask; g.fillRect(0, 0, W, H);
    x.drawImage(c, 0, 0, W, H);
    return true;
  } catch (e) {
    x.drawImage(bgImg, bc.x, bc.y, bc.w, bc.h, 0, 0, W, H);
    return false;
  }
}
function drawSelfiePoster(canvas, img, teamKey, styleKey, faceBox, cutout, bgImg, look){
  const x = canvas.getContext("2d");
  const W = 1080, H = 1920, t = selfieTeam(teamKey), st = selfieStyle(styleKey);
  const rnd = selfieRand(20261228);
  x.save(); x.scale(canvas.width / W, canvas.height / H);
  const scene = selfieSceneLight(teamKey, styleKey,
    bgImg ? selfieSampleStats(bgImg, null) : null);
  if (bgImg) {
    /* Optional generated stadium background (server prompt from team/
       style enums only; user photo never uploaded). Blurred depth
       base + sharp centre, shade so the person stays the hero. */
    drawSelfieGeneratedBg(x, bgImg, W, H);
    const shade = x.createLinearGradient(0, 0, 0, H);
    shade.addColorStop(0, "rgba(4,8,24,.25)");
    shade.addColorStop(.55, "rgba(4,8,24,0)");
    shade.addColorStop(1, "rgba(4,8,24,.55)");
    x.fillStyle = shade; x.fillRect(0, 0, W, H);
  } else {
  /* Night sky + team-tinted depth */
  const sky = x.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, "#040818"); sky.addColorStop(.45, "#0a1430");
  sky.addColorStop(1, "#05070f");
  x.fillStyle = sky; x.fillRect(0, 0, W, H);
  if (styleKey === "galaxy") {
    for (let i = 0; i < 170; i++) {
      x.globalAlpha = .25 + rnd() * .75; x.fillStyle = "#ffffff";
      x.beginPath(); x.arc(rnd() * W, rnd() * 1150, .8 + rnd() * 2.2, 0, 6.29); x.fill();
    }
    x.globalAlpha = 1;
    x.save(); x.translate(880, 300); x.rotate(-.35);
    x.strokeStyle = "rgba(168,85,247,.75)"; x.lineWidth = 10;
    x.beginPath(); x.ellipse(0, 0, 150, 42, 0, 0, 6.29); x.stroke();
    x.fillStyle = "#7b4ddb";
    x.beginPath(); x.arc(0, 0, 62, 0, 6.29); x.fill(); x.restore();
  }
  /* Stadium depth, no cartoon arcs: layered perspective tiers,
     blurred crowd texture, LED ribbon (colours only), roof shadow,
     realistic floodlight arrays with soft volumetric beams, glowing
     haze and a mown pitch. Deterministic and capped for weak phones. */
  const roof=x.createLinearGradient(0,120,0,430);
  roof.addColorStop(0,"rgba(2,5,16,.92)");roof.addColorStop(1,"rgba(2,5,16,0)");
  x.fillStyle=roof;x.fillRect(0,110,W,330);
  for(let tier=0;tier<4;tier++){
    const ty=300+tier*118,th=118;
    const tg=x.createLinearGradient(0,ty,0,ty+th);
    tg.addColorStop(0,"rgba("+(tier%2?"22,34,72":"16,26,58")+","+(.92-tier*.10)+")");
    tg.addColorStop(1,"rgba(5,9,24,.96)");
    x.fillStyle=tg;
    x.beginPath();
    x.moveTo(-40-tier*18,ty+th);x.lineTo(70+tier*26,ty);
    x.lineTo(W-70-tier*26,ty);x.lineTo(W+40+tier*18,ty+th);
    x.closePath();x.fill();
    x.fillStyle="rgba(0,0,0,.42)";x.fillRect(0,ty+th-10,W,10);
    x.fillStyle="rgba(190,214,255,.10)";x.fillRect(0,ty,W,3);
  }
  const crowdN=styleKey==="stands"?2600:1900;
  for(let i=0;i<crowdN;i++){
    const cy=318+Math.pow(rnd(),.82)*438;
    const spread=(cy-300)/470, cx2=540+(rnd()-.5)*(760+spread*430);
    if(cx2<8||cx2>W-8)continue;
    const sz=1.6+rnd()*3.4*(0.55+spread);
    x.globalAlpha=.10+rnd()*.42;
    x.fillStyle=i%17===0?t.c1:i%23===0?t.c2:
      ["#aebadd","#7787b8","#d7deef","#5d6d9e"][i%4];
    x.fillRect(cx2,cy,sz,sz*1.25);
  }
  x.globalAlpha=1;
  const crowdHaze=x.createLinearGradient(0,300,0,790);
  crowdHaze.addColorStop(0,"rgba(10,18,44,.08)");
  crowdHaze.addColorStop(.72,"rgba(10,18,44,.30)");
  crowdHaze.addColorStop(1,"rgba(4,8,22,.78)");
  x.fillStyle=crowdHaze;x.fillRect(0,300,W,500);
  if(styleKey==="stands"){ /* plain colour flags in the crowd, no crests */
    for(const [fx,fy,fc] of [[118,452,t.c1],[178,492,t.c2],[884,452,t.c2],[828,494,t.c1]]){
      x.save();x.globalAlpha=.88;x.fillStyle=fc;
      x.beginPath();x.moveTo(fx,fy);x.quadraticCurveTo(fx+48,fy-14,fx+94,fy+6);
      x.quadraticCurveTo(fx+48,fy+30,fx,fy+52);x.closePath();x.fill();
      x.strokeStyle="rgba(255,255,255,.55)";x.lineWidth=3;
      x.beginPath();x.moveTo(fx,fy);x.lineTo(fx,fy+112);x.stroke();x.restore();
    }
  }
  /* LED ribbon: team gradient only, no words or logos */
  const led=x.createLinearGradient(0,0,W,0);
  led.addColorStop(0,t.c1);led.addColorStop(.5,"rgba("+t.glow+",.95)");
  led.addColorStop(1,t.accent);
  x.save();x.globalAlpha=.82;x.fillStyle=led;x.fillRect(0,786,W,26);
  x.globalAlpha=.28;x.fillStyle="#ffffff";x.fillRect(0,786,W,4);x.restore();
  /* Floodlight arrays: housing + lamp grid + soft beams */
  for(const fx of [118,386,694,962]){
    const beam=x.createLinearGradient(fx,238,540,1040);
    beam.addColorStop(0,"rgba(235,244,255,.20)");
    beam.addColorStop(1,"rgba(235,244,255,0)");
    x.fillStyle=beam;x.beginPath();
    x.moveTo(fx-44,244);x.lineTo(fx+44,244);
    x.lineTo(540+(fx-540)*.30+250,1120);
    x.lineTo(540+(fx-540)*.30-250,1120);x.closePath();x.fill();
    const lamp=x.createRadialGradient(fx,218,0,fx,218,118);
    lamp.addColorStop(0,"rgba(255,255,255,.72)");
    lamp.addColorStop(.35,"rgba(210,228,255,.24)");
    lamp.addColorStop(1,"rgba(210,228,255,0)");
    x.fillStyle=lamp;x.beginPath();x.arc(fx,218,118,0,6.29);x.fill();
    x.fillStyle="rgba(8,13,30,.92)";x.fillRect(fx-52,188,104,58);
    x.strokeStyle="rgba(200,218,255,.45)";x.lineWidth=2;
    x.strokeRect(fx-52,188,104,58);
    for(let r=0;r<3;r++)for(let c=0;c<5;c++){
      x.fillStyle=r===1?"#ffffff":"#dbe9ff";
      x.beginPath();x.arc(fx-36+c*18,202+r*16,5.2,0,6.29);x.fill();
    }
  }
  /* Pitch with mowing stripes in perspective */
  const pitch=x.createLinearGradient(0,1490,0,H);
  pitch.addColorStop(0,"#11663a");pitch.addColorStop(1,"#042b18");
  x.fillStyle=pitch;x.fillRect(0,1490,W,H-1490);
  for(let i=0;i<8;i++){
    x.fillStyle=i%2?"rgba(255,255,255,.055)":"rgba(0,0,0,.10)";
    x.beginPath();
    x.moveTo(540+(i-4)*92,1490);x.lineTo(540+(i-3)*92,1490);
    x.lineTo(540+(i-3)*190,H);x.lineTo(540+(i-4)*190,H);
    x.closePath();x.fill();
  }
  x.strokeStyle="rgba(255,255,255,.38)";x.lineWidth=5;
  x.beginPath();x.moveTo(0,1588);x.lineTo(W,1588);x.stroke();
  x.beginPath();x.ellipse(540,1995,560,225,0,Math.PI,6.29);x.stroke();
  } /* end drawn stadium */
  /* Backlight halo in team colours + identity, rays */
  x.save(); x.globalCompositeOperation = "lighter";
  for (const [hx, hy, hr, rgb, ha] of [[540, 900, 700, t.glow, .17],
      [120, 620, 520, "11,94,215", .08], [960, 620, 520, "226,73,127", .08],
      [540, 1780, 620, st.smoke, .11]]) {
    const g = x.createRadialGradient(hx, hy, 0, hx, hy, hr);
    g.addColorStop(0, "rgba(" + rgb + "," + ha + ")");
    g.addColorStop(1, "rgba(" + rgb + ",0)");
    x.fillStyle = g; x.fillRect(0, 0, W, H);
  }
  x.lineCap = "round";
  for (let i = 0; i < 12; i++) {
    const a = i * Math.PI / 6 + .3;
    x.strokeStyle = i % 2 ? "rgba(255,255,255,.6)" : "rgba(" + t.glow + ",.7)";
    x.globalAlpha = .05 * st.rays + .02; x.lineWidth = 15;
    x.beginPath(); x.moveTo(540, 900);
    x.lineTo(540 + Math.cos(a) * 1020, 900 + Math.sin(a) * 1020); x.stroke();
  }
  x.globalAlpha = 1;
  /* Glowing smoke columns at the sides + low haze + spark streaks:
     closest honest on-device approach to a photo stadium, drawn
     depth only — no photorealism claim. */
  for(let i=0;i<20;i++){
    const sideCol=i%2?1:-1;
    const px2=540+sideCol*(330+rnd()*190), py2=620+rnd()*980;
    const pr=120+rnd()*240;
    const g=x.createRadialGradient(px2,py2,0,px2,py2,pr);
    const rgb=i%3?st.smoke:((t.kit&&t.kit.smoke)||t.glow);
    g.addColorStop(0,"rgba("+rgb+","+(.10+rnd()*.08)+")");
    g.addColorStop(.6,"rgba("+rgb+",.05)");
    g.addColorStop(1,"rgba("+rgb+",0)");
    x.fillStyle=g;x.beginPath();x.arc(px2,py2,pr,0,6.29);x.fill();
  }
  for(let i=0;i<10;i++){
    const px2=60+rnd()*960,py2=1250+rnd()*560,pr=170+rnd()*260;
    const g=x.createRadialGradient(px2,py2,0,px2,py2,pr);
    const rgb=i%2?st.smoke:t.glow;
    g.addColorStop(0,"rgba("+rgb+",.12)");g.addColorStop(1,"rgba("+rgb+",0)");
    x.fillStyle=g;x.beginPath();x.arc(px2,py2,pr,0,6.29);x.fill();
  }
  x.lineCap="round";
  for(let i=0;i<st.sparks;i++){
    const sx2=rnd()*W,sy2=460+rnd()*1400,len=4+rnd()*16;
    x.globalAlpha=.30+rnd()*.70;
    x.strokeStyle=i%3?"#ffb35c":"#ffffff";x.lineWidth=1.2+rnd()*2.2;
    x.beginPath();x.moveTo(sx2,sy2);
    x.lineTo(sx2+(rnd()-.5)*10,sy2-len);x.stroke();
    if(i%4===0){x.fillStyle="#ffd9a0";
      x.beginPath();x.arc(sx2,sy2,1.6+rnd()*2.6,0,6.29);x.fill();}
  }
  x.globalAlpha = 1; x.restore();
  /* Foreground blurred crowd heads at the corners: photo depth */
  x.save();
  for(const [bx,by,br] of [[40,1760,150],[190,1860,190],[1040,1760,150],
      [890,1870,200],[-30,1560,110],[1110,1560,110]]){
    const bg2=x.createRadialGradient(bx,by,0,bx,by,br);
    bg2.addColorStop(0,"rgba(6,10,26,.62)");
    bg2.addColorStop(.72,"rgba(6,10,26,.34)");
    bg2.addColorStop(1,"rgba(6,10,26,0)");
    x.fillStyle=bg2;x.beginPath();x.arc(bx,by,br,0,6.29);x.fill();
  }
  x.restore();
  drawSelfieDepth(x, W, H, scene);
  if (styleKey === "stands") { /* confetti */
    for (let i = 0; i < 130; i++) {
      x.save(); x.translate(rnd() * W, rnd() * 1300); x.rotate(rnd() * 3.14);
      x.globalAlpha = .5 + rnd() * .5;
      x.fillStyle = [t.c1, t.c2, "#ffffff", "#e2497f"][i % 4];
      x.fillRect(-7, -3, 14, 6); x.restore();
    }
    x.globalAlpha = 1;
  }
  /* Team name (words only, no official crest) under the small logo */
  x.save();
  x.font = "900 96px system-ui,'Segoe UI',Arial,sans-serif";
  x.textAlign = "center"; x.textBaseline = "middle";
  x.lineWidth = 14; x.strokeStyle = "rgba(3,8,24,.85)";
  if (x.strokeText) x.strokeText(t.label, 540, 300);
  const nameGrad = x.createLinearGradient(240, 0, 840, 0);
  nameGrad.addColorStop(0, "#ffffff"); nameGrad.addColorStop(.55, t.c2 === "#ffffff" ? "#e8f5ee" : t.c2);
  nameGrad.addColorStop(1, "#ffffff");
  x.fillStyle = nameGrad; x.fillText(t.label, 540, 300);
  x.fillStyle = t.accent; x.fillRect(390, 368, 300, 12);
  x.restore();
  /* Person on the stadium: segmented cutout directly over the
     poster (no full-photo frame, curtain gone), team-colour rim
     light hides mask edges; honest arch-frame fallback when the
     cutout is unavailable. Face untouched either way. */
  const px = cutout ? 30 : 86, py = cutout ? 352 : 408;
  const pw = cutout ? 1020 : 908, ph = cutout ? 1256 : 1164;
  const arch = () => {
    x.beginPath();
    x.moveTo(px, py + ph - 48);
    x.lineTo(px, py + pw / 2);
    x.arc(540, py + pw / 2, pw / 2, Math.PI, 0);
    x.lineTo(px + pw, py + ph - 48);
    x.quadraticCurveTo(px + pw, py + ph, px + pw - 48, py + ph);
    x.lineTo(px + 48, py + ph);
    x.quadraticCurveTo(px, py + ph, px, py + ph - 48);
    x.closePath();
  };
  const src = cutout || img;
  const iw = src.naturalWidth || src.width || pw,
        ih = src.naturalHeight || src.height || ph;
  const crop = selfieFaceCrop(iw, ih, pw, ph, faceBox);
  const harmonize = selfieHarmonize(scene, selfieSampleStats(src, crop));
  /* Optional soft cartoon look (Pixar-like mood, honest): warmer,
     softer colours and edges on the poster grade only — the real
     face is never claimed to become a cartoon character. */
  if (look === "cartoon")
    harmonize.filter = "brightness(1.07) contrast(.94) saturate(1.24) sepia(.12)";
  const body = selfieBodyLayout(faceBox, crop, iw, ih, px, py, pw, ph);
  /* Ground shadow anchors the person in the stadium depth. */
  x.save();
  const ground = x.createRadialGradient(540, 1665, 0, 540, 1665, 470);
  ground.addColorStop(0, "rgba(0,0,0,.46)");
  ground.addColorStop(.62, "rgba(0,0,0,.24)");
  ground.addColorStop(1, "rgba(0,0,0,0)");
  x.fillStyle = ground;
  x.beginPath(); x.ellipse(540, 1665, 470, 100, 0, 0, 6.29); x.fill();
  x.restore();
  if (cutout) {
    /* Thin rim only (halo halved after owner photo): one soft wrap
       at half alpha/blur + one rim pass, never a green aura. */
    const layer = selfiePersonLayer(src, crop, pw, ph,
      harmonize.filter, body, px, py);
    const person = layer || src;
    const drawPerson = () => layer
      ? x.drawImage(person, px, py, pw, ph)
      : x.drawImage(person, crop.x, crop.y, crop.w, crop.h, px, py, pw, ph);
    const wrap = selfieTintedSilhouette(src, crop, pw, ph, scene.rgb);
    if (wrap) {
      x.save(); x.globalAlpha = look === "cartoon" ? .22 : .29;
      try { x.filter = look === "cartoon" ? "blur(14px)" : "blur(8px)"; } catch (e) {}
      x.drawImage(wrap, px - 10, py - 7, pw + 20, ph + 14);
      try { x.filter = "none"; } catch (e) {}
      x.restore();
    }
    x.save();
    x.shadowColor = "rgba(" + t.glow + ",.48)"; x.shadowBlur = 32;
    drawPerson();
    x.shadowColor = "rgba(" + st.smoke + ",.40)"; x.shadowBlur = 17;
    drawPerson();
    x.restore();
    if (!layer) {
      x.save();
      try { x.filter = harmonize.filter; } catch (e) {}
      drawPerson();
      try { x.filter = "none"; } catch (e) {}
      x.restore();
    }
  } else {
    x.save();
    x.shadowColor = "rgba(" + t.glow + ",.43)"; x.shadowBlur = 35;
    arch(); x.fillStyle = "#0a1430"; x.fill();
    x.restore();
    x.save(); arch(); x.clip();
    try { x.filter = harmonize.filter; } catch (e) {}
    x.drawImage(img, crop.x, crop.y, crop.w, crop.h, px, py, pw, ph);
    try { x.filter = "none"; } catch (e) {}
    const glass = x.createLinearGradient(px, py, px + pw, py + ph);
    glass.addColorStop(0, "rgba(255,255,255,.14)");
    glass.addColorStop(.38, "rgba(255,255,255,0)");
    glass.addColorStop(1, "rgba(" + t.glow + ",.08)");
    x.fillStyle = glass; x.fillRect(px, py, pw, ph);
    const faceSide = x.createLinearGradient(px, 0, px + pw, 0);
    faceSide.addColorStop(0, "rgba(190,220,255,.18)");
    faceSide.addColorStop(.4, "rgba(255,255,255,0)");
    faceSide.addColorStop(1, "rgba(255,176,102,.14)");
    x.fillStyle = faceSide; x.fillRect(px, py, pw, ph);
    const shade = x.createLinearGradient(0, py + ph - 520, 0, py + ph);
    shade.addColorStop(0, "rgba(3,8,24,0)"); shade.addColorStop(1, "rgba(3,8,24,.45)");
    x.fillStyle = shade; x.fillRect(px, py, pw, ph);
    x.restore();
    x.save(); arch();
    const frame = x.createLinearGradient(px, py, px + pw, py + ph);
    frame.addColorStop(0, t.c1); frame.addColorStop(.5, "#ffffff"); frame.addColorStop(1, t.accent);
    x.strokeStyle = frame; x.lineWidth = 10; x.stroke();
    x.globalAlpha = .45; x.lineWidth = 3;
    x.strokeStyle = "rgba(255,255,255,.9)"; x.stroke();
    x.globalAlpha = 1; x.restore();
  }
  /* Integrated trico torso: real shoulder width, collar touching
     the neck, sleeves replacing the jacket, scene-lit folds. The
     person mask was cut below the neckline, so no red jacket shows
     under or beside it. No official crest. */
  const jx = body.cx, jy = body.neckY - 14;
  const sh = body.shoulderW / 2, tw2 = body.torsoW / 2;
  const sy = body.shoulderY, by = body.bottom;
  const jersey = () => {
    x.beginPath();
    x.moveTo(jx - body.collarHalf, jy + 18);
    x.quadraticCurveTo(jx - sh * .72, jy + 34, jx - sh, sy);
    x.lineTo(jx - sh - 96, sy + 238);          /* sleeve out */
    x.quadraticCurveTo(jx - sh - 104, sy + 292, jx - tw2 - 34, sy + 322);
    x.lineTo(jx - tw2, by);
    x.quadraticCurveTo(jx, by + 26, jx + tw2, by);
    x.lineTo(jx + tw2 + 34, sy + 322);
    x.quadraticCurveTo(jx + sh + 104, sy + 292, jx + sh + 96, sy + 238);
    x.lineTo(jx + sh, sy);
    x.quadraticCurveTo(jx + sh * .72, jy + 34, jx + body.collarHalf, jy + 18);
    x.lineTo(jx, jy + body.vDepth);            /* V neck to the skin */
    x.closePath();
  };
  x.save();
  x.shadowColor = "rgba(0,0,0,.5)"; x.shadowBlur = 34; x.shadowOffsetY = 14;
  jersey(); x.fillStyle = t.c1; x.fill();
  x.restore();
  x.save(); jersey(); x.clip();
  const kit = t.kit || { base: t.c1, pattern: "stripes", stripe: t.c2,
    sleeves: t.c1, collar: "v", trim: t.accent };
  x.fillStyle = kit.base;
  x.fillRect(jx - sh - 140, jy - 10, body.shoulderW + 280, by - jy + 60);
  if (kit.pattern === "stripes") {
    const stripeW = Math.max(52, body.torsoW * (kit.stripeW || .16));
    for (let sx = jx - stripeW / 2 - stripeW * 6; sx < jx + tw2 + 160; sx += stripeW * 2) {
      x.fillStyle = kit.stripe;
      x.fillRect(sx, jy - 10, stripeW, by - jy + 60);
    }
  } else if (kit.pattern === "hoop") {
    x.fillStyle = kit.stripe;
    x.fillRect(jx - sh - 140, jy + 300, body.shoulderW + 280, 92);
    x.fillStyle = "rgba(255,255,255,.85)";
    x.fillRect(jx - sh - 140, jy + 292, body.shoulderW + 280, 8);
    x.fillRect(jx - sh - 140, jy + 392, body.shoulderW + 280, 8);
  } else { /* solid: side panels + shoulder trim in team trim colour */
    x.fillStyle = kit.trim;
    x.fillRect(jx - tw2 - 6, jy + 120, 26, by - jy);
    x.fillRect(jx + tw2 - 20, jy + 120, 26, by - jy);
    x.save(); x.globalAlpha = .9;
    x.fillRect(jx - sh - 110, sy - 6, 190, 22);
    x.fillRect(jx + sh - 80, sy - 6, 190, 22);
    x.restore();
  }
  /* Sleeves in their real colour, distinct per team */
  x.fillStyle = kit.sleeves;
  x.beginPath();
  x.moveTo(jx - sh, sy); x.lineTo(jx - sh - 96, sy + 238);
  x.quadraticCurveTo(jx - sh - 104, sy + 292, jx - tw2 - 34, sy + 322);
  x.lineTo(jx - tw2 + 58, sy + 250); x.lineTo(jx - sh + 74, sy + 58);
  x.closePath(); x.fill();
  x.beginPath();
  x.moveTo(jx + sh, sy); x.lineTo(jx + sh + 96, sy + 238);
  x.quadraticCurveTo(jx + sh + 104, sy + 292, jx + tw2 + 34, sy + 322);
  x.lineTo(jx + tw2 - 58, sy + 250); x.lineTo(jx + sh - 74, sy + 58);
  x.closePath(); x.fill();
  /* Scene light on fabric: side falloff + chest light in scene rgb */
  const fabric = x.createLinearGradient(jx - sh - 110, 0, jx + sh + 110, 0);
  fabric.addColorStop(0, "rgba(0,0,0,.46)"); fabric.addColorStop(.30, "rgba(255,255,255,.13)");
  fabric.addColorStop(.55, "rgba(0,0,0,.08)"); fabric.addColorStop(1, "rgba(0,0,0,.48)");
  x.fillStyle = fabric; x.fillRect(jx - sh - 140, jy - 10, body.shoulderW + 280, by - jy + 60);
  const sceneWash = x.createRadialGradient(jx, jy + 260, 0, jx, jy + 260, 430);
  sceneWash.addColorStop(0, "rgba(" + scene.rgb + ",.20)");
  sceneWash.addColorStop(1, "rgba(" + scene.rgb + ",0)");
  x.fillStyle = sceneWash; x.fillRect(jx - sh - 140, jy - 10, body.shoulderW + 280, by - jy + 60);
  /* Fabric folds following the torso, not flat stripes */
  x.lineCap = "round";
  for (const [fx, fw, fa] of [[-.52, 30, .20], [-.24, 22, .13],
      [.18, 26, .16], [.48, 32, .22]]) {
    const fxx = jx + fx * body.torsoW;
    x.strokeStyle = "rgba(0,0,0," + fa + ")"; x.lineWidth = fw;
    x.beginPath(); x.moveTo(fxx, jy + 190);
    x.quadraticCurveTo(fxx * 1.02, (jy + by) / 2, jx + fx * body.torsoW * .92, by);
    x.stroke();
    x.strokeStyle = "rgba(255,255,255,.10)"; x.lineWidth = 10;
    x.beginPath(); x.moveTo(fxx + 26, jy + 200);
    x.quadraticCurveTo(fxx * 1.02 + 26, (jy + by) / 2, jx + fx * body.torsoW * .92 + 26, by);
    x.stroke();
  }
  /* Fabric weave: fine thread lines + side rim light on the cloth */
  x.save(); x.globalAlpha = .055; x.strokeStyle = "#000000"; x.lineWidth = 2;
  for (let wy = jy + 60; wy < by; wy += 9) {
    x.beginPath(); x.moveTo(jx - sh - 120, wy);
    x.quadraticCurveTo(jx, wy + 14, jx + sh + 120, wy); x.stroke();
  }
  x.globalAlpha = .04; x.strokeStyle = "#ffffff";
  for (let wx = jx - sh - 100; wx < jx + sh + 100; wx += 9) {
    x.beginPath(); x.moveTo(wx, jy); x.lineTo(wx + (wx - jx) * .06, by); x.stroke();
  }
  x.restore();
  const clothSide = x.createLinearGradient(jx - sh - 110, 0, jx + sh + 110, 0);
  clothSide.addColorStop(0, "rgba(210,232,255,.20)");
  clothSide.addColorStop(.22, "rgba(255,255,255,0)");
  clothSide.addColorStop(.78, "rgba(0,0,0,0)");
  clothSide.addColorStop(1, "rgba(255,176,102,.14)");
  x.fillStyle = clothSide;
  x.fillRect(jx - sh - 140, jy - 10, body.shoulderW + 280, by - jy + 60);
  const hem = x.createLinearGradient(0, by - 150, 0, by + 30);
  hem.addColorStop(0, "rgba(0,0,0,0)"); hem.addColorStop(1, "rgba(0,0,0,.40)");
  x.fillStyle = hem; x.fillRect(jx - sh - 140, by - 150, body.shoulderW + 280, 190);
  x.fillStyle = "rgba(0,0,0,.5)";             /* sleeve cuffs */
  x.save(); x.translate(jx - sh - 58, sy + 282); x.rotate(.42);
  x.fillRect(-86, -20, 172, 40); x.restore();
  x.save(); x.translate(jx + sh + 58, sy + 282); x.rotate(-.42);
  x.fillRect(-86, -20, 172, 40); x.restore();
  x.restore();
  x.save(); jersey();
  x.strokeStyle = "rgba(255,255,255,.5)"; x.lineWidth = 4; x.stroke();
  const kitC = (t.kit && t.kit.collar) || "v";
  x.beginPath();                               /* collar trim on the neck */
  if (kitC === "crew") {
    x.moveTo(jx - body.collarHalf, jy + 14);
    x.quadraticCurveTo(jx, jy + 96, jx + body.collarHalf, jy + 14);
  } else {
    x.moveTo(jx - body.collarHalf, jy + 18);
    x.lineTo(jx, jy + body.vDepth);
    x.lineTo(jx + body.collarHalf, jy + 18);
  }
  x.strokeStyle = (t.kit && t.kit.trim) || "rgba(10,10,16,.92)";
  x.lineWidth = 24; x.stroke();
  x.strokeStyle = t.accent; x.lineWidth = 6; x.stroke();
  x.restore();
  drawSelfieGrade(x, W, H, scene, rnd, look);
  /* Identity: small logo top, saved account capsule bottom */
  drawBrandMark(x);
  drawBrandName(x, "cards");
  /* Poster frame in identity gradient */
  const edge = x.createLinearGradient(0, 0, W, H);
  edge.addColorStop(0, "#0b5ed7"); edge.addColorStop(.55, "#7b4ddb"); edge.addColorStop(1, "#e2497f");
  x.strokeStyle = edge; x.lineWidth = 10; x.strokeRect(14, 14, W - 28, H - 28);
  x.restore();
}
/*selfie-end*/
const selfieState = { team: "national", style: "fire", look: "real", img: null, face: undefined, cutout: undefined, bg: null, bgKey: "" };
function selfieStatus(m){
  const el = $("selfieStatus"); if (el) el.textContent = mdzStatusText(m);
}
async function selfiePublish(){
  const canvas = $("selfieCanvas");
  const blob = await new Promise(r => canvas.toBlob(r, "image/jpeg", .92));
  if (!blob || !blob.size) throw new Error("empty poster");
  if (outUrl) URL.revokeObjectURL(outUrl);
  outUrl = URL.createObjectURL(blob);
  const ov = $("outVideo"); ov.hidden = true; ov.removeAttribute("src");
  publishResult(blob, "madindz-selfie-poster.jpg", "image/jpeg", outUrl, "selfieCard");
  canvas.hidden = false;
  $("selfieActions").hidden = false;
}
async function selfieDetectFace(img){
  /* Lazy on-device face box: native FaceDetector, else the same
     verified MediaPipe engine as reframe. Null = honest centre crop. */
  const iw = img.naturalWidth || img.width || 0;
  const ih = img.naturalHeight || img.height || 0;
  if (!iw || !ih) return null;
  const norm = b => b && b.width > 0 ? {
    x: (b.x != null ? b.x : b.originX || 0) / iw,
    y: (b.y != null ? b.y : b.originY || 0) / ih,
    w: b.width / iw, h: b.height / ih } : null;
  try {
    if ("FaceDetector" in window) {
      const det = new FaceDetector({ fastMode: true, maxDetectedFaces: 3 });
      const faces = await det.detect(img);
      const best = (faces || []).map(f => f.boundingBox).filter(Boolean)
        .sort((a, b) => b.width * b.height - a.width * a.height)[0];
      if (best) return norm(best);
    }
  } catch (e) { /* fall through to MediaPipe */ }
  try {
    const detector = await Promise.race([loadMediaPipeFace(),
      new Promise((_, rej) => setTimeout(() => rej(new Error("mp-timeout")), 15000))]);
    const out = detector.detectForVideo(img, performance.now());
    const best = ((out && out.detections) || []).map(d => d.boundingBox)
      .filter(Boolean).sort((a, b) => b.width * b.height - a.width * a.height)[0];
    if (best) return norm(best);
  } catch (e) { log("selfie face detect fallback: " + (e && e.message || e)); }
  return null;
}
async function selfieSegmentPerson(img){
  /* On-device person cutout, lazy: MediaPipe selfie segmenter
     (249,537 bytes, Apache-2.0, SHA-384 pinned) on a downscaled
     copy; soft-feathered alpha; null = honest frame fallback.
     The photo never uploads; only the engine/model download once. */
  try {
    const iw = img.naturalWidth || img.width || 0;
    const ih = img.naturalHeight || img.height || 0;
    if (!iw || !ih) return null;
    const scale = Math.min(1, 768 / Math.max(iw, ih));
    const w = Math.max(2, Math.round(iw * scale));
    const h = Math.max(2, Math.round(ih * scale));
    const work = document.createElement("canvas");
    work.width = w; work.height = h;
    work.getContext("2d").drawImage(img, 0, 0, w, h);
    const segmenter = await Promise.race([loadMediaPipeSegmenter(),
      new Promise((_, rej) => setTimeout(
        () => rej(new Error("seg-timeout")), 20000))]);
    const result = segmenter.segment(work);
    const masks = (result && result.confidenceMasks) || [];
    const mask = masks.length >= 2 ? masks[1] : masks[0];
    if (!mask) return null;
    const conf = mask.getAsFloat32Array();
    const mw = mask.width || w, mh = mask.height || h;
    const alpha = selfieMaskAlpha(conf);
    const coverage = selfieMaskCoverage(alpha);
    for (const m of masks) if (m.close) m.close();
    if (coverage < .03 || coverage > .92) return null;
    const maskCanvas = document.createElement("canvas");
    maskCanvas.width = mw; maskCanvas.height = mh;
    const mctx = maskCanvas.getContext("2d");
    const data = mctx.createImageData(mw, mh);
    for (let i = 0; i < alpha.length; i++) {
      data.data[i * 4 + 3] = alpha[i];
      data.data[i * 4] = data.data[i * 4 + 1] = data.data[i * 4 + 2] = 255;
    }
    mctx.putImageData(data, 0, 0);
    const out = document.createElement("canvas");
    out.width = w; out.height = h;
    const octx = out.getContext("2d");
    octx.drawImage(work, 0, 0);
    octx.globalCompositeOperation = "destination-in";
    octx.imageSmoothingEnabled = true;
    try { octx.filter = "blur(1.5px)"; } catch (e) {}
    octx.drawImage(maskCanvas, 0, 0, mw, mh, 0, 0, w, h);
    try { octx.filter = "none"; } catch (e) {}
    return out;
  } catch (e) {
    log("selfie segment fallback: " + (e && e.message || e));
    return null;
  }
}
async function selfieRender(){
  if (!selfieState.img) return;
  if (selfieState.face === undefined) {
    selfieStatus("راني نركز على وجهك ونعزل الخلفية على جهازك…");
    selfieState.face = await selfieDetectFace(selfieState.img);
  }
  if (selfieState.cutout === undefined)
    selfieState.cutout = await selfieSegmentPerson(selfieState.img);
  const bg = selfieState.bgKey === selfieState.team + "/" + selfieState.style
    ? selfieState.bg : null;
  drawSelfiePoster($("selfieCanvas"), selfieState.img,
    selfieState.team, selfieState.style, selfieState.face,
    selfieState.cutout, bg, selfieState.look);
  await selfiePublish();
  selfieStatus((selfieState.cutout
    ? "جاهز ✓ عزلنا الخلفية على جهازك وركزنا على وجهك وكتفيك، بوستر "
    : selfieState.face
    ? "جاهز ✓ ركزنا على وجهك وكتفيك، بوستر "
    : "جاهز ✓ ما بانش وجه واضح فقصّينا من الوسط، بوستر ") +
    selfieTeam(selfieState.team).label +
    " بأسلوب " + selfieStyle(selfieState.style).label +
    "، صُنع على جهازك دون رفع. نزّله أو شاركه.");
  log("selfie poster " + selfieState.team + "/" + selfieState.style +
    " prompt: " + selfiePrompt(selfieState.team, selfieState.style));
}
function selfiePick(attr, key){
  document.querySelectorAll("[data-selfie-" + attr + "]").forEach(b => {
    const on = b.dataset["selfie" + attr[0].toUpperCase() + attr.slice(1)] === key;
    b.classList.toggle("selected", on);
    b.setAttribute("aria-pressed", String(on));
  });
}
document.querySelectorAll("[data-selfie-team]").forEach(b => b.onclick = () => {
  selfieState.team = b.dataset.selfieTeam; selfiePick("team", selfieState.team);
  if (selfieState.img) selfieRender().catch(() => {});
});
$("selfieLook").onclick = () => {
  selfieState.look = selfieState.look === "cartoon" ? "real" : "cartoon";
  const on = selfieState.look === "cartoon";
  $("selfieLook").setAttribute("aria-pressed", String(on));
  $("selfieLook").classList.toggle("selected", on);
  selfieStatus(on
    ? "أسلوب كرتوني ناعم على البوستر، وجهك يبقى حقيقي."
    : "رجعنا للواقعي.");
  if (selfieState.img) selfieRender().catch(() => {});
};
document.querySelectorAll("[data-selfie-style]").forEach(b => b.onclick = () => {
  selfieState.style = b.dataset.selfieStyle; selfiePick("style", selfieState.style);
  if (selfieState.img) selfieRender().catch(() => {});
});
$("selfieFile").addEventListener("change", async e => {
  const file = e.target.files && e.target.files[0];
  e.target.value = "";
  if (!file) return;
  if (!/^image\//.test(file.type || "")) {
    selfieStatus("هذي ماشي صورة. اختر صورة سالفي من جهازك.");
    return;
  }
  selfieStatus("وصلت الصورة ✓ راني نصنع البوستر على جهازك…");
  try {
    let img = null;
    if (window.createImageBitmap) {
      try { img = await createImageBitmap(file, { imageOrientation: "from-image" }); }
      catch (err) { img = await createImageBitmap(file); }
    } else {
      img = await new Promise((resolve, reject) => {
        const url = URL.createObjectURL(file), im = new Image();
        im.onload = () => { URL.revokeObjectURL(url); resolve(im); };
        im.onerror = () => { URL.revokeObjectURL(url); reject(new Error("decode")); };
        im.src = url;
      });
    }
    if (selfieState.img && selfieState.img.close) selfieState.img.close();
    selfieState.img = img; selfieState.face = undefined;
    selfieState.cutout = undefined;
    await selfieRender();
    $("selfieCanvas").scrollIntoView({ block: "center", behavior: "smooth" });
  } catch (err) {
    selfieStatus("ما قدرناش نقراو هذي الصورة في المتصفح. جرّب صورة JPG ولا PNG أخرى، صورتك ما ترفعتش.");
  }
});
$("selfieBg").onclick = async () => {
  /* Optional stronger background: sends ONLY team/style enums to
     /api/studio-bg — the selfie itself never leaves this device.
     Any failure keeps the drawn poster and says so honestly. */
  if (!selfieState.img) return;
  const btn = $("selfieBg"); btn.disabled = true;
  selfieStatus("راني نطلب خلفية ملعب أقوى بألوان فريقك… صورتك تبقى على جهازك.");
  try {
    const ctl = new AbortController();
    const timer = setTimeout(() => ctl.abort(), 50000);
    const r = await fetch("https://madindz.eu.org/api/studio-bg", { method: "POST",
      signal: ctl.signal, headers: { "content-type": "application/json" },
      body: JSON.stringify({ team: selfieState.team,
        style: selfieState.style }) });
    clearTimeout(timer);
    const d = await r.json().catch(() => ({}));
    if (!r.ok || !d.ok || !d.image) throw new Error(d.reply || "bg");
    const bytes = Uint8Array.from(atob(d.image), c => c.charCodeAt(0));
    const blob = new Blob([bytes], { type: d.mime || "image/jpeg" });
    selfieState.bg = window.createImageBitmap
      ? await createImageBitmap(blob)
      : await new Promise((resolve, reject) => {
          const url = URL.createObjectURL(blob), im = new Image();
          im.onload = () => { URL.revokeObjectURL(url); resolve(im); };
          im.onerror = () => { URL.revokeObjectURL(url); reject(new Error("bg-decode")); };
          im.src = url;
        });
    selfieState.bgKey = selfieState.team + "/" + selfieState.style;
    await selfieRender();
    selfieStatus("جاهز ✓ خلفية ملعب مولّدة بألوان فريقك، وانت معزول فوقها — صورتك ما ترفعتش.");
  } catch (e) {
    selfieStatus(e && e.message && e.message !== "bg"
      ? e.message
      : "تعذّر جلب خلفية أقوى الآن، فبقيت الخلفية المرسومة، وصورتك لم تُرفع.");
  } finally { btn.disabled = false; }
};
const _sd=$("selfieDownload"); if(_sd)_sd.hidden=true; const _ss=$("selfieShare"); if(_ss)_ss.hidden=true;


/* Keyboard lift: sentence/scene fields scroll clear of the phone
   keyboard and the sticky topbar when focused (owner defect 28 Dec). */
{const kbFields=["textPrompt","scene1","scene2","scene3","brandName"];
 const liftField=el=>{setTimeout(()=>{try{el.scrollIntoView({block:"center",behavior:"smooth"})}catch(e){el.scrollIntoView()}},280)};
 document.addEventListener("focusin",e=>{if(kbFields.includes(e.target.id))liftField(e.target)});
 if(window.visualViewport){let kbT;visualViewport.addEventListener("resize",()=>{const a=document.activeElement;if(a&&kbFields.includes(a.id)){clearTimeout(kbT);kbT=setTimeout(()=>liftField(a),120)}})}}

/* PWA: installable Studio, offline after the first visit. Registered
   late and guarded — failure (in-app browser, old engine) changes
   nothing, the studio keeps working exactly as before. */
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("sw.js", { updateViaCache: "none" })
      .then(reg => {
        document.addEventListener("visibilitychange", () => {
          if (document.visibilityState === "visible") reg.update().catch(() => {});
        });
      }).catch(() => {});
  });
}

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
  const idx = Math.min(scenes.length - 1, Math.floor(t / scenes[0].dur));
  const sc = scenes[idx], local = Math.max(0, Math.min(1, (t - idx * sc.dur) / sc.dur));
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
  x.fillStyle = "rgba(255,255,255,.25)"; x.fillRect(64, H - 44, W - 128, 8);
  x.fillStyle = grad;
  x.fillRect(64, H - 44, (W - 128) * Math.min(1, t / (scenes.length * sc.dur)), 8);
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
    const dur = 2.6;
    const scenes = [{ head: explainState.title || parts[0].name, note: "", dur },
      ...parts.map(p => ({ head: p.name, note: p.note, part: p, dur })),
      { head: mdzPick("الخلاصة", "Conclusion", "Summary"),
        note: explainState.summary || parts.map(p => p.name).join(" · "), dur }];
    const total = scenes.length * dur, W = 720, H = 1280;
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
      const master = audioCtx.createGain(); master.gain.value = .16;
      master.connect(dest);
      const roots = [220, 196, 261.63, 233.08];
      scenes.forEach((sc, i) => {
        const t0 = audioCtx.currentTime + i * dur;
        [1, 1.189, 1.498].forEach(ratio => {
          const o = audioCtx.createOscillator(), g = audioCtx.createGain();
          o.type = "sine"; o.frequency.value = roots[i % roots.length] * ratio / 2;
          g.gain.setValueAtTime(0, t0);
          g.gain.linearRampToValueAtTime(.5, t0 + .5);
          g.gain.linearRampToValueAtTime(0, t0 + dur);
          o.connect(g); g.connect(master); o.start(t0); o.stop(t0 + dur);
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
    const t0 = performance.now();
    await new Promise(resolve => {
      const tick = () => {
        const t = (performance.now() - t0) / 1000;
        if (t >= total) { explainDrawFrame(x, W, H, total - .01, scenes); resolve(); return; }
        explainDrawFrame(x, W, H, t, scenes);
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
    $("outVideo").hidden = false; $("outVideo").src = url;
    publishResult(blob, name, type, url, "explainCard");
    explainStatus(mdzPick("الفيديو جاهز. نزّله أو شاركه.",
      "La vidéo est prête. Télécharge-la ou partage-la.",
      "Your video is ready. Download or share it."));
    $("resultActions").scrollIntoView({ behavior: "smooth", block: "center" });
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
