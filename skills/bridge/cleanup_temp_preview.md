---
id: cleanup_temp_preview
title: تنظيف المؤقتات
kind: bridge
tier: safe/critical
source: bridge/madindz_bridge.py ACTIONS + tools/list
version: 1
sha256: ff001df476dfb1915388fa773c8bf239fe9bd9dbf5a5ec9c3c169833470094f4
---

# تنظيف المؤقتات (`cleanup_temp_preview`)

## الوصف
أداة جسر محلي اختياري (Windows، `ws://127.0.0.1:8765`) بمستوى صلاحية **safe/critical**.

## الأوامر المسموحة
- JSON-RPC 2.0: `tools/call` باسم `cleanup_temp_preview` أو `method:"cleanup_temp_preview"` (والقديم `{id,action,params}` متوافق).
- معاينة حجم المؤقتات (safe) أو حذفها (critical)

## المدخلات المطلوبة
- mode=preview|delete، cap، min_age_hours

## شروط الأمان
- الحذف تأكيد مزدوج أحمر؛ ملفات مؤقتة فقط؛ حد 500 ملف
- اقتران 6 أرقام + أصل مسموح + قائمة سماح + سجل تدقيق؛ Registry وcmd/powershell خارج القائمة مرفوضة دائماً ولا يلغيها تأكيد.
- المستويات: safe تنفيذ فوري، medium معاينة وتأكيد واحد، critical تأكيد مزدوج أحمر.

> البروتوكول الرسمي ومحرك الصلاحيات: [../../bridge/PROTOCOL.md](../../bridge/PROTOCOL.md)
