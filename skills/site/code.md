---
id: code
title: برمجة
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
sha256: 4925e571b6a9129b1699a295c75dababb55d54799c1781d4c421619204269246
---

# برمجة (`code`)

## الوصف
مهارة البرمجة — مهارة موقع مخفية تُوجَّه بالنية، بلا زر ظاهر.

## الأوامر المسموحة
- كتابة/إصلاح كود + شرح قصير
- التوجيه تلقائي من نية الطلب؛ مهارة غير معروفة تسقط إلى `chat`.

## المدخلات المطلوبة
- اللغة، المطلوب، الكود/الخطأ إن وُجد

## شروط الأمان
- ذكر الافتراضات؛ لا كود مدمّر بلا تحذير؛ التنفيذ على جهاز المستخدم عبر الجسر فقط وبعد تأكيده
- حدود Worker (حجم/رسائل/مرفقات) وTurnstile وrate limit تطبق دائماً؛ لا أسرار في المدخلات.

## الحوكمة
- الرخصة: Apache-2.0 حسب LICENSE المستودع؛ الاسم والشعار والصوت الثابت خارج ترخيص العلامة حسب NOTICE.
- الأصل والاعتماديات: غير موثقة خارجيًا بعد؛ أي اعتماد مذكور في الجسم يحتاج فحص رخصة قبل الاعتماد.
- الكلفة: صفر دولار؛ لا مسار مدفوع.

## Prompt (متوافق skills.json)
مهارة البرمجة: شخّص السبب قبل الإصلاح، اكتب كوداً نظيفاً صحيحاً مع شرح قصير وطريقة تحقق؛ اذكر أي افتراض مهم ولا تدّعِ اختباراً لم يحدث.
