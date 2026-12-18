---
id: audit_tail
title: سجل التدقيق
kind: bridge
tier: safe
source: bridge/madindz_bridge.py ACTIONS + tools/list
version: 1
sha256: 0a7e6d973f8c983cd9c6287b8332195f50495326729ead901d64b4cee6369bae
---

# سجل التدقيق (`audit_tail`)

## الوصف
أداة جسر محلي اختياري (Windows، `ws://127.0.0.1:8765`) بمستوى صلاحية **safe**.

## الأوامر المسموحة
- JSON-RPC 2.0: `tools/call` باسم `audit_tail` أو `method:"audit_tail"` (والقديم `{id,action,params}` متوافق).
- عرض آخر عمليات الجسر

## المدخلات المطلوبة
- limit 1..50 (افتراضي 50)

## شروط الأمان
- قراءة فقط؛ الأسرار محجوبة في السجل
- اقتران 6 أرقام + أصل مسموح + قائمة سماح + سجل تدقيق؛ Registry وcmd/powershell خارج القائمة مرفوضة دائماً ولا يلغيها تأكيد.
- المستويات: safe تنفيذ فوري، medium معاينة وتأكيد واحد، critical تأكيد مزدوج أحمر.

> البروتوكول الرسمي ومحرك الصلاحيات: [../../bridge/PROTOCOL.md](../../bridge/PROTOCOL.md)
