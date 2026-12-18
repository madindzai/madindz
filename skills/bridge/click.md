---
id: click
title: نقر
kind: bridge
tier: medium
source: bridge/madindz_bridge.py ACTIONS + tools/list
version: 1
sha256: 0c4c7933238e743cabb6b30d0c69d8c8f107acb6a4929c0feb9001b87aae5cd6
---

# نقر (`click`)

## الوصف
أداة جسر محلي اختياري (Windows، `ws://127.0.0.1:8765`) بمستوى صلاحية **medium**.

## الأوامر المسموحة
- JSON-RPC 2.0: `tools/call` باسم `click` أو `method:"click"` (والقديم `{id,action,params}` متوافق).
- نقر بإحداثيات على الشاشة

## المدخلات المطلوبة
- x, y ضمن 0..10000

## شروط الأمان
- معاينة + تأكيد واحد؛ لقطة تحقق بعدها
- اقتران 6 أرقام + أصل مسموح + قائمة سماح + سجل تدقيق؛ Registry وcmd/powershell خارج القائمة مرفوضة دائماً ولا يلغيها تأكيد.
- المستويات: safe تنفيذ فوري، medium معاينة وتأكيد واحد، critical تأكيد مزدوج أحمر.

> البروتوكول الرسمي ومحرك الصلاحيات: [../../bridge/PROTOCOL.md](../../bridge/PROTOCOL.md)
