---
id: video_install_ffmpeg
title: تثبيت FFmpeg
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
sha256: 90126bf7978ebceb4612c6dec853d71e8fe95d91d88e3bc68d92f9d668c91826
---

# تثبيت FFmpeg (`video_install_ffmpeg`)

## الوصف
أداة جسر محلي اختياري (Windows، `ws://127.0.0.1:8765`) بمستوى صلاحية **critical**. التثبيت الوحيد المسموح: winget Gyan.FFmpeg على ويندوز بعد آه/لا مزدوج؛ بلا تثبيت صامت أبداً.

## الأوامر المسموحة
- JSON-RPC 2.0: `tools/call` باسم `video_install_ffmpeg` أو `method:"video_install_ffmpeg"` (والقديم `{id,action,params}` متوافق).

## المدخلات المطلوبة
- لا شيء

## شروط الأمان
- تأكيد مزدوج أحمر صريح؛ آه = نفّذ، لا = وقّف.
- اقتران 6 أرقام + أصل مسموح + قائمة سماح + سجل تدقيق؛ Registry وcmd/powershell خارج القائمة مرفوضة دائماً ولا يلغيها تأكيد.
- المستويات: safe تنفيذ فوري، medium معاينة وتأكيد واحد، critical تأكيد مزدوج أحمر.
- الفيديو لا يغادر الجهاز؛ مجلد العمل داخل المجلد الرئيسي فقط.

> البروتوكول الرسمي ومحرك الصلاحيات: [../../bridge/PROTOCOL.md](../../bridge/PROTOCOL.md)

## الحوكمة
- الرخصة: Apache-2.0 حسب LICENSE المستودع؛ الاسم والشعار والصوت الثابت خارج ترخيص العلامة حسب NOTICE.
- الأصل والاعتماديات: غير موثقة خارجيًا بعد؛ أي اعتماد مذكور في الجسم يحتاج فحص رخصة قبل الاعتماد.
- الكلفة: صفر دولار؛ لا مسار مدفوع.
