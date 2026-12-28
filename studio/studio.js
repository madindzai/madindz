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
const MDZ_UI_TEXT = {
  "أدوات الفيديو":["Outils vidéo","Video tools"],
  "الفيديو يبقى في جهازك":["Ta vidéo reste sur ton appareil","Your video stays on your device"],
  "المظهر":["Thème","Theme"],
  "رجوع للمساعد":["Retour à l’assistant","Back to assistant"],
  "وصلتك الترجمة — اختر ونفّذ":["Sous-titres reçus — choisis et lance","Captions received — choose and run"],
  "👁 عاين النص":["👁 Voir le texte","👁 Preview text"],
  "افتح في Chrome":["Ouvrir dans Chrome","Open in Chrome"],
  "انسخ الرابط":["Copier le lien","Copy link"], "كمّل هنا":["Continuer ici","Continue here"],
  "🎬 فيديو من 3 صور":["🎬 Vidéo de 3 photos","🎬 3-photo video"],
  "✍️ فيديو من نص برك":["✍️ Vidéo depuis un texte","✍️ Video from text only"],
  "اكتب جملة برك":["Écris une phrase","Write one sentence"],
  "بلا صور وبلا صوت: جملتك تولي فيديو عمودي 9:16 بمشاهد مرسومة وموسيقى مولّدة، كامل على جهازك.":["Sans photos ni voix : ta phrase devient une vidéo verticale 9:16, scènes dessinées et musique générée, tout sur ton appareil.","No photos, no voice: your sentence becomes a vertical 9:16 video with drawn scenes and generated music, all on your device."],
  "✨ آلي":["✨ Auto","✨ Auto"],
  "📜 مخطوطة عتيقة":["📜 Manuscrit ancien","📜 Old manuscript"],
  "💎 بطاقات عصرية":["💎 Cartes modernes","💎 Modern cards"],
  "🎙️ موجات وبودكاست":["🎙️ Ondes et podcast","🎙️ Waves and podcast"],
  "🔢 إنفوجرافيك":["🔢 Infographie","🔢 Infographic"],
  "المعاينة تتبدل وانت تكتب. اضغط «اصنع الفيديو» من تحت.":["L’aperçu change pendant que tu écris. Touche « Créer la vidéo » ci-dessous.","The preview updates as you type. Tap “Create video” below."],
  "🎞️ عدّل فيديو":["🎞️ Modifier une vidéo","🎞️ Edit a video"],
  "⚡ مونتاج آلي":["⚡ Montage auto","⚡ Auto montage"],
  "المصدر":["Source","Source"], "العمل":["Travail","Work"], "النتيجة":["Résultat","Result"],
  "خيّر 3 صور، وبعدها اصنع من تحت.":["Choisis 3 photos, puis crée ci-dessous.","Choose 3 photos, then create below."],
  "خيّر 3 صور":["Choisis 3 photos","Choose 3 photos"],
  "احكي قصتك في جملة، وخيّر صورك هنا بلا ما ترفع حتى ملف. بلا جملة، معاينة صغيرة تتحلل مرة وحدة؛ الفيديو يتصنع في جهازك.":["Raconte ton histoire en une phrase et choisis tes photos ici sans envoyer aucun fichier. Sans phrase, un petit aperçu est analysé une fois; la vidéo est créée sur ton appareil.","Tell your story in one sentence and choose your photos here without uploading any file. With no sentence, a small preview is analyzed once; the video is made on your device."],
  "📣 إعلان":["📣 Pub","📣 Ad"], "🎬 فيديو":["🎬 Vidéo","🎬 Video"],
  "تصويرة 1":["Photo 1","Photo 1"], "تصويرة 2":["Photo 2","Photo 2"], "تصويرة 3":["Photo 3","Photo 3"],
  "اضغط وخير":["Touche pour choisir","Tap to choose"],
  "قوالب جاهزة":["Modèles prêts","Ready templates"],
  "🛍️ إعلان منتج":["🛍️ Pub produit","🛍️ Product ad"],
  "↔️ قبل وبعد":["↔️ Avant / après","↔️ Before / after"],
  "⚡ فكرة سريعة":["⚡ Idée rapide","⚡ Quick idea"],
  "🎙️ بصوتك":["🎙️ Avec ta voix","🎙️ With your voice"],
  "📚 درس في نقاط":["📚 Cours en points","📚 Lesson in points"],
  "صوت وترجمة وتعديل اختياري":["Voix, sous-titres et réglages optionnels","Optional voice, captions and edits"],
  "الإيقاع":["Rythme","Rhythm"], "هادئ":["Calme","Calm"], "متوازن":["Équilibré","Balanced"],
  "سريع":["Rapide","Fast"], "كل مشهد":["Chaque scène","Each scene"],
  "3 ثوانٍ":["3 secondes","3 seconds"], "3.5 ثوانٍ":["3,5 secondes","3.5 seconds"],
  "4 ثوانٍ":["4 secondes","4 seconds"], "قسّم 3 مشاهد":["Diviser en 3 scènes","Split into 3 scenes"],
  "شعار اختياري":["Logo optionnel","Optional logo"], "صوتك اختياري":["Ta voix, optionnel","Your voice, optional"],
  "🎙️ سجّل صوتك":["🎙️ Enregistrer ta voix","🎙️ Record your voice"],
  "🎙️ عاود التسجيل":["🎙️ Réenregistrer","🎙️ Record again"],
  "⏹ وقّف التسجيل":["⏹ Arrêter l’enregistrement","⏹ Stop recording"],
  "بلا صوت يخرج الفيديو صامتاً. ما كانش صوت دارجة خادمي.":["Sans voix, la vidéo sort silencieuse. Aucune voix darija serveur n’est promise.","Without voice, the video is silent. No server Darija voice is promised."],
  "اختر الفيديو":["Choisis la vidéo","Choose the video"],
  "حتى 8 مقاطع، والخدمة في جهازك.":["Jusqu’à 8 clips, traités sur ton appareil.","Up to 8 clips, processed on your device."],
  "اسحب الفيديو وحطّو هنا":["Glisse la vidéo ici","Drag the video here"],
  "طيّح الفيديو هنا 👇":["Dépose la vidéo ici 👇","Drop the video here 👇"],
  "ولا اضغط للاختيار من الجهاز":["ou touche pour choisir sur l’appareil","or tap to choose from your device"],
  "اختر ملف من الجهاز":["Choisir un fichier","Choose a file"],
  "المقاطع الخفيفة أسرع في المعالجة.":["Les clips légers sont plus rapides et sûrs.","Light clips are faster and safer."],
  "ما زال ما اخترت حتى ملف":["Aucun fichier choisi pour l’instant","No file chosen yet"],
  "🧠 تحليل ذكي":["🧠 Analyse intelligente","🧠 Smart analysis"],
  "راني نحلّل…":["Analyse en cours…","Analyzing…"],
  "📚 ملخص":["📚 Résumé","📚 Summary"], "🌍 ترجمة":["🌍 Sous-titres","🌍 Captions"],
  "⚡ مونتاج":["⚡ Montage","⚡ Montage"],
  "إطارات صغيرة تتحلل مرة وحدة باش نقترح، والفيديو يبقى في جهازك.":["De petites images sont analysées une fois pour proposer; la vidéo reste sur ton appareil.","Small frames are analyzed once to suggest; the video stays on your device."],
  "⚡ المونتاج الآلي: حذف الصمت + قالب 9:16 في مرة وحدة. الترجمة اختيارية في الخطوة 2.":["⚡ Montage auto : silences retirés + format 9:16 en une fois. Sous-titres optionnels à l’étape 2.","⚡ Auto montage: silence cut + 9:16 in one pass. Captions are optional in step 2."],
  "قول واش تحب":["Dis ce que tu veux","Say what you want"],
  "اكتب كما تهدر، ولا خير أداة.":["Écris comme tu parles, ou choisis un outil.","Type as you speak, or choose a tool."],
  "أساسي":["Essentiel","Basics"], "قص":["Couper","Trim"], "ثانية":["secondes","seconds"],
  "ضغط":["Compresser","Compress"], "استخراج الصوت":["Extraire l’audio","Extract audio"],
  "تصغير":["Réduire","Resize"], "تحويل WebM":["Convertir en WebM","Convert to WebM"],
  "تحويل GIF":["Convertir en GIF","Convert to GIF"], "صورة مصغرة":["Miniature","Thumbnail"],
  "مونتاج":["Montage","Editing"], "حذف الصمت":["Retirer les silences","Remove silence"],
  "دمج المقاطع":["Fusionner les clips","Merge clips"],
  "ترجمة على الفيديو":["Sous-titres sur la vidéo","Captions on video"],
  "ترجمة على الفيديو":["Transcrire et graver","Transcribe and burn"],
  "مراجعة":["Révision","Review"], "بلا وجه":["Sans visage","Faceless"],
  "ترجمة فرنسية":["Sous-titres français","French captions"],
  "ترجمة إنجليزية":["Sous-titres anglais","English captions"],
  "تنظيف الصوت":["Nettoyer l’audio","Clean audio"],
  "قالب TikTok":["Modèle TikTok","TikTok template"], "قالب Shorts":["Modèle Shorts","Shorts template"],
  "خلفية ضبابية":["Fond flou","Blurred background"], "قالب YouTube":["Modèle YouTube","YouTube template"],
  "مربع":["Carré","Square"], "إضافات المصممين":["Options créatives","Creative extras"],
  "علامة مائية":["Filigrane","Watermark"], "عنوان":["Titre","Title"],
  "سرعة":["Vitesse","Speed"], "بطيء":["Lent","Slow"], "عكس الفيديو":["Inverser la vidéo","Reverse video"],
  "فلتر ألوان":["Filtre couleur","Color filter"], "أبيض وأسود":["Noir et blanc","Black and white"],
  "تلاشي":["Fondu","Fade"], "تدوير":["Pivoter","Rotate"], "قلب مرآة":["Miroir","Mirror"],
  "كتم الصوت":["Couper le son","Mute"], "نص الترجمة والعنوان":["Sous-titres et titre","Captions and title"],
  "الصق الترجمة، ولا اختر «ترجمة على الفيديو». الفيديو يبقى عندك.":["Colle les sous-titres, ou « Transcrire les sous-titres ». La vidéo reste chez toi.","Paste captions, or use “Transcribe captions”. The video stays with you."],
  "صحّح بالدارجة قبل الحرق":["Corriger en darija avant de graver","Correct Darija before burning"],
  "استورد SRT":["Importer SRT","Import SRT"], "نزّل SRT":["Télécharger SRT","Download SRT"],
  "نفّذ ونزّل النتيجة":["Lancer et télécharger","Run and download"],
  "المحرك يتحمّل مع «نفّذ» برك.":["Le moteur se charge seulement au lancement.","The engine loads only when you run."],
  "نفّذ":["Lancer","Run"], "اصنع الإعلان":["Créer la pub","Create ad"],
  "اصنع الفيديو":["Créer la vidéo","Create video"], "وقّف":["Arrêter","Stop"],
  "جاهز":["Prêt","Ready"], "جاهز.":["Prêt.","Ready."],
  "⬇ نزّل الفيديو":["⬇ Télécharger la vidéo","⬇ Download video"],
  "⬇ نزّل النتيجة":["⬇ Télécharger le résultat","⬇ Download result"],
  "شارك النتيجة":["Partager le résultat","Share result"],
  "لخّص في المساعد":["Résumer dans l’assistant","Summarize in assistant"],
  "ترجم في المساعد":["Traduire dans l’assistant","Translate in assistant"],
  "سجل المعالجة":["Journal de traitement","Processing log"],
  "اختر 3 صور واضغط «نفّذ» من تحت.":["Choisis 3 photos, puis lance ci-dessous.","Choose 3 photos, then run below."],
  "اختر الفيديو واضغط «نفّذ» من تحت.":["Choisis la vidéo, puis lance ci-dessous.","Choose the video, then run below."],
  "اختر الفيديو أولاً.":["Choisis d’abord la vidéo.","Choose the video first."],
  "اختر الفيديو أولاً في الخطوة 1":["Choisis d’abord la vidéo à l’étape 1","Choose the video first in step 1"],
  "اختر فيديو":["Choisis une vidéo","Choose a video"],
  "العملية مختارة، اضغط «نفّذ» في الخطوة 3":["Outil choisi, lance à l’étape 3","Tool selected, run in step 3"],
  "أوقفت المعالجة.":["Traitement arrêté.","Processing stopped."],
  "أوقفت المعالجة. تقدر تعاود وقت ما تحب.":["Traitement arrêté. Tu peux recommencer quand tu veux.","Processing stopped. You can try again anytime."],
  "عاود المحاولة":["Réessayer","Try again"], "عاود بخفيف":["Réessayer en léger","Retry lighter"],
  "عاود تحميل المحرك":["Recharger le moteur","Reload engine"],
  "تنسخ ✓ الصقو في Chrome":["Copié ✓ colle-le dans Chrome","Copied ✓ paste it in Chrome"],
  /* Attributes */
  "التنقل":["Navigation","Navigation"], "تبديل المظهر":["Changer le thème","Change theme"],
  "مسار الفيديو الموحد":["Parcours vidéo unifié","Unified video flow"],
  "اختر نوع العمل":["Choisir le type de travail","Choose work type"],
  "خطوات العمل":["Étapes","Steps"], "إعلان ولا فيديو":["Pub ou vidéo","Ad or video"],
  "معاينة الفيديو":["Aperçu vidéo","Video preview"],
  "جملة اختيارية بالدارجة":["Phrase optionnelle","Optional sentence"],
  "جملة اختيارية… مثلا: هذا الصباط جديد، السعر والمدينة نكتبهم أنا":["Phrase optionnelle… Ex. : nouvelles chaussures; j’écrirai le prix et la ville","Optional sentence… E.g. new shoes; I will add price and city"],
  "إيقاع الفيديو":["Rythme de la vidéo","Video rhythm"], "مدة كل مشهد":["Durée de chaque scène","Each scene duration"],
  "شارة اختيارية":["Badge optionnel","Optional badge"],
  "شارة اختيارية: اكتبها كما تحب":["Badge optionnel : écris-le comme tu veux","Optional badge: write it your way"],
  "نص المشهد الأول":["Texte de la première scène","First scene text"], "المشهد 1":["Scène 1","Scene 1"],
  "نص المشهد الثاني":["Texte de la deuxième scène","Second scene text"], "المشهد 2":["Scène 2","Scene 2"],
  "نص المشهد الثالث":["Texte de la troisième scène","Third scene text"], "المشهد 3":["Scène 3","Scene 3"],
  "اختر ملف فيديو أو صوت من الجهاز، أو عدة مقاطع للدمج":["Choisir une vidéo ou un audio, ou plusieurs clips à fusionner","Choose a video or audio file, or several clips to merge"],
  "نتيجة مقترحة بنقرة":["Résultat proposé en un toucher","One-tap suggested result"],
  "طلبك بالدارجة":["Ta demande","Your request"],
  "مثلا: قص من 5 ل 20 ثانية / ضغط / حول Shorts 9:16":["Ex. : couper de 5 à 20 secondes / compresser / Shorts 9:16","E.g. trim 5 to 20 seconds / compress / Shorts 9:16"],
  "ترجمة على الفيديو":["Sous-titres sur la vidéo","Captions on video"],
  "اكتب الترجمة على الفيديو":["Transcrire les sous-titres","Transcribe captions"],
  "محاضرة ومراجعة 9:16":["Cours et révision 9:16","Lecture and 9:16 review"],
  "محتوى بلا وجه":["Contenu sans visage","Faceless content"],
  "عنوان على الفيديو":["Titre sur la vidéo","Title on video"],
  "تلاشي دخول وخروج":["Fondu d’entrée et de sortie","Fade in and out"],
  "اختر ملف ترجمة SRT من الجهاز":["Choisir un fichier SRT","Choose an SRT file"],
  "نص الترجمة":["Texte des sous-titres","Caption text"],
  "نص الترجمة هنا…":["Sous-titres ici…","Captions here…"],
  "نص العنوان أو العلامة المائية":["Titre ou filigrane","Title or watermark"],
  "العنوان ولا العلامة المائية، مثلا: MADINDZ":["Titre ou filigrane, ex. : MADINDZ","Title or watermark, e.g. MADINDZ"],
  "تقدم المعالجة":["Progression du traitement","Processing progress"]
};
const mdzOrigText = new WeakMap(), mdzOrigAttr = new WeakMap();
function mdzTranslateValue(v) {
  const key = String(v || "").trim(), hit = MDZ_UI_TEXT[key];
  if (!hit || MDZ_LANG === "ar") return v;
  return String(v).replace(key, hit[MDZ_LANG === "fr" ? 0 : 1]);
}
function mdzTranslateTree(root) {
  root = root || document.body; if (!root) return;
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), nodes = [];
  while (walker.nextNode()) nodes.push(walker.currentNode);
  for (const node of nodes) {
    const parent = node.parentElement; if (!parent) continue;
    if (parent.closest("script,style,textarea,#log,#langSelect")) continue;
    if (!mdzOrigText.has(node)) mdzOrigText.set(node, node.nodeValue);
    const original = mdzOrigText.get(node), key = String(original || "").trim();
    const hit = MDZ_UI_TEXT[key];
    node.nodeValue = hit && MDZ_LANG !== "ar"
      ? String(original).replace(key, hit[MDZ_LANG === "fr" ? 0 : 1]) : original;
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
  document.title = mdzPick("MDZ Studio — أدوات الفيديو", "MDZ Studio — outils vidéo", "MDZ Studio — video tools");
  const sel = $("langSelect"); if (sel) sel.value = MDZ_LANG;
  mdzTranslateTree(document.body);
  if (typeof applyTheme === "function") applyTheme(document.documentElement.dataset.theme);
  if (typeof setVideoMode === "function" && typeof videoMode !== "undefined")
    setVideoMode(videoMode, true);
  if (announce && typeof status === "function")
    status(mdzPick("اللغة: العربية", "Langue : français", "Language: English"));
}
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
      mdzPick("Safari ما يدعمش تعدد الخيوط هنا، المعالجة تخدم عادي بصح أبطأ شوية. جرّب مقاطع قصيرة لنتيجة أسرع.",
        "Safari ne prend pas en charge le multithread ici; ça fonctionne, un peu plus lentement. Essaie des clips courts.",
        "Safari does not support multithreading here; it works, a bit slower. Try short clips."),
      false);
  } else if (TIER.name === "low") {
    show(mdzPick("جهازك خفيف، نعاونوك","Appareil léger, on t’aide","Light device, we will help"),
      mdzPick("المعالجة في ذاكرة المتصفح: الأحسن مقاطع تحت " + TIER.softMB +
        " ميغا. القص والضغط والتصغير يخففو بزاف قبل العمليات الثقيلة.",
        "Traitement dans la mémoire du navigateur : clips sous " + TIER.softMB +
        " Mo de préférence. Couper, compresser et réduire aident avant les gros traitements.",
        "Processing uses browser memory: clips under " + TIER.softMB +
        " MB work best. Trim, compress and resize help before heavy work."),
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
  $("ramNote").textContent = mdzPick(
    "ذاكرة جهازك: الأحسن تحت " + TIER.softMB + " ميغا، والحد " + TIER.hardMB + " ميغا.",
    "Mémoire de ton appareil : sous " + TIER.softMB + " Mo de préférence, limite " + TIER.hardMB + " Mo.",
    "Your device memory: under " + TIER.softMB + " MB works best, limit " + TIER.hardMB + " MB.");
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
      ? mdzPick(norm.count + " مقطع موقّت جاهز في الخطوة 2، والنص يقدر يتعدّل قبل التنفيذ.",
          norm.count + " segments synchronisés prêts à l’étape 2, modifiables avant lancement.",
          norm.count + " timed segments ready in step 2, editable before running.")
      : mdzPick("النص جاهز في الخطوة 2، ويقدر يتعدّل قبل التنفيذ.",
          "Texte prêt à l’étape 2, modifiable avant lancement.",
          "Text ready in step 2, editable before running.");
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
               capfr:"ترجمة فرنسية على الفيديو", capen:"ترجمة إنجليزية على الفيديو",
               autocap:"اكتب الترجمة على الفيديو", automontage:"مونتاج آلي"}[preParams.get("wf") || ""];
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
function mdzStatusText(m){
  const t = String(m || ""), exact = mdzTranslateValue(t);
  if (exact !== t || MDZ_LANG === "ar") return exact;
  const fr = MDZ_LANG === "fr";
  const rules = [
    [/^الصورة (\d) جاهزة ✓$/, x => fr ? "Photo " + x[1] + " prête ✓" : "Photo " + x[1] + " ready ✓"],
    [/^بقات صورة (\d)\./, x => fr ? "Il manque la photo " + x[1] + ". Touche-la, choisis-la, puis lance." : "Photo " + x[1] + " is missing. Tap it, choose it, then run."],
    [/^راني نعالج… (\d+)%$/, x => fr ? "Traitement… " + x[1] + "%" : "Processing… " + x[1] + "%"],
    [/^كملت ومتحقق منها(.*)$/, x => (fr ? "Terminé et vérifié" : "Done and verified") + x[1].replace("ثانية", fr ? "secondes" : "seconds").replace("النتيجة جاهزة", fr ? "résultat prêt" : "result ready")],
    [/^بدأ تنزيل (.+) ✓/, x => fr ? "Téléchargement commencé : " + x[1] + " ✓ Si tu ne le vois pas, touche « Partager le résultat »." : "Download started: " + x[1] + " ✓ If you cannot see it, tap “Share result”."],
  ];
  for (const [re, fn] of rules) { const x = re.exec(t); if (x) return fn(x); }
  const known = {
    "التنزيل ما لقاش الفيديو. عاود التنفيذ، والنتيجة تظهر هنا مع زر التنزيل.":["Téléchargement introuvable. Relance; le résultat et son bouton apparaîtront ici.","Download could not find the video. Run again; the result and download button will appear here."],
    "التنزيل تعطل في هذا المتصفح. جرّب «شارك النتيجة» ولا افتح الأستوديو في Chrome.":["Téléchargement bloqué dans ce navigateur. Essaie « Partager le résultat » ou ouvre le Studio dans Chrome.","Download failed in this browser. Try “Share result” or open Studio in Chrome."],
    "مونتاج مختار ✓ اضغط «نفّذ» من تحت.":["Montage choisi ✓ lance ci-dessous.","Montage selected ✓ run below."],
    "إعلان مختار ✓ اختر 3 صور واضغط «اصنع الإعلان» من تحت.":["Pub choisie ✓ choisis 3 photos, puis « Créer la pub ».","Ad selected ✓ choose 3 photos, then “Create ad”."],
    "فيديو مختار ✓ اختر 3 صور واضغط «نفّذ» من تحت.":["Vidéo choisie ✓ choisis 3 photos, puis lance.","Video selected ✓ choose 3 photos, then run."],
    "البطاقة جاهزة: بدّل الكلمات، اختر 3 صور، واضغط اصنع.":["Modèle prêt : change les mots, choisis 3 photos, puis crée.","Template ready: change the words, choose 3 photos, then create."],
    "سجّل صوتك أولاً، وبعدها اختر 3 صور واضغط اصنع — المشاهد على إيقاعك.":["Enregistre ta voix, choisis 3 photos, puis crée — les scènes suivent ton rythme.","Record your voice, choose 3 photos, then create — scenes follow your rhythm."],
    "تشاركت النتيجة. بالتوفيق!":["Résultat partagé. Bonne chance !","Result shared. Good luck!"],
    "المشاركة المباشرة ما تخدمش هنا. نزّل النتيجة وشاركها من جهازك.":["Partage direct indisponible ici. Télécharge puis partage depuis ton appareil.","Direct sharing is unavailable here. Download, then share from your device."],
    "المشاركة ما كملتش. النتيجة باقية عندك، نزّلها وشاركها يدوياً.":["Partage interrompu. Le résultat est toujours là; télécharge-le et partage-le manuellement.","Sharing did not finish. Your result is still here; download and share it manually."],
    "اكتب جملة بالدارجة أولاً، وبعدها قسّمها.":["Écris d’abord une phrase, puis divise-la.","Write a sentence first, then split it."],
    "تقسمت لثلاثة مشاهد. عدّل أي مشهد إذا حبيت، وبعدها اصنع Reels.":["Divisé en 3 scènes. Modifie si tu veux, puis crée.","Split into 3 scenes. Edit if you like, then create."],
    "التسجيل ما يخدمش في هذا المتصفح. اختر ملف صوت ولا كمّل صامتاً.":["Enregistrement indisponible ici. Choisis un audio ou continue sans voix.","Recording is unavailable here. Choose an audio file or continue silently."],
    "تسجل صوتك في جهازك. اصنع Reels درك.":["Ta voix est sur ton appareil. Crée maintenant.","Your voice is on your device. Create now."],
    "راني نسجل… اهدر بالدارجة، أقصى حد 15 ثانية.":["Enregistrement… parle, 15 secondes max.","Recording… speak, 15 seconds max."],
    "الميكروفون ترفض ولا ما كانش. اسمح بيه من المتصفح، ولا اختر ملف صوت، ولا كمّل صامتاً.":["Micro refusé ou absent. Autorise-le, choisis un audio, ou continue sans voix.","Microphone denied or missing. Allow it, choose audio, or continue silently."],
    "راني نفهم الصور ونكتب المشاهد…":["Je lis les photos et j’écris les scènes…","Reading the photos and writing scenes…"],
    "تحليل الصور ما كملش، درنا نصاً عاماً وكملنا بلا ما نوقفوك.":["Analyse photo interrompue; texte général utilisé et création poursuivie.","Photo analysis did not finish; general text was used and creation continued."],
    "راني نصنع الفيديو في جهازك…":["Création de la vidéo sur ton appareil…","Creating the video on your device…"],
    "راني نصنع الفيديو بخفيف باش يكمل في جهازك…":["Création légère pour finir sur ton appareil…","Creating in light mode to finish on your device…"],
    "أوقفت. الصور باقية، اضغط نفّذ وقت ما تحب.":["Arrêté. Tes photos sont toujours là; relance quand tu veux.","Stopped. Your photos are still here; run again anytime."],
    "محرك الفيديو ما تحمّلش من المصدرين. شوف الاتصال وعاود، الصور باقية وما تحتاجش تعاود ترفعها.":["Moteur vidéo non chargé depuis les deux sources. Vérifie la connexion et réessaie; tes photos sont toujours là.","Video engine did not load from either source. Check connection and retry; your photos are still here."],
    "ما كملش الفيديو في جهازك. عاود بخفيف، غالباً يكمل.":["La vidéo n’a pas fini sur ton appareil. Réessaie en léger.","The video did not finish on your device. Retry lighter."],
    "اكتب واش تحب في الخطوة 2، ولا اختر عملية جاهزة.":["Écris ta demande à l’étape 2, ou choisis un outil.","Type your request in step 2, or choose a tool."],
    "افتح «نص الترجمة والعنوان» في الخطوة 2 والصق نص الترجمة، وبعدها نفّذ.":["Ouvre « Sous-titres et titre » à l’étape 2, colle les sous-titres, puis lance.","Open “Captions and title” in step 2, paste captions, then run."],
    "اكتب العنوان في «نص الترجمة والعنوان» في الخطوة 2، وبعدها نفّذ.":["Écris le titre dans « Sous-titres et titre » à l’étape 2, puis lance.","Write the title in “Captions and title” in step 2, then run."],
    "ما فهمتش الطلب. جرّب: «قص من 5 ل 20»، «حذف الصمت»، «دمج المقاطع»، «ترجمة على الفيديو»، «توحيد الصوت»، «قالب TikTok»، «سرعة 2x»، «ضغط».":["Demande non comprise. Essaie : « couper de 5 à 20 », « retirer les silences », « fusionner », « sous-titres », « nettoyer l’audio », « modèle TikTok », « vitesse 2x », « compresser ».","Request not understood. Try: “trim 5 to 20”, “remove silence”, “merge clips”, “captions”, “clean audio”, “TikTok template”, “speed 2x”, “compress”."],
  };
  const hit = known[t];
  return hit ? hit[fr ? 0 : 1] : t;
}
function status(m){ statusEl.innerHTML = "<small></small>"; statusEl.firstChild.textContent = mdzStatusText(m); }
function setBar(p){
  const v = Math.max(0, Math.min(100, Math.round(p || 0)));
  bar.style.width = v + "%"; prog.setAttribute("aria-valuenow", String(v));
}
/* One flow, one status, one progress, one fix button, one result —
   whichever tool the user picked. */
let videoMode = "story";
const resultState = { blob:null, name:"madindz-result.mp4", mime:"video/mp4" };
function publishResult(blob, name, mime, url){
  resultState.blob = blob; resultState.name = name; resultState.mime = mime;
  const dl = $("download");
  dl.href = url; dl.download = name;
  dl.textContent = mime.startsWith("video/") ? mdzTranslateValue("⬇ نزّل الفيديو") : mdzTranslateValue("⬇ نزّل النتيجة");
  $("resultName").textContent = name;
  $("storyShare").hidden = false;
  $("outCard").hidden = false;
}
function downloadResult(){
  if (!resultState.blob || !resultState.blob.size) {
    status("التنزيل ما لقاش الفيديو. عاود التنفيذ، والنتيجة تظهر هنا مع زر التنزيل.");
    showFix("عاود التنفيذ", () => $("runCmd").click());
    return false;
  }
  try {
    const url = URL.createObjectURL(resultState.blob);
    const a = document.createElement("a");
    a.href = url; a.download = resultState.name; a.rel = "noopener";
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 60000);
    status("بدأ تنزيل " + resultState.name + " ✓ إذا ما بانش في جهازك، اضغط «شارك النتيجة».");
    return true;
  } catch (e) {
    status("التنزيل تعطل في هذا المتصفح. جرّب «شارك النتيجة» ولا افتح الأستوديو في Chrome.");
    showFix(mdzTranslateValue("شارك النتيجة"), () => $("storyShare").click());
    return false;
  }
}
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
  b.textContent = mdzStatusText(label); b.hidden = false;
  b.onclick = () => { showFix(null); if (fn) fn(); };
}
function setVideoMode(mode, keepResult){
  if (!["story","text","video","auto"].includes(mode)) mode = "story";
  videoMode = mode;
  document.querySelectorAll("[data-video-mode]").forEach(b => {
    const on = b.dataset.videoMode === mode;
    b.classList.toggle("selected", on);
    b.setAttribute("aria-pressed", String(on));
  });
  $("storyCard").hidden = mode !== "story";
  $("textCard").hidden = mode !== "text";
  if (mode === "text") textPreviewDraw();
  $("step1").hidden = mode === "story" || mode === "text";
  $("step2").hidden = mode === "story" || mode === "text";
  $("step2").classList.toggle("autoOnly", mode === "auto");
  $("autoNote").hidden = mode !== "auto";
  $("step2Title").textContent = mode === "auto" ? mdzPick("ترجمة اختيارية","Sous-titres optionnels","Optional captions") : mdzPick("قول واش تحب","Dis ce que tu veux","Say what you want");
  if (mode === "auto") { $("cmd").value = "مونتاج آلي"; $("captionBox").open = false; }
  $("flowHint").textContent = mode === "text"
    ? mdzPick("اكتب جملة برك، والباقي علينا.","Écris une phrase, on s’occupe du reste.","Write one sentence, we do the rest.")
    : mode === "story"
    ? mdzPick("خيّر 3 صور، وبعدها اصنع من تحت.","Choisis 3 photos, puis crée ci-dessous.","Choose 3 photos, then create below.")
    : mode === "auto"
    ? mdzPick("خير فيديو، والباقي آلي: حذف صمت وقالب 9:16.","Choisis une vidéo; silences et 9:16 sont automatiques.","Choose a video; silence cut and 9:16 are automatic.")
    : mdzPick("خير فيديو، قول واش تحب ولا خير أداة.","Choisis une vidéo, dis ce que tu veux ou prends un outil.","Choose a video, say what you want or pick a tool.");
  $("runCmd").textContent = mode === "text" ? mdzTranslateValue("اصنع الفيديو") : mode === "story" && storyState ? mdzTranslateValue(storyState.kind === "ad" ? "اصنع الإعلان" : "اصنع الفيديو") : mdzTranslateValue("نفّذ");
  if (!keepResult) hideResult();
  showFix(null); setBar(0); setFlowStep(1);
  status(mode === "text" ? mdzPick("اكتب جملة واضغط اصنع من تحت.","Écris une phrase, puis crée ci-dessous.","Write a sentence, then create below.")
    : mode === "story" ? mdzPick("خيّر 3 صور واضغط اصنع من تحت.","Choisis 3 photos, puis crée ci-dessous.","Choose 3 photos, then create below.")
    : mode === "auto" ? mdzTranslateValue("اختر الفيديو واضغط «نفّذ» من تحت.")
    : mdzTranslateValue("اختر الفيديو أولاً."));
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
  resultState.blob = null; $("resultName").textContent = "";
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
    (total > MOBILE_SOFT_BYTES ? " — فوق " + TIER.softMB + " ميغا الموصى بها لجهازك: المعالجة تقدر تثقل المتصفح، مقطع أصغر ولا قصّو يعاون" :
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
    ? "ملاحظة: الملف " + (total/1048576).toFixed(0) + " ميغا، فوق " + TIER.softMB + " ميغا الموصى بها لجهازك. تقدر تكمل، بصح المعالجة تقدر تثقل المتصفح — ولا قصّ المقطع ولا صغّرو أولاً."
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
        setBar(v);
        if (running) status("راني نعالج… " + v + "%");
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
  const wantsAudio = /استخرج|استخراج|الصوت|audio|mp3|son\b|extraire.*(audio|son)|extract.*audio/.test(t);
  /* --- Montage expansion (checked before trim/audio so words like صوت
         in «توحيد الصوت» are never read as plain extraction) --- */
  if (/دمج|اجمع المقاطع|merge|join|fusionner|combiner/.test(t)) {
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
  if (/مونتاج آلي|مونتاج الي|auto.?montage|montage auto/.test(t))
    /* Auto-montage in browser: silence cut + 9:16 in one pass. Captions
       stay the autocap flow (timing) or the bridge Footage Raw pipeline. */
    return { silence:true, vertical:true,
             overlay:(opts.captionText && opts.captionText.trim())
               ? {kind:"captions", vertical:true} : null,
             out:"out.mp4", mime:"video/mp4" };
  if (/حذف الصمت|احذف الصمت|الصمت|السكات|silence|retirer les silences|remove silence/.test(t))
    return { silence:true, out:"out.mp4", mime:"video/mp4" };
  if (/اكتب الترجمة|فرغ واحرق|autocap|transcrire et graver|transcribe and burn/.test(t))
    return { autocap:{mode:"captions"}, overlay:{kind:"captions"}, out:"out.mp4", mime:"video/mp4" };
  if (/محاضرة|ملخص.*مراجعة|مراجعة.*9|lecture|révision vidéo|video review/.test(t))
    return { autocap:{mode:"lecture"}, overlay:{kind:"captions", vertical:true}, out:"out.mp4", mime:"video/mp4" };
  if (/بلا وجه|faceless|تعليق صوتي|sans visage/.test(t))
    return { autocap:{mode:"faceless"}, overlay:{kind:"captions", vertical:true}, out:"out.mp4", mime:"video/mp4" };
  if (/ترجمة فرنسية|فرنسية محروقة|capfr|sous-titres français|french captions/.test(t))
    return { autocap:{mode:"translate", to:"fr"}, overlay:{kind:"captions"}, out:"out.mp4", mime:"video/mp4" };
  if (/ترجمة انجليزية|ترجمة إنجليزية|انجليزية محروقة|capen|sous-titres anglais|english captions/.test(t))
    return { autocap:{mode:"translate", to:"en"}, overlay:{kind:"captions"}, out:"out.mp4", mime:"video/mp4" };
  if (/ترجمة|كابشن|caption|subtitle|sous-titres?/.test(t)) {
    if (!opts.captionText || !opts.captionText.trim())
      return { error:"افتح «نص الترجمة والعنوان» في الخطوة 2 والصق نص الترجمة، وبعدها نفّذ." };
    return { overlay:{kind:"captions"}, out:"out.mp4", mime:"video/mp4" };
  }
  if (/علامة مائية|واترمارك|watermark|شعار|filigrane/.test(t))
    return { overlay:{kind:"watermark", text:(opts.overlayText || "").trim() || "MADINDZ"},
             out:"out.mp4", mime:"video/mp4" };
  if (/عنوان|title|titre/.test(t)) {
    if (!opts.overlayText || !opts.overlayText.trim())
      return { error:"اكتب العنوان في «نص الترجمة والعنوان» في الخطوة 2، وبعدها نفّذ." };
    return { overlay:{kind:"title", text:opts.overlayText.trim()},
             out:"out.mp4", mime:"video/mp4" };
  }
  if (/توحيد الصوت|تنظيف الصوت|نظف الصوت|ضجيج|loudnorm|normalize|nettoyer l’audio|clean audio/.test(t))
    return crf(mp4(["-af","highpass=f=80,afftdn=nf=-25,loudnorm=I=-14:TP=-1.5:LRA=11"]), 20);
  if (/كتم|بلا صوت|احذف الصوت|mute|couper le son/.test(t))
    return { args:["-i",input,"-an","-c:v","libx264","-preset","veryfast","-crf","20",
      "-pix_fmt","yuv420p","-movflags","+faststart","out.mp4"],
      out:"out.mp4", mime:"video/mp4" };
  const fadeVf = () => opts.duration > 2
    ? ",fade=t=in:st=0:d=0.5,fade=t=out:st=" + Math.max(0, opts.duration - 0.5).toFixed(2) + ":d=0.5" : "";
  if (/tiktok|تيك\s*توك/.test(t))
    /* TikTok template: 9:16 cover-crop + loudness clean + fades. */
    return crf(mp4(["-vf","scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,setsar=1" + fadeVf(),
      "-af","highpass=f=80,loudnorm=I=-14:TP=-1.5:LRA=11"]), 20);
  if (/خلفية ضبابية|ضبابية|blur|fond flou|blurred background/.test(t))
    return { args:["-i",input,"-filter_complex",
      "[0:v]split[a][b];[a]scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,gblur=sigma=40[bg];" +
      "[b]scale=1080:-2[fg];[bg][fg]overlay=(W-w)/2:(H-h)/2,setsar=1[v]",
      "-map","[v]","-map","0:a?","-c:v","libx264","-preset","veryfast","-crf","20",
      "-pix_fmt","yuv420p","-c:a","aac","-b:a","128k","-movflags","+faststart","out.mp4"],
      out:"out.mp4", mime:"video/mp4" };
  if (/يوتيوب|youtube|16\s*[:\/]\s*9/.test(t))
    return crf(mp4(["-vf","scale=1920:1080:force_original_aspect_ratio=decrease,pad=1920:1080:(ow-iw)/2:(oh-ih)/2,setsar=1"]), 20);
  if (/مربع|1\s*[:\/]\s*1|square|carré/.test(t))
    return crf(mp4(["-vf","scale=1080:1080:force_original_aspect_ratio=increase,crop=1080:1080,setsar=1"]), 20);
  if (/سرعة|speed|بطيء|slow|vitesse|lent/.test(t)) {
    const m = /([\d]+(?:[.,]\d+)?)\s*x/.exec(t);
    let f = m ? Number(m[1].replace(",", ".")) : (/بطيء|slow|lent/.test(t) ? 0.5 : 2);
    if (!(f >= 0.25 && f <= 4)) return { error:"السرعة بين 0.25x و4x، مثلا «سرعة 2x»." };
    return crf(mp4(["-vf","setpts=PTS/" + f, "-af","atempo=" + f]), 20);
  }
  if (/عكس|reverse|inverser/.test(t))
    return crf(mp4(["-vf","reverse","-af","areverse"]), 20);
  if (/ابيض واسود|أبيض وأسود|bw|noir|black and white/.test(t))
    return crf(mp4(["-vf","hue=s=0,eq=contrast=1.05"]), 20);
  if (/فلتر|الوان|ألوان|filter|vivid|filtre couleur|color filter/.test(t))
    return crf(mp4(["-vf","eq=saturation=1.35:contrast=1.08:brightness=0.02,unsharp=5:5:0.6"]), 20);
  if (/تلاشي|fade|fondu/.test(t)) {
    if (!(opts.duration > 2)) return { error:"التلاشي يحتاج فيديو أطول من ثانيتين." };
    return crf(mp4(["-vf","fade=t=in:st=0:d=0.5,fade=t=out:st=" +
      (opts.duration - 0.5).toFixed(2) + ":d=0.5"]), 20);
  }
  if (/تدوير|دوّر|دور الفيديو|rotate|pivoter/.test(t))
    return crf(mp4(["-vf","transpose=1"]), 20);
  if (/قلب|مرآة|مراة|flip|mirror|miroir/.test(t))
    return crf(mp4(["-vf","hflip"]), 20);
  if (/صورة مصغرة|مصغرة|thumbnail|لقطة|miniature/.test(t)) {
    const at = opts.duration > 2 ? (opts.duration / 2).toFixed(2) : "0.5";
    return { args:["-ss",at,"-i",input,"-frames:v","1","-q:v","2","out.jpg"],
             out:"out.jpg", mime:"image/jpeg" };
  }
  /* Shorts vertical 9:16 (1080x1920): scale to cover, center-crop.
     Checked before trim/resize so "9:16" is never read as a time/height;
     an optional trim range in the same command still applies. */
  if (/shorts|شورتس|9\s*[:\/]\s*16|عمودي|ريلز|reels|تيك\s*توك|tiktok/.test(t)) {
    const range = /من\s*([\d]+(?::\d{1,2}){0,2}(?:[.,]\d+)?)\s*(?:ل|إلى|الى|حتى|à|a|to|-|–|—)\s*([\d]+(?::\d{1,2}){0,2}(?:[.,]\d+)?)/.exec(t);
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
  if (/قص|اقطع|قطع|trim|coupe|couper/.test(t) || /(?:من|de|from)\s*[\d:]+\s*(?:ل|إلى|الى|حتى|à|a|to|-)/.test(t)) {
    const range = /([\d]+(?::\d{1,2}){0,2}(?:[.,]\d+)?)\s*(?:ل|إلى|الى|حتى|à|a|to|-|–|—)\s*([\d]+(?::\d{1,2}){0,2}(?:[.,]\d+)?)/.exec(t);
    const times = (t.match(/\d+(?::\d{1,2}){1,2}|\d+(?:[.,]\d+)?/g) || []).map(timeVal);
    let start, end = null;
    if (range) { start = timeVal(range[1]); end = timeVal(range[2]); }
    else if (times.length >= 2) { start = times[0]; end = times[1]; }
    else if (times.length === 1 && /(?:من|de|from)/.test(t)) start = times[0];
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
  if (height || /تصغير|صغر(?!\s*الحجم)|الأبعاد|الابعاد|resize|réduire à|resize to/.test(t)) {
    const h = height || 720;
    /* min(h,ih): "تصغير" must never upscale a smaller video. */
    const c = mp4(["-vf", "scale=-2:min(" + h + "\\,ih)"]);
    c.args.splice(c.args.indexOf("-preset") + 2, 0, "-crf", "23");
    return c;
  }
  if (/ضغط|صغر\s*الحجم|قلل\s*الحجم|compress|compresser/.test(t)) {
    const c = mp4([]);
    c.args.splice(c.args.indexOf("-preset") + 2, 0, "-crf", "28");
    return c;
  }
  if (/mp4|حول|تحويل|convert|convertir/.test(t)) {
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
  document.querySelectorAll("#storyCard input, #storyCard textarea, #storyCard button, #storyCard select, #textCard textarea, #textCard button")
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
let tsId = null, tsQueue = Promise.resolve(), tsPending = null, tsTimer = null;
/* Silent by default like the main chat: nothing shows unless the widget
   demands a tap, then the box surfaces in-viewport. Callbacks delegate
   to the CURRENT resolver — binding them to the first call (old bug)
   left every later token empty. */
function tsArm(ms){ clearTimeout(tsTimer);
  tsTimer = setTimeout(() => { if (tsPending) tsPending(""); }, ms); }
function tsBox(show){ const b = document.getElementById("turnstileBox");
  if (!b) return; b.classList.toggle("ts-show", !!show);
  if (show) b.removeAttribute("aria-hidden"); else b.setAttribute("aria-hidden","true"); }
function turnstileToken(){
  const job = () => new Promise(resolve => {
    let done = false;
    const finish = t => { if (!done) { done = true; clearTimeout(tsTimer);
      if (tsPending === finish) tsPending = null; tsBox(false); resolve(t || ""); } };
    const started = Date.now();
    const tick = () => {
      if (done) return;
      if (window.__mdzTsFailed) finish("");
      else if (window.turnstile) {
        try {
          tsPending = finish;
          if (tsId === null)
            tsId = turnstile.render("#turnstileBox", {
              sitekey: "0x4AAAAAAGzCIG4gfYKCul8Q", size: "flexible",
              execution: "execute", appearance: "interaction-only",
              retry: "never", "refresh-expired": "manual",
              callback: t => { if (tsPending) tsPending(t); },
              "error-callback": () => { if (tsPending) tsPending(""); },
              "expired-callback": () => { if (tsPending) tsPending(""); },
              "timeout-callback": () => { if (tsPending) tsPending(""); },
              "before-interactive-callback": () => { tsBox(true); tsArm(90000); },
              "after-interactive-callback": () => tsBox(true),
              "unsupported-callback": () => { if (tsPending) tsPending(""); } });
          else turnstile.reset(tsId);
          tsArm(10000);
          turnstile.execute(tsId);
        } catch { finish(""); }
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
    status("ملاحظة: الملف " + (total/1048576).toFixed(0) + " ميغا" +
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
    const base = (file.name.replace(/\.[^.]+$/, "") || "video").slice(0, 40);
    publishResult(blob, base + "-madindz." + cmd.out.split(".").pop(), cmd.mime, outUrl);
    const capText = $("captionText").value.replace(/\[\d+(?:\.\d+)?-\d+(?:\.\d+)?\]\s*/g, "").trim();
    const theme = document.documentElement.dataset.theme || "dark";
    const ctx = capText ? capText.slice(0, 1500) : ("فيديو: " + file.name);
    $("toMainSummary").href = "https://madindz.eu.org/?lang=" + MDZ_LANG + "&theme=" + theme +
      "&q=" + encodeURIComponent(mdzPick("لخّص لي هذا النص بالدارجة في نقاط قصيرة:\n",
        "Résume ce texte en points courts :\n", "Summarize this text in short points:\n") + ctx);
    $("toMainTranslate").href = "https://madindz.eu.org/?lang=" + MDZ_LANG + "&theme=" + theme +
      "&q=" + encodeURIComponent(mdzPick("ترجم لي هذا النص إلى الفرنسية:\n",
        "Traduis ce texte en arabe/darija :\n", "Translate this text to French:\n") + ctx);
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
      status(/ffmpeg-engine-load|failed to import|load |globals|fetch|network/i.test(msg)
        ? "محرك الفيديو ما تحمّلش من المصدرين. شوف الاتصال وعاود المحاولة، الصور والملف باقيين."
        : "صرا مشكل في المعالجة (يمكن الملف ما فيهش صوت ولا الصيغة ما تتدعمش)، شوف السجل.");
      showFix("عاود المحاولة", () => run(text));
    }
    setBar(0); setStep(3);
  } finally {
    setRunning(false);
  }
}
$("runCmd").onclick = () => {
  if (videoMode === "text") { runTextVideo(false); return; }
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
  const map = {
    trim:mdzPick("قص من 0 ل 15","Couper de 0 à 15","Trim 0 to 15"),
    compress:mdzPick("ضغط الفيديو","Compresser la vidéo","Compress video"),
    audio:mdzPick("استخرج الصوت mp3","Extraire l’audio mp3","Extract audio mp3"),
    resize:mdzPick("صغر ل 720","Réduire à 720","Resize to 720"),
    webm:mdzPick("حول webm","Convertir en webm","Convert to webm"),
    gif:mdzPick("حول gif","Convertir en gif","Convert to gif"),
    thumb:mdzPick("صورة مصغرة","Miniature","Thumbnail"),
    silence:mdzPick("حذف الصمت","Retirer les silences","Remove silence"),
    merge:mdzPick("دمج المقاطع","Fusionner les clips","Merge clips"),
    captions:mdzPick("ترجمة على الفيديو","Sous-titres sur la vidéo","Captions on video"),
    autocap:mdzPick("فرغ واحرق الترجمة","Transcrire et graver","Transcribe and burn"),
    lecture:mdzPick("محاضرة ملخص مراجعة 9:16","Révision vidéo 9:16","Video review 9:16"),
    faceless:mdzPick("محتوى بلا وجه","Sans visage","Faceless"),
    capfr:mdzPick("ترجمة فرنسية على الفيديو","Sous-titres français","French captions"),
    capen:mdzPick("ترجمة إنجليزية على الفيديو","Sous-titres anglais","English captions"),
    loud:mdzPick("تنظيف الصوت","Nettoyer l’audio","Clean audio"),
    tiktok:mdzPick("قالب tiktok","Modèle TikTok","TikTok template"),
    shorts:mdzPick("حول shorts 9:16","Shorts 9:16","Shorts 9:16"),
    blurbg:mdzPick("خلفية ضبابية 9:16","Fond flou 9:16","Blurred background 9:16"),
    youtube:mdzPick("قالب youtube 16:9","Modèle YouTube 16:9","YouTube template 16:9"),
    square:mdzPick("مربع 1:1","Carré 1:1","Square 1:1"),
    watermark:mdzPick("علامة مائية","Filigrane","Watermark"),
    title:mdzPick("عنوان على الفيديو","Titre sur la vidéo","Title on video"),
    speed2:mdzPick("سرعة 2x","Vitesse 2x","Speed 2x"),
    slow:mdzPick("بطيء 0.5x","Lent 0.5x","Slow 0.5x"),
    reverse:mdzPick("عكس الفيديو","Inverser la vidéo","Reverse video"),
    filter:mdzPick("فلتر ألوان","Filtre couleur","Color filter"),
    bw:mdzPick("أبيض وأسود","Noir et blanc","Black and white"),
    fade:mdzPick("تلاشي","Fondu","Fade"), rotate:mdzPick("تدوير","Pivoter","Rotate"),
    flip:mdzPick("قلب مرآة","Miroir","Mirror"), mute:mdzPick("كتم الصوت","Couper le son","Mute")};
  if (["captions","title","watermark","autocap","lecture","faceless","capfr","capen"]
      .includes(b.dataset.tool)) $("captionBox").open = true;
  if (b.dataset.tool === "faceless")
    status(mdzPick("بلا وجه: خير فيديو الخلفية ثم ملف صوتك، ولا فيديو واحد بصوتك. بعدها اصنع.","Sans visage : choisis le fond puis ta voix, ou une vidéo avec ta voix. Puis lance.","Faceless: choose background then your voice, or one video with your voice. Then run."));
  if (b.dataset.tool === "lecture")
    status(mdzPick("مراجعة: خير فيديو الدرس واضغط نفّذ — ملخص محروق 9:16.","Révision : choisis la vidéo du cours et lance — résumé gravé en 9:16.","Review: choose the lesson video and run — burned 9:16 summary."));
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
  storySay(mdzPick("هادي المعاينة ✓ اضغط اصنع من تحت.",
    "Voici l’aperçu ✓ crée ci-dessous.", "Here is the preview ✓ create below."));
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
  commerce: { rhythm:"balanced", badge:"",
    text: mdzPick("شوف [المنتج] بعينيك. [أهم فائدة حقيقية]. السعر [ ] والتوصيل [ ]. ابعث رسالة للطلب.",
      "Regarde [produit] de près. [Bénéfice réel principal]. Prix [ ], livraison [ ]. Écris-nous pour commander.",
      "See [product] up close. [Main real benefit]. Price [ ], delivery [ ]. Message us to order.") },
  beforeafter: { rhythm:"balanced", badge: mdzPick("قبل وبعد","Avant / après","Before / after"),
    text: mdzPick("قبل: [الحالة]. بعد: [النتيجة]. شوف الفرق واحكم بنفسك.",
      "Avant : [situation]. Après : [résultat]. Regarde la différence et juge par toi-même.",
      "Before: [situation]. After: [result]. See the difference and judge for yourself.") },
  shorts: { rhythm:"fast", badge:"",
    text: mdzPick("نقطة وحدة تهمك اليوم: [الفكرة]. طبّقها خطوة بخطوة.",
      "Un point qui compte aujourd’hui : [idée]. Applique-le étape par étape.",
      "One point that matters today: [idea]. Apply it step by step.") },
  voicerhythm: { rhythm:"balanced", badge:"", voice:true,
    text: mdzPick("سجّل صوتك، والمشاهد تتبدل على إيقاع كلامك. اهدر براحتك.",
      "Enregistre ta voix; les scènes suivent ton rythme. Parle à ton aise.",
      "Record your voice; scenes follow your rhythm. Speak naturally.") },
  multilang: { rhythm:"balanced", badge:"AR · FR · EN",
    text:"مرحبا بيك. Bienvenue. Welcome." },
  lesson: { rhythm:"calm", badge: mdzPick("درس في نقاط","Cours en points","Lesson in points"),
    text: mdzPick("درس اليوم في ثلاث نقاط: الفكرة أولاً، مثال يوضحها، وخلاصة للمراجعة.",
      "Le cours en trois points : l’idée, un exemple clair, puis l’essentiel à réviser.",
      "Today’s lesson in three points: the idea, a clear example, then the key review point.") },
};
function storyTemplate(id){
  const base = STORY_TEMPLATES[id]; if (!base) return null;
  /* Rebuild localized copy at click time so a language switch is honoured
     without overwriting text the user already typed. */
  const copy = {
    commerce:[mdzPick("شوف [المنتج] بعينيك. [أهم فائدة حقيقية]. السعر [ ] والتوصيل [ ]. ابعث رسالة للطلب.",
      "Regarde [produit] de près. [Bénéfice réel principal]. Prix [ ], livraison [ ]. Écris-nous pour commander.",
      "See [product] up close. [Main real benefit]. Price [ ], delivery [ ]. Message us to order."),""],
    beforeafter:[mdzPick("قبل: [الحالة]. بعد: [النتيجة]. شوف الفرق واحكم بنفسك.",
      "Avant : [situation]. Après : [résultat]. Regarde la différence et juge par toi-même.",
      "Before: [situation]. After: [result]. See the difference and judge for yourself."),
      mdzPick("قبل وبعد","Avant / après","Before / after")],
    shorts:[mdzPick("نقطة وحدة تهمك اليوم: [الفكرة]. طبّقها خطوة بخطوة.",
      "Un point qui compte aujourd’hui : [idée]. Applique-le étape par étape.",
      "One point that matters today: [idea]. Apply it step by step."),""],
    voicerhythm:[mdzPick("سجّل صوتك، والمشاهد تتبدل على إيقاع كلامك. اهدر براحتك.",
      "Enregistre ta voix; les scènes suivent ton rythme. Parle à ton aise.",
      "Record your voice; scenes follow your rhythm. Speak naturally."),""],
    multilang:["مرحبا بيك. Bienvenue. Welcome.","AR · FR · EN"],
    lesson:[mdzPick("درس اليوم في ثلاث نقاط: الفكرة أولاً، مثال يوضحها، وخلاصة للمراجعة.",
      "Le cours en trois points : l’idée, un exemple clair, puis l’essentiel à réviser.",
      "Today’s lesson in three points: the idea, a clear example, then the key review point."),
      mdzPick("درس في نقاط","Cours en points","Lesson in points")]
  }[id];
  return copy ? { ...base, text:copy[0], badge:copy[1] } : base;
}
document.querySelectorAll("[data-story-template]").forEach(btn => {
  btn.onclick = () => {
    const t = storyTemplate(btn.dataset.storyTemplate);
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
      if (!$("storyText").value.trim()) {
        $("storyText").value = storyTemplate("commerce").text;
        $("storySplit").click();
      }
    } else if (storyState.template === "commerce") storyState.template = null;
    $("runCmd").textContent = mdzTranslateValue(storyState.kind === "ad" ? "اصنع الإعلان" : "اصنع الفيديو");
    storyLivePreview();
    if ($("storyPreview").hidden)
      storySay(storyState.kind === "ad"
        ? "إعلان مختار ✓ اختر 3 صور واضغط «اصنع الإعلان» من تحت."
        : "فيديو مختار ✓ اختر 3 صور واضغط «نفّذ» من تحت.");
  };
});
$("download").addEventListener("click", e => {
  e.preventDefault();
  downloadResult();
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
      downloadResult();
    }
  } catch (e) {
    if (e && e.name !== "AbortError")
      status("المشاركة ما كملتش. النتيجة باقية عندك، نزّلها وشاركها يدوياً.");
  }
};
if ($("storyExample")) $("storyExample").onclick = () => {
  $("storyText").value = storyTemplate("commerce").text;
  $("storySplit").click();
  status(mdzPick("المثال جاهز: خيّر 3 صور واضغط اصنع.","Exemple prêt : choisis 3 photos, puis crée.","Example ready: choose 3 photos, then create."));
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
      btn.textContent = mdzTranslateValue("🎙️ عاود التسجيل");
      status("تسجل صوتك في جهازك. اصنع Reels درك.");
    };
    rec.start(); btn.textContent = mdzTranslateValue("⏹ وقّف التسجيل");
    status("راني نسجل… اهدر بالدارجة، أقصى حد 15 ثانية.");
    storyState.recTimer = setTimeout(() => { if (rec.state === "recording") rec.stop(); }, 15000);
  } catch (e) {
    status("الميكروفون ترفض ولا ما كانش. اسمح بيه من المتصفح، ولا اختر ملف صوت، ولا كمّل صامتاً.");
  }
};

/* ===== Text-only video: one sentence -> 3 drawn scenes + generated
   music, rendered by the same FFmpeg plan compiler. No upload, no
   server, no stock media: Canvas draws, WebAudio composes. ===== */
/*textgen-start*/
function textStyleFromPrompt(prompt){
  const t = String(prompt || "");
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
function textKeyword(scene){
  const words = String(scene || "").split(/\s+/).filter(Boolean);
  const num = words.find(w => /[0-9٠-٩%]/.test(w));
  if (num) return num;
  return words.filter(w => w.length >= 4).sort((x, y) => y.length - x.length)[0] || "";
}
/*textgen-end*/
const textState = { style: "auto" };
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
function textDrawWords(x, lines, cx, cy, lh, base, hi, keyword, t){
  const space = x.measureText(" ").width;
  const total = lines.reduce((n, l) => n + l.length, 0) || 1;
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
      const local = t == null ? 1
        : Math.max(0, Math.min(1, (t - at * .45) / .18));
      seen++;
      if (local > 0) {
        const pop = 1 + .22 * Math.sin(local * Math.PI) * (1 - local);
        x.save();
        x.globalAlpha *= local;
        x.translate(px - widths[i] / 2, y + (1 - local) * 26);
        x.scale(pop, pop);
        x.fillStyle = keyword && w === keyword ? hi : base;
        x.fillText(w, widths[i] / 2, 0);
        x.restore();
      }
      px -= widths[i] + space;
    });
    y += lh;
  }
}
function drawTextScene(canvas, scene, style, idx, anim){
  const x = canvas.getContext("2d");
  const k = canvas.width / 1080;
  const at = anim ? Math.max(0, Math.min(1, anim.t)) : 1;
  x.save(); x.scale(k, k);
  if (anim) { /* slow continuous zoom, centred, no layout jump */
    const z = 1 + .055 * at;
    x.translate(540, 960); x.scale(z, z); x.translate(-540, -960);
  }
  const W = 1080, H = 1920, rnd = textSeedRand(1234 + idx * 777);
  const grad = x.createLinearGradient(0, 0, W, H);
  grad.addColorStop(0, "#0b5ed7"); grad.addColorStop(.55, "#7b4ddb");
  grad.addColorStop(1, "#e2497f");
  let base = "#ffffff", hi = "#ff7aa8", fontFam = "system-ui,'Segoe UI',Arial,sans-serif";
  let textY = 960, maxW = 880;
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
      const bh = 90 + Math.abs(Math.sin(i * .55 + idx + at * 9)) * 330 +
        Math.abs(Math.sin(i * .13 + at * 4)) * 120;
      x.fillStyle = grad; x.globalAlpha = .5 + .5 * Math.abs(Math.sin(i * .4));
      const bw = 9;
      x.beginPath();
      if (x.roundRect) x.roundRect(bx - bw / 2, 1280 - bh / 2, bw, bh, 5);
      else x.rect(bx - bw / 2, 1280 - bh / 2, bw, bh);
      x.fill();
    }
    x.globalAlpha = 1; textY = 700;
  } else if (style === "info") {
    x.fillStyle = "#0a1128"; x.fillRect(0, 0, W, H);
    x.strokeStyle = "rgba(255,255,255,.07)"; x.lineWidth = 1;
    for (let gx = 90; gx < W; gx += 90) { x.beginPath(); x.moveTo(gx, 0); x.lineTo(gx, H); x.stroke(); }
    for (let gy = 90; gy < H; gy += 90) { x.beginPath(); x.moveTo(0, gy); x.lineTo(W, gy); x.stroke(); }
    x.fillStyle = grad; x.textAlign = "center"; x.textBaseline = "middle";
    x.font = "800 330px " + fontFam;
    x.fillText("0" + (idx + 1), W / 2, 520);
    textY = 1180;
  } else { /* cards */
    x.fillStyle = "#0b1226"; x.fillRect(0, 0, W, H);
    const blobs = [[180, 320, "#0b5ed7"], [920, 620, "#7b4ddb"], [240, 1560, "#e2497f"]];
    for (const [bx, by, col] of blobs) {
      const rg = x.createRadialGradient(bx, by, 0, bx, by, 520);
      rg.addColorStop(0, col + "aa"); rg.addColorStop(1, col + "00");
      x.fillStyle = rg; x.fillRect(0, 0, W, H);
    }
    x.fillStyle = "rgba(255,255,255,.09)";
    x.strokeStyle = "rgba(255,255,255,.28)"; x.lineWidth = 2;
    x.beginPath();
    if (x.roundRect) x.roundRect(90, 560, W - 180, 800, 48);
    else x.rect(90, 560, W - 180, 800);
    x.fill(); x.stroke();
    x.fillStyle = grad; x.fillRect(90, 560, W - 180, 10);
    maxW = 780;
  }
  let px = 88, lines = [];
  while (px > 40) {
    x.font = "800 " + px + "px " + fontFam;
    lines = textWrap(x, scene, maxW);
    if (lines.length <= 5) break;
    px -= 8;
  }
  textDrawWords(x, lines, W / 2, textY, px * 1.45, base, hi, textKeyword(scene), anim ? at : null);
  x.globalAlpha = .75;
  x.fillStyle = style === "manuscript" ? "#8a5a2b" : "#ffffff";
  x.font = "700 40px system-ui,Arial,sans-serif";
  x.textAlign = "center"; x.textBaseline = "middle";
  x.fillText("MADINDZ", W / 2, H - 110);
  x.globalAlpha = 1;
  if (anim) {
    /* Light particles drifting up + smart top progress (scene ticks). */
    const prnd = textSeedRand(9871 + idx * 131);
    for (let i = 0; i < 42; i++) {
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
    for (let i = 1; i < 3; i++) {
      x.fillStyle = style === "manuscript" ? "#f4e3bc" : "#0b1226";
      x.fillRect(64 + (W - 128) * i / 3 - 2, 42, 4, 13);
    }
  }
  x.restore();
}
async function textSceneJPEG(scene, style, idx){
  const c = document.createElement("canvas"); c.width = 1215; c.height = 2160;
  drawTextScene(c, scene, style, idx);
  const blob = await new Promise(r => c.toBlob(r, "image/jpeg", 0.9));
  if (!blob) throw new Error("canvas jpeg");
  return new Uint8Array(await blob.arrayBuffer());
}
/* Music composed mathematically: soft chord pad + pentatonic plucks +
   a filtered-noise whoosh at each scene change. No audio files. */
async function textMusicRender(style, totalDur, sceneDur){
  const OC = window.OfflineAudioContext || window.webkitOfflineAudioContext;
  if (!OC) return null;
  const sr = 44100, ctx = new OC(1, Math.ceil(sr * totalDur), sr);
  const master = ctx.createGain(); master.gain.value = .8;
  master.connect(ctx.destination);
  const roots = { manuscript: 196, cards: 220, wave: 174.61, info: 261.63 };
  const root = roots[style] || 220;
  const chords = [[1, 1.189, 1.498], [0.891, 1.122, 1.335],
    [1.122, 1.335, 1.682], [0.749, 0.944, 1.122]];
  for (let s = 0; s * sceneDur < totalDur; s++) {
    const t0 = s * sceneDur, chord = chords[s % chords.length];
    for (const ratio of chord) {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = "triangle"; o.frequency.value = root * ratio;
      g.gain.setValueAtTime(0, t0);
      g.gain.linearRampToValueAtTime(.05, t0 + .35);
      g.gain.setValueAtTime(.05, t0 + sceneDur - .4);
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
    o.frequency.value = root * 2 * scale[(i * 2 + (i % 3)) % scale.length];
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(.045, t + .02);
    g.gain.exponentialRampToValueAtTime(.0001, t + .45);
    o.connect(g); g.connect(master);
    o.start(t); o.stop(t + .5);
  }
  const rendered = await ctx.startRendering();
  return { sr, ch: rendered.getChannelData(0) };
}
async function textMusicWAV(style, totalDur, sceneDur){
  const music = await textMusicRender(style, totalDur, sceneDur);
  if (!music) return null;
  const { sr, ch } = music, n = ch.length;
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
function textPreviewDraw(){
  const cv = $("textPreview"); if (!cv) return;
  const prompt = $("textPrompt").value.trim() ||
    "حكمة جزائرية عن الصبر والنجاح";
  const style = textState.style === "auto"
    ? textStyleFromPrompt(prompt) : textState.style;
  drawTextScene(cv, textScenes(prompt)[0], style, 0);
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
if ($("textPrompt")) $("textPrompt").addEventListener("input", textPreviewDraw);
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
      avc: { format: "avc" } };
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
  const frames = Math.round(totalDur * FPS);
  const sceneStart = i => i * (dur - td);
  for (let f = 0; f < frames; f++) {
    if (cancelled) { try { venc.close(); } catch (e) {} throw new Error("cancelled"); }
    if (vError) throw vError;
    const t = f / FPS;
    let idx = 0;
    while (idx < 2 && t >= sceneStart(idx + 1)) idx++;
    const local = Math.max(0, Math.min(1, (t - sceneStart(idx)) / dur));
    drawTextScene(canvas, scenes[idx], style, idx,
      { t: local, g: t / totalDur });
    const nextAt = idx < 2 ? sceneStart(idx + 1) : Infinity;
    if (t >= nextAt - td && idx < 2) { /* crossfade into next scene */
      const a = Math.max(0, Math.min(1, (t - (nextAt - td)) / td));
      drawTextScene(blend, scenes[idx + 1], style, idx + 1,
        { t: 0, g: t / totalDur });
      const bx = canvas.getContext("2d");
      bx.save(); bx.globalAlpha = a; bx.drawImage(blend, 0, 0); bx.restore();
    }
    const frame = new VideoFrame(canvas, {
      timestamp: Math.round(f * 1000000 / FPS),
      duration: Math.round(1000000 / FPS) });
    venc.encode(frame, { keyFrame: f % 90 === 0 });
    frame.close();
    if (f % 15 === 0) {
      setBar(Math.round(f / frames * 80));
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
    const music = await textMusicRender(style, totalDur + .5, dur);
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
  setBar(95);
  const bytes = muxMP4(
    { kind: "video", id: 1, timescale: 90000, width: W, height: H,
      samples: vSamples, description: vDesc }, audio);
  return { bytes, width: W, height: H, music: !!audio };
}
async function runTextVideo(forceLite, skipPro){
  if (running) return;
  const prompt = $("textPrompt").value.trim().slice(0, 300);
  if (!prompt) {
    storySay(mdzPick("اكتب جملة برك، والباقي علينا.",
      "Écris une phrase, on s’occupe du reste.",
      "Write one sentence, we do the rest."));
    $("textPrompt").focus();
    $("textCard").scrollIntoView({behavior:"smooth"});
    return;
  }
  const style = textState.style === "auto"
    ? textStyleFromPrompt(prompt) : textState.style;
  const scenes = textScenes(prompt);
  const dur = 3.5, td = 0.5, totalDur = dur * 3 - td * 2;
  cancelled = false; hideResult(); showFix(null);
  setFlowStep(3); setRunning(true); setBar(0);
  const written = [];
  let ff = null;
  try {
    if (!skipPro) {
      try {
        storySay(mdzPick("راني نصنع بمحرك Pro السريع على جهازك…",
          "Création avec le moteur Pro rapide sur ton appareil…",
          "Creating with the fast Pro engine on your device…"));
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
        $("outVideo").hidden = false; $("outAudio").hidden = true;
        $("outImg").hidden = true;
        $("outVideo").src = outUrl;
        storyState.outBlob = blob;
        publishResult(blob, "madindz-text-video.mp4", "video/mp4", outUrl);
        setBar(100); setFlowStep(4);
        storySay(mdzPick("الفيديو جاهز ✓ بمحرك Pro في " + secs + " ثوانٍ · ",
            "Vidéo prête ✓ moteur Pro en " + secs + " s · ",
            "Video ready ✓ Pro engine in " + secs + "s · ") +
          check.width + "x" + check.height +
          (pro.music ? "" : mdzPick(" — بلا موسيقى هذي المرة.",
            " — sans musique cette fois.", " — no music this time.")) +
          mdzPick(" نزّلو ولا شاركو من فوق المعاينة.",
            " Télécharge ou partage au-dessus de l’aperçu.",
            " Download or share above the preview."));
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
    storySay(mdzPick("راني نرسم المشاهد ونولّد الموسيقى على جهازك…",
      "Je dessine les scènes et compose la musique sur ton appareil…",
      "Drawing scenes and composing music on your device…"));
    const imgs = [];
    for (let i = 0; i < 3; i++) imgs.push(await textSceneJPEG(scenes[i], style, i));
    const music = await textMusicWAV(style, totalDur + .5, dur).catch(() => null);
    if (cancelled) throw new Error("cancelled");
    storySay("راني نجهّز المحرك… أول مرة يتحمّل ويتخزن في جهازك.");
    ff = await loadFFmpeg();
    if (cancelled) throw new Error("cancelled");
    const imgNames = [], capNames = [];
    for (let i = 0; i < 3; i++) {
      const name = "story" + i + ".jpg";
      await ff.writeFile(name, imgs[i]); written.push(name); imgNames.push(name);
      const cap = "storycap" + i + ".png";
      await ff.writeFile(cap, await storyBlankPNG());
      written.push(cap); capNames.push(cap);
    }
    let voiceName = null;
    if (music) {
      voiceName = "storyvoice.wav";
      await ff.writeFile(voiceName, music); written.push(voiceName);
    }
    const mkPlan = (quality, withMusic) => ({ version: 1, quality,
      scenes: imgNames.map((input, i) => ({ input, caption: capNames[i],
        duration: dur, motion: ["zoom-in", "none", "pan"][i] })),
      transitions: [{ type: "fade", duration: td },
                    { type: "slideleft", duration: td }],
      logo: null, badge: null,
      audio: (withMusic && voiceName)
        ? { kind: "user", input: voiceName } : { kind: "silence" } });
    const lowTier = TIER.name === "low" || IN_APP || IS_MOBILE;
    const attempts = forceLite || lowTier
      ? [["lite", true]] : [["std", true], ["lite", true]];
    if (voiceName) attempts.push(["lite", false]);
    let data = null, usedQuality = "", usedMusic = true, lastErr = null;
    for (const [quality, withMusic] of attempts) {
      if (cancelled) throw new Error("cancelled");
      const compiled = compileStoryPlan(mkPlan(quality, withMusic));
      try { await ff.deleteFile("out.mp4"); } catch (e) {}
      log("text attempt " + quality + " style=" + style +
        " music=" + (withMusic && voiceName ? "generated" : "silent"));
      setBar(0);
      storySay(quality === "lite"
        ? "راني نصنع الفيديو بخفيف باش يكمل في جهازك…"
        : "راني نصنع الفيديو في جهازك…");
      try {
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
    $("outVideo").hidden = false; $("outAudio").hidden = true; $("outImg").hidden = true;
    $("outVideo").src = outUrl;
    storyState.outBlob = blob;
    publishResult(blob, "madindz-text-video.mp4", "video/mp4", outUrl);
    setBar(100); setFlowStep(4);
    storySay(mdzPick("الفيديو جاهز ✓ ", "Vidéo prête ✓ ", "Video ready ✓ ") +
      check.width + "x" + check.height + " · " + check.duration.toFixed(0) +
      mdzPick(" ثوانٍ", " secondes", " seconds") +
      (voiceName && !usedMusic
        ? mdzPick(" — الموسيقى ما خدمتش، خرج صامتاً.",
            " — musique non appliquée, vidéo silencieuse.",
            " — music was not applied, video is silent.") : "") +
      mdzPick(" نزّلو ولا شاركو من فوق المعاينة.",
        " Télécharge ou partage au-dessus de l’aperçu.",
        " Download or share above the preview."));
    $("resultActions").scrollIntoView({behavior:"smooth", block:"center"});
    setTimeout(() => $("download").focus({preventScroll:true}), 350);
  } catch (e) {
    const msg = String(e && e.message || e);
    log("ERROR text " + msg);
    if (cancelled) {
      storySay("أوقفت. جملتك باقية، اضغط اصنع وقت ما تحب.");
    } else if (/ffmpeg-engine-load|failed to import/i.test(msg)) {
      storySay("محرك الفيديو ما تحمّلش من المصدرين. شوف الاتصال وعاود، جملتك باقية.");
      showFix("عاود تحميل المحرك", () => runTextVideo(false));
    } else {
      storySay("ما كملش الفيديو في جهازك. عاود بخفيف، غالباً يكمل.");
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
      body: JSON.stringify({ image, kind: storyState.kind, lang: MDZ_LANG,
        turnstile: await turnstileToken() }) });
    clearTimeout(timer);
    const j = await res.json().catch(() => ({}));
    if (!res.ok || !j.ok || !Array.isArray(j.scenes) || j.scenes.length < 3)
      throw new Error("story-vision " + res.status);
    j.scenes.slice(0,3).forEach((s,i) => { $("storyScene"+i).value = String(s).slice(0,120); });
    if (j.title) $("storyText").value = String(j.title).slice(0,600);
    if (j.badge && !$("storyBadge").value.trim()) $("storyBadge").value = String(j.badge).slice(0,40);
    storyLivePreview();
    storySay(mdzPick("فهمت الصور ✓ المشاهد جاهزة، راني نصنع…",
      "Photos comprises ✓ scènes prêtes, création en cours…",
      "Photos understood ✓ scenes ready, creating…"));
    return j.scenes.slice(0,3);
  } catch (e) {
    log("ERROR story-vision " + String(e && e.message || e));
    const generic = storyState.kind === "ad"
      ? [mdzPick("شوف المنتج بعينيك.","Regarde le produit de près.","See the product up close."),
         mdzPick("ركّز في التفاصيل.","Regarde les détails.","Focus on the details."),
         mdzPick("ابعث رسالة للطلب.","Écris-nous pour commander.","Message us to order.")]
      : [mdzPick("هادي البداية…","Voici le début…","Here is the start…"),
         mdzPick("شوف التفاصيل مليح.","Regarde bien les détails.","Look closely at the details."),
         mdzPick("والخاتمة تستاهلها.","Et la fin le mérite.","And the ending earns it.")];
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
    storyFixBtn(mdzPick("خير التصويرة ","Choisir la photo ","Choose photo ") + (missing + 1), () => $("storyImg" + missing).click());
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
    storyState.outBlob = blob;
    publishResult(blob,
      storyState.kind === "ad" ? "madindz-ad-3-photos.mp4" : "madindz-video-3-photos.mp4",
      "video/mp4", outUrl);
    const theme = document.documentElement.dataset.theme || "dark";
    const ctx = scenes.filter(Boolean).join("\n");
    $("toMainSummary").href = "https://madindz.eu.org/?lang=" + MDZ_LANG + "&theme=" + theme +
      "&q=" + encodeURIComponent(mdzPick("لخّص لي هذا النص بالدارجة في نقاط قصيرة:\n",
        "Résume ce texte en points courts :\n", "Summarize this text in short points:\n") + ctx);
    $("toMainTranslate").href = "https://madindz.eu.org/?lang=" + MDZ_LANG + "&theme=" + theme +
      "&q=" + encodeURIComponent(mdzPick("ترجم لي هذا النص إلى الفرنسية:\n",
        "Traduis ce texte en arabe/darija :\n", "Translate this text to French:\n") + ctx);
    setAssistantLinks(!!ctx);
    setBar(100); setFlowStep(4);
    storySay(mdzPick(storyState.kind === "ad" ? "الإعلان جاهز ✓ " : "الفيديو جاهز ✓ ",
        storyState.kind === "ad" ? "Pub prête ✓ " : "Vidéo prête ✓ ",
        storyState.kind === "ad" ? "Ad ready ✓ " : "Video ready ✓ ") +
      check.width + "x" + check.height + " · " + check.duration.toFixed(0) +
      mdzPick(" ثوانٍ"," secondes"," seconds") +
      (voiceName && !usedVoice ? mdzPick(" — الصوت ما خدمش، خرج صامتاً."," — voix non appliquée, vidéo silencieuse."," — voice was not applied, video is silent.") : "") +
      mdzPick(" نزّلو ولا شاركو من فوق المعاينة."," Télécharge ou partage au-dessus de l’aperçu."," Download or share above the preview."));
    $("resultActions").scrollIntoView({behavior:"smooth", block:"center"});
    setTimeout(() => $("download").focus({preventScroll:true}), 350);
  } catch (e) {
    const msg = String(e && e.message || e);
    log("ERROR story " + msg);
    if (cancelled) {
      storySay("أوقفت. الصور باقية، اضغط نفّذ وقت ما تحب.");
    } else if (/ffmpeg-engine-load|failed to import/i.test(msg)) {
      storySay("محرك الفيديو ما تحمّلش من المصدرين. شوف الاتصال وعاود، الصور باقية وما تحتاجش تعاود ترفعها.");
      storyFixBtn("عاود تحميل المحرك", () => { storyFixBtn(null); runStory(false); });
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
{ const sel = $("langSelect");
  if (sel) sel.onchange = () => mdzApplyLanguage(sel.value, true);
  mdzApplyLanguage(MDZ_LANG, false); }
/* Assistant/capsule entry: private story/captions/cmd arrive by
   postMessage from the exact assistant origin (never in a URL).
   Legacy private query/hash params are scrubbed at once. */
{
  const clean = new URLSearchParams(location.search);
  let changed = false;
  for (const k of ["story","cmd","captions","caption","subtitle","subtitles","subs","segments","segment","segs","timed","srt"])
    if (clean.has(k)) { clean.delete(k); changed = true; }
  if (changed || location.hash)
    history.replaceState(null, "", location.pathname +
      (clean.toString() ? "?" + clean.toString() : ""));
}
if (preParams.get("wf") === "story3" || preParams.get("story") || preParams.get("handoff")) {
  const applyStory = t => {
    if (typeof t !== "string" || !t) return;
    setVideoMode("story");
    $("storyText").value = t.slice(0, 600); $("storySplit").click();
  };
  const applyPayload = payload => {
    if (!payload || typeof payload !== "object") return;
    if (typeof payload.story === "string" && payload.story) applyStory(payload.story);
    if (typeof payload.cmd === "string" && payload.cmd) {
      setVideoMode("video", true);
      $("cmd").value = payload.cmd.slice(0, 200);
      $("step2").classList.add("highlight");
    }
    if (typeof payload.captions === "string" && payload.captions) {
      const norm = normalizeCaptionInput(payload.captions);
      if (norm.text) {
        setVideoMode("video", true);
        assistantCaption = true;
        $("captionText").value = norm.text.slice(0, 12000);
        if (!$("cmd").value) $("cmd").value = "ترجمة على الفيديو";
        $("captionBox").open = true;
        $("step2").classList.add("highlight");
        if ($("cmd").value === "ترجمة على الفيديو") selectCaptionsTool();
        $("assistantBanner").hidden = false;
      }
    }
  };
  const legacy = preParams.get("story") || "";
  const nonce = preParams.get("handoff") || "";
  if (legacy || nonce) {
    const clean = new URLSearchParams(location.search);
    clean.delete("story"); clean.delete("handoff");
    history.replaceState(null, "", location.pathname +
      (clean.toString() ? "?" + clean.toString() : ""));
  }
  if (legacy) applyStory(legacy);
  if (nonce && window.opener) {
    const onStory = e => {
      if (e.origin !== "https://madindz.eu.org" || e.source !== window.opener)
        return;
      const d = e.data;
      if (!d || typeof d !== "object" || d.nonce !== nonce) return;
      if (d.type === "mdz-story" && typeof d.story === "string") {
        window.removeEventListener("message", onStory); applyStory(d.story);
      } else if (d.type === "mdz-studio-payload") {
        window.removeEventListener("message", onStory); applyPayload(d.payload);
      }
    };
    window.addEventListener("message", onStory);
    setTimeout(() => window.removeEventListener("message", onStory), 20000);
    /* Ready ping carries only the nonce, no private text. */
    window.opener.postMessage({ type: "mdz-studio-ready", nonce },
      "https://madindz.eu.org");
  }
  if (preParams.get("wf") === "story3" || preParams.get("story")) setVideoMode("story");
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
