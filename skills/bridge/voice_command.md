---
id: voice_command
title: أوامر صوتية بالدارجة Voice-to-Action
kind: bridge
tier: safe
source: bridge/madindz_bridge.py ACTIONS + tools/list
license: Apache-2.0
origin: existing-repository-file-external-origin-unverified
dependencies: unverified-see-body
permissions: tier-gated-local-bridge
cost: zero-dollar-policy
status: active-governance-unreviewed
version: 1
sha256: 84dcb8278d12c8d9baee9eeb51ded2bc6659f8c144b618b00dfc9fbfc80a0f23
---

# أوامر صوتية بالدارجة Voice-to-Action (`voice_command`)

## الوصف
واجهة أوامر صوتية بالدارجة (جزائرية/تونسية/مغربية/Arabizi): نص التفريغ من المتصفح يتحول لخطة أداة مسموحة مع مستوى تأكيدها وثقتها. **ليست بصمة بيومترية**: لا تسجيل بصمة صوت ولا تخزين ولا مقارنة، والصوت الخام ما يوصلش للجسر — غير النص.

## الأوامر المسموحة
- JSON-RPC 2.0: `tools/call` باسم `voice_command` أو `method:"voice_command"` (والقديم `{id,action,params}` متوافق).
- `transcript` + `execute:true`: الآمن يتنفذ فوراً؛ المتوسط/الحرج يرجع خطة (`action`+`params`+`confirm:once/double`) والواجهة تنادي الأداة نفسها فتظهر المعاينة والتأكيد المحلي على الحاسوب.
- أمثلة: «يا مادينز فحص النظام»، «نظم التنزيلات»، «احذف المؤقتات» (خطة حرجة)، «تراجع»، «افتح موقع example.com»، trigger مهارة محلية.

## المدخلات المطلوبة
- - transcript (نص، ≤300 حرف)، execute (اختياري)، _source:"phone" من الهاتف

## شروط الأمان
- ممنوع دائماً ويُرفض بلا خطة: powershell/cmd/registry/فورمات/حذف شامل وإيقاف الجسر بالصوت.
- من الهاتف: الهدف لازم يكون في `REMOTE_ALLOWED` وإلا خطة «أكّد على الحاسوب» بلا تنفيذ.
- اقتران + أصل مسموح + تدقيق؛ المستويات safe فوري/medium تأكيد واحد/critical مزدوج أحمر.
- اقتران 6 أرقام + أصل مسموح + قائمة سماح + سجل تدقيق؛ Registry وcmd/powershell خارج القائمة مرفوضة دائماً ولا يلغيها تأكيد.

> البروتوكول الرسمي ومحرك الصلاحيات: [../../bridge/PROTOCOL.md](../../bridge/PROTOCOL.md)

## الحوكمة
- الرخصة: Apache-2.0 حسب LICENSE المستودع؛ الاسم والشعار والصوت الثابت خارج ترخيص العلامة حسب NOTICE.
- الأصل والاعتماديات: غير موثقة خارجيًا بعد؛ أي اعتماد مذكور في الجسم يحتاج فحص رخصة قبل الاعتماد.
- الكلفة: صفر دولار؛ لا مسار مدفوع.
