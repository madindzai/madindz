---
id: gui_click
title: نقر GUI Vision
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
sha256: abc4d698241c93e0fe1b009a64c8722a4511541b0e3426768f488d591d2591d2
---

# نقر GUI Vision (`gui_click`)

## الوصف
أداة جسر محلي اختياري (Windows، `ws://127.0.0.1:8765`) بمستوى صلاحية **medium**. نقر بإحداثيات حددها النموذج من اللقطة، مع لقطة تحقق اختيارية.

## الأوامر المسموحة
- JSON-RPC 2.0: `tools/call` باسم `gui_click` أو `method:"gui_click"` (والقديم `{id,action,params}` متوافق).
- نقر بإحداثيات حددها النموذج من اللقطة، مع لقطة تحقق اختيارية

## المدخلات المطلوبة
- x,y (+space normalized/pixel, verify اختياري)

## شروط الأمان
- معاينة بالإحداثيات وتأكيد؛ حدود شاشة صارمة؛ failsafe pyautogui
- اقتران 6 أرقام + أصل مسموح + قائمة سماح + سجل تدقيق؛ Registry وcmd/powershell خارج القائمة مرفوضة دائماً ولا يلغيها تأكيد.
- المستويات: safe تنفيذ فوري، medium معاينة وتأكيد واحد، critical تأكيد مزدوج أحمر.

> البروتوكول الرسمي ومحرك الصلاحيات: [../../bridge/PROTOCOL.md](../../bridge/PROTOCOL.md)

## الحوكمة
- الرخصة: Apache-2.0 حسب LICENSE المستودع؛ الاسم والشعار والصوت الثابت خارج ترخيص العلامة حسب NOTICE.
- الأصل والاعتماديات: غير موثقة خارجيًا بعد؛ أي اعتماد مذكور في الجسم يحتاج فحص رخصة قبل الاعتماد.
- الكلفة: صفر دولار؛ لا مسار مدفوع.
