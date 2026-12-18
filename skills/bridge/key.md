---
id: key
title: مفتاح
kind: bridge
tier: medium
source: bridge/madindz_bridge.py ACTIONS + tools/list
version: 1
sha256: 916c3a94939ed60cad4ce2ad5dd0ecb1c20ceef9a80e219e4b2f8d686f8a7df6
---

# مفتاح (`key`)

## الوصف
أداة جسر محلي اختياري (Windows، `ws://127.0.0.1:8765`) بمستوى صلاحية **medium**.

## الأوامر المسموحة
- JSON-RPC 2.0: `tools/call` باسم `key` أو `method:"key"` (والقديم `{id,action,params}` متوافق).
- ضغط مفتاح/اختصار من قائمة السماح

## المدخلات المطلوبة
- keys من القائمة

## شروط الأمان
- معاينة + تأكيد واحد؛ خارج القائمة مرفوض
- اقتران 6 أرقام + أصل مسموح + قائمة سماح + سجل تدقيق؛ Registry وcmd/powershell خارج القائمة مرفوضة دائماً ولا يلغيها تأكيد.
- المستويات: safe تنفيذ فوري، medium معاينة وتأكيد واحد، critical تأكيد مزدوج أحمر.

> البروتوكول الرسمي ومحرك الصلاحيات: [../../bridge/PROTOCOL.md](../../bridge/PROTOCOL.md)
