---
id: browser_click
title: نقر عنصر CDP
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
sha256: 2f710ed1d945a3265f1982eccc84da5d08976fca7785b5f30acee69a73974296
---

# نقر عنصر CDP (`browser_click`)

## الوصف
أداة جسر محلي اختياري (Windows، `ws://127.0.0.1:8765`) بمستوى صلاحية **medium**. نقر عنصر مرقم/محدد في الصفحة ثم snapshot للتحقق.

## الأوامر المسموحة
- JSON-RPC 2.0: `tools/call` باسم `browser_click` أو `method:"browser_click"` (والقديم `{id,action,params}` متوافق).
- نقر عنصر مرقم/محدد في الصفحة ثم snapshot للتحقق

## المدخلات المطلوبة
- index أو selector

## شروط الأمان
- معاينة وتأكيد؛ الإرسال نقرة صريحة منفصلة بعد ملء الاستمارة
- اقتران 6 أرقام + أصل مسموح + قائمة سماح + سجل تدقيق؛ Registry وcmd/powershell خارج القائمة مرفوضة دائماً ولا يلغيها تأكيد.
- المستويات: safe تنفيذ فوري، medium معاينة وتأكيد واحد، critical تأكيد مزدوج أحمر.

> البروتوكول الرسمي ومحرك الصلاحيات: [../../bridge/PROTOCOL.md](../../bridge/PROTOCOL.md)

## الحوكمة
- الرخصة: Apache-2.0 حسب LICENSE المستودع؛ الاسم والشعار والصوت الثابت خارج ترخيص العلامة حسب NOTICE.
- الأصل والاعتماديات: غير موثقة خارجيًا بعد؛ أي اعتماد مذكور في الجسم يحتاج فحص رخصة قبل الاعتماد.
- الكلفة: صفر دولار؛ لا مسار مدفوع.
