---
id: doc_create
title: إنشاء مستند
kind: bridge
tier: medium
source: bridge/madindz_bridge.py ACTIONS + tools/list
version: 1
sha256: bf00410be8b577f3c64281846d5d0dc71a2fbb08941173674e12f6812fc04e7e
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
