---
id: open_url
title: فتح رابط
kind: bridge
tier: medium
source: bridge/madindz_bridge.py ACTIONS + tools/list
version: 1
sha256: 6c60cc96d369cad49a9d69a9853dbb7daf09cb2cbac221cab1928e82e8b108a9
---

# فتح رابط (`open_url`)

## الوصف
أداة جسر محلي اختياري (Windows، `ws://127.0.0.1:8765`) بمستوى صلاحية **medium**.

## الأوامر المسموحة
- JSON-RPC 2.0: `tools/call` باسم `open_url` أو `method:"open_url"` (والقديم `{id,action,params}` متوافق).
- فتح رابط http/https في المتصفح الافتراضي

## المدخلات المطلوبة
- url صالح

## شروط الأمان
- معاينة + تأكيد واحد؛ روابط http/https فقط
- اقتران 6 أرقام + أصل مسموح + قائمة سماح + سجل تدقيق؛ Registry وcmd/powershell خارج القائمة مرفوضة دائماً ولا يلغيها تأكيد.
- المستويات: safe تنفيذ فوري، medium معاينة وتأكيد واحد، critical تأكيد مزدوج أحمر.

> البروتوكول الرسمي ومحرك الصلاحيات: [../../bridge/PROTOCOL.md](../../bridge/PROTOCOL.md)
