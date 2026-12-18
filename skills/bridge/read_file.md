---
id: read_file
title: قراءة ملف عميقة
kind: bridge
tier: safe
source: bridge/madindz_bridge.py ACTIONS + tools/list
version: 1
sha256: b4f769b8bd8cbfc36455f86ede8a688520662871275d3aa512d648d41fdb2d4e
---

# قراءة ملف عميقة (`read_file`)

## الوصف
أداة جسر محلي اختياري (Windows، `ws://127.0.0.1:8765`) بمستوى صلاحية **safe**. قراءة نص/Word/Excel/PDF داخل workspace (workspaceOnly) واستخراج نصها.

## الأوامر المسموحة
- JSON-RPC 2.0: `tools/call` باسم `read_file` أو `method:"read_file"` (والقديم `{id,action,params}` متوافق).
- قراءة نص/Word/Excel/PDF داخل workspace (workspaceOnly) واستخراج نصها

## المدخلات المطلوبة
- path داخل workspace

## شروط الأمان
- قراءة فقط؛ حد 5MB؛ مسار خارج workspace مرفوض
- اقتران 6 أرقام + أصل مسموح + قائمة سماح + سجل تدقيق؛ Registry وcmd/powershell خارج القائمة مرفوضة دائماً ولا يلغيها تأكيد.
- المستويات: safe تنفيذ فوري، medium معاينة وتأكيد واحد، critical تأكيد مزدوج أحمر.

> البروتوكول الرسمي ومحرك الصلاحيات: [../../bridge/PROTOCOL.md](../../bridge/PROTOCOL.md)
