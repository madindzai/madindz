---
id: edit_file
title: تعديل ملف عمل
kind: bridge
tier: medium
source: bridge/madindz_bridge.py ACTIONS + tools/list
version: 1
sha256: df2808341229b996f433029b23aeb85d505d1040aa291808c1a6d263ff0b6561
---

# تعديل ملف عمل (`edit_file`)

## الوصف
أداة جسر محلي اختياري (Windows، `ws://127.0.0.1:8765`) بمستوى صلاحية **medium**.

## الأوامر المسموحة
- JSON-RPC 2.0: `tools/call` باسم `edit_file` أو `method:"edit_file"` (والقديم `{id,action,params}` متوافق).
- تعديل ملف داخل workspace

## المدخلات المطلوبة
- path + التعديل

## شروط الأمان
- معاينة diff + تأكيد واحد؛ داخل workspace فقط
- اقتران 6 أرقام + أصل مسموح + قائمة سماح + سجل تدقيق؛ Registry وcmd/powershell خارج القائمة مرفوضة دائماً ولا يلغيها تأكيد.
- المستويات: safe تنفيذ فوري، medium معاينة وتأكيد واحد، critical تأكيد مزدوج أحمر.

> البروتوكول الرسمي ومحرك الصلاحيات: [../../bridge/PROTOCOL.md](../../bridge/PROTOCOL.md)
