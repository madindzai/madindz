---
id: doc_edit
title: تعديل مستند
kind: bridge
tier: medium
source: bridge/madindz_bridge.py ACTIONS + tools/list
version: 1
sha256: a2465030accc9b31bcd7a39d78c35cc620e621c6f4191f31cd19fbf14cc2d713
---

# تعديل مستند (`doc_edit`)

## الوصف
أداة جسر محلي اختياري (Windows، `ws://127.0.0.1:8765`) بمستوى صلاحية **medium**. تعديل Word (استبدال/إضافة) وExcel (خلية) وPDF (صفحة بـpypdf اختياري).

## الأوامر المسموحة
- JSON-RPC 2.0: `tools/call` باسم `doc_edit` أو `method:"doc_edit"` (والقديم `{id,action,params}` متوافق).
- تعديل Word (استبدال/إضافة) وExcel (خلية) وPDF (صفحة بـpypdf اختياري)

## المدخلات المطلوبة
- path + old/new أو append أو cell/value

## شروط الأمان
- معاينة وتأكيد؛ نسخة مؤقتة ثم استبدال ذري
- اقتران 6 أرقام + أصل مسموح + قائمة سماح + سجل تدقيق؛ Registry وcmd/powershell خارج القائمة مرفوضة دائماً ولا يلغيها تأكيد.
- المستويات: safe تنفيذ فوري، medium معاينة وتأكيد واحد، critical تأكيد مزدوج أحمر.

> البروتوكول الرسمي ومحرك الصلاحيات: [../../bridge/PROTOCOL.md](../../bridge/PROTOCOL.md)
