---
id: gui_type
title: كتابة GUI Vision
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
sha256: bfe13b53459ef80a84612850d8b2f5ef7d9676d2456d407c55a8d0e4c536a997
---

# كتابة GUI Vision (`gui_type`)

## الوصف
أداة جسر محلي اختياري (Windows، `ws://127.0.0.1:8765`) بمستوى صلاحية **medium**. نقر خانة ثم كتابة نص (عربي عبر الحافظة).

## الأوامر المسموحة
- JSON-RPC 2.0: `tools/call` باسم `gui_type` أو `method:"gui_type"` (والقديم `{id,action,params}` متوافق).
- نقر خانة ثم كتابة نص (عربي عبر الحافظة)

## المدخلات المطلوبة
- x,y + text

## شروط الأمان
- معاينة بالإحداثيات والنص وتأكيد واحد
- اقتران 6 أرقام + أصل مسموح + قائمة سماح + سجل تدقيق؛ Registry وcmd/powershell خارج القائمة مرفوضة دائماً ولا يلغيها تأكيد.
- المستويات: safe تنفيذ فوري، medium معاينة وتأكيد واحد، critical تأكيد مزدوج أحمر.

> البروتوكول الرسمي ومحرك الصلاحيات: [../../bridge/PROTOCOL.md](../../bridge/PROTOCOL.md)

## الحوكمة
- الرخصة: Apache-2.0 حسب LICENSE المستودع؛ الاسم والشعار والصوت الثابت خارج ترخيص العلامة حسب NOTICE.
- الأصل والاعتماديات: غير موثقة خارجيًا بعد؛ أي اعتماد مذكور في الجسم يحتاج فحص رخصة قبل الاعتماد.
- الكلفة: صفر دولار؛ لا مسار مدفوع.
