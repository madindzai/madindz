---
id: heartbeat
title: نبض الحالة
kind: bridge
tier: safe
source: bridge/madindz_bridge.py ACTIONS + tools/list
version: 1
sha256: 1c7e99ba045b1201a429c309b444151f4eee9f4e1821a1fef6f58c43b101c8b2
---

# نبض الحالة (`heartbeat`)

## الوصف
حالة الجسر الحية: مدة التشغيل، المهام المفعلة، الموعد الجاي، عملاء WebSocket. أداة جسر محلي اختياري (Windows، `ws://127.0.0.1:8765`) بمستوى صلاحية **safe**.

## الأوامر المسموحة
- JSON-RPC 2.0: `tools/call` باسم `heartbeat` أو `method:"heartbeat"` (والقديم `{id,action,params}` متوافق).

## المدخلات المطلوبة
- لا مدخلات

## شروط الأمان
- قراءة فقط؛ لا أسرار
- اقتران 6 أرقام + أصل مسموح + قائمة سماح + سجل تدقيق؛ Registry وcmd/powershell خارج القائمة مرفوضة دائماً ولا يلغيها تأكيد.
- المستويات: safe تنفيذ فوري، medium معاينة وتأكيد واحد، critical تأكيد مزدوج أحمر.

> البروتوكول الرسمي ومحرك الصلاحيات: [../../bridge/PROTOCOL.md](../../bridge/PROTOCOL.md)
