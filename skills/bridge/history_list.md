---
id: history_list
title: سجل التراجع الزمني
kind: bridge
tier: safe
source: bridge/madindz_bridge.py ACTIONS + tools/list
license: Apache-2.0
origin: existing-repository-file-external-origin-unverified
dependencies: unverified-see-body
permissions: tier-gated-local-bridge
cost: zero-dollar-policy
status: active-governance-unreviewed
version: 1
sha256: d29d2037d1b9fe2a92570323e74cb15a94e466d3a8935f45aa6c73fc4c2210d9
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

## الحوكمة
- الرخصة: Apache-2.0 حسب LICENSE المستودع؛ الاسم والشعار والصوت الثابت خارج ترخيص العلامة حسب NOTICE.
- الأصل والاعتماديات: غير موثقة خارجيًا بعد؛ أي اعتماد مذكور في الجسم يحتاج فحص رخصة قبل الاعتماد.
- الكلفة: صفر دولار؛ لا مسار مدفوع.
