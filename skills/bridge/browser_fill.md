---
id: browser_fill
title: ملء استمارة CDP
kind: bridge
tier: medium
source: bridge/madindz_bridge.py ACTIONS + tools/list
version: 1
sha256: 1589a8ddf21e0563bc2ea1738127e10daf82ca342bddc8915ecf05acaee2513b
---

# ملء استمارة CDP (`browser_fill`)

## الوصف
أداة جسر محلي اختياري (Windows، `ws://127.0.0.1:8765`) بمستوى صلاحية **medium**. ملء خانات استمارة إدارية في المتصفح المحلي.

## الأوامر المسموحة
- JSON-RPC 2.0: `tools/call` باسم `browser_fill` أو `method:"browser_fill"` (والقديم `{id,action,params}` متوافق).
- ملء خانات استمارة إدارية في المتصفح المحلي

## المدخلات المطلوبة
- fields [{index|selector, value}] حد 20

## شروط الأمان
- معاينة بالخانات (الأسرار مقنّعة) وتأكيد واحد؛ بلا إرسال تلقائي أبداً
- اقتران 6 أرقام + أصل مسموح + قائمة سماح + سجل تدقيق؛ Registry وcmd/powershell خارج القائمة مرفوضة دائماً ولا يلغيها تأكيد.
- المستويات: safe تنفيذ فوري، medium معاينة وتأكيد واحد، critical تأكيد مزدوج أحمر.

> البروتوكول الرسمي ومحرك الصلاحيات: [../../bridge/PROTOCOL.md](../../bridge/PROTOCOL.md)
