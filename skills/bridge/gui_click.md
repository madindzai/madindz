---
id: gui_click
title: نقر GUI Vision
kind: bridge
tier: medium
source: bridge/madindz_bridge.py ACTIONS + tools/list
version: 1
sha256: 67e074a143c24a54cda22f9e159855807707d221f78d005b985b1b06ad186f70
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
