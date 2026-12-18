---
id: run_python
title: Python معزول
kind: bridge
tier: medium
source: bridge/madindz_bridge.py ACTIONS + tools/list
version: 1
sha256: b31c9bfbd0026134ba8744618e008f39a679e8545fb7c3096bd11f0013ea4898
---

# Python معزول (`run_python`)

## الوصف
أداة جسر محلي اختياري (Windows، `ws://127.0.0.1:8765`) بمستوى صلاحية **medium**.

## الأوامر المسموحة
- JSON-RPC 2.0: `tools/call` باسم `run_python` أو `method:"run_python"` (والقديم `{id,action,params}` متوافق).
- تشغيل سكربت Python معزول (cwd=workspace، ‎-I‎، مهلة 15s)

## المدخلات المطلوبة
- code

## شروط الأمان
- معاينة + تأكيد واحد؛ os/sys/subprocess/socket/open/eval/exec ممنوعة؛ stdout/stderr/returncode ترجع
- اقتران 6 أرقام + أصل مسموح + قائمة سماح + سجل تدقيق؛ Registry وcmd/powershell خارج القائمة مرفوضة دائماً ولا يلغيها تأكيد.
- المستويات: safe تنفيذ فوري، medium معاينة وتأكيد واحد، critical تأكيد مزدوج أحمر.

> البروتوكول الرسمي ومحرك الصلاحيات: [../../bridge/PROTOCOL.md](../../bridge/PROTOCOL.md)
