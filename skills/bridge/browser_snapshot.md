---
id: browser_snapshot
title: لقطة صفحة CDP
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
sha256: 5d9890182b44e866aee7ce2deb4539ae6a9fb3fc578e8816773462127537c831
---

# لقطة صفحة CDP (`browser_snapshot`)

## الوصف
أداة جسر محلي اختياري (Windows، `ws://127.0.0.1:8765`) بمستوى صلاحية **medium**. استخراج عنوان/نص/عناصر مرقمة من الصفحة الحالية.

## الأوامر المسموحة
- JSON-RPC 2.0: `tools/call` باسم `browser_snapshot` أو `method:"browser_snapshot"` (والقديم `{id,action,params}` متوافق).
- استخراج عنوان/نص/عناصر مرقمة من الصفحة الحالية

## المدخلات المطلوبة
- لا شيء

## شروط الأمان
- قراءة حساسة بتأكيد واحد على الحاسوب؛ قيم كلمات السر مقنّعة ***
- اقتران 6 أرقام + أصل مسموح + قائمة سماح + سجل تدقيق؛ Registry وcmd/powershell خارج القائمة مرفوضة دائماً ولا يلغيها تأكيد.
- المستويات: safe تنفيذ فوري، medium معاينة وتأكيد واحد، critical تأكيد مزدوج أحمر.

> البروتوكول الرسمي ومحرك الصلاحيات: [../../bridge/PROTOCOL.md](../../bridge/PROTOCOL.md)

## الحوكمة
- الرخصة: Apache-2.0 حسب LICENSE المستودع؛ الاسم والشعار والصوت الثابت خارج ترخيص العلامة حسب NOTICE.
- الأصل والاعتماديات: غير موثقة خارجيًا بعد؛ أي اعتماد مذكور في الجسم يحتاج فحص رخصة قبل الاعتماد.
- الكلفة: صفر دولار؛ لا مسار مدفوع.
