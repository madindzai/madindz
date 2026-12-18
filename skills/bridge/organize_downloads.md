---
id: organize_downloads
title: ترتيب التنزيلات
kind: bridge
tier: safe/medium
source: bridge/madindz_bridge.py ACTIONS + tools/list
version: 1
sha256: b04a71e49cb5ddb550eefa522c2953642cad25cec25dc19299f9097867bfae38
---

# ترتيب التنزيلات (`organize_downloads`)

## الوصف
أداة جسر محلي اختياري (Windows، `ws://127.0.0.1:8765`) بمستوى صلاحية **safe/medium**.

## الأوامر المسموحة
- JSON-RPC 2.0: `tools/call` باسم `organize_downloads` أو `method:"organize_downloads"` (والقديم `{id,action,params}` متوافق).
- معاينة (safe) أو نقل ملفات Downloads لمجلدات حسب النوع (medium)

## المدخلات المطلوبة
- mode=preview|execute

## شروط الأمان
- معاينة أولاً؛ بلا حذف وبلا استبدال موجود؛ حد 500 ملف؛ التنفيذ بتأكيد واحد
- اقتران 6 أرقام + أصل مسموح + قائمة سماح + سجل تدقيق؛ Registry وcmd/powershell خارج القائمة مرفوضة دائماً ولا يلغيها تأكيد.
- المستويات: safe تنفيذ فوري، medium معاينة وتأكيد واحد، critical تأكيد مزدوج أحمر.

> البروتوكول الرسمي ومحرك الصلاحيات: [../../bridge/PROTOCOL.md](../../bridge/PROTOCOL.md)
