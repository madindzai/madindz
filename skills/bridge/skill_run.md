---
id: skill_run
title: تشغيل مهارة محلية
kind: bridge
tier: medium
source: bridge/madindz_bridge.py ACTIONS + tools/list
version: 1
sha256: 3fac7badfec863b3a5b0c4dec673c6b23c2b546ecf7e1b150e7233a5c8df8da0
---

# تشغيل مهارة محلية (`skill_run`)

## الوصف
أداة جسر محلي اختياري (Windows، `ws://127.0.0.1:8765`) بمستوى صلاحية **medium**. جزء من التوليد الذاتي: مهمة متكررة تولّي مهارة محلية تُستدعى بزر/صوت.

## الأوامر المسموحة
- JSON-RPC 2.0: `tools/call` باسم `skill_run` أو `method:"skill_run"` (والقديم `{id,action,params}` متوافق).
- تشغيل سكربت مهارة محفوظة معزولاً (cwd=workspace، ‎-I‎، مهلة 15s)، مدخلات JSON عبر argv[1]

## المدخلات المطلوبة
- name، inputs (كائن JSON اختياري)

## شروط الأمان
- تأكيد واحد كل تشغيل؛ إعادة فحص AST + تحقق sha256 قبل التشغيل، عبث بالسكربت = رفض
- اقتران 6 أرقام + أصل مسموح + قائمة سماح + سجل تدقيق؛ Registry وcmd/powershell خارج القائمة مرفوضة دائماً ولا يلغيها تأكيد.
- المستويات: safe تنفيذ فوري، medium معاينة وتأكيد واحد، critical تأكيد مزدوج أحمر.

> البروتوكول الرسمي ومحرك الصلاحيات: [../../bridge/PROTOCOL.md](../../bridge/PROTOCOL.md)
