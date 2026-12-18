---
id: type
title: كتابة نص
kind: bridge
tier: medium
source: bridge/madindz_bridge.py ACTIONS + tools/list
version: 1
sha256: f390d7f8afd0dbc975a950b8d2b4cf1bece739784207d7bc8f632b7abb390815
---

# كتابة نص (`type`)

## الوصف
أداة جسر محلي اختياري (Windows، `ws://127.0.0.1:8765`) بمستوى صلاحية **medium**.

## الأوامر المسموحة
- JSON-RPC 2.0: `tools/call` باسم `type` أو `method:"type"` (والقديم `{id,action,params}` متوافق).
- كتابة نص (عربي عبر الحافظة)

## المدخلات المطلوبة
- text غير فارغ

## شروط الأمان
- معاينة + تأكيد واحد
- اقتران 6 أرقام + أصل مسموح + قائمة سماح + سجل تدقيق؛ Registry وcmd/powershell خارج القائمة مرفوضة دائماً ولا يلغيها تأكيد.
- المستويات: safe تنفيذ فوري، medium معاينة وتأكيد واحد، critical تأكيد مزدوج أحمر.

> البروتوكول الرسمي ومحرك الصلاحيات: [../../bridge/PROTOCOL.md](../../bridge/PROTOCOL.md)
