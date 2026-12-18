# MADINDZ

مساعد أصلي بالدارجة الجزائرية والتونسية والمغربية والفصحى.
الموقع: https://madindz.eu.org — الأستوديو: https://studio.madindz.eu.org

## البنية

- الجذر: واجهة الموقع (`index.html` + `app.js` + `app.css`) و`_worker.js` (API على `/api/*`) و`_headers` و`skills.json`.
- `studio/`: أستوديو الفيديو المحلي (مشروع Pages منفصل `madindz-studio`).
- `bridge/`: جسر ويندوز المحلي (مصدر؛ `madindz-bridge.zip` في الجذر هو أصل التنزيل المنشور).
- `skills/` + `capsule/`: مهارات موحدة `madindz-skill/1` وكبسولات `.mdz`.
- `wrangler.toml`: خريطة نشر بالأسماء فقط — لا قيم سرية أبداً.
- `SYNC-MANIFEST.json`: أحجام وMD5 لقطة المزامنة.
- `scripts/audit-sync.py`: تدقيق محلي/حي/GitHub و`/api/skills`.

## النشر والاسترجاع

1. ناشر واحد في كل مرة، لقطة ثابتة، بالتتابع: Worker ثم Pages الرئيسي ثم الأستوديو.
2. بعد النشر: تطهير كاش، ثم `scripts/audit-sync.py` وفحص حي متكرر (200 + MD5 + ترويسات).
3. إن انكسر شيء: rollback فوري لآخر نشر سليم في Cloudflare Pages/Workers، ثم إصلاح محلياً.
4. دفع `main` هنا يطلق ويبهوك المهارات الموقّع فيحدّث KV من `skills.json` عند نفس الـcommit.
5. الأسرار في Cloudflare Worker Secrets فقط؛ لا تُكتب في الكود ولا في هذا المستودع.
