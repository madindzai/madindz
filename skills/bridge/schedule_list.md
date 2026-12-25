---
id: schedule_list
title: قائمة المهام المجدولة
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
sha256: 2b1f4487275501a32004ebbbd266e0cdeec414ccb76e4e58329b0d4ee5c20c0e
---

# قائمة المهام المجدولة (`schedule_list`)

## الوصف
سرد المهام وحالتها وموعدها الجاي. أداة جسر محلي اختياري (Windows، `ws://127.0.0.1:8765`) بمستوى صلاحية **safe**.

## الأوامر المسموحة
- JSON-RPC 2.0: `tools/call` باسم `schedule_list` أو `method:"schedule_list"` (والقديم `{id,action,params}` متوافق).

## المدخلات المطلوبة
- لا مدخلات

## شروط الأمان
- قراءة فقط؛ webhook لا يظهر كاملاً
- اقتران 6 أرقام + أصل مسموح + قائمة سماح + سجل تدقيق؛ Registry وcmd/powershell خارج القائمة مرفوضة دائماً ولا يلغيها تأكيد.
- المستويات: safe تنفيذ فوري، medium معاينة وتأكيد واحد، critical تأكيد مزدوج أحمر.

> البروتوكول الرسمي ومحرك الصلاحيات: [../../bridge/PROTOCOL.md](../../bridge/PROTOCOL.md)

## الحوكمة
- الرخصة: Apache-2.0 حسب LICENSE المستودع؛ الاسم والشعار والصوت الثابت خارج ترخيص العلامة حسب NOTICE.
- الأصل والاعتماديات: غير موثقة خارجيًا بعد؛ أي اعتماد مذكور في الجسم يحتاج فحص رخصة قبل الاعتماد.
- الكلفة: صفر دولار؛ لا مسار مدفوع.
