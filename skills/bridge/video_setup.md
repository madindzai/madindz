---
id: video_setup
title: تجهيز المونتاج (مرة واحدة)
kind: bridge
tier: medium
source: bridge/madindz_bridge.py ACTIONS + tools/list
version: 1
sha256: f93b689568242aaf7f916fd70cdc1b7da2f04410d77be8689ca29e10a19e2199
---

# تجهيز المونتاج (مرة واحدة) (`video_setup`)

## الوصف
أداة جسر محلي اختياري (Windows، `ws://127.0.0.1:8765`) بمستوى صلاحية **medium**. فحص FFmpeg وصنع ~/MADINDZ/Footage Raw وOutput؛ الناقص يُبلَّغ بسؤال آه/لا بلا تثبيت.

## الأوامر المسموحة
- JSON-RPC 2.0: `tools/call` باسم `video_setup` أو `method:"video_setup"` (والقديم `{id,action,params}` متوافق).

## المدخلات المطلوبة
- base اختياري

## شروط الأمان
- معاينة وتأكيد واحد؛ آه = نفّذ، لا = وقّف.
- اقتران 6 أرقام + أصل مسموح + قائمة سماح + سجل تدقيق؛ Registry وcmd/powershell خارج القائمة مرفوضة دائماً ولا يلغيها تأكيد.
- المستويات: safe تنفيذ فوري، medium معاينة وتأكيد واحد، critical تأكيد مزدوج أحمر.
- الفيديو لا يغادر الجهاز؛ مجلد العمل داخل المجلد الرئيسي فقط.

> البروتوكول الرسمي ومحرك الصلاحيات: [../../bridge/PROTOCOL.md](../../bridge/PROTOCOL.md)
