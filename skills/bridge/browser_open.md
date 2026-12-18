---
id: browser_open
title: فتح متصفح CDP
kind: bridge
tier: medium
source: bridge/madindz_bridge.py ACTIONS + tools/list
version: 1
sha256: 7f2831d1568f6294987cf3e9c56575600ca62d5f88a2a89f5cdd1dbb05799ce6
---

# فتح متصفح CDP (`browser_open`)

## الوصف
أداة جسر محلي اختياري (Windows، `ws://127.0.0.1:8765`) بمستوى صلاحية **medium**. فتح موقع في Chrome/Edge محلي عبر CDP مباشر (أخف من Playwright) وإرجاع snapshot مرقم.

## الأوامر المسموحة
- JSON-RPC 2.0: `tools/call` باسم `browser_open` أو `method:"browser_open"` (والقديم `{id,action,params}` متوافق).
- فتح موقع في Chrome/Edge محلي عبر CDP مباشر (أخف من Playwright) وإرجاع snapshot مرقم

## المدخلات المطلوبة
- url http/https (+headless اختياري)

## شروط الأمان
- ملف متصفح مخصص browser-profile؛ منفذ 9223 على 127.0.0.1 فقط؛ تأكيد قبل الفتح
- اقتران 6 أرقام + أصل مسموح + قائمة سماح + سجل تدقيق؛ Registry وcmd/powershell خارج القائمة مرفوضة دائماً ولا يلغيها تأكيد.
- المستويات: safe تنفيذ فوري، medium معاينة وتأكيد واحد، critical تأكيد مزدوج أحمر.

> البروتوكول الرسمي ومحرك الصلاحيات: [../../bridge/PROTOCOL.md](../../bridge/PROTOCOL.md)
