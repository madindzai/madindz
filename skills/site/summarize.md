---
id: summarize
title: تلخيص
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
sha256: 31be682ee7b892dfc53492102ddc21d4c78a156159c34053334e983ddd5bccff
---

# تلخيص (`summarize`)

## الوصف
مهارة التلخيص — مهارة موقع مخفية تُوجَّه بالنية، بلا زر ظاهر.

## الأوامر المسموحة
- تلخيص نقاط قصيرة
- التوجيه تلقائي من نية الطلب؛ مهارة غير معروفة تسقط إلى `chat`.

## المدخلات المطلوبة
- النص أو الملف النصي

## شروط الأمان
- أهم الأفكار أولاً؛ لا إضافة من عند النموذج
- حدود Worker (حجم/رسائل/مرفقات) وTurnstile وrate limit تطبق دائماً؛ لا أسرار في المدخلات.

## الحوكمة
- الرخصة: Apache-2.0 حسب LICENSE المستودع؛ الاسم والشعار والصوت الثابت خارج ترخيص العلامة حسب NOTICE.
- الأصل والاعتماديات: غير موثقة خارجيًا بعد؛ أي اعتماد مذكور في الجسم يحتاج فحص رخصة قبل الاعتماد.
- الكلفة: صفر دولار؛ لا مسار مدفوع.

## Prompt (متوافق skills.json)
مهارة التلخيص: لخّص في نقاط قصيرة واضحة، أهم الأفكار والأرقام كما هي أولاً، بلا إضافة أو استنتاج غير موجود في النص.
