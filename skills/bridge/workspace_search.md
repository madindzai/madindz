---
id: workspace_search
title: بحث في مجلد العمل
kind: bridge
tier: safe
source: bridge/madindz_bridge.py ACTIONS + tools/list
version: 1
sha256: c489575c411acdd9afe6f0cebaf2fd91d38cf3f3f8962a50a74a17821241903d
---

# بحث في مجلد العمل (`workspace_search`)

## الوصف
أداة جسر محلي اختياري (Windows، `ws://127.0.0.1:8765`) بمستوى صلاحية **safe**.

## الأوامر المسموحة
- JSON-RPC 2.0: `tools/call` باسم `workspace_search` أو `method:"workspace_search"` (والقديم `{id,action,params}` متوافق).
- بحث نصي داخل ملفات workspace

## المدخلات المطلوبة
- كلمة البحث

## شروط الأمان
- داخل workspace فقط؛ قراءة فقط
- اقتران 6 أرقام + أصل مسموح + قائمة سماح + سجل تدقيق؛ Registry وcmd/powershell خارج القائمة مرفوضة دائماً ولا يلغيها تأكيد.
- المستويات: safe تنفيذ فوري، medium معاينة وتأكيد واحد، critical تأكيد مزدوج أحمر.

> البروتوكول الرسمي ومحرك الصلاحيات: [../../bridge/PROTOCOL.md](../../bridge/PROTOCOL.md)
