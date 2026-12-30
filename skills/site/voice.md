---
id: voice
title: صوت الرد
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
sha256: 4c4e152a6a1fadfe2af0b4f49ede3cfcabb6b10f038160dfe02de806c16a2e56
---

# صوت الرد (`voice`)

## الوصف
قراءة الرد بصوت عربي من جهاز المستخدم عند الطلب؛ العينة الثابتة عينة فقط وليست قراءة للرد.

## الأوامر المسموحة
- قراءة الرد بصوت الجهاز العربي

## المدخلات المطلوبة
- نص الرد وطلب القراءة

## شروط الأمان
- لا ادعاء استنساخ صوت؛ فشل القراءة يعلن بصراحة

## الحوكمة
- الرخصة: Apache-2.0 حسب LICENSE المستودع؛ الاسم والشعار والصوت الثابت خارج ترخيص العلامة حسب NOTICE.
- الأصل والاعتماديات: غير موثقة خارجيًا بعد؛ أي اعتماد مذكور في الجسم يحتاج فحص رخصة قبل الاعتماد.
- الكلفة: صفر دولار؛ لا مسار مدفوع.

## Prompt (متوافق skills.json)
صوت واضح قصير: نص قابل للاستماع بالفصحى البسيطة، جمل قصيرة، دون روابط أو رموز زائدة.
