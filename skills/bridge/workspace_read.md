---
id: workspace_read
title: قراءة ملف عمل
kind: bridge
tier: safe
source: bridge/madindz_bridge.py ACTIONS + tools/list
version: 1
sha256: cc4b93e11b7b52a641d5c4a8af5d2b9eca4fa7133d7460aa0a48a959734f43d2
---

# قراءة ملف عمل (`workspace_read`)

## الوصف
أداة جسر محلي اختياري (Windows، `ws://127.0.0.1:8765`) بمستوى صلاحية **safe**.

## الأوامر المسموحة
- JSON-RPC 2.0: `tools/call` باسم `workspace_read` أو `method:"workspace_read"` (والقديم `{id,action,params}` متوافق).
- قراءة ملف من workspace

## المدخلات المطلوبة
- path نسبي

## شروط الأمان
- داخل workspace فقط؛ traversal مرفوض
- اقتران 6 أرقام + أصل مسموح + قائمة سماح + سجل تدقيق؛ Registry وcmd/powershell خارج القائمة مرفوضة دائماً ولا يلغيها تأكيد.
- المستويات: safe تنفيذ فوري، medium معاينة وتأكيد واحد، critical تأكيد مزدوج أحمر.

> البروتوكول الرسمي ومحرك الصلاحيات: [../../bridge/PROTOCOL.md](../../bridge/PROTOCOL.md)
