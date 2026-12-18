---
id: network_check
title: فحص الشبكة
kind: bridge
tier: safe
source: bridge/madindz_bridge.py ACTIONS + tools/list
version: 1
sha256: fb7139c0508df09f7ee172adcadd35df658b18918be6e237c61ceca3688f0cc6
---

# فحص الشبكة (`network_check`)

## الوصف
أداة جسر محلي اختياري (Windows، `ws://127.0.0.1:8765`) بمستوى صلاحية **safe**.

## الأوامر المسموحة
- JSON-RPC 2.0: `tools/call` باسم `network_check` أو `method:"network_check"` (والقديم `{id,action,params}` متوافق).
- إعدادات IP وping للبوابة المحلية

## المدخلات المطلوبة
- لا شيء

## شروط الأمان
- قراءة فقط؛ ping محلي فقط
- اقتران 6 أرقام + أصل مسموح + قائمة سماح + سجل تدقيق؛ Registry وcmd/powershell خارج القائمة مرفوضة دائماً ولا يلغيها تأكيد.
- المستويات: safe تنفيذ فوري، medium معاينة وتأكيد واحد، critical تأكيد مزدوج أحمر.

> البروتوكول الرسمي ومحرك الصلاحيات: [../../bridge/PROTOCOL.md](../../bridge/PROTOCOL.md)
