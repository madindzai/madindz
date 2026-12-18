---
id: schedule_log
title: سجل الجدولة
kind: bridge
tier: safe
source: bridge/madindz_bridge.py ACTIONS + tools/list
version: 1
sha256: 5026240cb571cb20920986b8084d404e0e0ac840f0246c0348d073fb1dcee9a2
---

# سجل الجدولة (`schedule_log`)

## الوصف
آخر أحداث الجدولة: نجاح/تخطي بلا تأكيد/إشعار/فشل. أداة جسر محلي اختياري (Windows، `ws://127.0.0.1:8765`) بمستوى صلاحية **safe**.

## الأوامر المسموحة
- JSON-RPC 2.0: `tools/call` باسم `schedule_log` أو `method:"schedule_log"` (والقديم `{id,action,params}` متوافق).

## المدخلات المطلوبة
- limit 1..100

## شروط الأمان
- قراءة فقط؛ بلا أسرار
- اقتران 6 أرقام + أصل مسموح + قائمة سماح + سجل تدقيق؛ Registry وcmd/powershell خارج القائمة مرفوضة دائماً ولا يلغيها تأكيد.
- المستويات: safe تنفيذ فوري، medium معاينة وتأكيد واحد، critical تأكيد مزدوج أحمر.

> البروتوكول الرسمي ومحرك الصلاحيات: [../../bridge/PROTOCOL.md](../../bridge/PROTOCOL.md)
