---
id: toolconnect
title: ربط أداة موثوقة
kind: site
persona: general
mode: human
source: _worker.js SKILLS toolconnect + tools/tool_connect.py
license: Apache-2.0
origin: existing-repository-file-external-origin-unverified
dependencies: unverified-see-body
permissions: prompt-only-no-code
cost: zero-dollar-policy
status: active-governance-unreviewed
version: 1
sha256: 3f5b400be9993b662e166bc8da6608fe1047aa661bde0a53e79f30e9ffb494c8
---

# ربط أداة موثوقة (`toolconnect`)

## الوصف
إطار دائم لربط أي أداة موثوقة غير متوفرة: اكتشاف رسمي، فحص ترخيص وأمان، تأكيد آه/لا، أسرار آمنة، مهارة وكبسولة، عزل وحدود.

## الأوامر المسموحة
- «اربط أداة» / «اربط خدمة API» / «tool connect»

## المدخلات المطلوبة
- المهمة الناقصة، أو اسم/رابط الأداة المرشحة

## شروط الأمان
- مصدر HTTPS رسمي وترخيص معروف وكلفة معلنة؛ shell وحذف وكوكيز ودفع ممنوعة
- لا ربط ولا مفتاح بلا تأكيد صريح، والمفتاح في Worker Secrets بيد المالك فقط
- بيانات خاصة لا تخرج، وتنفيذ معزول host واحد بحدود معدل ومهلة وحجم

## الحوكمة
- الرخصة: Apache-2.0 حسب LICENSE المستودع؛ الاسم والشعار والصوت الثابت خارج ترخيص العلامة حسب NOTICE.
- الأصل والاعتماديات: غير موثقة خارجيًا بعد؛ أي اعتماد مذكور في الجسم يحتاج فحص رخصة قبل الاعتماد.
- الكلفة: صفر دولار؛ لا مسار مدفوع.

## Prompt (متوافق skills.json)
ربط أداة موثوقة غير متوفرة: اكتشف مرشحين من مصدر رسمي HTTPS وقارن الترخيص والكلفة والصلاحيات وخروج البيانات، واعرض حكماً وسبباً بالدارجة. لا ربط ولا تثبيت ولا مفتاح بلا تأكيد صريح آه/لا، والأسرار في Worker Secrets بيد المالك فقط، والبيانات الخاصة لا تخرج، والتنفيذ معزول host واحد بحدود معدل ومهلة وحجم وبلا shell. حوّل المعتمد إلى مهارة مبصومة وكبسولة .mdz بتأكيد دائم.
