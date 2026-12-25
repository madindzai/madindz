---
id: cleanup_temp_preview
title: تنظيف المؤقتات
kind: bridge
tier: safe/critical
source: bridge/madindz_bridge.py ACTIONS + tools/list
license: Apache-2.0
origin: existing-repository-file-external-origin-unverified
dependencies: unverified-see-body
permissions: tier-gated-local-bridge
cost: zero-dollar-policy
status: active-governance-unreviewed
version: 1
sha256: 1664ed0e5d2bf8a63c55a0cb4ed45a25404a067a608cb46fdd0b2966f5d2587d
---

# تنظيف المؤقتات (`cleanup_temp_preview`)

## الوصف
أداة جسر محلي اختياري (Windows، `ws://127.0.0.1:8765`) بمستوى صلاحية **safe/critical**.

## الأوامر المسموحة
- JSON-RPC 2.0: `tools/call` باسم `cleanup_temp_preview` أو `method:"cleanup_temp_preview"` (والقديم `{id,action,params}` متوافق).
- معاينة حجم المؤقتات (safe) أو حذفها (critical)

## المدخلات المطلوبة
- mode=preview|delete، cap، min_age_hours

## شروط الأمان
- الحذف تأكيد مزدوج أحمر؛ ملفات مؤقتة فقط؛ حد 500 ملف
- اقتران 6 أرقام + أصل مسموح + قائمة سماح + سجل تدقيق؛ Registry وcmd/powershell خارج القائمة مرفوضة دائماً ولا يلغيها تأكيد.
- المستويات: safe تنفيذ فوري، medium معاينة وتأكيد واحد، critical تأكيد مزدوج أحمر.

> البروتوكول الرسمي ومحرك الصلاحيات: [../../bridge/PROTOCOL.md](../../bridge/PROTOCOL.md)

## الحوكمة
- الرخصة: Apache-2.0 حسب LICENSE المستودع؛ الاسم والشعار والصوت الثابت خارج ترخيص العلامة حسب NOTICE.
- الأصل والاعتماديات: غير موثقة خارجيًا بعد؛ أي اعتماد مذكور في الجسم يحتاج فحص رخصة قبل الاعتماد.
- الكلفة: صفر دولار؛ لا مسار مدفوع.
