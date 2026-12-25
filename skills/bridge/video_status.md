---
id: video_status
title: حالة المونتاج الآلي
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
sha256: 0743ac73b428100e606a089e7cde81365e4f3d99e273a7a5b295c885515d787d
---

# حالة المونتاج الآلي (`video_status`)

## الوصف
أداة جسر محلي اختياري (Windows، `ws://127.0.0.1:8765`) بمستوى صلاحية **safe**. فحص FFmpeg والمجلدات وعدد الفيديوهات الخام والستايل المحفوظ.

## الأوامر المسموحة
- JSON-RPC 2.0: `tools/call` باسم `video_status` أو `method:"video_status"` (والقديم `{id,action,params}` متوافق).

## المدخلات المطلوبة
- base اختياري داخل المجلد الرئيسي

## شروط الأمان
- قراءة فقط، تنفيذ فوري؛ آه = نفّذ، لا = وقّف.
- اقتران 6 أرقام + أصل مسموح + قائمة سماح + سجل تدقيق؛ Registry وcmd/powershell خارج القائمة مرفوضة دائماً ولا يلغيها تأكيد.
- المستويات: safe تنفيذ فوري، medium معاينة وتأكيد واحد، critical تأكيد مزدوج أحمر.
- الفيديو لا يغادر الجهاز؛ مجلد العمل داخل المجلد الرئيسي فقط.

> البروتوكول الرسمي ومحرك الصلاحيات: [../../bridge/PROTOCOL.md](../../bridge/PROTOCOL.md)

## الحوكمة
- الرخصة: Apache-2.0 حسب LICENSE المستودع؛ الاسم والشعار والصوت الثابت خارج ترخيص العلامة حسب NOTICE.
- الأصل والاعتماديات: غير موثقة خارجيًا بعد؛ أي اعتماد مذكور في الجسم يحتاج فحص رخصة قبل الاعتماد.
- الكلفة: صفر دولار؛ لا مسار مدفوع.
