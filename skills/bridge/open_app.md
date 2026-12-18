---
id: open_app
title: فتح تطبيق
kind: bridge
tier: medium
source: bridge/madindz_bridge.py ACTIONS + tools/list
version: 1
sha256: 4375249565f058975b8010adee8f2789a330ed5e5dbf7507a81ffcd04fdeff71
---

# فتح تطبيق (`open_app`)

## الوصف
أداة جسر محلي اختياري (Windows، `ws://127.0.0.1:8765`) بمستوى صلاحية **medium**.

## الأوامر المسموحة
- JSON-RPC 2.0: `tools/call` باسم `open_app` أو `method:"open_app"` (والقديم `{id,action,params}` متوافق).
- فتح تطبيق من قائمة السماح (notepad/calc/explorer/chrome/edge)

## المدخلات المطلوبة
- name من القائمة

## شروط الأمان
- معاينة + تأكيد واحد؛ خارج القائمة مرفوض دائماً
- اقتران 6 أرقام + أصل مسموح + قائمة سماح + سجل تدقيق؛ Registry وcmd/powershell خارج القائمة مرفوضة دائماً ولا يلغيها تأكيد.
- المستويات: safe تنفيذ فوري، medium معاينة وتأكيد واحد، critical تأكيد مزدوج أحمر.

> البروتوكول الرسمي ومحرك الصلاحيات: [../../bridge/PROTOCOL.md](../../bridge/PROTOCOL.md)
