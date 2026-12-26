---
id: project_scaffold
title: بناء مشروع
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
sha256: 89361f476bec1ca448c10299e376edb5c49a1cde512373287f23d4716c2e29be
---

# بناء مشروع (`project_scaffold`)

## الوصف
أداة جسر محلي اختياري (Windows، `ws://127.0.0.1:8765`) بمستوى صلاحية **medium**. بناء مشروع كامل ملفات داخل workspace.

## الأوامر المسموحة
- JSON-RPC 2.0: `tools/call` باسم `project_scaffold` أو `method:"project_scaffold"` (والقديم `{id,action,params}` متوافق).
- بناء مشروع كامل ملفات داخل workspace

## المدخلات المطلوبة
- path + files {مسار: محتوى}

## شروط الأمان
- معاينة قائمة الملفات وتأكيد؛ حد 50 ملف/500KB؛ بلا استبدال إلا overwrite
- اقتران 6 أرقام + أصل مسموح + قائمة سماح + سجل تدقيق؛ Registry وcmd/powershell خارج القائمة مرفوضة دائماً ولا يلغيها تأكيد.
- المستويات: safe تنفيذ فوري، medium معاينة وتأكيد واحد، critical تأكيد مزدوج أحمر.

> البروتوكول الرسمي ومحرك الصلاحيات: [../../bridge/PROTOCOL.md](../../bridge/PROTOCOL.md)

## الحوكمة
- الرخصة: Apache-2.0 حسب LICENSE المستودع؛ الاسم والشعار والصوت الثابت خارج ترخيص العلامة حسب NOTICE.
- الأصل والاعتماديات: غير موثقة خارجيًا بعد؛ أي اعتماد مذكور في الجسم يحتاج فحص رخصة قبل الاعتماد.
- الكلفة: صفر دولار؛ لا مسار مدفوع.
