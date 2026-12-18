---
id: shell
title: أوامر قراءة فقط
kind: bridge
tier: safe
source: bridge/madindz_bridge.py ACTIONS + tools/list
version: 1
sha256: 3bb28c326e51890e29cc219ac90a32521b696fcb3a06824eab124f7970756014
---

# أوامر قراءة فقط (`shell`)

## الوصف
أداة جسر محلي اختياري (Windows، `ws://127.0.0.1:8765`) بمستوى صلاحية **safe**.

## الأوامر المسموحة
- JSON-RPC 2.0: `tools/call` باسم `shell` أو `method:"shell"` (والقديم `{id,action,params}` متوافق).
- dir/echo/whoami/ipconfig/hostname/date/time فقط

## المدخلات المطلوبة
- command من قائمة السماح

## شروط الأمان
- لا سلاسل ولا رموز تحويل؛ del/rm/format/shutdown/reg/net/powershell/cmd ممنوعة دائماً؛ stdout/stderr يرجعان للنموذج
- اقتران 6 أرقام + أصل مسموح + قائمة سماح + سجل تدقيق؛ Registry وcmd/powershell خارج القائمة مرفوضة دائماً ولا يلغيها تأكيد.
- المستويات: safe تنفيذ فوري، medium معاينة وتأكيد واحد، critical تأكيد مزدوج أحمر.

> البروتوكول الرسمي ومحرك الصلاحيات: [../../bridge/PROTOCOL.md](../../bridge/PROTOCOL.md)
