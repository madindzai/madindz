---
id: doc_edit
title: تعديل مستند
kind: bridge
tier: medium
source: bridge/madindz_bridge.py ACTIONS + tools/list
license: Apache-2.0
origin: existing-repository-file-external-origin-unverified
dependencies: unverified-see-body
permissions: tier-gated-local-bridge
cost: zero-dollar-policy
status: active-governance-unreviewed
version: 1
sha256: 58b05b366e24f881b607ab97959786e611e6c804b052481f7adb70b078e57731
---

# تعديل مستند (`doc_edit`)

## الوصف
أداة جسر محلي اختياري (Windows، `ws://127.0.0.1:8765`) بمستوى صلاحية **medium**. تعديل Word (استبدال/إضافة) وExcel (خلية) وPDF (صفحة بـpypdf اختياري).

## الأوامر المسموحة
- JSON-RPC 2.0: `tools/call` باسم `doc_edit` أو `method:"doc_edit"` (والقديم `{id,action,params}` متوافق).
- تعديل Word (استبدال/إضافة) وExcel (خلية) وPDF (صفحة بـpypdf اختياري)

## المدخلات المطلوبة
- path + old/new أو append أو cell/value

## شروط الأمان
- معاينة وتأكيد؛ نسخة مؤقتة ثم استبدال ذري
- اقتران 6 أرقام + أصل مسموح + قائمة سماح + سجل تدقيق؛ Registry وcmd/powershell خارج القائمة مرفوضة دائماً ولا يلغيها تأكيد.
- المستويات: safe تنفيذ فوري، medium معاينة وتأكيد واحد، critical تأكيد مزدوج أحمر.

> البروتوكول الرسمي ومحرك الصلاحيات: [../../bridge/PROTOCOL.md](../../bridge/PROTOCOL.md)

## الحوكمة
- الرخصة: Apache-2.0 حسب LICENSE المستودع؛ الاسم والشعار والصوت الثابت خارج ترخيص العلامة حسب NOTICE.
- الأصل والاعتماديات: غير موثقة خارجيًا بعد؛ أي اعتماد مذكور في الجسم يحتاج فحص رخصة قبل الاعتماد.
- الكلفة: صفر دولار؛ لا مسار مدفوع.
