---
id: delete_file
title: حذف ملف عمل
kind: bridge
tier: critical
source: bridge/madindz_bridge.py ACTIONS + tools/list
version: 1
sha256: f200cabf350613f4b673768fe8864d95b01d02228dd5c42f22e6a3e5a86fb5be
---

# حذف ملف عمل (`delete_file`)

## الوصف
أداة جسر محلي اختياري (Windows، `ws://127.0.0.1:8765`) بمستوى صلاحية **critical**.

## الأوامر المسموحة
- JSON-RPC 2.0: `tools/call` باسم `delete_file` أو `method:"delete_file"` (والقديم `{id,action,params}` متوافق).
- حذف نهائي لملف داخل workspace

## المدخلات المطلوبة
- path نسبي

## شروط الأمان
- تأكيد مزدوج صريح بنافذة حمراء والأمر ظاهر؛ داخل workspace فقط
- اقتران 6 أرقام + أصل مسموح + قائمة سماح + سجل تدقيق؛ Registry وcmd/powershell خارج القائمة مرفوضة دائماً ولا يلغيها تأكيد.
- المستويات: safe تنفيذ فوري، medium معاينة وتأكيد واحد، critical تأكيد مزدوج أحمر.

> البروتوكول الرسمي ومحرك الصلاحيات: [../../bridge/PROTOCOL.md](../../bridge/PROTOCOL.md)
