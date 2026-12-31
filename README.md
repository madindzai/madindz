# MADINDZ

> مصدر الحقيقة الحالي: [MADINDZ-TRUTH.md](MADINDZ-TRUTH.md). ما بعده تاريخي عند التعارض.

قولها بكلامك، وخود نتيجة واجدة — محادثة وحدة بالدارجة الجزائرية، بلا تعقيد.

[الموقع](https://madindz.eu.org) · [Studio](https://studio.madindz.eu.org) · [الدعم](SUPPORT.md) · [المساهمة](CONTRIBUTING.md) · [الأمان](SECURITY.md)

## واش يدير؟
- دردشة بالدارجة الجزائرية وعينة صوت MADINDZ الثابتة في الإعدادات؛ قراءة الردود العامة بالمتصفح ماشي الصوت الثابت حتى يثبت الاستنساخ.
- كتابة وشرح وتلخيص وترجمة وبرمجة ومحتوى.
- Studio للفيديو والصور، وPoster قريباً: مسارات النشر والجدولة ما هيش مربوطة في Worker درك.
- ذاكرة ومهارات، بلا بيع ولا إعلانات ولا بيانات مالية.

## مبادئ المشروع
- النتيجة قبل الشرح.
- صفر دولار: مسارات مجانية رسمية فقط، بلا شراء Credits وبلا وعد سعة.
- لا نشر ولا حذف ولا تعديل خارجي دون موافقة صريحة.
- الأسرار في Cloudflare Pages Production فقط.

## البنية

- الجذر: واجهة الموقع (`index.html` + `madindz.js` + `madindz.css` ووحدات `boot/integrated/hybrid/auth/resilience/proactive/dynamic-voice`) و`_worker.js` (Worker الحي المسترجع + alias `/api/voice`، شوف عقد Worker تحت) و`_headers` و`skills.json`.
- `studio/`: أستوديو الفيديو المحلي (مشروع Pages منفصل `madindz-studio`).
- `bridge/`: جسر ويندوز المحلي (مصدر؛ `madindz-bridge.zip` في الجذر أصل محلي؛ الرابط الحي `/madindz-bridge.zip` يرجع 404 في تدقيق 2026-12-25، فما يتقالش منشور حتى يتصلح النشر ويتأكد).
- `skills/` + `capsule/`: مهارات موحدة `madindz-skill/1` وكبسولات `.mdz`.
- `wrangler.toml`: خريطة نشر بالأسماء فقط — لا قيم سرية أبداً.
- `SYNC-MANIFEST.json`: أحجام وMD5 لقطة المزامنة.
- `scripts/audit-sync.py`: تدقيق محلي/حي/GitHub و`/api/skills`.
- `voice-madindz.mp3`: عينة صوت MADINDZ الثابتة في إعدادات الدردشة.
- `app.js` و`app.css`: مصدر قديم محفوظ للاختبارات والجسر، ماشي مدخل الموقع الحي.

## عقد Worker الحقيقي

`_worker.js` هو Worker الحي المسترجع من Cloudflare بتاريخ 2026-12-25 مع alias محلي `/api/voice` إلى `handleTranscribe` وحد ضغط خلفي له. المسارات المثبتة فيه تشمل `/api/health` و`/api/chat` و`/api/tts` و`/api/transcribe` و`/api/voice` و`/api/memory` و`/api/skills`. ما فيهش `/api/auth/google/start` ولا مسارات `/api/poster/*`؛ لذلك دخول Google وPoster يبقاو `soon` في الواجهة حتى تتربط وتتختبر. مالك `/api/*` في Cloudflare لازم يتأكد قبل أي نشر، وCSP الحية في `_headers` هي المرجع.

## النشر والاسترجاع

1. ناشر واحد في كل مرة، لقطة ثابتة وبعد معاينة وبوابة خضراء: Worker ثم Pages الرئيسي ثم الأستوديو، مع تأكيد مالك `/api/*` قبل نشر Worker.
2. بعد النشر: تطهير كاش، ثم `scripts/audit-sync.py` وفحص حي متكرر (200 + MD5 + ترويسات).
3. إن انكسر شيء: rollback فوري لآخر نشر سليم في Cloudflare Pages/Workers، ثم إصلاح محلياً.
4. دفع `main` هنا يطلق ويبهوك المهارات الموقّع فيحدّث KV من `skills.json` عند نفس الـcommit.
5. الأسرار في Cloudflare Pages Production فقط؛ لا تُكتب في الكود ولا في هذا المستودع.
