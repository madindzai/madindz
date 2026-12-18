---
id: template
title: قالب صيانة
kind: bridge
tier: medium
source: bridge/madindz_bridge.py ACTIONS + tools/list
version: 1
sha256: ddbef49fac01d0ada17c313a764e338b368d28e97db10eea47b87509eb97afd4
---

# قالب صيانة (`template`)

## الوصف
أداة جسر محلي اختياري (Windows، `ws://127.0.0.1:8765`) بمستوى صلاحية **medium**.

## الأوامر المسموحة
- JSON-RPC 2.0: `tools/call` باسم `template` أو `method:"template"` (والقديم `{id,action,params}` متوافق).
- تنفيذ قالب صيانة مسموح بالاسم

## المدخلات المطلوبة
- template/id + بارامترات القالب

## شروط الأمان
- يُحوَّل للقالب المحدد ويخضع لمستواه وتحققه؛ قالب غير مسموح مرفوض
- اقتران 6 أرقام + أصل مسموح + قائمة سماح + سجل تدقيق؛ Registry وcmd/powershell خارج القائمة مرفوضة دائماً ولا يلغيها تأكيد.
- المستويات: safe تنفيذ فوري، medium معاينة وتأكيد واحد، critical تأكيد مزدوج أحمر.

> البروتوكول الرسمي ومحرك الصلاحيات: [../../bridge/PROTOCOL.md](../../bridge/PROTOCOL.md)
