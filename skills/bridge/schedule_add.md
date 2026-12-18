---
id: schedule_add
title: جدولة مهمة
kind: bridge
tier: medium
source: bridge/madindz_bridge.py ACTIONS + tools/list
version: 1
sha256: 99b7097adf308234858980e3678875d416c2072a21acd9ba63e3537a371b5b3b
---

# جدولة مهمة (`schedule_add`)

## الوصف
جدولة فعل/مراقبة مجلد/فحص موقع/تذكير صباحي بتوقيت delay/interval/daily/cron. أداة جسر محلي اختياري (Windows، `ws://127.0.0.1:8765`) بمستوى صلاحية **medium**.

## الأوامر المسموحة
- JSON-RPC 2.0: `tools/call` باسم `schedule_add` أو `method:"schedule_add"` (والقديم `{id,action,params}` متوافق).

## المدخلات المطلوبة
- name، kind، action+params أو folder أو url أو message، توقيت واحد، max_runs≤1000، timeout≤300، notify اختياري

## شروط الأمان
- إنشاء بتأكيد؛ آمن يتنفذ وحده، متوسط/حرج لا يعمل بلا تأكيد حاضر وقت التنفيذ (مهلة 120s)؛ webhook خارجي https بموافقة صريحة في المعاينة؛ أسرار مرفوضة؛ حد 50 مهمة
- اقتران 6 أرقام + أصل مسموح + قائمة سماح + سجل تدقيق؛ Registry وcmd/powershell خارج القائمة مرفوضة دائماً ولا يلغيها تأكيد.
- المستويات: safe تنفيذ فوري، medium معاينة وتأكيد واحد، critical تأكيد مزدوج أحمر.

> البروتوكول الرسمي ومحرك الصلاحيات: [../../bridge/PROTOCOL.md](../../bridge/PROTOCOL.md)
