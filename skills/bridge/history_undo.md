---
id: history_undo
title: تراجع زمني Time-Travel Undo
kind: bridge
tier: medium
source: bridge/madindz_bridge.py ACTIONS + tools/list
license: Apache-2.0
origin: existing-repository-file-external-origin-unverified
dependencies: unverified-see-body
permissions: tier-gated-local-bridge
cost: zero-dollar-policy
status: active-governance-unreviewed
version: 1
sha256: df60c0a92001de4886f834fe6aa085e7c77d4cc8b9869eb392343cab13b0822c
---

# تراجع زمني Time-Travel Undo (`history_undo`)

## الوصف
التراجع على عملية سابقة من لقطتها: ملف تخلق يتحذف، ملف تعدل/تحذف يرجع كما كان، مشروع/مهارة ترجع جماعياً، نقل التنزيلات يرجع لأصلو، جدولة ملغاة ترجع. قبل التراجع تتاخذ لقطة جديدة فالتراجع على التراجع = إعادة (redo).

## الأوامر المسموحة
- JSON-RPC 2.0: `tools/call` باسم `history_undo` أو `method:"history_undo"` (والقديم `{id,action,params}` متوافق).
- `history_undo` بلا id = آخر عملية قابلة للتراجع؛ بـ`id` لقطة بعينها؛ `force:true` بعد المعاينة لو تبدل الملف بعد اللقطة.

## المدخلات المطلوبة
- - id (اختياري)، force (اختياري)

## شروط الأمان
- معاينة + تأكيد واحد محلي؛ لو تبدل الملف بعد اللقطة يرفض باش ما يضيعش خدمة المستخدم (force صريح برك).
- التحقق من كل الملفات والنقل قبل لمس أي شيء؛ بصمة blob تتحقق sha256؛ المسارات داخل workspace/skills-local/مجلد النقل برك.
- من الهاتف مرفوض دائماً (تأكيد على الحاسوب).
- اقتران 6 أرقام + أصل مسموح + قائمة سماح + سجل تدقيق؛ Registry وcmd/powershell خارج القائمة مرفوضة دائماً ولا يلغيها تأكيد.

> البروتوكول الرسمي ومحرك الصلاحيات: [../../bridge/PROTOCOL.md](../../bridge/PROTOCOL.md)

## الحوكمة
- الرخصة: Apache-2.0 حسب LICENSE المستودع؛ الاسم والشعار والصوت الثابت خارج ترخيص العلامة حسب NOTICE.
- الأصل والاعتماديات: غير موثقة خارجيًا بعد؛ أي اعتماد مذكور في الجسم يحتاج فحص رخصة قبل الاعتماد.
- الكلفة: صفر دولار؛ لا مسار مدفوع.
