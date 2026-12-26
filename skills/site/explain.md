---
id: explain
title: شرح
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
sha256: 25424d0133ba747c1ed8e1a1c6800814451e87e91bedeecaf8040cc06a651963
---

# شرح (`explain`)

## الوصف
مهارة الشرح — مهارة موقع مخفية تُوجَّه بالنية، بلا زر ظاهر.

## الأوامر المسموحة
- شرح مبسط خطوة بخطوة + مثال
- التوجيه تلقائي من نية الطلب؛ مهارة غير معروفة تسقط إلى `chat`.

## المدخلات المطلوبة
- المفهوم أو النص المراد شرحه

## شروط الأمان
- تبسيط بلا تشويه؛ ذكر الشك عند عدم التأكد
- حدود Worker (حجم/رسائل/مرفقات) وTurnstile وrate limit تطبق دائماً؛ لا أسرار في المدخلات.

## الحوكمة
- الرخصة: Apache-2.0 حسب LICENSE المستودع؛ الاسم والشعار والصوت الثابت خارج ترخيص العلامة حسب NOTICE.
- الأصل والاعتماديات: غير موثقة خارجيًا بعد؛ أي اعتماد مذكور في الجسم يحتاج فحص رخصة قبل الاعتماد.
- الكلفة: صفر دولار؛ لا مسار مدفوع.

## Prompt (متوافق skills.json)
مهارة الشرح: اشرح ببساطة خطوة بخطوة مع مثال قريب من الحياة اليومية، ثم خلاصة في سطر؛ لا تكرر الفكرة بصيغ مختلفة.
