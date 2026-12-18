# الحسابات والحالة — بلا أسرار

> لا قيم مفاتيح ولا كلمات سر هنا أبداً. الأسرار في Cloudflare Worker Secrets وإدخال آمن فقط.

| الخدمة | الحساب/المورد | الحالة (2026-12-17) |
|---|---|---|
| Cloudflare | منطقة `madindz.eu.org`، Pages رئيسي+أستوديو، Worker `madindz-api`، AI Gateway `madindz` | مربوط ومتحكم فيه؛ بريد DNS لا يُمسّ إلا بموافقة مالك |
| GitHub | `madindzai` باسم MADINDZ وشعار MDZ (اسم `madindz` محجوز) | مستودع عام `madindzai/madindz` فيه المصدر و`skills.json`؛ ويبهوك مهارات → KV يعمل (ping 200، `/api/skills` مصدره kv) |
| GitHub OAuth | تطبيق MADINDZ لمزامنة الذاكرة | مفعّل حياً (`configured:true`)، مستودع خاص `madindz-memory-vault` عند أول مزامنة |
| Gmail | `kmadindz@gmail.com` باسم MADINDZ وشعار MDZ وتوقيع افتراضي بالموقع و`content@` | كلمة سر بُدّلت والتحقق بخطوتين فُعّل 2026-12-17 بعد تنبيه نشاط مشبوه قديم |
| Tavily | حساب باسم الموقع | بحث حي مفعّل في الموقع ومتحقق ببحث حقيقي |
| OpenRouter | مفتاح MADINDZ | مفعّل عبر AI Gateway (`openrouter:active` في health) |
| بريد الموقع | `content@madindz.eu.org` | قاعدة توجيه مفعّلة لنفس Gmail الموثّق لقاعدة `contact@` |

## حدود معروفة

- دفع GitHub عبر الموصّل 403: الموصّل مربوط بحساب آخر غير `madindzai`؛ الرفع الحالي من المتصفح. الحل عند الحاجة: إضافة حساب `madindzai` وتثبيت التطبيق على مستودعه.
- حسابات البرنامج (MK بصمة) منفصلة تماماً ولا تُخلط هنا.
- الروابط القديمة (Blogspot/Twitter) وSnyk حُذفت؛ كل شيء تابع لـMADINDZ وموحد.
- مكان Google Maps القديم (`madindz.com`/MadeInDz الرويبة، «مغلق مؤقتاً» بلقطة 2026-12-18): المالك يقول إنه له بحساب `koudrimustapha@gmail.com`، والملكية/صورة الحساب غير مثبتتين من هنا؛ لا تعديل/حذف/دمج قبل لقطة Business Profile تثبت الإدارة. موقعنا الرسمي `madindz.eu.org` لا `madindz.com`. الخطة: `../MAPS-place-settings.md`.
