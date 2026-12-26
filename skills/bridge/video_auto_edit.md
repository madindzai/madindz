---
id: video_auto_edit
title: المونتاج الآلي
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
sha256: d7b3e84312e15edbb2909ae07c2eb94725890411fbc77d1e782a9e9024488424
---

# المونتاج الآلي (`video_auto_edit`)

## الوصف
أداة جسر محلي اختياري (Windows، `ws://127.0.0.1:8765`) بمستوى صلاحية **medium**. قص السكوت حسب الإيقاع + 9:16 1080x1920 + ترجمة دارجة محروقة بعد الدمج من .srt جانبي (يُعاد توقيته على خط القص فتبقى متزامنة) أو caption_text لفيديو واحد أو caption_texts لكل ملف، النتيجة في Output باسم فريد لا يعوّض تعديلاً سابقاً والأصلي لا يُمس.

## الأوامر المسموحة
- JSON-RPC 2.0: `tools/call` باسم `video_auto_edit` أو `method:"video_auto_edit"` (والقديم `{id,action,params}` متوافق).

## المدخلات المطلوبة
- caption_text اختياري (فيديو واحد)، caption_texts اختياري {اسم الملف: نص}، base اختياري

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
