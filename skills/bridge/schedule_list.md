---
id: schedule_list
title: قائمة المهام المجدولة
kind: bridge
tier: safe
source: bridge/madindz_bridge.py ACTIONS + tools/list
version: 1
sha256: d52830f116f8c01f82f67dc3dfc96856b9cb59fcf6dcc2a7ab0b1d3ec6a998b1
---

# قائمة المهام المجدولة (`schedule_list`)

## الوصف
سرد المهام وحالتها وموعدها الجاي. أداة جسر محلي اختياري (Windows، `ws://127.0.0.1:8765`) بمستوى صلاحية **safe**.

## الأوامر المسموحة
- JSON-RPC 2.0: `tools/call` باسم `schedule_list` أو `method:"schedule_list"` (والقديم `{id,action,params}` متوافق).

## المدخلات المطلوبة
- لا مدخلات

## شروط الأمان
- قراءة فقط؛ webhook لا يظهر كاملاً
- اقتران 6 أرقام + أصل مسموح + قائمة سماح + سجل تدقيق؛ Registry وcmd/powershell خارج القائمة مرفوضة دائماً ولا يلغيها تأكيد.
- المستويات: safe تنفيذ فوري، medium معاينة وتأكيد واحد، critical تأكيد مزدوج أحمر.

> البروتوكول الرسمي ومحرك الصلاحيات: [../../bridge/PROTOCOL.md](../../bridge/PROTOCOL.md)
