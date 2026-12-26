---
id: skill_save
title: حفظ مهارة محلية (توليد ذاتي)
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
sha256: ace422ff747c16d99c113851c703a93222597f68998a9aee1d7af27da5cabb2e
---

# حفظ مهارة محلية (توليد ذاتي) (`skill_save`)

## الوصف
أداة جسر محلي اختياري (Windows، `ws://127.0.0.1:8765`) بمستوى صلاحية **medium**. جزء من التوليد الذاتي: مهمة متكررة تولّي مهارة محلية تُستدعى بزر/صوت.

## الأوامر المسموحة
- JSON-RPC 2.0: `tools/call` باسم `skill_save` أو `method:"skill_save"` (والقديم `{id,action,params}` متوافق).
- حفظ سكربت Python لمهمة متكررة كمهارة محلية Markdown+script في مجلد الجسر `skills-local/<slug>/`

## المدخلات المطلوبة
- name (slug a-z0-9-)، title، description، trigger (عبارة صوتية)، inputs، code ≤20KB، overwrite عند الاستبدال

## شروط الأمان
- معاينة (الكود + نتيجة الفحص) وتأكيد واحد؛ فحص AST يرفض powershell/cmd/registry/subprocess/socket/os/open/eval — التأكيد ما يفتحش ثغرة
- اقتران 6 أرقام + أصل مسموح + قائمة سماح + سجل تدقيق؛ Registry وcmd/powershell خارج القائمة مرفوضة دائماً ولا يلغيها تأكيد.
- المستويات: safe تنفيذ فوري، medium معاينة وتأكيد واحد، critical تأكيد مزدوج أحمر.

> البروتوكول الرسمي ومحرك الصلاحيات: [../../bridge/PROTOCOL.md](../../bridge/PROTOCOL.md)

## الحوكمة
- الرخصة: Apache-2.0 حسب LICENSE المستودع؛ الاسم والشعار والصوت الثابت خارج ترخيص العلامة حسب NOTICE.
- الأصل والاعتماديات: غير موثقة خارجيًا بعد؛ أي اعتماد مذكور في الجسم يحتاج فحص رخصة قبل الاعتماد.
- الكلفة: صفر دولار؛ لا مسار مدفوع.
