---
id: video_style_save
title: حفظ ستايل الإلهام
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
sha256: 57fe30d2fbeda2f927529a275b5ca49f61af773f52c13ed4cb709d63095f3b19
---

# حفظ ستايل الإلهام (`video_style_save`)

## الوصف
أداة جسر محلي اختياري (Windows، `ws://127.0.0.1:8765`) بمستوى صلاحية **medium**. حفظ روابط إلهام وملاحظات دارجة وإيقاع سريع/متوازن/هادئ في style.json محلي؛ الروابط لا تُفتح، والحفظ الجديد يدمج مع القديم بلا تكرار (سقف 20).

## الأوامر المسموحة
- JSON-RPC 2.0: `tools/call` باسم `video_style_save` أو `method:"video_style_save"` (والقديم `{id,action,params}` متوافق).

## المدخلات المطلوبة
- links[]، notes، pace اختياري

## شروط الأمان
- معاينة وتأكيد واحد؛ آه = نفّذ، لا = وقّف.
- اقتران 6 أرقام + أصل مسموح + قائمة سماح + سجل تدقيق؛ Registry وcmd/powershell خارج القائمة مرفوضة دائماً ولا يلغيها تأكيد.
- المستويات: safe تنفيذ فوري، medium معاينة وتأكيد واحد، critical تأكيد مزدوج أحمر.
- الفيديو لا يغادر الجهاز؛ مجلد العمل داخل المجلد الرئيسي فقط.

> البروتوكول الرسمي ومحرك الصلاحيات: [../../bridge/PROTOCOL.md](../../bridge/PROTOCOL.md)

## الحوكمة
- الرخصة: Apache-2.0 حسب LICENSE المستودع؛ الاسم والشعار والصوت الثابت خارج ترخيص العلامة حسب NOTICE.
- الأصل والاعتماديات: غير موثقة خارجيًا بعد؛ أي اعتماد مذكور في الجسم يحتاج فحص رخصة قبل الاعتماد.
- الكلفة: صفر دولار؛ لا مسار مدفوع.
