---
id: skill_delete
title: حذف مهارة محلية
kind: bridge
tier: critical
source: bridge/madindz_bridge.py ACTIONS + tools/list
version: 1
sha256: bb82427413ae9def9cae50a48816ed879361985e1bc10209024033be77e2c96a
---

# حذف مهارة محلية (`skill_delete`)

## الوصف
أداة جسر محلي اختياري (Windows، `ws://127.0.0.1:8765`) بمستوى صلاحية **critical**. جزء من التوليد الذاتي: مهمة متكررة تولّي مهارة محلية تُستدعى بزر/صوت.

## الأوامر المسموحة
- JSON-RPC 2.0: `tools/call` باسم `skill_delete` أو `method:"skill_delete"` (والقديم `{id,action,params}` متوافق).
- حذف نهائي لمجلد مهارة محلية

## المدخلات المطلوبة
- name

## شروط الأمان
- تأكيد مزدوج صريح بنافذة حمراء
- اقتران 6 أرقام + أصل مسموح + قائمة سماح + سجل تدقيق؛ Registry وcmd/powershell خارج القائمة مرفوضة دائماً ولا يلغيها تأكيد.
- المستويات: safe تنفيذ فوري، medium معاينة وتأكيد واحد، critical تأكيد مزدوج أحمر.

> البروتوكول الرسمي ومحرك الصلاحيات: [../../bridge/PROTOCOL.md](../../bridge/PROTOCOL.md)
