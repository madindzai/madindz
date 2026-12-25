---
id: delete_file
title: حذف ملف عمل
kind: bridge
tier: critical
source: bridge/madindz_bridge.py ACTIONS + tools/list
license: Apache-2.0
origin: existing-repository-file-external-origin-unverified
dependencies: unverified-see-body
permissions: tier-gated-local-bridge
cost: zero-dollar-policy
status: active-governance-unreviewed
version: 1
sha256: e1abf657f392c77729795b051d8f5630256e166be06ce37e336b427d5a5b95eb
---

# حذف ملف عمل (`delete_file`)

## الوصف
أداة جسر محلي اختياري (Windows، `ws://127.0.0.1:8765`) بمستوى صلاحية **critical**.

## الأوامر المسموحة
- JSON-RPC 2.0: `tools/call` باسم `delete_file` أو `method:"delete_file"` (والقديم `{id,action,params}` متوافق).
- حذف نهائي لملف داخل workspace

## المدخلات المطلوبة
- path نسبي

## شروط الأمان
- تأكيد مزدوج صريح بنافذة حمراء والأمر ظاهر؛ داخل workspace فقط
- اقتران 6 أرقام + أصل مسموح + قائمة سماح + سجل تدقيق؛ Registry وcmd/powershell خارج القائمة مرفوضة دائماً ولا يلغيها تأكيد.
- المستويات: safe تنفيذ فوري، medium معاينة وتأكيد واحد، critical تأكيد مزدوج أحمر.

> البروتوكول الرسمي ومحرك الصلاحيات: [../../bridge/PROTOCOL.md](../../bridge/PROTOCOL.md)

## الحوكمة
- الرخصة: Apache-2.0 حسب LICENSE المستودع؛ الاسم والشعار والصوت الثابت خارج ترخيص العلامة حسب NOTICE.
- الأصل والاعتماديات: غير موثقة خارجيًا بعد؛ أي اعتماد مذكور في الجسم يحتاج فحص رخصة قبل الاعتماد.
- الكلفة: صفر دولار؛ لا مسار مدفوع.
