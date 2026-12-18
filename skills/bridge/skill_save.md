---
id: skill_save
title: حفظ مهارة محلية (توليد ذاتي)
kind: bridge
tier: medium
source: bridge/madindz_bridge.py ACTIONS + tools/list
version: 1
sha256: dec92623b67696f62ddfeb6aa1622a7c8f4cd635a06a8dce432c5af53a513922
---

# حفظ مهارة محلية (توليد ذاتي) (`skill_save`)

## الوصف
أداة جسر محلي اختياري (Windows، `ws://127.0.0.1:8765`) بمستوى صلاحية **medium**. جزء من التوليد الذاتي: مهمة متكررة تولّي مهارة محلية تُستدعى بزر/صوت.

## الأوامر المسموحة
- JSON-RPC 2.0: `tools/call` باسم `skill_save` أو `method:"skill_save"` (والقديم `{id,action,params}` متوافق).
- حفظ سكربت Python لمهمة متكررة كمهارة محلية Markdown+script في مجلد الجسر `skills-local/<slug>/`

## المدخلات المطلوبة
- name (slug a-z0-9-)، title، description، trigger (عبارة صوتية)، inputs، code ≤20KB، overwrite عند الاستبدال

## شروط الأمان
- معاينة (الكود + نتيجة الفحص) وتأكيد واحد؛ فحص AST يرفض powershell/cmd/registry/subprocess/socket/os/open/eval — التأكيد ما يفتحش ثغرة
- اقتران 6 أرقام + أصل مسموح + قائمة سماح + سجل تدقيق؛ Registry وcmd/powershell خارج القائمة مرفوضة دائماً ولا يلغيها تأكيد.
- المستويات: safe تنفيذ فوري، medium معاينة وتأكيد واحد، critical تأكيد مزدوج أحمر.

> البروتوكول الرسمي ومحرك الصلاحيات: [../../bridge/PROTOCOL.md](../../bridge/PROTOCOL.md)
