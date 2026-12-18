---
id: gui_snapshot
title: لقطة GUI Vision
kind: bridge
tier: medium
source: bridge/madindz_bridge.py ACTIONS + tools/list
version: 1
sha256: 5452c9251eaebc9922893b932fcd33494d563aa795720500a8e7cb8e16edd899
---

# لقطة GUI Vision (`gui_snapshot`)

## الوصف
أداة جسر محلي اختياري (Windows، `ws://127.0.0.1:8765`) بمستوى صلاحية **medium**. لقطة شاشة مع أبعاد الشاشة ونظام إحداثيات normalized 0-1000.

## الأوامر المسموحة
- JSON-RPC 2.0: `tools/call` باسم `gui_snapshot` أو `method:"gui_snapshot"` (والقديم `{id,action,params}` متوافق).
- لقطة شاشة مع أبعاد الشاشة ونظام إحداثيات normalized 0-1000

## المدخلات المطلوبة
- لا شيء

## شروط الأمان
- قراءة حساسة بتأكيد واحد على الحاسوب؛ الصورة تبقى محلية وتُعرض في المحادثة
- اقتران 6 أرقام + أصل مسموح + قائمة سماح + سجل تدقيق؛ Registry وcmd/powershell خارج القائمة مرفوضة دائماً ولا يلغيها تأكيد.
- المستويات: safe تنفيذ فوري، medium معاينة وتأكيد واحد، critical تأكيد مزدوج أحمر.

> البروتوكول الرسمي ومحرك الصلاحيات: [../../bridge/PROTOCOL.md](../../bridge/PROTOCOL.md)
