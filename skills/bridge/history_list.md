---
id: history_list
title: سجل التراجع الزمني
kind: bridge
tier: safe
source: bridge/madindz_bridge.py ACTIONS + tools/list
version: 1
sha256: cc14af49d1078b56246f8cf0659df796e0457e02bf4e1800dfd1b3bf67dd8264
---

# سجل التراجع الزمني (`history_list`)

## الوصف
قائمة لقطات Time-Travel Undo: كل عملية معدِّلة (كتابة/تعديل/حذف/مستند/مشروع/مهارة/ترتيب تنزيلات/جدولة) تتاخذ لقطتها قبل التنفيذ في مخزن محلي content-addressed (`.madindz-history`، سقف 200 لقطة/64MB).

## الأوامر المسموحة
- JSON-RPC 2.0: `tools/call` باسم `history_list` أو `method:"history_list"` (والقديم `{id,action,params}` متوافق).
- `history_list` بحد `limit` يرجع id/وقت/وصف/ملفات/قابلية التراجع لكل لقطة، الأحدث أولاً.

## المدخلات المطلوبة
- - limit (اختياري، 1-100)

## شروط الأمان
- قراءة فقط؛ حذف المؤقتات يتسجل صراحة كعملية ما تتراجعش بلا لقطة مزيفة.
- اقتران 6 أرقام + أصل مسموح + قائمة سماح + سجل تدقيق؛ Registry وcmd/powershell خارج القائمة مرفوضة دائماً ولا يلغيها تأكيد.

> البروتوكول الرسمي ومحرك الصلاحيات: [../../bridge/PROTOCOL.md](../../bridge/PROTOCOL.md)
