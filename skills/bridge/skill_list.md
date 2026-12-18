---
id: skill_list
title: قائمة المهارات المحلية
kind: bridge
tier: safe
source: bridge/madindz_bridge.py ACTIONS + tools/list
version: 1
sha256: ce248bf19855141f5ef2e91206c1c58e3240001d7ef12ecab5ed871673147981
---

# قائمة المهارات المحلية (`skill_list`)

## الوصف
أداة جسر محلي اختياري (Windows، `ws://127.0.0.1:8765`) بمستوى صلاحية **safe**. جزء من التوليد الذاتي: مهمة متكررة تولّي مهارة محلية تُستدعى بزر/صوت.

## الأوامر المسموحة
- JSON-RPC 2.0: `tools/call` باسم `skill_list` أو `method:"skill_list"` (والقديم `{id,action,params}` متوافق).
- سرد المهارات المحلية المحفوظة مع trigger لعرضها أزرار/استدعاء صوتي

## المدخلات المطلوبة
- لا شيء

## شروط الأمان
- قراءة فقط؛ رد auth فيه local_skills للواجهة
- اقتران 6 أرقام + أصل مسموح + قائمة سماح + سجل تدقيق؛ Registry وcmd/powershell خارج القائمة مرفوضة دائماً ولا يلغيها تأكيد.
- المستويات: safe تنفيذ فوري، medium معاينة وتأكيد واحد، critical تأكيد مزدوج أحمر.

> البروتوكول الرسمي ومحرك الصلاحيات: [../../bridge/PROTOCOL.md](../../bridge/PROTOCOL.md)
