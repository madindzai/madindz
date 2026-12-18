---
id: browser_click
title: نقر عنصر CDP
kind: bridge
tier: medium
source: bridge/madindz_bridge.py ACTIONS + tools/list
version: 1
sha256: 4b8de53a32d4d0b45967f068b662a2bf4afb6982219a9cda3cd4353228bcebf6
---

# نقر عنصر CDP (`browser_click`)

## الوصف
أداة جسر محلي اختياري (Windows، `ws://127.0.0.1:8765`) بمستوى صلاحية **medium**. نقر عنصر مرقم/محدد في الصفحة ثم snapshot للتحقق.

## الأوامر المسموحة
- JSON-RPC 2.0: `tools/call` باسم `browser_click` أو `method:"browser_click"` (والقديم `{id,action,params}` متوافق).
- نقر عنصر مرقم/محدد في الصفحة ثم snapshot للتحقق

## المدخلات المطلوبة
- index أو selector

## شروط الأمان
- معاينة وتأكيد؛ الإرسال نقرة صريحة منفصلة بعد ملء الاستمارة
- اقتران 6 أرقام + أصل مسموح + قائمة سماح + سجل تدقيق؛ Registry وcmd/powershell خارج القائمة مرفوضة دائماً ولا يلغيها تأكيد.
- المستويات: safe تنفيذ فوري، medium معاينة وتأكيد واحد، critical تأكيد مزدوج أحمر.

> البروتوكول الرسمي ومحرك الصلاحيات: [../../bridge/PROTOCOL.md](../../bridge/PROTOCOL.md)
