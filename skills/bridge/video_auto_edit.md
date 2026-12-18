---
id: video_auto_edit
title: المونتاج الآلي
kind: bridge
tier: medium
source: bridge/madindz_bridge.py ACTIONS + tools/list
version: 1
sha256: 830b5d49d8542b773c6d8c3e8a8f3964fb2e22c1191084342bce30794c16cd56
---

# المونتاج الآلي (`video_auto_edit`)

## الوصف
أداة جسر محلي اختياري (Windows، `ws://127.0.0.1:8765`) بمستوى صلاحية **medium**. قص السكوت حسب الإيقاع + 9:16 1080x1920 + ترجمة دارجة محروقة بعد الدمج من .srt جانبي (يُعاد توقيته على خط القص فتبقى متزامنة) أو caption_text لفيديو واحد أو caption_texts لكل ملف، النتيجة في Output باسم فريد لا يعوّض تعديلاً سابقاً والأصلي لا يُمس.

## الأوامر المسموحة
- JSON-RPC 2.0: `tools/call` باسم `video_auto_edit` أو `method:"video_auto_edit"` (والقديم `{id,action,params}` متوافق).

## المدخلات المطلوبة
- caption_text اختياري (فيديو واحد)، caption_texts اختياري {اسم الملف: نص}، base اختياري

## شروط الأمان
- معاينة وتأكيد واحد؛ آه = نفّذ، لا = وقّف.
- اقتران 6 أرقام + أصل مسموح + قائمة سماح + سجل تدقيق؛ Registry وcmd/powershell خارج القائمة مرفوضة دائماً ولا يلغيها تأكيد.
- المستويات: safe تنفيذ فوري، medium معاينة وتأكيد واحد، critical تأكيد مزدوج أحمر.
- الفيديو لا يغادر الجهاز؛ مجلد العمل داخل المجلد الرئيسي فقط.

> البروتوكول الرسمي ومحرك الصلاحيات: [../../bridge/PROTOCOL.md](../../bridge/PROTOCOL.md)
