---
id: project_scaffold
title: بناء مشروع
kind: bridge
tier: medium
source: bridge/madindz_bridge.py ACTIONS + tools/list
version: 1
sha256: 25246ab14ee7947a414034efa06b52e4a260ed319fc3b6045a48638648f6fdb3
---

# بناء مشروع (`project_scaffold`)

## الوصف
أداة جسر محلي اختياري (Windows، `ws://127.0.0.1:8765`) بمستوى صلاحية **medium**. بناء مشروع كامل ملفات داخل workspace.

## الأوامر المسموحة
- JSON-RPC 2.0: `tools/call` باسم `project_scaffold` أو `method:"project_scaffold"` (والقديم `{id,action,params}` متوافق).
- بناء مشروع كامل ملفات داخل workspace

## المدخلات المطلوبة
- path + files {مسار: محتوى}

## شروط الأمان
- معاينة قائمة الملفات وتأكيد؛ حد 50 ملف/500KB؛ بلا استبدال إلا overwrite
- اقتران 6 أرقام + أصل مسموح + قائمة سماح + سجل تدقيق؛ Registry وcmd/powershell خارج القائمة مرفوضة دائماً ولا يلغيها تأكيد.
- المستويات: safe تنفيذ فوري، medium معاينة وتأكيد واحد، critical تأكيد مزدوج أحمر.

> البروتوكول الرسمي ومحرك الصلاحيات: [../../bridge/PROTOCOL.md](../../bridge/PROTOCOL.md)
