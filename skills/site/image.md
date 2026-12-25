---
id: image
title: صور
kind: site
persona: general
mode: auto
source: _worker.js SKILLS + skills.json (ويبهوك GitHub→KV)
license: Apache-2.0
origin: existing-repository-file-external-origin-unverified
dependencies: unverified-see-body
permissions: prompt-only-no-code
cost: zero-dollar-policy
status: active-governance-unreviewed
version: 1
sha256: 86460eee023bcb8cfe0466f1bc73ba2f77ddff3b824ac5fc17efcd2c69bff84a
---

# صور (`image`)

## الوصف
مهارة الصور — مهارة موقع مخفية تُوجَّه بالنية، بلا زر ظاهر.

## الأوامر المسموحة
- وصف صورة والجواب عنها (رؤية)
- توليد صورة من وصف نصي: schnell سريع افتراضياً، klein-4b للجودة عند طلبها بالكلمات، SDXL-Lightning بديل أخير فقط (Beta وتاريخ إيقافه المخطط فات)، وflux-2-dev مستبعد من المسار المجاني الفوري لثقله
- التوجيه تلقائي من نية الطلب؛ مهارة غير معروفة تسقط إلى `chat`.

## المدخلات المطلوبة
- صورة مرفقة + سؤال (رؤية)، أو وصف نصي (توليد)

## شروط الأمان
- حد حجم الصورة في Worker؛ لا ادعاء تفاصيل غير ظاهرة
- حدود Worker (حجم/رسائل/مرفقات) وTurnstile وrate limit تطبق دائماً؛ لا أسرار في المدخلات.

## الحوكمة
- الرخصة: Apache-2.0 حسب LICENSE المستودع؛ الاسم والشعار والصوت الثابت خارج ترخيص العلامة حسب NOTICE.
- الأصل والاعتماديات: غير موثقة خارجيًا بعد؛ أي اعتماد مذكور في الجسم يحتاج فحص رخصة قبل الاعتماد.
- الكلفة: صفر دولار؛ لا مسار مدفوع.

## Prompt (متوافق skills.json)
مهارة الصور: صِف الصورة المرفقة بدقة وجاوب عنها؛ وتوليد صورة جديدة من وصف نصي يمر بمسار الصور السريع (schnell افتراضياً، klein للجودة عند الطلب).
