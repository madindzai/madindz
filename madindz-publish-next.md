# MADINDZ — PR جاي

العنوان: Harden future updates (release guard, CODEOWNERS, rollback)

الملفات:
- scripts/check_release.py
- tests/test_release_guard.js
- .github/CODEOWNERS
- .github/workflows/tests.yml
- .github/PULL_REQUEST_TEMPLATE.md
- WORKFLOW.md
- SYNC-MANIFEST.json

التغيير: تحصين التحديثات القادمة — CI ولى يفحص حوكمة المهارات (`skills/build_index.py --check`) وحارس إصدار جديد (`scripts/check_release.py`: manifest يطابق الملفات حجمًا وMD5، مسح أنماط أسرار، 28 مهارة بحوكمة و6 موافقة بشرية ما تتبدلش بصمت، ملفات البوابات موجودة) زيادة على فحص صوت مصطفى والاختبارات الكاملة. CODEOWNERS يخلي المالك يراجع كل تحديث، قالب PR فيه Preview وTurnstile صامت وحوكمة وrollback، وWORKFLOW.md يوثق حماية الفرع (main ما يندمجش إلا بعد نجاح Tests) والرجوع الواضح (آخر نشر سليم Pages/Worker، إعادة مزامنة KV، تنظيف كاش، تحقق حي). حارس `test_release_guard.js` بـ30 فحصًا يمنع حذف أي بوابة.

الاختبارات: JavaScript 16/16، Python 2/2، syntax وYAML و`git diff --check` نظيف، فحص الصوت OK، مهارات 81 OK، حارس الإصدار OK (226 ملفًا، 2,865,944 بايت، أسرار 0) ويفشل كما يجب عند تلاعب/سر مزيف.

النشر: PR وPreview وTests أولًا، بلا نشر مباشر. بعد الدمج: تحقق حي أن Tests على main خضراء بالخطوات الجديدة.

الباقي: سر Webhook المهارات الآمن (GitHub ↔ Cloudflare بلا كشف قيمة)، ربط Poster على `poster.madindz.eu.org` ومساراته فعليًا، جلسات وأدوار مدير/موظفين خادمية، صوت مستنسخ بنفس النبرة، توثيق أصول/تراخيص المهارات الخارجية، وبصمة checksum ما تغطيش mode/governance (تغييرها يكسر بصمات 81 مهارة ويحتاج قرار نسخة).

## إضافة Smoke Test (نفس PR الجاي ولا اللي بعدو)
العنوان: Add automated smoke test (backend rejection + performance)
الملفات الزائدة: `scripts/smoke_test.mjs`, `tests/test_smoke_guard.js`, `.github/workflows/tests.yml`, `scripts/check_release.py`, `SYNC-MANIFEST.json`.
التغيير: Smoke تلقائي في كل PR يستورد `_worker.js` الحقيقي محليًا بلا شبكة وبلا أسرار حقيقية: `/api/health` يرد 200 بسرعة وبلا تسريب، و6 طلبات وهمية تترفض 403 بصرامة (بلا رمز، رمز مزيف، مضيف غريب، رمز ضخم، أصل غريب، سر مفقود fail-closed) قبل ما يخدم أي ذكاء (`ai_calls=0`). أداء: ميزانية أول تحميل (HTML ≤60KB، خام ≤500KB، gzip ≤160KB)، كل السكربتات الأولى defer، سكربت Turnstile lazy ما يتحملش مع الصفحة (preconnect برك)، وextras lazy. حارس `test_smoke_guard.js` يمنع حذف الخطوة، وحارس الإصدار يطلب ملفي Smoke.
الدليل: `SMOKE_OK checks=23 health_median_ms=1.5 fake_rejected=6 ai_calls=0 scripts=8 raw=387870 gzip=116136`.

## إضافة عبارات الأزرار والمظهر (نفس PR الجاي ولا اللي بعدو)
الملفات الزائدة: `index.html`, `integrated.js`, `madindz.js`, `madindz.css`, `extras.js`, `studio/index.html`, `studio/studio.js`, `today.html`, `data-deletion.html`, `404.html`, `studio/404.html`, `tests/test_ui_settings.js`, `SYNC-MANIFEST.json`.
التغيير: حذف إشارة بيتا المتبقية من الواجهة الأولى؛ الداكن والنهاري بزر مظهر واحد بلا ذكر زايد؛ الدليل اكتفى بـ«كيف يخدم وشروط الاستخدام» وكل زر باختصار؛ عبارات الزوايا ولات هادئة وواضحة بلا تخويف، وتصحح انزياح ترجمة صفوف الإعدادات.

## إضافة الهندسة البصرية والتنظيم Layout & Spacing (نفس PR الجاي ولا اللي بعدو)
الملفات الزائدة: `madindz.css`, `index.html`, `studio/studio.css`, `studio/index.html`, `today.css`, `today.html`, `pages.css`, `404.css`, `tests/test_ui_settings.js`, `SYNC-MANIFEST.json`.
التغيير: شبكة تباعد واحدة 4px وفجوات بطاقات 12px وهوامش صفحة 16px، عمود محادثة 860px ومحتوى 680px وSheets 760px، بطاقات أمثلة وأماكن اختيارية متساوية، Composer وأزرار وبطاقات أدوات وإعدادات بمحاذاة وحشو ثابت، ونقاط هاتف 640/420/340px. الداكن والنهاري بنفس الهندسة والتبديل يغيّر اللون برك بلا قفزة، وتصلح CSS نهاري مشوه متبقي. Studio وToday وصفحات البيانات و404 بنفس منطق التباعد والمحاذاة، مع تحديث SRI ونسخ CSS لمنع الكاش القديم.
الدليل: UI/settings ‏123 فحصًا منها Layout ‏18 فحصًا، وتوازن أقواس CSS في الملفات الستة.

## إضافة Settings Drawer (نفس PR الجاي ولا اللي بعدو)
الملفات الزائدة: `index.html`, `madindz.css`, `madindz.js`, `extras.js`, `hybrid.js`, `tests/test_ui_settings.js`, `tests/test_adversary_gates.js`, `SYNC-MANIFEST.json`.
التغيير: الإعدادات ولات Drawer جانبي كامل الارتفاع (440px، والهاتف بعرض كامل) بتنقل داخلي للواجهة والصوت والذاكرة والجسر والحساب. الترتيب الفعلي: واجهة، صوت مصطفى الثابت، ذاكرة وخصوصية مع ذكريات extras داخلها، جسر تقني للمالك، مساعد، تمرير، حساب وحفظ مع أعمال ونقل extras داخلو. مقبض السحب ولى جانبي ويغلق بالسحب نحو الحافة. الألوان في الداكن والنهاري: أزرق #2563EB للتنقل والأساسي، أخضر #059669 للموافقة والصوت الثابت والذاكرة والجسر، وباقي السطوح والنصوص محايدة؛ بلا بنفسجي ولا وردي داخل Drawer. النهاري بقى #F8FAFC/#FFFFFF/#E2E8F0/#0F172A/#475569.
الدليل: UI/settings ‏137 فحصًا منها Drawer ‏14 فحصًا، JavaScript ‏17/17، Python ‏2/2، Smoke OK، مهارات 81 OK، صوت مصطفى OK، ومعاينة محلية 200. الباقي: نشر عبر PR وPreview وTests، ومن بعد تجربة بصرية في هاتف المالك داكن ونهاري قبل الإعلان.

## إضافة بطاقتي النتيجة Result Cards (نفس PR الجاي ولا اللي بعدو)
الملفات الزائدة: `index.html`, `madindz.css`, `madindz.js`, `tests/test_ui_settings.js`, `SYNC-MANIFEST.json`.
التغيير: بطاقتان صغيرتان وعصريتان داخل المحادثة قبل الرسائل، متساويتان وبأزرق `#2563EB` للتمرير وأخضر `#059669` لحالة الجاهزية برك، داكن ونهاري بنفس الهندسة. Studio بزر تمرير سريع لـ `studio.madindz.eu.org` وزر «افتح هنا» داخل المحادثة. Poster يبان على `poster.madindz.eu.org` بحالة صادقة «قريبًا — ما زال ما تربطش»: زر التمرير معطّل بلا رابط حي، وزر «حضّر هنا» يفتح Poster داخل المحادثة. التقني يبقى داخل المحادثة بسطر واضح، بلا موقع مستقل وبلا نطاق مخترع. البطاقتان يتخباو وقت المحادثة ويرجعو في محادثة جديدة.
الدليل: UI/settings ‏151 فحصًا منها Result Cards ‏14 فحصًا.

## إضافة دخول Gmail koudri (نفس PR الجاي ولا اللي بعدو)
الملفات الزائدة: `index.html`, `madindz.css`, `integrated.js`, `auth.js`, `tests/test_ui_settings.js`, `SYNC-MANIFEST.json`.
التغيير: دخول Gmail ولى ظاهر في الواجهة الأولى باسم `koudri` وبلا كلمة سر هنا، ونفس الزر في حساب الإعدادات. الحالة صادقة: OAuth ما هوش مربوط درك في الخادم (`google:false` ومسار البدء يرد `auth_not_connected`)، فالزر يبان معطّلًا بشارة «قريبًا» وعبارة واضحة، ويتفعّل غير كي تهيئة الخادم تثبت الربط. ما تزاد حتى حقل كلمة سر.
الدليل: UI/settings ‏163 فحصًا منها Gmail ‏12 فحصًا.

## إضافة باقي الخطة داخل MADINDZ (PR جاي)
الملفات الزائدة: `_worker.js`, `integrated.js`, `auth.js`, `madindz.js`, `index.html`, `wrangler.toml`, `poster/index.html`, `poster/_worker.js`, `poster/_headers`, `tests/test_auth_poster_webhook.js`, `tests/test_adversary_gates.js`, `tests/test_ui_settings.js`, `SYNC-MANIFEST.json`.
التغيير: Google OAuth رسمي بـ PKCE وبلا كلمة سر هنا، جلسات خادمية KV بكوكي HttpOnly، أدوار owner/manager/staff من قوائم بريد في بيئة الخادم برك، لوحة أعمال محروسة، وPoster داخل MADINDZ (مسودة/جدولة مسودة/طلبيات/صفحة محل بموافقة وidempotency) مع بقاء النشر الخارجي 501 صادقًا حتى ربط Meta الرسمي. جناح `poster/` يفتح Poster داخل MADINDZ. Webhook المهارات HMAC مع تشخيص bool برك بلا كشف سر. صوت مصطفى الثابت يبقى العينة المعتمدة برك.
التفعيل بعد النشر يحتاج بيد المالك في Cloudflare على الـ Worker اللي يخدم `/api/*`: ربط CACHE ووضع أسماء الأسرار GOOGLE_CLIENT_ID وGOOGLE_CLIENT_SECRET وSESSION_SECRET وGITHUB_WEBHOOK_SECRET وقوائم الأدوار، وربط نطاق poster.madindz.eu.org بمشروع Pages من `poster/`، وRedirect URI في Google: `https://madindz.eu.org/api/auth/google/callback`.
الدليل المحلي: `tests/test_auth_poster_webhook.js` ‏26 فحصًا.

## إضافة كتابة الداكن ولون الإعدادات البنفسجي (PR جاي)
الملفات الزائدة: `madindz.css`, `index.html`, `tests/test_ui_settings.js`, `madindz-publish-next.md`, `SYNC-MANIFEST.json`.
التغيير: في الدردشة بالوضع الداكن ولات الكتابة داخل `textarea#inp` بيضاء `#FFFFFF` مع مؤشر بنفسجي فاتح وplaceholder واضح، لأن قاعدة `input` العامة ما كانتش توصل للـtextarea وكانت الكتابة تبقى سوداء افتراضية. في الإعدادات تبدل الأخضر كامل بالبنفسجي `#7C3AED` في الداكن والنهاري: الموافقة، الصوت الثابت، الذاكرة، الجسر، المفاتيح، التركيز والقيم؛ بلا `--set-green` ولا قيم خضراء داخل Drawer. تحدثت نسخة CSS إلى `2026d27f` لمنع الكاش القديم.
الدليل المحلي: UI/settings ‏164 فحصًا منها Drawer ‏138، JavaScript ‏18/18، Python ‏2/2، صوت مصطفى OK، مهارات 81 OK، Smoke OK.

## إضافة قاعدة 5 ثواني (PR جاي)
الملفات الزائدة: `index.html`, `madindz.css`, `integrated.js`, `auth.js`, `tests/test_ui_settings.js`, `tests/test_adversary_gates.js`, `madindz-publish-next.md`, `SYNC-MANIFEST.json`.
التغيير: أول شاشة ولات «واش حاب تدير؟ / اكتب بكلامك، النتيجة هنا. / بلا حساب · النشر بموافقتك» مع 4 اختصارات سريعة برك بلا شرح، وزر ابعت هو الأساسي الوحيد في متناول الإبهام. الأدوات الاختيارية وبطاقتا Studio/Poster ودخول Gmail مطويين في «أدوات اختيارية». الإعدادات: زر واضح وخلاص، بلا كتابة شرح تحت حجم الخط واللغة وغيرهم، مع بقاء سطر ثقة الذاكرة القصير. كتابة الدردشة في الداكن بيضاء ظاهرة، وأخضر الإعدادات مبدل بالبنفسجي `#7C3AED`. تحدثت نسخ CSS وintegrated وauth إلى `2026d27g`.
الدليل المحلي: UI/settings ‏171 فحصًا منها five-seconds ‏7، JavaScript ‏18/18، Python ‏2/2، Smoke OK، صوت مصطفى OK، مهارات 81 OK. الباقي: نشر عبر PR وPreview وTests، ومن بعد تجربة بصرية في هاتف المالك قبل الإعلان.

## إضافة إشعار المظهر الصامت (PR جاي)
الملفات الزائدة: `madindz.js`, `integrated.js`, `index.html`, `tests/test_ui_settings.js`, `madindz-publish-next.md`, `SYNC-MANIFEST.json`.
التغيير: تبديل المظهر ولى صامتًا: ما يظهر حتى إشعار نهاري/داكن، ويمسح أي toast وحالة إعدادات ظاهرة باش ما يغطي حتى زر. نحّينا ترجمات الإشعار الميتة من integrated، وتحدثت نسخ madindz وintegrated إلى `2026d27h`.
الدليل المحلي: UI/settings ‏172 فحصًا.

## إضافة أداء open source برخصة مفحوصة (PR جاي)
الملفات الزائدة: `index.html`, `hybrid.js`, `madindz.css`, `_headers`, `scripts/smoke_test.mjs`, `tests/test_ui_settings.js`, `madindz-publish-next.md`, `SYNC-MANIFEST.json`.
البحث والرخصة: فحصنا GoogleChrome/web-vitals (Apache-2.0: https://github.com/GoogleChrome/web-vitals/blob/main/LICENSE) وai/size-limit (MIT: https://github.com/ai/size-limit). القرار الذكي: ما زدنا حتى مكتبة ولا نسخنا كود؛ خذينا المبدأ برك — ميزانية أداء تفشل في CI، قياس Brotli، تأجيل غير الأساسي، ورسم خارج الشاشة بأدوات المتصفح الأصلية — باش ما نثقلوش الهاتف ولا ندخلو تبعية جديدة.
التغيير: `dynamic-voice.js` ولى lazy في idle ولا أول لمس للميك/الكتابة، فالسكربتات الأولى نقصت من 8 إلى 7. رسائل المحادثة خارج الشاشة تستعمل `content-visibility:auto` مع `contain-intrinsic-size:auto 96px`. في الهاتف نحّينا `backdrop-filter` من header/composer/passbar مع خلفية معتمة. Studio ولى `dns-prefetch` بدل `preconnect`، وpreload ولى للسكربتين الأساسيين برك بلا تكرار CSS. ملفات JS/CSS المرقّمة ولات cache يوم + stale-while-revalidate أسبوع. Smoke ولى يقيس Brotli ويشد الميزانية: scripts ≤7، raw ≤420KB، gzip ≤125KB، brotli ≤105KB.
الدليل المحلي: قبل raw=410839 gzip=120538 brotli=99917 scripts=8؛ بعد raw=405132 gzip=117872 brotli=97699 scripts=7.

## إضافة مراجعة حوكمة وأمان + قائمة Outbox وBridge (PR جاي)
الملفات الزائدة: `GOVERNANCE-SECURITY-CHECKLIST.md`, `madindz-publish-next.md`, `SYNC-MANIFEST.json`.
التغيير: مراجعة نقاط فحص الحوكمة والأمان للنسخة الحية بالدليل (ترويسات، مهارات KV 28 بـ6 human، زائر guest، بوابات CI، أسرار أسماء برك) مع باقي صريح: Poster domain، تفعيل OAuth/الجلسات بيد المالك، إثبات Webhook، وتجربة هاتف. وقائمة تحقق للمرحلة القادمة: Outbox قبل أي نشر خارجي (معاملة + Idempotency + حالات + مرحّل + موافقة) وBridge fail-closed (اقتران، عزل، Origin واحد، صلاحيات، تدقيق، توقيع/تراخيص، اختبارات قبول).
الدليل المحلي: JavaScript ‏18/18، Python ‏2/2، Smoke ‏27 فحصًا و6 وهمية مرفوضة، مهارات 81 OK، صوت مصطفى OK، حارس إصدار OK.

## إضافة زر عاود المحاولة وTurnstile reset (PR جاي)
الملفات الزائدة: `madindz.js`, `index.html`, `tests/test_turnstile_silent.js`, `tests/test_ui_settings.js`, `madindz-publish-next.md`, `SYNC-MANIFEST.json`.
التغيير: زر «عاود المحاولة» ولى يستدعي `resetTurnstile()` قبل حذف فقاعة الخطأ وإعادة الإرسال: يمسح أي token مسبق التسخين/معلق، يستدعي `turnstile.reset(tsId)` على الودجت الحي، ويخلي `ask()` يولّد Token جديد كامل بدل إعادة استعمال القديم. صامت: ما يبان حتى بانر ولا صندوق إلا إذا التحقق الجديد يحتاج ضغطة فعلًا، والتحقق الخلفي في `_worker.js` ما تبدلش وما تضعفش. تحدثت نسخة `madindz.js` إلى `2026d27j` لمنع الكاش القديم.
الدليل المحلي: Turnstile silent ‏26 فحصًا منها reset قبل إعادة الإرسال وToken مختلف وبلا عائق ظاهر، وTurnstile loop ‏9 فحوص.

## إضافة Turnstile عصري صامت بأفضل طريقة (PR جاي)
الملفات الزائدة: `madindz.js`, `_worker.js`, `index.html`, `tests/test_turnstile_silent.js`, `tests/test_ui_settings.js`, `scripts/smoke_test.mjs`, `madindz-publish-next.md`, `SYNC-MANIFEST.json`.
التغيير: دائمًا الأفضل وبلا عائق — الودجت `execution:execute` و`appearance:interaction-only` بالعربية وبـaction محدود `madindz`، Token جديد لكل محاولة، والمسخّن يترمى بعد دقيقتين باش يوصل طازج. الإلغاء/Reset يقتل حتى الطلبات اللي مازالت في الطابور (generation تتخزن وقت الدخول للطابور)، وإعادة المحاولة بتراجع متدرج مع jitter. رسالة الفشل الأخيرة قصيرة وهادئة بلا تعليمات تقنية. الخادم أقوى ماشي أضعف: حد Token ‏2048، فحص hostname وaction وحداثة `challenge_ts` داخل 5 دقائق، وإعادة siteverify مرة وحدة عند عطل شبكة/5xx بنفس `idempotency_key` باش ما يوليش Token المستعمل خطأ duplicate. تحدثت نسخة `madindz.js` إلى `2026d27k`.
الدليل المحلي: Turnstile silent ‏35 فحصًا، Smoke ‏31 فحصًا و7 وهمية مرفوضة.

## إضافة Honeypot قبل Turnstile ورسالة Rate Limiting (PR جاي)
الملفات الزائدة: `_worker.js`, `index.html`, `madindz.js`, `tests/test_turnstile_silent.js`, `tests/test_ui_settings.js`, `scripts/smoke_test.mjs`, `madindz-publish-next.md`, `SYNC-MANIFEST.json`.
التغيير: ترتيب الفحص في مسار الإرسال ولى الأرخص أولًا: Honeypot مخفي (حقل `hp` ما يشوفو حتى زائر، يتبعث فارغ من المحادثة الحقيقية) يترفض محليًا برد عام `turnstile` بلا ما يكشف الفخ، قبل كتابة Rate Limit في KV وقبل أي استدعاء siteverify؛ من بعد Rate Limiting، ومن بعد Turnstile. رسالة تجاوز الحد قصيرة ومطمئنة بنفس الأسلوب في الواجهة والخادم: «وصلنا بزاف طلبات في وقت قصير. فكرتك محفوظة هنا، استنى شوية وعاود.» مع `Retry-After: 60`. تحدثت نسخة `madindz.js` إلى `2026d27l`.
الدليل المحلي: Turnstile silent ‏38 فحصًا منها ترتيب الفحص، Smoke ‏35 فحصًا منها Honeypot بلا siteverify ورسالة Rate Limiting.

## إضافة إكمال الخطة محليًا بلا قفز (PR جاي)
الملفات الزائدة: `_worker.js`, `tests/test_auth_poster_webhook.js`, `tests/test_adversary_gates.js`, `CONTRACTS.md`, `GOVERNANCE-SECURITY-CHECKLIST.md`, `madindz-publish-next.md`, `SYNC-MANIFEST.json`.
التغيير بالترتيب: Poster ولى عندو حالة `status` صادقة، Outbox `blocked_not_connected` قبل Meta، تعارض Idempotency يرجع 409 بدل صمت، حذف مسودة بتأكيد صريح، وتحديث صفحة المحل ما يتحبسش بمفتاح قديم. OAuth: رفض Google يرجع بلا جلسة، state محفوظة بهاش وانتهاء، مقارنة ثابتة الوقت، وجلسة موثقة النسخة/المزود. الأدوار عندها قدرات مفصولة owner/manager/staff. الصوت: السكربتات الحية محروسة من `speechSynthesis` وتبقى عينة مصطفى الثابتة برك حتى إثبات الاستنساخ. Webhook: سجل delivery لمنع الإعادة، SHA صارم، ورفض أي مزامنة ناقصة عن 28 مهارة أو 6 human. تجربة الهاتف بقات في الأخير كقائمة قبول مالك، بلا ادعاء تنفيذها.
الدليل المحلي: auth/poster/webhook ‏32 فحصًا، adversary gates ‏100 فحص.
الباقي بيد المالك/النشر: ربط Poster domain، أسرار OAuth/الجلسات/Webhook على Worker `/api/*`، Meta الرسمي للنشر الخارجي، إثبات صوت مستنسخ بالاستماع، ومن بعد تجربة هاتف حقيقية.

## إضافة كتابة تحقق عصرية وزر ظاهر (PR جاي)
الملفات الزائدة: `madindz.css`, `madindz.js`, `integrated.js`, `resilience.js`, `index.html`, `tests/test_turnstile_silent.js`, `tests/test_ui_settings.js`, `madindz-publish-next.md`, `SYNC-MANIFEST.json`.
التغيير: كتابة التحقق القديمة تنحّات من المحادثة والأدوات والتكرار: «ما كملش التحقق. فكرتك محفوظة.» والزر واضح وخلاص، بلا مانع إعلانات ولا تبديل شبكة ولا toast مكرر. في النهاري أزرار الرسالة ولات مقروءة: الثانوي غامق على أبيض والأساسي بتدرجه وكتابة بيضاء، ما عاد حتى زر أبيض على أبيض. تحدثت نسخ CSS وmadindz وintegrated وresilience إلى `2026d27m`.
الدليل المحلي: Turnstile silent ‏40 فحصًا، UI/settings ‏174 فحصًا.

## إضافة إصلاح فشل الإرسال الحقيقي (PR جاي)
الملفات الزائدة: `madindz.js`, `madindz.css`, `index.html`, `_worker.js`, `tests/test_turnstile_silent.js`, `tests/test_ui_settings.js`, `scripts/smoke_test.mjs`, `madindz-publish-next.md`, `SYNC-MANIFEST.json`.
التشخيص: الإرسال الحقيقي فشل 3 مرات عند المالك. أسباب كودية لقيناها وصلحناها بلا إضعاف أمان: (1) التسخين المسبق كان ينفّذ تحدي Turnstile أثناء الكتابة، وإذا احتاج ضغطة يتهجر في صندوق مخفي ويوسّخ الودجت للإرسال الحقيقي — درك التسخين يحمّل السكربت برك والتنفيذ عند الإرسال مرة وحدة. (2) صندوق الودجت `size:'flexible'` كان `width:fit-content` يعني 0px تقريبًا — ولى عرض/ارتفاع صريح. (3) حقل Honeypot كان `name="website"` قابل للتعمير التلقائي عند الزائر الحقيقي — ولى اسم غير دلالي + readonly + تجاهل مديري كلمات السر. (4) غياب `TURNSTILE_SECRET` على Worker `/api/*` كان يرجع 403 عام كأنه فشل زائر — ولى 503 `turnstile-not-configured` صادق بلا إعادة محاولة، وسبب الرفض يتوثق في التدقيق برك (siteverify code/hostname/action/stale) بلا سر ولا محتوى. تحدثت نسخ CSS وmadindz إلى `2026d27n`.
الباقي بيد المالك إذا بقى الفشل بعد النشر: التأكد أن `TURNSTILE_SECRET` موجود على نفس Worker اللي يخدم `/api/*` ويطابق Sitekey، وأن دومين الودجت فيه `madindz.eu.org`؛ سبب التدقيق يبين واش هو بالضبط.

## إضافة صدق الإرسال الحقيقي وPoster/OAuth (PR جاي)
الملفات الزائدة: `_worker.js`, `auth.js`, `integrated.js`, `index.html`, `tests/test_auth_poster_webhook.js`, `tests/test_ui_settings.js`, `GOVERNANCE-SECURITY-CHECKLIST.md`, `madindz-publish-next.md`, `SYNC-MANIFEST.json`.
الدليل الحي 2026-12-27: الموقع وStudio وHealth وSkills والصوت 200، مهارات KV ‏28 منها 6 human، و`poster.madindz.eu.org` ما زال ما تربطش. إرسال فحص بلا Token رد `503 turnstile-not-configured`: سر Turnstile ما هوش على Worker اللي يخدم `/api/*`، وهذا سبب فشل الإرسال الحقيقي؛ ما يتصلحش بالكود ولا بتخمين سر. OAuth الحي `google:false` وPoster الحي 501 حتى تهيئة الجلسات.
التغيير: Health و`/api/auth/config` ولوا يقولو الجاهزية بصدق قبل ما يجرب الزائر (booleans برك: chat/turnstile/oauth/poster/webhook)، والواجهة تبين «التحقق ما تفعّلش درك. فكرتك محفوظة.» إذا الشات ما هوش مفعّل. رجوع OAuth (`auth=google/denied`) يتنظف من الرابط ويبان قصيرًا، وزر «اخرج» يلغي الجلسة الخادمية. Poster الجدولة ولات تروح لـ`/api/poster/schedule`، ورسالة عدم التفعيل صادقة ومختلفة عن طلب الدخول. Skills diagnostics booleans برك. صوت مصطفى ثابت، بلا صوت متصفح عام في السكربتات الحية، والاستنساخ ما زال يحتاج إثبات استماع/رخصة.
تفعيل المالك في Cloudflare على Worker `/api/*` (أسماء برك، القيم عند المالك): `TURNSTILE_SECRET` مطابق لSitekey ودومين الودجت فيه `madindz.eu.org`، ربط `CACHE`، `SESSION_SECRET`، `GOOGLE_CLIENT_ID`، `GOOGLE_CLIENT_SECRET`، قوائم `MADINDZ_OWNER_EMAILS/MANAGER/STAFF`، `GITHUB_WEBHOOK_SECRET` مطابق لWebhook GitHub، وربط `poster.madindz.eu.org` بمشروع Pages من `poster/`. Google Redirect URI: `https://madindz.eu.org/api/auth/google/callback`. من بعد: إرسال حقيقي واحد، دخول/خروج Gmail، مسودة Poster، ملاحظة `updatedAt` بعد push، وتجربة الهاتف في الأخير.

## إضافة إصلاح الواجهة: شريط واحد وتبويبات حقيقية (PR بعد اكتمال الجاري)
الملفات المعدلة: `index.html`, `madindz.css`, `madindz.js`, `integrated.js`, `extras.js`, `hybrid.js`, `resilience.js`, `resilience.css`, `tests/test_ui_settings.js`, `madindz-publish-next.md`, `SYNC-MANIFEST.json`.
التغيير بعيون المستخدم: تنحّى تكرار `.passbar` من Studio وPoster وSettings ومن محادثاتي، وولى شريط سفلي واحد ثابت برك: المحادثة · Studio · Poster · الإعدادات. الشريط يبقى ظاهر وقابل للضغط فوق أي Sheet/Drawer، بحالة نشطة و`aria-pressed` صحيحة، وsafe-area من الأسفل والجوانب. الجسم يحجز `--bottom-nav-space` (64px + safe-area) فـcomposer ما يتغطاش، وSheets وDrawer يخلصو فوق الشريط بنفس المسافة؛ كي تفتح لوحة المفاتيح يختفي الشريط وترجع المسافة صفر باش الكتابة تبقى ظاهرة. الخلفية تولي inert بصح الشريط لا، والتركيز يدور داخل Sheet + الشريط ويرجع لزر التنقل عند الغلق.
المظهر ولى اختيار واضح segmented: داكن | نهاري، بـ`aria-pressed` متزامن، تبديل صامت بلا toast، حفظ واسترجاع التفضيل، وأيقونة و`theme-color` متزامنين. زر Gmail ولى «الدخول بـ Gmail» برك في الأدوات وفي الحساب، بلا `koudri` ملتصقة وبلا تغيير OAuth ولا ادعاء تفعيل. Studio ولى يقول «مونتاج صامت (بدون موسيقى)» و«قص صامت (بدون موسيقى)» في النص و`data-idea` ووصف الميزة، بلا إيحاء أن الأداة معطلة.
الإعدادات ولات تبويبات حقيقية: الواجهة | الصوت | الذاكرة | الجسر | الحساب. كل تبويب يعرض قسمو برك بـ`hidden` و`inert` و`aria-selected/current`، ماشي scroll لقائمة طويلة. التوزيع: الواجهة فيها المظهر والخط واللغة والمساعد والتمرير؛ الصوت فيه مصطفى الثابت؛ الذاكرة فيها الخصوصية و`extrasMemorySlot`؛ الجسر owner-only؛ الحساب فيه الدخول والدليل/الشروط و`extrasAccountSlot`. تحدثت نسخ cache للملفات المعدلة إلى `2026d27p`، وextras عبر hybrid بنفس النسخة.
الدليل الهيكلي المحلي: passbar واحد برك خارج Sheets، 4 وجهات بالترتيب، 5 تبويبات و5 لوحات، الواجهة برك ظاهرة افتراضيًا والباقي hidden/inert، slots في الذاكرة/الحساب، Gmail مرتين بنفس النص، وStudio بصياغة صامتة. الحزمة الكاملة: JavaScript ‏18/18 ملف اختبار، Python ‏2/2، UI/settings ‏200 فحص، Turnstile silent ‏41 فحصًا، Smoke ‏35 فحصًا و7 وهمية مرفوضة و`ai_calls=0` وscripts=7 وraw=395898 وgzip=117000 وbrotli=97122، مهارات 81 OK، صوت مصطفى OK، حارس إصدار OK بـ233 ملف و28 مهارة و6 human و0 أسرار، syntax JavaScript/Python OK، YAML ‏4 ملفات OK، `git diff --check` OK، ومعاينة محلية للصفحة وكل الأصول المعدلة 200.
الباقي الحقيقي: ما تنشرش هذي المرحلة قبل اكتمال PR continue-plan الجاري؛ من بعد نشرها عبر PR وPreview وTests، وتجربة هاتف المالك داكن ونهاري مع الشريط والتبويبات ولوحة المفاتيح قبل الإعلان. تفعيل Cloudflare/OAuth/Poster/Turnstile يبقى كما هو موثق فوق، بلا ادعاء جديد.

## إضافة الواجهة التكيفية والتبسيط القوي العصري (PR جاي)
الملفات المعدلة: `index.html`, `madindz.css`, `madindz.js`, `integrated.js`, `hybrid.js`, `tests/test_adaptive.js`, `tests/test_ui_settings.js`, `madindz-publish-next.md`, `SYNC-MANIFEST.json`.
التغيير: سطح تكيفي واحد داخل المحادثة يتشكل حسب نية صريحة في الجلسة: عام هادئ، تاجر «تجارة حية»، تقني «Command Center». نحّينا بطاقتي التمرير وأزرار «افتح/حضّر/مرّر» من التدفق الأساسي؛ الشريط السفلي الواحد يبقى تنقلًا اختياريًا برك. المدخل التجاري الخام (صورة أو فكرة بيع) يدخل Pipeline خفي: تحسين/توليد صورة على الجهاز، كابشن محلي حسب النبرة، واتساب ووقت مقترح، وبطاقة نتيجة وحدة. شارة «معالجة محلية على جهازك» تظهر غير كي المعالجة فعلًا محلية. النبرة وصوت مصطفى الثابت والذاكرة ولوا تحكمات سياقية داخل البطاقة/الرد، وDrawer يبقى مرجعًا ثانويًا. قبل أي إجراء خارجي تظهر محاكاة: واش يخرج، لوين، وقتاش، واش ما يخرجش؛ الجدولة وواتساب ما يبداوش غير بعد تأكيد صريح داخل المحاكاة. الجسر في Command Center يبقى للمالك فقط وfail-closed، والزائر ما عندو حتى صلاحية تنفيذ. الرجوع لـ«عام» يحفظ الفكرة في خانة الكتابة. تحدثت نسخ cache إلى `2026d27q`.
الدليل المحلي: adaptive runtime ‏19 فحصًا، UI/settings ‏198 فحصًا، JavaScript ‏19/19 ملف اختبار، Python ‏2/2، Smoke ‏35 فحصًا و7 وهمية مرفوضة و`ai_calls=0` وscripts=7 وraw=414462 وgzip=122018 وbrotli=101052، مهارات 81 OK، صوت مصطفى OK، ومعاينة محلية للصفحة والأصول والصوت 200. المتصفح المحلي المباشر محجوب بسياسة Hatch WebGL، فالتجربة البصرية الحقيقية تبقى في Preview وهاتف المالك قبل الإعلان.
الباقي الحقيقي: نشر عبر PR وPreview وTests، تجربة هاتف داكن/نهاري مع صورة سلعة ولوحة مفاتيح، وتفعيل Cloudflare/OAuth/Poster/Turnstile يبقى كما هو موثق فوق بلا ادعاء جديد.

## إضافة State & Truth Core محليًا (PR جاي، بعد PR #34)
الملفات المعدلة: `index.html`, `madindz.css`, `madindz.js`, `integrated.js`, `auth.js`, `tests/test_state_truth.js`, `tests/test_adaptive.js`, `tests/test_ui_settings.js`, `madindz-publish-next.md`, `SYNC-MANIFEST.json`.
التغيير: مخزن حالة مركزي تدريجي واحد في `madindz.js` (`MADINDZState` + أحداث `madindz:state`) لحالة الواجهة/الميزات/المسودة، و`MADINDZStore` في integrated ولى نفس المخزن بلا إعادة كتابة. بوابة صدق حية تقرأ `/api/health` و`/api/auth/config` بعد أول رسم (idle) بلا حجب، كاش 30 ثانية، وإعادة فحص قبل الفعل الحساس (`requireTruth`)؛ فشل الشبكة = `unknown` وfail-closed للأفعال الخارجية، و`chat/oauth/poster` ما يتقالوش مفعّلين وهم false. المحاكاة ولات تبين حالة Poster الحقيقية وزر الجدولة معطّل كي Poster ما هوش مربوط، والبدائل المحلية برك تبقى: نسخ/تنزيل/واتساب بعد التأكيد داخل المحاكاة. مسودة آمنة في IndexedDB: نص/فكرة/سعر/كابشن وصورة مصغرة بحد 350KB، Debounce، انتهاء 24 ساعة، حذف واضح من الشريط والبطاقة، استعادة بعد reload، فشل private/quota يرجع لذاكرة الصفحة بصدق، بلا رفع وبلا حفظ أرقام/أسرار (تتنقى). تحدثت نسخ cache إلى `2026d27r`. الصوت وTurnstile والأسرار ما تبدلوش، وPoster Worker/Share وصفحات `/p` ما تخلطوش في هذي المرحلة.
الباقي الحقيقي: نشر عبر PR وPreview وTests، تجربة هاتف المالك (استعادة مسودة، حذفها، محاكاة Poster غير مربوط)، وتفعيل Cloudflare/OAuth/Poster/Turnstile يبقى بيد المالك كما هو موثق فوق.
إضافة داخل نفس المرحلة: واجهة عامة واحدة للجميع هي الأصل، وسجل نيات خفيف داخلها (تجارة، دراسة، كتابة، صورة/فيديو، إدارة/وثائق، تقنية، صحة بحذر بلا تشخيص، قانون بحذر بلا استشارة ملزمة، بيت/عائلة، سفر، فلاحة/حرف، عام) يشتق من كلام صريح برك، ثقة منخفضة = عام، والرجوع لعام بلا ضياع؛ بلا منتقي فئات وبلا واجهات منفصلة. إصلاحات واجهة حية: بانر التحقق ما يظهرش عند الوصول وما يغطيش المحتوى ويظهر غير بعد محاولة إرسال مع بقاء صدق عدم التفعيل؛ استعادة محادثة قديمة ما تخفيش الاختصارات الأربعة والمسودة ما تختلطش بها؛ قالب إعلان محلي يستخرج منتج/مكان/سعر وhashtags محدودة مفيدة بلا ادعاء ذكاء؛ بطاقة التكيّف عندها scroll-margin ومساحة سفلية في العرض الضيق؛ حساب الضيف ما يتداخلش عند الحافة؛ جدولة فاتت تتعلّم منتهية وتمنع التأكيد مع اقتراح تاريخ جديد؛ وضع التكيّف يرجع بعد reload من المسودة/المحادثة ولا يعاد اشتقاقه. قصّ تعليقات أول تحميل باش تبقى ميزانية الأداء خضراء.

## إضافة إصلاح عيوب إعادة تجربة PR #35 محليًا (PR جاي)
الملفات المعدلة: `index.html`, `madindz.css`, `madindz.js`, `integrated.js`, `auth.js`, `resilience.js`, `tests/test_adaptive.js`, `tests/test_state_truth.js`, `tests/test_ui_settings.js`, `madindz-publish-next.md`, `SYNC-MANIFEST.json`.
التغيير: إعلان بيع محلي يستخرج المنتج والوحدة والمكان والسعر والتوصيل بلا نسخ طلب المستخدم، والسعر والمنتج يظهران في البوستر، ولا ادعاء واتساب بلا رقم، مع hashtag مركبة مثل `#زيت_زيتون`. تصنيف نيات طبيعي داخل واجهة عامة موحدة Contextual Adaptive UI: مشكل هاتف/بطارية/تحديث تقنية، تنظيم النهار بيت/عام، صورة منتج وفيديو إعلان إبداع بسياق تجارة، رسالة رسمية بنبرة رسمية، وصحة بلا نبرة تسويقية. العرض الضيق: بطاقة التكيّف والأدوات الاختيارية تتمرير بأمان فوق composer، لوحة الإعدادات عندها مساحة فوق الشريط السفلي، عناوين الشريط لا تُقص، toast الخطأ مرة واحدة في الجلسة وبعد تفاعل برك مع منع تكرار نفس الرسالة، وحالة الإعدادات لا تغطي اللوحة. الرجوع لـ«عام» يحفظ النتيجة المجهزة، ومسودة حقل الإدخال تُستعاد بعد reload حتى مع تاريخ طويل. Gmail غير المربوط بلا نموذج بريد/هاتف/كود/موافقة ظاهر أو فعال أو required قبل إدخال؛ زر صادق معطّل برك حتى يثبت الخادم الربط. التاريخ الطويل يبدأ عند العنوان والاختصارات مع زر متابعة. مشغل صوت مصطفى يعرض 0:18 قبل التشغيل مع preload metadata. تحدثت نسخ cache إلى `2026d27s`. صفر دولار، صدق ربط، محاكاة قبل الخارجي، وصوت ثابت بلا تغيير.
الباقي الحقيقي: نشر عبر PR وPreview وTests، إعادة تجربة الواجهة بعرض ضيق وهاتف المالك، وتفعيل Cloudflare/OAuth/Poster/Turnstile يبقى بيد المالك كما هو موثق فوق.

## إضافة تماسك الحالة والنتيجة بعد إعادة تجربة PR #36 محليًا (PR جاي)
الملفات المعدلة: `index.html`, `madindz.css`, `madindz.js`, `integrated.js`, `extras.js`, `tests/test_coherence.js`, `tests/test_adaptive.js`, `tests/test_state_truth.js`, `tests/test_ui_settings.js`, `madindz-publish-next.md`, `SYNC-MANIFEST.json`.
التغيير: كل نتيجة مرتبطة ببصمة المسودة+النية+النبرة (+الملف عند وجوده) من مصدر حالة واحد. تغيير المسودة أو النية يبطل النتيجة القديمة فورًا ويمسح Poster/Studio المرتبطين بها، وتغيير النبرة يعيد توليد النص والبوستر أو يبطل النتيجة. chip السياق يتزامن مع النية الفعلية (تجارة/تقنية/بيت/إبداع/صحة...) والعنوان والبطاقة والنتيجة من نفس الحالة؛ الرجوع لعام بنفس الفكرة يحفظ النتيجة موسومة بنيتها. مشكل هاتف/بطارية تقنية ولا يولد إعلان بيع أبدًا، وتوليد التجارة غير عند نية تجارة/إبداع تجاري صريحة. تنظيم النهار بيت/عام، وصورة منتج+فيديو إبداع بسياق تجارة ظاهر. زيت الزيتون: بلا نسخ «اكتب لي»، السعر في الجملة والبوستر، التوصيل «داخل الولاية» لا «لكل الولايات»، وبلا واتساب في النص ولا زر فعال في المحاكاة بلا رقم جزائري صالح صريح في المسودة الحالية. Studio والبلاطات والأدوات تستعمل الفكرة الحالية لا رسالة قديمة ولا رقم مخزن قديم. Settings drawer داخل الشاشة في العريض RTL والضيق، التبويبات والعناوين كاملة، Toast التنقل ما يغطيش عناوين Studio/Poster وما يتكررش، وعناوين الشريط السفلي ما تتقصش. تحدثت نسخ cache إلى `2026d27t`.
الدليل المحلي: `tests/test_coherence.js` تسلسلي runtime زيت→هاتف→تنظيم→إبداع→رسالة، تغيير مسودة بعد نتيجة، reload fingerprint، رجوع عام، Studio idea sync، WhatsApp no-number disabled، وsettings bounds CSS/DOM.
الباقي الحقيقي: نشر عبر PR وPreview وTests، إعادة تجربة الواجهة بنفس التسلسل وعرض ضيق وهاتف المالك، وتفعيل Cloudflare/OAuth/Poster/Turnstile يبقى بيد المالك كما هو موثق فوق.

## إضافة إصلاح عيوب إعادة تجربة PR #37 محليًا (PR جاي)
الملفات المعدلة: `index.html`, `madindz.css`, `madindz.js`, `integrated.js`, `hybrid.js`, `scripts/smoke_test.mjs`, `tests/test_adaptive.js`, `tests/test_coherence.js`, `tests/test_state_truth.js`, `tests/test_ui_settings.js`, `madindz-publish-next.md`, `SYNC-MANIFEST.json`.
التغيير: proactive ولى lazy في idle (فوري غير لرابط مشاركة) باش ميزانية أول تحميل تبقى خضراء. مشكل هاتف/بطارية/تحديث ولى نية «دعم تقني» للمستخدم داخل الواجهة العامة، بنتيجة محلية آمنة وخطوات فحص عامة، بلا Command Center ولا Bridge ولا أوامر تنفيذ ولا رسالة إنجليزية؛ Command Center يبقى غير لطلب كود/جسر/أوامر صريح. الصحة الطبيعية (وجع راس، حمى، ألم، دوخة) تتعرف بلا كلمة صحة، بتحذير معلومة عامة لا تشخيص، نصيحة حذرة ومتى يراجع طبيب/طوارئ، ونبرة ودية ما تحملش رسمية/تسويقية من نية سابقة. «أكمل هنا» يولد نتيجة محلية حقيقية قابلة للتعديل والنسخ بلا إرسال: تنظيم نهار، رسالة رسمية، صحة، دعم تقني، دراسة، كتابة، بيت، سفر، فلاحة، إدارة، قانون، إبداع؛ ماشي صدى للطلب. Studio يتزامن بالبصمة الحالية برك: معاينة/بلوب/اقتباس/موجز من الفكرة الحالية، لا سياق قديم ولا نسخ طلب، ولا ادعاء صورة/فيديو مولد قبل ما يتصنع فعلًا. hashtags تتنقى وتتوحد من النص والحقل فلا تتكرر. الاستعادة بعد reload والرجوع من /today: مرآة مسودة محلية صغيرة متزامنة قبل كشف السياق، بوابة إقلاع تخفي السطح حتى يستقر، وpageshow/visibility يعاودو مزامنة النية والنبرة وStudio/Poster؛ النبرة تتصفر/تتزامن عند تبدل النية. محاكاة Poster غير المربوط ولات مسارًا محليًا حقيقيًا: حفظ مسودة محلية، نسخ، تنزيل، وواتساب غير برقم صالح؛ بلا زر جدولة/واتساب ميت يوحي بميزة. تحدثت نسخ cache إلى `2026d27u`.
الدليل المحلي: اختبارات تسلسلية بنفس الأمثلة في adaptive/coherence، reload/today sync، Studio fingerprint، local results، hashtags بلا تكرار، ومحاكاة محلية بلا أزرار ميتة.
الباقي الحقيقي: نشر عبر PR وPreview وTests، إعادة تجربة بنفس التسلسل وهاتف المالك، وتفعيل Cloudflare/OAuth/Poster/Turnstile يبقى بيد المالك كما هو موثق فوق.

## إضافة إصلاح عيوب إعادة تجربة PR #38 محليًا (PR جاي)
الملفات المعدلة: `index.html`, `madindz.css`, `madindz.js`, `integrated.js`, `extras.js`, `hybrid.js`, `tests/test_pr38_regressions.js`, `tests/test_adaptive.js`, `tests/test_coherence.js`, `tests/test_state_truth.js`, `tests/test_ui_settings.js`, `madindz-publish-next.md`, `SYNC-MANIFEST.json`.
التغيير: زر «جهّز النتيجة» ولى مربوطًا بتفويض نقر واحد لا يموت مع إعادة رسم البطاقة، مع حالة مرئية «نجهّز النتيجة…» و`force` للتجارة الصريحة؛ إذا غاب Pipeline أو فشل توليد الصورة، تظهر نتيجة محلية كاملة قابلة للنسخ بدل بطاقة صدى أو زر ميت، ومثال زيت الزيتون يعطي المنتج والقرعة والسعر والتوصيل داخل الولاية بلا نسخ الطلب. النتيجة المحلية تحفظ مع المسودة بنفس بصمة المسودة+النية+النبرة في IndexedDB ومرآة محلية محدودة منقاة بلا أرقام/أسرار وانتهاء 24 ساعة؛ حفظ إدخال لاحق بنفس البصمة ما يمسحش caption/hashtags/price، وتغيير البصمة أو حذف المسودة يبطلها ويمسحها. التنقل Studio/المحادثة وreload يبقيان النتيجة ما دامت البصمة نفسها. Studio لطلب صورة/فيديو جديد يستعمل موضوعًا نظيفًا من البصمة الحالية برك، بلا توصيل ولا سياق تجارة سابق وبلا نسخ الطلب في العنوان/الموجز. الضغط على المحادثة في الشريط يغلق Settings، وزدنا زر «أغلق ×» ظاهرًا؛ Toast النسخ ولى في الأعلى فلا يغطي ملاحظة المسودة. Poster: «خليه فارغًا» يبقي وقت الجدولة فارغًا افتراضيًا حتى في أداة الجدولة، زر مسح الرقم معطّل بلا رقم، وhashtags معنوية بلا تكرار (المركبة تغلب مكوّناتها ومتغيرات الجزائر تتوحد). الرسالة الرسمية موضوعها مكتمل من الغرض أو placeholder واضح `[اكتب موضوع الطلب هنا]` قابل للتعديل. تحدثت نسخ cache إلى `2026d27v`.
الدليل المحلي: `tests/test_pr38_regressions.js` نقر runtime زيت الزيتون مع fallback، بقاء نتيجة/مرآة reload وحذفها، Studio subject/context، Settings close/toast، Poster leave-empty/clear/hashtags، وموضوع رسالة رسمية.
الباقي الحقيقي: نشر عبر PR وPreview وTests، إعادة نفس التسلسل حيًا وهاتف المالك، وتفعيل Cloudflare/OAuth/Poster/Turnstile يبقى بيد المالك كما هو موثق فوق.
