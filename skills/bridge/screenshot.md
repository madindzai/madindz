---
id: screenshot
title: لقطة شاشة
kind: bridge
tier: medium
source: bridge/madindz_bridge.py ACTIONS + tools/list
version: 1
sha256: 9b78746ca8acc7c298dbc07b37e2f26709c992126210f7bd4ffcb7ac767af493
---

# لقطة شاشة (`screenshot`)

## الوصف
أداة جسر محلي اختياري (Windows، `ws://127.0.0.1:8765`) بمستوى صلاحية **medium**.

## الأوامر المسموحة
- JSON-RPC 2.0: `tools/call` باسم `screenshot` أو `method:"screenshot"` (والقديم `{id,action,params}` متوافق).
- التقاط شاشة الحاسوب للتحقق البصري

## المدخلات المطلوبة
- لا شيء

## شروط الأمان
- قراءة حساسة بتأكيد واحد على الحاسوب؛ الصورة تبقى محلية وتُعرض في المحادثة؛ تدقيق audit
- اقتران 6 أرقام + أصل مسموح + قائمة سماح + سجل تدقيق؛ Registry وcmd/powershell خارج القائمة مرفوضة دائماً ولا يلغيها تأكيد.
- المستويات: safe تنفيذ فوري، medium معاينة وتأكيد واحد، critical تأكيد مزدوج أحمر.

> البروتوكول الرسمي ومحرك الصلاحيات: [../../bridge/PROTOCOL.md](../../bridge/PROTOCOL.md)
