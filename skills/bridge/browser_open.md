---
id: browser_open
title: فتح متصفح CDP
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
sha256: f509c516fbcfcfae97310dbfdbb111b9075eac31b621a4b22dcdb92896a6692c
---

# فتح متصفح CDP (`browser_open`)

## الوصف
أداة جسر محلي اختياري (Windows، `ws://127.0.0.1:8765`) بمستوى صلاحية **medium**. فتح موقع في Chrome/Edge محلي عبر CDP مباشر (أخف من Playwright) وإرجاع snapshot مرقم.

## الأوامر المسموحة
- JSON-RPC 2.0: `tools/call` باسم `browser_open` أو `method:"browser_open"` (والقديم `{id,action,params}` متوافق).
- فتح موقع في Chrome/Edge محلي عبر CDP مباشر (أخف من Playwright) وإرجاع snapshot مرقم

## المدخلات المطلوبة
- url http/https (+headless اختياري)

## شروط الأمان
- ملف متصفح مخصص browser-profile؛ منفذ 9223 على 127.0.0.1 فقط؛ تأكيد قبل الفتح
- اقتران 6 أرقام + أصل مسموح + قائمة سماح + سجل تدقيق؛ Registry وcmd/powershell خارج القائمة مرفوضة دائماً ولا يلغيها تأكيد.
- المستويات: safe تنفيذ فوري، medium معاينة وتأكيد واحد، critical تأكيد مزدوج أحمر.

> البروتوكول الرسمي ومحرك الصلاحيات: [../../bridge/PROTOCOL.md](../../bridge/PROTOCOL.md)

## الحوكمة
- الرخصة: Apache-2.0 حسب LICENSE المستودع؛ الاسم والشعار والصوت الثابت خارج ترخيص العلامة حسب NOTICE.
- الأصل والاعتماديات: غير موثقة خارجيًا بعد؛ أي اعتماد مذكور في الجسم يحتاج فحص رخصة قبل الاعتماد.
- الكلفة: صفر دولار؛ لا مسار مدفوع.
