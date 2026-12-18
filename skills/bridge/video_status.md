---
id: video_status
title: حالة المونتاج الآلي
kind: bridge
tier: safe
source: bridge/madindz_bridge.py ACTIONS + tools/list
version: 1
sha256: acb7e8ba739066c3491587d093aad758c415048c6f500123e553b66d7489f4a5
---

# حالة المونتاج الآلي (`video_status`)

## الوصف
أداة جسر محلي اختياري (Windows، `ws://127.0.0.1:8765`) بمستوى صلاحية **safe**. فحص FFmpeg والمجلدات وعدد الفيديوهات الخام والستايل المحفوظ.

## الأوامر المسموحة
- JSON-RPC 2.0: `tools/call` باسم `video_status` أو `method:"video_status"` (والقديم `{id,action,params}` متوافق).

## المدخلات المطلوبة
- base اختياري داخل المجلد الرئيسي

## شروط الأمان
- قراءة فقط، تنفيذ فوري؛ آه = نفّذ، لا = وقّف.
- اقتران 6 أرقام + أصل مسموح + قائمة سماح + سجل تدقيق؛ Registry وcmd/powershell خارج القائمة مرفوضة دائماً ولا يلغيها تأكيد.
- المستويات: safe تنفيذ فوري، medium معاينة وتأكيد واحد، critical تأكيد مزدوج أحمر.
- الفيديو لا يغادر الجهاز؛ مجلد العمل داخل المجلد الرئيسي فقط.

> البروتوكول الرسمي ومحرك الصلاحيات: [../../bridge/PROTOCOL.md](../../bridge/PROTOCOL.md)
