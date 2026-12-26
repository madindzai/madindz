---
id: read_file
title: قراءة ملف عميقة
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
sha256: c25a4a2d115d258750d1ff4ce0dae0168075b12008967022f4afd88b76c7ac8f
---

# قراءة ملف عميقة (`read_file`)

## الوصف
أداة جسر محلي اختياري (Windows، `ws://127.0.0.1:8765`) بمستوى صلاحية **safe**. قراءة نص/Word/Excel/PDF داخل workspace (workspaceOnly) واستخراج نصها.

## الأوامر المسموحة
- JSON-RPC 2.0: `tools/call` باسم `read_file` أو `method:"read_file"` (والقديم `{id,action,params}` متوافق).
- قراءة نص/Word/Excel/PDF داخل workspace (workspaceOnly) واستخراج نصها

## المدخلات المطلوبة
- path داخل workspace

## شروط الأمان
- قراءة فقط؛ حد 5MB؛ مسار خارج workspace مرفوض
- اقتران 6 أرقام + أصل مسموح + قائمة سماح + سجل تدقيق؛ Registry وcmd/powershell خارج القائمة مرفوضة دائماً ولا يلغيها تأكيد.
- المستويات: safe تنفيذ فوري، medium معاينة وتأكيد واحد، critical تأكيد مزدوج أحمر.

> البروتوكول الرسمي ومحرك الصلاحيات: [../../bridge/PROTOCOL.md](../../bridge/PROTOCOL.md)

## الحوكمة
- الرخصة: Apache-2.0 حسب LICENSE المستودع؛ الاسم والشعار والصوت الثابت خارج ترخيص العلامة حسب NOTICE.
- الأصل والاعتماديات: غير موثقة خارجيًا بعد؛ أي اعتماد مذكور في الجسم يحتاج فحص رخصة قبل الاعتماد.
- الكلفة: صفر دولار؛ لا مسار مدفوع.
