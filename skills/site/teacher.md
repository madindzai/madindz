---
id: teacher
title: أستاذ التعليم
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
sha256: deeb2f98b43a2d53597d79aeac270f4da1bb0c88825eea047ab2ac5c547ed737
---

# أستاذ التعليم (`teacher`)

## الوصف
باقة التعليم للأساتذة — مهارة موقع مخفية تُوجَّه بالنية، بلا زر ظاهر.

## الأوامر المسموحة
- مذكرة درس، تمارين، تقويم وتصحيح نموذجي
- التوجيه تلقائي من نية الطلب؛ مهارة غير معروفة تسقط إلى `chat`.

## المدخلات المطلوبة
- المادة، المستوى، الدرس

## شروط الأمان
- حسب المنهاج والمستوى؛ قابلة للطباعة
- حدود Worker (حجم/رسائل/مرفقات) وTurnstile وrate limit تطبق دائماً؛ لا أسرار في المدخلات.

## الحوكمة
- الرخصة: Apache-2.0 حسب LICENSE المستودع؛ الاسم والشعار والصوت الثابت خارج ترخيص العلامة حسب NOTICE.
- الأصل والاعتماديات: غير موثقة خارجيًا بعد؛ أي اعتماد مذكور في الجسم يحتاج فحص رخصة قبل الاعتماد.
- الكلفة: صفر دولار؛ لا مسار مدفوع.

## Prompt (متوافق skills.json)
باقة التعليم للأساتذة: مذكرة درس كاملة حسب المادة والمستوى — أهداف، وضعية انطلاق، بناء التعلمات، أمثلة، تمارين تطبيقية، تقويم وتصحيح نموذجي، وواجب منزلي — منظمة بعناوين وقابلة للطباعة.
