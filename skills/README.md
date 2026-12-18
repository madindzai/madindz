# مهارات MADINDZ — فهرس

كل مهارة ملف Markdown واحد فيه: **الوصف، الأوامر المسموحة، المدخلات المطلوبة، شروط الأمان** (+ prompt حرفي لمهارات الموقع).
الصيغة الموحدة `madindz-skill/1`: [SPEC.md](SPEC.md) (frontmatter version+sha256، مشاركة `#skill=`/`?skill=github:`، تنفيذ بمستويات أمان). القالب: [_template.md](_template.md) — مهارة جديدة = نسخ القالب + منفّذ في الكود + `python3 skills/build_index.py` (يولّد [index.json](index.json) بروابط مشاركة 68 مهارة و`skills.json`) + سطر في هذا الفهرس. التحقق: `build_index.py --check`.

## مهارات الموقع (15) — متوافقة skills.json والويبهوك

المصدر البشري هنا؛ `skills.json` في جذر المستودع يُولَّد منها بـ `python3 skills/build_index.py` ويُدفع، فيلتقطه ويبهوك GitHub → `POST /api/skills/sync` → KV (كتابة واحدة لكل دفع). لا تعدّل skills.json يدوياً بلا تعديل ملف المهارة.

| المهارة | الوصف المختصر |
|---|---|
| [محادثة عامة](site/chat.md) (`chat`) | رد نصي بالدارجة/لغة المستخدم |
| [كتابة](site/write.md) (`write`) | كتابة نص جاهز للنشر |
| [شرح](site/explain.md) (`explain`) | شرح مبسط خطوة بخطوة + مثال |
| [تلخيص](site/summarize.md) (`summarize`) | تلخيص نقاط قصيرة |
| [ترجمة](site/translate.md) (`translate`) | ترجمة دقيقة مع الحفاظ على الأسلوب |
| [برمجة](site/code.md) (`code`) | كتابة/إصلاح كود + شرح قصير |
| [صور](site/image.md) (`image`) | وصف صورة والجواب عنها (رؤية) |
| [تعليم وباكالوريا](site/bac.md) (`bac`) | ملخص، تمارين محلولة، تصحيح، خطة مراجعة |
| [توظيف](site/jobs.md) (`jobs`) | CV، رسالة تحفيزية، تحضير مقابلة |
| [إدارة](site/admin.md) (`admin`) | طلبات/رسائل رسمية، شرح استمارات، قائمة وثائق |
| [أستاذ التعليم](site/teacher.md) (`teacher`) | مذكرة درس، تمارين، تقويم وتصحيح نموذجي |
| [معلومات طبية](site/medical.md) (`medical`) | شرح معلومات صحية عامة |
| [تكوين](site/training.md) (`training`) | خطط تعلّم ودروس وتمارين ومتابعة |
| [خرائط ذكية](site/maps.md) (`maps`) | بطاقة مكان داخل الشات بلا GPS |
| [مخرج سينمائي](site/cinematic.md) (`cinematic`) | خطة مشاهد بالدارجة + أستوديو/كبسولات .mdz محلياً |

## أدوات الجسر المحلي (53) — JSON-RPC tools/list

البروتوكول الرسمي (methods/tiers/stdout-stderr/errors/auth/phone): [../bridge/PROTOCOL.md](../bridge/PROTOCOL.md) — جدول 48 أداة بمستوياتها ومسموح الهاتف.

| الأداة | المستوى | الوصف المختصر |
|---|---|---|
| [لقطة شاشة](bridge/screenshot.md) (`screenshot`) | safe | التقاط شاشة الحاسوب للتحقق البصري |
| [فتح رابط](bridge/open_url.md) (`open_url`) | medium | فتح رابط http/https في المتصفح الافتراضي |
| [فتح تطبيق](bridge/open_app.md) (`open_app`) | medium | فتح تطبيق من قائمة السماح (notepad/calc/explorer/chrome/edge) |
| [نقر](bridge/click.md) (`click`) | medium | نقر بإحداثيات على الشاشة |
| [كتابة نص](bridge/type.md) (`type`) | medium | كتابة نص (عربي عبر الحافظة) |
| [مفتاح](bridge/key.md) (`key`) | medium | ضغط مفتاح/اختصار من قائمة السماح |
| [أوامر قراءة فقط](bridge/shell.md) (`shell`) | safe | dir/echo/whoami/ipconfig/hostname/date/time فقط |
| [قراءة DOM](bridge/dom.md) (`dom`) | safe | جلب بنية صفحة ويب |
| [قالب صيانة](bridge/template.md) (`template`) | medium | تنفيذ قالب صيانة مسموح بالاسم |
| [سجل التدقيق](bridge/audit_tail.md) (`audit_tail`) | safe | عرض آخر عمليات الجسر |
| [قائمة مجلد العمل](bridge/workspace_list.md) (`workspace_list`) | safe | سرد ملفات ~/MADINDZ-Workspace |
| [بحث في مجلد العمل](bridge/workspace_search.md) (`workspace_search`) | safe | بحث نصي داخل ملفات workspace |
| [قراءة ملف عمل](bridge/workspace_read.md) (`workspace_read`) | safe | قراءة ملف من workspace |
| [إنشاء ملف عمل](bridge/write_file.md) (`write_file`) | medium | إنشاء/كتابة ملف داخل workspace |
| [تعديل ملف عمل](bridge/edit_file.md) (`edit_file`) | medium | تعديل ملف داخل workspace |
| [حذف ملف عمل](bridge/delete_file.md) (`delete_file`) | critical | حذف نهائي لملف داخل workspace |
| [Python معزول](bridge/run_python.md) (`run_python`) | medium | تشغيل سكربت Python معزول (cwd=workspace، ‎-I‎، مهلة 15s) |
| [فحص النظام](bridge/system_check.md) (`system_check`) | safe | نظام التشغيل، الذاكرة، القرص، مدة التشغيل |
| [ترتيب التنزيلات](bridge/organize_downloads.md) (`organize_downloads`) | safe/medium | معاينة (safe) أو نقل ملفات Downloads لمجلدات حسب النوع (medium) |
| [تقرير القرص](bridge/disk_report.md) (`disk_report`) | safe | أكبر المجلدات في المجلد الرئيسي |
| [فحص الشبكة](bridge/network_check.md) (`network_check`) | safe | إعدادات IP وping للبوابة المحلية |
| [تنظيف المؤقتات](bridge/cleanup_temp_preview.md) (`cleanup_temp_preview`) | safe/critical | معاينة حجم المؤقتات (safe) أو حذفها (critical) |
| [حفظ مهارة محلية (توليد ذاتي)](bridge/skill_save.md) (`skill_save`) | medium | حفظ سكربت Python لمهمة متكررة كمهارة محلية Markdown+script في مجلد الجسر `skills-local/<slug>/` |
| [قائمة المهارات المحلية](bridge/skill_list.md) (`skill_list`) | safe | سرد المهارات المحلية المحفوظة مع trigger لعرضها أزرار/استدعاء صوتي |
| [تشغيل مهارة محلية](bridge/skill_run.md) (`skill_run`) | medium | تشغيل سكربت مهارة محفوظة معزولاً (cwd=workspace، ‎-I‎، مهلة 15s)، مدخلات JSON عبر argv[1] |
| [حذف مهارة محلية](bridge/skill_delete.md) (`skill_delete`) | critical | حذف نهائي لمجلد مهارة محلية |
| [قراءة ملف عميقة](bridge/read_file.md) (`read_file`) | safe | نص/Word/Excel/PDF داخل workspace |
| [بحث نصي عميق](bridge/search_text.md) (`search_text`) | safe | بحث داخل محتوى الملفات والمستندات |
| [إنشاء مستند](bridge/doc_create.md) (`doc_create`) | medium | إنشاء docx/xlsx/pdf بـstdlib |
| [تعديل مستند](bridge/doc_edit.md) (`doc_edit`) | medium | تعديل Word/Excel، PDF بـpypdf |
| [بناء مشروع](bridge/project_scaffold.md) (`project_scaffold`) | medium | مشروع كامل داخل workspace |
| [فتح متصفح CDP](bridge/browser_open.md) (`browser_open`) | medium | Chrome/Edge محلي CDP مباشر + snapshot |
| [لقطة صفحة CDP](bridge/browser_snapshot.md) (`browser_snapshot`) | safe | استخراج نص وعناصر مرقمة |
| [ملء استمارة CDP](bridge/browser_fill.md) (`browser_fill`) | medium | ملء خانات بمعاينة، بلا إرسال تلقائي |
| [نقر عنصر CDP](bridge/browser_click.md) (`browser_click`) | medium | نقر عنصر + snapshot تحقق |
| [لقطة GUI Vision](bridge/gui_snapshot.md) (`gui_snapshot`) | safe | لقطة + إحداثيات normalized 0-1000 |
| [نقر GUI Vision](bridge/gui_click.md) (`gui_click`) | medium | نقر بإحداثيات من اللقطة + تحقق |
| [كتابة GUI Vision](bridge/gui_type.md) (`gui_type`) | medium | نقر خانة ثم كتابة نص |

| [نبض الحالة](bridge/heartbeat.md) (`heartbeat`) | safe | حالة حية ومهام وموعد جاي |
| [حالة الجسر الهجين](bridge/remote_status.md) (`remote_status`) | safe | أوامر هاتف→حاسوب WebRTC بلا خادم، صوت دارجة، نتيجة ترجع للهاتف |
| [أوامر صوتية بالدارجة](bridge/voice_command.md) (`voice_command`) | safe | نص صوتي دارجة ← خطة مسموحة؛ آمن ينفذ، متوسط/حرج بتأكيد محلي؛ بلا بصمة بيومترية |
| [سجل التراجع الزمني](bridge/history_list.md) (`history_list`) | safe | لقطات قبل كل تعديل، الأحدث أولاً |
| [تراجع زمني](bridge/history_undo.md) (`history_undo`) | medium | رجوع ملف/مشروع/مهارة/نقل/جدولة كما كان، رفض عند تبدل بعد اللقطة |
| [لقطة يدوية](bridge/history_snapshot.md) (`history_snapshot`) | medium | لقطة ملف workspace قبل تعديل خطر |
| [جدولة مهمة](bridge/schedule_add.md) (`schedule_add`) | medium | فعل/مراقبة/فحص موقع/تذكير، cron/daily/interval |
| [قائمة المهام](bridge/schedule_list.md) (`schedule_list`) | safe | مهام وحالتها |
| [إلغاء مهمة](bridge/schedule_cancel.md) (`schedule_cancel`) | medium | إلغاء بالمعرف |
| [سجل الجدولة](bridge/schedule_log.md) (`schedule_log`) | safe | آخر أحداث الجدولة |

## قواعد الهيكلة

- ملف واحد لكل مهارة، والأقسام الأربعة إلزامية بنفس الترتيب والعناوين.
- Frontmatter: `id/title/kind` دائماً، `persona` للموقع، `tier` للجسر، `source` للمنفّذ.
- أي تغيير prompt موقع = تعديل ملف المهارة ثم توليد skills.json ثم دفع (الويبهوك يحدّث KV).
- أي أداة جسر جديدة = ملف هنا + ACTIONS + validate + tier في الجسر، بلا استثناء.
- توليد ذاتي محلي: `skill_save` يحفظ مهمة متكررة في `skills-local/<slug>/` (SKILL.md بنفس الأقسام الأربعة + script.py) بعد معاينة وتأكيد وفحص AST؛ `skill_list` يعرضها أزرار/trigger صوتي، `skill_run` يشغّلها معزولة بعد تحقق sha256، `skill_delete` حرج.
- لا أسرار في أي ملف مهارة أبداً.

- جدولة/نبض/مراقبة (2026-12-17): `heartbeat/schedule_add/list/cancel/log` — آمن تلقائي، متوسط/حرج بلا تأكيد حاضر لا يعمل أبداً؛ إشعارات ذكية WebSocket + نظام محلي + webhook خارجي اختياري بموافقة صريحة.
