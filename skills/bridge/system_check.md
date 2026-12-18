---
id: system_check
title: فحص النظام
kind: bridge
tier: safe
source: bridge/madindz_bridge.py ACTIONS + tools/list
version: 1
sha256: 921d1f88a59f6986be8857c40783fee810cd0fa1ab73e24561bd1242a76d4df8
---

# فحص النظام (`system_check`)

## الوصف
أداة جسر محلي اختياري (Windows، `ws://127.0.0.1:8765`) بمستوى صلاحية **safe**.

## الأوامر المسموحة
- JSON-RPC 2.0: `tools/call` باسم `system_check` أو `method:"system_check"` (والقديم `{id,action,params}` متوافق).
- نظام التشغيل، الذاكرة، القرص، مدة التشغيل

## المدخلات المطلوبة
- لا شيء

## شروط الأمان
- قراءة فقط، تنفيذ فوري
- اقتران 6 أرقام + أصل مسموح + قائمة سماح + سجل تدقيق؛ Registry وcmd/powershell خارج القائمة مرفوضة دائماً ولا يلغيها تأكيد.
- المستويات: safe تنفيذ فوري، medium معاينة وتأكيد واحد، critical تأكيد مزدوج أحمر.

> البروتوكول الرسمي ومحرك الصلاحيات: [../../bridge/PROTOCOL.md](../../bridge/PROTOCOL.md)
