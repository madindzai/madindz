---
id: organize_downloads
title: ترتيب التنزيلات
kind: bridge
tier: safe/medium
source: bridge/madindz_bridge.py ACTIONS + tools/list
license: Apache-2.0
origin: existing-repository-file-external-origin-unverified
dependencies: unverified-see-body
permissions: tier-gated-local-bridge
cost: zero-dollar-policy
status: active-governance-unreviewed
version: 1
sha256: f7f87541bed338534a5abc4ae1992fff49d4bde707c2d24a59035033000519e2
---

# ترتيب التنزيلات (`organize_downloads`)

## الوصف
أداة جسر محلي اختياري (Windows، `ws://127.0.0.1:8765`) بمستوى صلاحية **safe/medium**.

## الأوامر المسموحة
- JSON-RPC 2.0: `tools/call` باسم `organize_downloads` أو `method:"organize_downloads"` (والقديم `{id,action,params}` متوافق).
- معاينة (safe) أو نقل ملفات Downloads لمجلدات حسب النوع (medium)

## المدخلات المطلوبة
- mode=preview|execute

## شروط الأمان
- معاينة أولاً؛ بلا حذف وبلا استبدال موجود؛ حد 500 ملف؛ التنفيذ بتأكيد واحد
- اقتران 6 أرقام + أصل مسموح + قائمة سماح + سجل تدقيق؛ Registry وcmd/powershell خارج القائمة مرفوضة دائماً ولا يلغيها تأكيد.
- المستويات: safe تنفيذ فوري، medium معاينة وتأكيد واحد، critical تأكيد مزدوج أحمر.

> البروتوكول الرسمي ومحرك الصلاحيات: [../../bridge/PROTOCOL.md](../../bridge/PROTOCOL.md)

## الحوكمة
- الرخصة: Apache-2.0 حسب LICENSE المستودع؛ الاسم والشعار والصوت الثابت خارج ترخيص العلامة حسب NOTICE.
- الأصل والاعتماديات: غير موثقة خارجيًا بعد؛ أي اعتماد مذكور في الجسم يحتاج فحص رخصة قبل الاعتماد.
- الكلفة: صفر دولار؛ لا مسار مدفوع.
