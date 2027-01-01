/* Owner screenshots 31 Dec: vision loop «ويرتدي ملابس،» x100, invented
   hat/shoes, «النص داخل الصورة:» frame, poster stealing an attachment
   describe ask. Root: vision bypassed the quality gate entirely. */
const fs = require('fs'); let n = 0, f = 0;
const ok = (c, m) => { n++; if (!c) { f++; console.log('FAIL', m); } };
const w = fs.readFileSync('_worker.js', 'utf8');
const client = fs.readFileSync('madindz.js', 'utf8');
const seg = (a, b) => w.slice(w.indexOf(a), w.indexOf(b));
eval(seg('function normalizeText', '/* Trap layer') +
  seg('function sanitizeReply', 'const SECURITY_HEADERS'));
const loop = 'الصورة المرفقة هي صورة للاعب كرة قدم، يرتدي قميصاً أحمر وأسود، ويرتدي قبعة، ويرتدي حذاء، ' +
  'ويرتدي ملابس، '.repeat(40);
ok(repetitionLoopBad(loop), 'owner loop detected');
ok(replyQualityBad(loop, 'fusha', { vision: true, visionMode: 'describe' }),
  'quality gate rejects loop');
const trimmed = sanitizeReply(loop, 'انظر إلى هذا المرفق وقل ما فيه');
ok(!repetitionLoopBad(trimmed) && trimmed.length < 400,
  'sanitize cuts loop tail: ' + trimmed.length);
ok(replyQualityBad('النص داخل الصورة: لاعب كرة قدم في ملعب مضيء ليلاً يرتدي قميصاً أحمر وأسود مخططاً ويقف أمام المدرجات.',
  'fusha', { vision: true, visionMode: 'describe' }), 'frame header rejected');
ok(!replyQualityBad('يظهر لاعب كرة قدم في ملعب مضيء ليلاً، يرتدي قميصاً أحمر وأسود مخططاً، وخلفه مدرجات ممتلئة وأضواء قوية.',
  'fusha', { vision: true, visionMode: 'describe', userText: 'انظر إلى هذا المرفق' }),
  'natural visible-only reply passes');
ok(!repetitionLoopBad('أولاً اغسل يديك، ثم جففهما، ثم ضع الكريم، وكرر ذلك صباحاً ومساءً كل يوم بانتظام.'),
  'normal list not a loop');
// Wiring: every vision provider escalates on quality, not only failure.
ok(w.includes('budget, visionAccept)') && w.includes('visionFallback(env, visionPrompt, image, budget, visionAccept, visionGen)'),
  'chat vision accept wired');
ok((w.match(/accept\(text/g) || []).length >= 3, 'groq/openrouter/gemini accept');
ok(w.includes('frequency_penalty: gen.frequency_penalty'), 'vision frequency penalty');
ok(w.includes('لا تخترع قبعة أو حذاء'), 'visible-only prompt');
ok(w.includes('رداً طبيعياً مباشراً'), 'natural reply prompt');
ok(w.includes('poisoned/looped cache'), 'cache gate');
ok(w.includes('storyOk'), 'story vision gate');
ok(w.includes('trimRepetitionLoop(translated'), 'transcribe trim');
// Client: poster cannot steal an attachment describe ask; up to 3 images.
ok(client.includes('const mediaAllowed=!files.some(isImageFile)||explicitMedia'),
  'poster theft guard');
ok(client.includes('imgs.length<3') && client.includes('imageCount:att.imageCount'),
  'up to 3 images contact sheet');
ok(!client.includes('files.filter(isImageFile).slice(0,1)'), 'display 3 images');
ok(w.includes('const prior=""&&history.slice'),'new image carries no prior image context');
ok(client.includes('حاب نشوف|نحب نشوف|وريني'),'implicit image ask bypass');
ok(client.includes("includes('توقف الرد هنا')"),'continue button on incomplete');
ok(client.includes('reminderCard(wait,q)'),'deterministic reminder no topic drift');
console.log(`vision_loop_natural ${n - f}/${n}`); process.exit(f ? 1 : 0);
