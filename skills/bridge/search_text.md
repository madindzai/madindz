---
id: search_text
title: بحث نصي عميق
kind: bridge
tier: safe
source: bridge/madindz_bridge.py ACTIONS + tools/list
version: 1
sha256: 7a4752a40a3482340b4f8b6da7e4286dcd6049c890fb085ef1566f7f15769039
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
