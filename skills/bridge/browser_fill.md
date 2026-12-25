---
id: browser_fill
title: ملء استمارة CDP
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
sha256: 1d93b606cdda4fa7a9b4fb01ee25252822ae8d2843690a98bdc909548695b25d
---

# ملء استمارة CDP (`browser_fill`)

## الوصف
أداة جسر محلي اختياري (Windows، `ws://127.0.0.1:8765`) بمستوى صلاحية **medium**. ملء خانات استمارة إدارية في المتصفح المحلي.

## الأوامر المسموحة
- JSON-RPC 2.0: `tools/call` باسم `browser_fill` أو `method:"browser_fill"` (والقديم `{id,action,params}` متوافق).
- ملء خانات استمارة إدارية في المتصفح المحلي

## المدخلات المطلوبة
- fields [{index|selector, value}] حد 20

## شروط الأمان
- معاينة بالخانات (الأسرار مقنّعة) وتأكيد واحد؛ بلا إرسال تلقائي أبداً
- اقتران 6 أرقام + أصل مسموح + قائمة سماح + سجل تدقيق؛ Registry وcmd/powershell خارج القائمة مرفوضة دائماً ولا يلغيها تأكيد.
- المستويات: safe تنفيذ فوري، medium معاينة وتأكيد واحد، critical تأكيد مزدوج أحمر.

> البروتوكول الرسمي ومحرك الصلاحيات: [../../bridge/PROTOCOL.md](../../bridge/PROTOCOL.md)

## الحوكمة
- الرخصة: Apache-2.0 حسب LICENSE المستودع؛ الاسم والشعار والصوت الثابت خارج ترخيص العلامة حسب NOTICE.
- الأصل والاعتماديات: غير موثقة خارجيًا بعد؛ أي اعتماد مذكور في الجسم يحتاج فحص رخصة قبل الاعتماد.
- الكلفة: صفر دولار؛ لا مسار مدفوع.
