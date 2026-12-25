---
id: history_snapshot
title: لقطة يدوية قبل التعديل
kind: bridge
tier: medium
source: bridge/madindz_bridge.py ACTIONS + tools/list
license: Apache-2.0
origin: existing-repository-file-external-origin-unverified
dependencies: unverified-see-body
permissions: tier-gated-local-bridge
cost: zero-dollar-policy
status: active-governance-unreviewed
version: 1
sha256: 525b847c384876387ffe8b0c54956816123c42444d5d9ce62c44769e787171b4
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

## الحوكمة
- الرخصة: Apache-2.0 حسب LICENSE المستودع؛ الاسم والشعار والصوت الثابت خارج ترخيص العلامة حسب NOTICE.
- الأصل والاعتماديات: غير موثقة خارجيًا بعد؛ أي اعتماد مذكور في الجسم يحتاج فحص رخصة قبل الاعتماد.
- الكلفة: صفر دولار؛ لا مسار مدفوع.
