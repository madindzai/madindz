---
id: history_snapshot
title: لقطة يدوية قبل التعديل
kind: bridge
tier: medium
source: bridge/madindz_bridge.py ACTIONS + tools/list
version: 1
sha256: c8bcfb78d9f8b4ab70c83d21282eafb1fb11c727ff9f71029d91edc79477e5db
---

# لقطة يدوية قبل التعديل (`history_snapshot`)

## الوصف
لقطة يدوية لملف في مجلد العمل قبل تعديل خارجي/خطر، ترجع عليها بـ`history_undo` وقت ما تحب.

## الأوامر المسموحة
- JSON-RPC 2.0: `tools/call` باسم `history_snapshot` أو `method:"history_snapshot"` (والقديم `{id,action,params}` متوافق).
- `history_snapshot` بـ`path` داخل workspace يخزن نسخة content-addressed ويرجع history_id.

## المدخلات المطلوبة
- - path (داخل MADINDZ-Workspace)

## شروط الأمان
- معاينة وتأكيد واحد؛ ملف أكبر من 4MB ما يتخزنش كـblob ويتقال صراحة عند محاولة التراجع.
- اقتران 6 أرقام + أصل مسموح + قائمة سماح + سجل تدقيق؛ Registry وcmd/powershell خارج القائمة مرفوضة دائماً ولا يلغيها تأكيد.

> البروتوكول الرسمي ومحرك الصلاحيات: [../../bridge/PROTOCOL.md](../../bridge/PROTOCOL.md)
