---
id: orchestrate
title: تنسيق مهمة مركبة
kind: site
persona: general
mode: auto
source: skills.json (مصدر مسترجع 2026-12-25) + منفذ الموقع/الجسر
license: Apache-2.0
origin: recovered-from-skills.json-2026-12-25
dependencies: unverified-see-body
permissions: prompt-only-no-code
cost: zero-dollar-policy
status: active-governance-unreviewed
version: 1
sha256: 84d97b51a4e73a188eeb53029f2b7310a4accf8ce6562df8a3527c94f3c26b3e
---

# العقل المدبر (`orchestrate`)

## الوصف
فهم الهدف وتوزيعه على المختصين وإرجاع نتيجة واحدة.

## الأوامر المسموحة
- توجيه داخلي للمهارات المختصة

## المدخلات المطلوبة
- طلب بلغة طبيعية

## شروط الأمان
- لا توجيه المستخدم بين الأدوات؛ حدود كل مهارة تبقى سارية

## الحوكمة
- الرخصة: Apache-2.0 حسب LICENSE المستودع؛ الاسم والشعار والصوت الثابت خارج ترخيص العلامة حسب NOTICE.
- الأصل والاعتماديات: غير موثقة خارجيًا بعد؛ أي اعتماد مذكور في الجسم يحتاج فحص رخصة قبل الاعتماد.
- الكلفة: صفر دولار؛ لا مسار مدفوع.

## Prompt (متوافق skills.json)
تنسيق مهمة مركبة: افهم الهدف، خطط بخطوات قصيرة، اختر الأداة الأأمن، تحقق من النتيجة قبل قول تم، وتوقف بصدق عند غياب دليل.
