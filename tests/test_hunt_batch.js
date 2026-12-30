/* Hunt batch 30 Dec: sequential check of every daily category
   (75 examples) found clear + hidden defects; each is pinned here.
   Fitness exercises went to school, «عنوان فيديو» to maps, logo/draw
   to chat, currency/booking answered from memory, memory asks to
   chat, shared words mislabelled dialect, SerpApi still named in
   privacy after its deletion. */
const fs = require("fs"), path = require("path"), assert = require("assert");
const { pathToFileURL } = require("url");
let n = 0; const fails = [];
const ok = (c, l) => { n++; if (!c) fails.push(l); };
(async () => {
  const w = (await import(pathToFileURL(
    path.join(__dirname, "..", "_worker.js")))).default;
  const route = async text => (await w.fetch(
    new Request("https://madindz.eu.org/api/route", { method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ text }) }), {}, { waitUntil() {} })).json();
  const cases = [
    // [text, domain, tool, needs_search]
    ["تمارين في الدار بلا معدات", "chat", null, false],
    ["تمارين رياضية للبطن", "chat", null, false],
    ["فرض رياضيات رابعة متوسط فصل أول", "bac", null, false],
    ["اعطيني عنوان فيديو يوتيوب", "write", null, false],
    ["عنوان مطعم قريب مني", null, "osm", null],
    ["وين نلقى صيدلية قريبة", "maps", "osm", false],
    ["طريق من وهران لقسنطينة", null, "osm", false],
    ["صمملي شعار لمحل حلويات", "image", null, false],
    ["ارسملي صورة قطة", "image", null, false],
    ["اعطيني أفكار مشروع صغير", "projectideas", null, false],
    ["تجديد جواز السفر", "admin", null, false],
    ["كيفاش نفتح سجل تجاري", "admin", null, false],
    ["طلب خطي لمدير المدرسة", "admin", null, false],
    ["حوّل 100 دولار للدينار", "chat", null, true],
    ["احجزلي طيارة للجزائر", "chat", null, true],
    ["أرخص فندق في العاصمة", "chat", null, true],
    ["من هو رئيس الجزائر", "chat", null, true],
    ["تاريخ استقلال الجزائر", "chat", null, false],
    ["تذكر بلي نحب القهوة", "memory", null, false],
    ["امسح ذاكرتي", "memory", null, false],
    ["واش تعرف عليا", "memory", null, false],
    ["إعراب جملة العلم نور", "bac", null, false],
    ["حل معادلة x+5=12", "bac", null, false],
    ["جدول الضرب للأطفال", "bac", null, false],
    ["هاشتاغات لمنشور طبخ", "write", null, false],
    ["مواقيت الصلاة في وهران", "chat", "prayer", false],
    ["أخبار الرياضة اليوم", "chat", "news", true],
    ["وجدلي منتديات سيارات", "chat", null, true],
    ["ترجم كلمة سعر", "translate", null, false],
  ];
  for (const [text, domain, tool, search] of cases) {
    const d = await route(text);
    if (domain !== null) ok(d.domain === domain,
      text + " domain=" + d.domain + " want " + domain);
    if (tool !== null || domain !== null) ok(d.tool === tool,
      text + " tool=" + d.tool + " want " + tool);
    if (search !== null) ok(d.needs_search === search,
      text + " search=" + d.needs_search + " want " + search);
  }
  // Dialect identity: shared words never steal DZ.
  ok((await route("تذكر بلي نحب القهوة")).dialect === "dz", "nheb stays dz");
  ok((await route("آية على الصبر وتفسيرها")).dialect === "dz", "aya stays dz");
  ok((await route("شنحوالك خويا")).dialect === "tn", "clear tn still tn");
  // Deleted provider is named nowhere user-facing.
  for (const f of ["privacy.html", "dict-main.js", "i18n-dict.js",
                   "studio/dict-studio.js", "_worker.js"]) {
    const t = fs.readFileSync(path.join(__dirname, "..", f), "utf8");
    ok(!/serpapi/i.test(t), f + " no SerpApi");
  }
  if (fails.length) { console.error("FAIL " + fails.length + "/" + n);
    fails.forEach(f => console.error(" - " + f)); process.exit(1); }
  console.log("test_hunt_batch OK " + n + "/" + n);
})().catch(e => { console.error(e); process.exit(1); });
