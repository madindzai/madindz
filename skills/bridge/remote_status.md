---
id: remote_status
title: حالة الجسر الهجين هاتف→حاسوب
kind: bridge
tier: safe
source: bridge/madindz_bridge.py ACTIONS + tools/list
version: 1
sha256: eb434d22033b0af866a5b2435aea54e375164d6b18a6336fa539cd7d95a2f529
---

# حالة الجسر الهجين هاتف→حاسوب (`remote_status`)

## الوصف
الجسر الهجين: أوامر من هاتف المستخدم لحاسوبه عبر WebRTC مباشر هاتف↔تبويب الحاسوب (إشارة يدوية نسخ/لصق، DTLS + AES-GCM بمفتاح داخل رمز العرض)، بلا خادم وسيط وبلا حساب. تبويب الحاسوب يمرر للجسر المحلي `ws://127.0.0.1:8765` مع `_source:"phone"`، والنتيجة/الملف (نص، لقطة شاشة) يرجع للهاتف فوراً على نفس القناة المشفرة مقسّماً. تحكم صوتي بالدارجة من الهاتف (`ar-DZ`) يطابق أوامر مسموحة فقط: فحص النظام/الشبكة، القرص، لقطة شاشة، نظم التنزيلات، النبض، المهارات، الجدولة، السجل.

## الأوامر المسموحة
- من الهاتف فقط `REMOTE_ALLOWED`: `remote_status, heartbeat, system_check, network_check, disk_report, audit_tail, screenshot, workspace_list/search/read, read_file, search_text, skill_list, skill_run, schedule_list/log, organize_downloads, cleanup_temp_preview, open_url, open_app`.
- JSON-RPC 2.0: `tools/call` باسم `remote_status` أو `method:"remote_status"` (والقديم `{id,action,params}` متوافق).

## المدخلات المطلوبة
- لا مدخلات. أوامر الهاتف تحمل `_source:"phone"` تلقائياً من واجهة الترحيل.

## شروط الأمان
- السياسة تُفرض في الجسر نفسه لا الواجهة فقط: `shell/click/type/key/gui_*/browser_fill/write/edit/delete/run_python/skill_save/delete/kill/schedule_add/cancel` من الهاتف مرفوضة outright ولا يلغيها تأكيد.
- المستويات كما هي: safe تنفيذ فوري، medium معاينة وتأكيد واحد **على الحاسوب** بنافذة «📱 أمر من هاتفك»، critical (حذف مؤقتات) تأكيد مزدوج أحمر على الحاسوب.
- اقتران الهاتف صريح من الحاسوب (إنشاء عرض + لصق جواب)، الجسر المحلي لازم يكون مربوطاً برمز 6 أرقام أولاً، أمر واحد في الوقت، حد سرعة وعدد، زر إيقاف فوري، وسجل تدقيق فيه `source:"phone"`.
- نفس Wi-Fi أفضل (مرشحات host بلا STUN/TURN — خصوصية وZero Egress؛ عبر شبكات مختلفة قد لا يتصل). لا أسرار في أي ملف.

> البروتوكول الرسمي ومحرك الصلاحيات: [../../bridge/PROTOCOL.md](../../bridge/PROTOCOL.md)
