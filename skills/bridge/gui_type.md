---
id: gui_type
title: كتابة GUI Vision
kind: bridge
tier: medium
source: bridge/madindz_bridge.py ACTIONS + tools/list
version: 1
sha256: 5fe5ff48044f706ec143a3204ae2a010761d83b3628a31c32dd6cb4805c330cb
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
