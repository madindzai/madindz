---
id: write_file
title: إنشاء ملف عمل
kind: bridge
tier: medium
source: bridge/madindz_bridge.py ACTIONS + tools/list
version: 1
sha256: d14a95d0447b9f48204fb138bcf25e445a339e49f199258fbbb32a3e5c84f09a
---

# إنشاء ملف عمل (`write_file`)

## الوصف
أداة جسر محلي اختياري (Windows، `ws://127.0.0.1:8765`) بمستوى صلاحية **medium**.

## الأوامر المسموحة
- JSON-RPC 2.0: `tools/call` باسم `write_file` أو `method:"write_file"` (والقديم `{id,action,params}` متوافق).
- إنشاء/كتابة ملف داخل workspace

## المدخلات المطلوبة
- path + content

## شروط الأمان
- معاينة diff + تأكيد واحد؛ داخل workspace فقط
- اقتران 6 أرقام + أصل مسموح + قائمة سماح + سجل تدقيق؛ Registry وcmd/powershell خارج القائمة مرفوضة دائماً ولا يلغيها تأكيد.
- المستويات: safe تنفيذ فوري، medium معاينة وتأكيد واحد، critical تأكيد مزدوج أحمر.

> البروتوكول الرسمي ومحرك الصلاحيات: [../../bridge/PROTOCOL.md](../../bridge/PROTOCOL.md)
