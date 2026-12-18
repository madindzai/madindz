---
id: schedule_cancel
title: إلغاء مهمة مجدولة
kind: bridge
tier: medium
source: bridge/madindz_bridge.py ACTIONS + tools/list
version: 1
sha256: d2ad9044b72a8bd2d2210dca04042b6f2fa59cb2f26d6281c289e6a2666f3fd2
---

# إلغاء مهمة مجدولة (`schedule_cancel`)

## الوصف
إلغاء مهمة بالمعرف. أداة جسر محلي اختياري (Windows، `ws://127.0.0.1:8765`) بمستوى صلاحية **medium**.

## الأوامر المسموحة
- JSON-RPC 2.0: `tools/call` باسم `schedule_cancel` أو `method:"schedule_cancel"` (والقديم `{id,action,params}` متوافق).

## المدخلات المطلوبة
- id

## شروط الأمان
- تأكيد واحد
- اقتران 6 أرقام + أصل مسموح + قائمة سماح + سجل تدقيق؛ Registry وcmd/powershell خارج القائمة مرفوضة دائماً ولا يلغيها تأكيد.
- المستويات: safe تنفيذ فوري، medium معاينة وتأكيد واحد، critical تأكيد مزدوج أحمر.

> البروتوكول الرسمي ومحرك الصلاحيات: [../../bridge/PROTOCOL.md](../../bridge/PROTOCOL.md)
