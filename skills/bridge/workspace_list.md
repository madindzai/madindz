---
id: workspace_list
title: قائمة مجلد العمل
kind: bridge
tier: safe
source: bridge/madindz_bridge.py ACTIONS + tools/list
version: 1
sha256: 750ba121fa0cdd3b7907fc04061b0dd8364547b5763b329929871aa62027a931
---

# قائمة مجلد العمل (`workspace_list`)

## الوصف
أداة جسر محلي اختياري (Windows، `ws://127.0.0.1:8765`) بمستوى صلاحية **safe**.

## الأوامر المسموحة
- JSON-RPC 2.0: `tools/call` باسم `workspace_list` أو `method:"workspace_list"` (والقديم `{id,action,params}` متوافق).
- سرد ملفات ~/MADINDZ-Workspace

## المدخلات المطلوبة
- مسار نسبي اختياري

## شروط الأمان
- داخل workspace فقط؛ traversal مرفوض
- اقتران 6 أرقام + أصل مسموح + قائمة سماح + سجل تدقيق؛ Registry وcmd/powershell خارج القائمة مرفوضة دائماً ولا يلغيها تأكيد.
- المستويات: safe تنفيذ فوري، medium معاينة وتأكيد واحد، critical تأكيد مزدوج أحمر.

> البروتوكول الرسمي ومحرك الصلاحيات: [../../bridge/PROTOCOL.md](../../bridge/PROTOCOL.md)
