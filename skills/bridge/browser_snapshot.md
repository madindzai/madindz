---
id: browser_snapshot
title: لقطة صفحة CDP
kind: bridge
tier: medium
source: bridge/madindz_bridge.py ACTIONS + tools/list
version: 1
sha256: 2e889c2a6d6fef8b3c7f776f45bfb276d6c87030ce36b54298e6dab8649e3418
---

# لقطة صفحة CDP (`browser_snapshot`)

## الوصف
أداة جسر محلي اختياري (Windows، `ws://127.0.0.1:8765`) بمستوى صلاحية **medium**. استخراج عنوان/نص/عناصر مرقمة من الصفحة الحالية.

## الأوامر المسموحة
- JSON-RPC 2.0: `tools/call` باسم `browser_snapshot` أو `method:"browser_snapshot"` (والقديم `{id,action,params}` متوافق).
- استخراج عنوان/نص/عناصر مرقمة من الصفحة الحالية

## المدخلات المطلوبة
- لا شيء

## شروط الأمان
- قراءة حساسة بتأكيد واحد على الحاسوب؛ قيم كلمات السر مقنّعة ***
- اقتران 6 أرقام + أصل مسموح + قائمة سماح + سجل تدقيق؛ Registry وcmd/powershell خارج القائمة مرفوضة دائماً ولا يلغيها تأكيد.
- المستويات: safe تنفيذ فوري، medium معاينة وتأكيد واحد، critical تأكيد مزدوج أحمر.

> البروتوكول الرسمي ومحرك الصلاحيات: [../../bridge/PROTOCOL.md](../../bridge/PROTOCOL.md)
