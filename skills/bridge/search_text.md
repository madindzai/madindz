---
id: search_text
title: بحث نصي عميق
kind: bridge
tier: safe
source: bridge/madindz_bridge.py ACTIONS + tools/list
license: Apache-2.0
origin: existing-repository-file-external-origin-unverified
dependencies: unverified-see-body
permissions: tier-gated-local-bridge
cost: zero-dollar-policy
status: active-governance-unreviewed
version: 1
sha256: c82b8d1126b6b498729a032f44aeb7c5a957049de04469557d1ac7b9bed26f78
---

# بحث نصي عميق (`search_text`)

## الوصف
أداة جسر محلي اختياري (Windows، `ws://127.0.0.1:8765`) بمستوى صلاحية **safe**. بحث داخل محتوى ملفات workspace النصية والمستندات مع سطر السياق.

## الأوامر المسموحة
- JSON-RPC 2.0: `tools/call` باسم `search_text` أو `method:"search_text"` (والقديم `{id,action,params}` متوافق).
- بحث داخل محتوى ملفات workspace النصية والمستندات مع سطر السياق

## المدخلات المطلوبة
- query

## شروط الأمان
- قراءة فقط؛ حد 50 نتيجة و2000 ملف
- اقتران 6 أرقام + أصل مسموح + قائمة سماح + سجل تدقيق؛ Registry وcmd/powershell خارج القائمة مرفوضة دائماً ولا يلغيها تأكيد.
- المستويات: safe تنفيذ فوري، medium معاينة وتأكيد واحد، critical تأكيد مزدوج أحمر.

> البروتوكول الرسمي ومحرك الصلاحيات: [../../bridge/PROTOCOL.md](../../bridge/PROTOCOL.md)

## الحوكمة
- الرخصة: Apache-2.0 حسب LICENSE المستودع؛ الاسم والشعار والصوت الثابت خارج ترخيص العلامة حسب NOTICE.
- الأصل والاعتماديات: غير موثقة خارجيًا بعد؛ أي اعتماد مذكور في الجسم يحتاج فحص رخصة قبل الاعتماد.
- الكلفة: صفر دولار؛ لا مسار مدفوع.
