---
id: disk_report
title: تقرير القرص
kind: bridge
tier: safe
source: bridge/madindz_bridge.py ACTIONS + tools/list
version: 1
sha256: 998c1e71b99fcd9f9c3b67316d727cad1bce0133df14070c46d1a8854607e492
---

# تقرير القرص (`disk_report`)

## الوصف
أداة جسر محلي اختياري (Windows، `ws://127.0.0.1:8765`) بمستوى صلاحية **safe**.

## الأوامر المسموحة
- JSON-RPC 2.0: `tools/call` باسم `disk_report` أو `method:"disk_report"` (والقديم `{id,action,params}` متوافق).
- أكبر المجلدات في المجلد الرئيسي

## المدخلات المطلوبة
- folder اختياري داخل home

## شروط الأمان
- قراءة فقط
- اقتران 6 أرقام + أصل مسموح + قائمة سماح + سجل تدقيق؛ Registry وcmd/powershell خارج القائمة مرفوضة دائماً ولا يلغيها تأكيد.
- المستويات: safe تنفيذ فوري، medium معاينة وتأكيد واحد، critical تأكيد مزدوج أحمر.

> البروتوكول الرسمي ومحرك الصلاحيات: [../../bridge/PROTOCOL.md](../../bridge/PROTOCOL.md)
