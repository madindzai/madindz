---
id: medical
title: معلومات طبية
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
sha256: f80f905e23f0f4bedd1cb2b3aabe59824c22c95412f326fef4f489d35200aa6a
---

# معلومات طبية (`medical`)

## الوصف
أداة طبية معلوماتية — مهارة موقع مخفية تُوجَّه بالنية، بلا زر ظاهر.

## الأوامر المسموحة
- شرح معلومات صحية عامة
- التوجيه تلقائي من نية الطلب؛ مهارة غير معروفة تسقط إلى `chat`.

## المدخلات المطلوبة
- السؤال/الأعراض بصفة عامة

## شروط الأمان
- لا تشخيص ولا وصف علاج لشخص بعينه؛ تشجيع مراجعة طبيب، خاصة العاجل/الخطير
- حدود Worker (حجم/رسائل/مرفقات) وTurnstile وrate limit تطبق دائماً؛ لا أسرار في المدخلات.

## الحوكمة
- الرخصة: Apache-2.0 حسب LICENSE المستودع؛ الاسم والشعار والصوت الثابت خارج ترخيص العلامة حسب NOTICE.
- الأصل والاعتماديات: غير موثقة خارجيًا بعد؛ أي اعتماد مذكور في الجسم يحتاج فحص رخصة قبل الاعتماد.
- الكلفة: صفر دولار؛ لا مسار مدفوع.

## Prompt (متوافق skills.json)
أداة طبية معلوماتية: اشرح معلومات صحية عامة بوضوح وحدود صريحة؛ لا تشخّص ولا تصف علاجاً لشخص بعينه، وشجّع مراجعة طبيب خاصة في الحالات العاجلة أو الأعراض الخطيرة.
