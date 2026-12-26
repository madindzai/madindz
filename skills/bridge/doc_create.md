---
id: doc_create
title: إنشاء مستند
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
sha256: 1b5ca6be8f346caa3725b402c68ada903f0b4efc3bc6f58a2457049d736afa4f
---

# إنشاء مستند (`doc_create`)

## الوصف
أداة جسر محلي اختياري (Windows، `ws://127.0.0.1:8765`) بمستوى صلاحية **medium**. إنشاء Word/Excel/PDF بـstdlib داخل workspace.

## الأوامر المسموحة
- JSON-RPC 2.0: `tools/call` باسم `doc_create` أو `method:"doc_create"` (والقديم `{id,action,params}` متوافق).
- إنشاء Word/Excel/PDF بـstdlib داخل workspace

## المدخلات المطلوبة
- path (.docx/.xlsx/.pdf) + content أو rows

## شروط الأمان
- معاينة وتأكيد؛ بلا استبدال إلا overwrite صريح؛ PDF بلا خط عربي (تحذير صريح)
- اقتران 6 أرقام + أصل مسموح + قائمة سماح + سجل تدقيق؛ Registry وcmd/powershell خارج القائمة مرفوضة دائماً ولا يلغيها تأكيد.
- المستويات: safe تنفيذ فوري، medium معاينة وتأكيد واحد، critical تأكيد مزدوج أحمر.

> البروتوكول الرسمي ومحرك الصلاحيات: [../../bridge/PROTOCOL.md](../../bridge/PROTOCOL.md)

## الحوكمة
- الرخصة: Apache-2.0 حسب LICENSE المستودع؛ الاسم والشعار والصوت الثابت خارج ترخيص العلامة حسب NOTICE.
- الأصل والاعتماديات: غير موثقة خارجيًا بعد؛ أي اعتماد مذكور في الجسم يحتاج فحص رخصة قبل الاعتماد.
- الكلفة: صفر دولار؛ لا مسار مدفوع.
