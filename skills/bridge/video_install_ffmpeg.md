---
id: video_install_ffmpeg
title: تثبيت FFmpeg
kind: bridge
tier: critical
source: bridge/madindz_bridge.py ACTIONS + tools/list
version: 1
sha256: d1cf14033063ef9820b1e6ec0576c07e40945a6281ce6eef2c04d7bd6705e877
---

# تثبيت FFmpeg (`video_install_ffmpeg`)

## الوصف
أداة جسر محلي اختياري (Windows، `ws://127.0.0.1:8765`) بمستوى صلاحية **critical**. التثبيت الوحيد المسموح: winget Gyan.FFmpeg على ويندوز بعد آه/لا مزدوج؛ بلا تثبيت صامت أبداً.

## الأوامر المسموحة
- JSON-RPC 2.0: `tools/call` باسم `video_install_ffmpeg` أو `method:"video_install_ffmpeg"` (والقديم `{id,action,params}` متوافق).

## المدخلات المطلوبة
- لا شيء

## شروط الأمان
- تأكيد مزدوج أحمر صريح؛ آه = نفّذ، لا = وقّف.
- اقتران 6 أرقام + أصل مسموح + قائمة سماح + سجل تدقيق؛ Registry وcmd/powershell خارج القائمة مرفوضة دائماً ولا يلغيها تأكيد.
- المستويات: safe تنفيذ فوري، medium معاينة وتأكيد واحد، critical تأكيد مزدوج أحمر.
- الفيديو لا يغادر الجهاز؛ مجلد العمل داخل المجلد الرئيسي فقط.

> البروتوكول الرسمي ومحرك الصلاحيات: [../../bridge/PROTOCOL.md](../../bridge/PROTOCOL.md)
