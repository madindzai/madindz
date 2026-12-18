# MADINDZ Bridge — JSON-RPC Tool Protocol (رسمي)

> المرجع الرسمي لبروتوكول الجسر المحلي. مصدر الحقيقة عند التعارض هو
> `madindz_bridge.py`؛ أي تغيير بروتوكول = تحديث الكود وهذا الملف ومهارات
> `../skills/bridge/` في نفس الدفعة. آخر مطابقة مختبرة: 2026-12-17 (53 أداة).

## 1) النقل والأمان قبل البروتوكول

- العنوان: `ws://127.0.0.1:8765` فقط (loopback؛ لا شبكة ولا عن بُعد).
  نقطة الدخول `bridge_server.py`، النواة `madindz_bridge.py` (stdlib فقط).
- **Origin وحيد حرفياً** `https://madindz.eu.org` لترقية WebSocket وpreflight
  Private Network Access. www/localhost/مفقود/مكرر/أجنبي/حيل suffix = `403`
  قبل الترقية. `Host` لازم `127.0.0.1:8765` أو `localhost:8765`
  (ضد DNS rebinding)، والعميل لازم loopback.
- صفحة حالة `GET http://127.0.0.1:8765/` تعرض رمز الاقتران محلياً فقط.
- رمز الاقتران عامل ثانٍ بعد Origin: بلا `auth` ناجح لا يُنفَّذ أي شيء
  (حتى `ping` و`tools/list` و`kill`).

## 2) شكل الرسائل

طلب JSON-RPC 2.0 (رسالة WebSocket نصية واحدة = طلب واحد):

```json
{"jsonrpc":"2.0","id":1,"method":"tools/call",
 "params":{"name":"system_check","arguments":{}}}
```

- `id` يرجع كما هو في الرد (رقم/نص). بلا `id` الرد يحمل `id:null`
  (لا توجد notifications صامتة من العميل في هذا البروتوكول).
- يُعتبر الطلب JSON-RPC إذا `jsonrpc=="2.0"` **أو** وُجد `method`.
- توافق رجعي كامل مع الشكل القديم، بلا تغيير:

```json
{"id":1,"action":"system_check","params":{}}
```

  ورده القديم: `{"id":1,"ok":true,"result":{...},"error":null}`.

## 3) الطرق (methods)

| الطريقة | المعنى |
|---|---|
| `auth` | اقتران: `params:{"token":"<رمز 6 أرقام أو token المحلي>"}` |
| `ping` | نبض: يرجع `pong` + حالة heartbeat (بعد auth) |
| `tools/list` | قائمة الأدوات الـ53 مع مستوى كل واحدة الافتراضي |
| `tools/call` | استدعاء أداة: `params:{"name":"<tool>","arguments":{...}}` |
| `<tool>` مباشرة | `method:"system_check"` مع `params` = مدخلات الأداة |
| `template` | موزّع قوالب صيانة: `params:{"template":"<id>", ...}` يتحول داخلياً للأداة نفسها قبل فحص الهاتف/التأكيد |
| `kill` | إيقاف فوري للجسر (محلي فقط؛ من الهاتف مرفوض دائماً) |

`auth/ping/kill/tools/list` طرق بروتوكول، ليست ضمن أدوات `tools/list` الـ53.

### رد `auth` الناجح

`result.result` فيه: `bridge:"madindz"`،
`protocol:"json-rpc-2.0+legacy"`، `actions` (أسماء الـ44)،
`tools` (الاسم+المستوى)، `capabilities`
(`screenshot/control/cdp_browser/gui_vision/docs/scheduler/phone_remote`)،
`templates`، `local_skills`، `heartbeat`، `schedules`، ووصف `tiers`.
رمز غلط = خطأ `-32001`؛ 8 محاولات فاشلة تقفل الاقتران لهذه الجلسة.

## 4) شكل النتيجة (stdout/stderr)

كل نجاح JSON-RPC يرجع غلافاً موحداً يبني عليه النموذج خطوته التالية:

```json
{"jsonrpc":"2.0","id":1,"result":{
  "ok":true,"tool":"run_python","tier":"medium",
  "stdout":"...","stderr":"...","result":{ "...": "مخرجات الأداة الخام" }}}
```

- `stdout`/`stderr` منفصلان فعلاً في `shell` و`run_python` و`skill_run`
  (مع `returncode` داخل `result`)؛ حدود القص: shell ‏2000 حرف،
  python/skill ‏4000 حرف لكل قناة.
- أداة ترجع `output` بلا `stdout` → تُنسخ `output` إلى `stdout` الغلاف.
- `tier` في الغلاف هو المستوى **الفعلي لهذا الاستدعاء** (يراعي `mode`
  في الأدوات الديناميكية وقالب `template` بعد التوزيع).

## 5) الأخطاء

```json
{"jsonrpc":"2.0","id":1,"error":{"code":-32003,"message":"...",
 "data":{"tool":"shell","tier":"safe","stdout":"","stderr":"..."}}}
```

| الكود | المعنى |
|---|---|
| `-32700` | JSON غير صالح (parse) — الرد `id:null` |
| `-32600` | طلب غير صالح (محجوز؛ غير مستعمل حالياً) |
| `-32601` | طريقة/أداة غير موجودة (محجوز؛ الأداة غير المسموحة ترجع `-32003`) |
| `-32602` | params فاسدة: ليست كائناً، أو `tools/call` بلا `name`/`arguments` كائن، أو `method` مفقود |
| `-32001` | غير مقترن / رمز اقتران غلط (auth) |
| `-32003` | ممنوع: فعل غير مسموح، أو فعل مرفوض من الهاتف |
| `-32004` | المستخدم رفض التأكيد محلياً (confirm) |
| `-32603` | خطأ تنفيذ داخلي/تحقق مدخلات (رسالته عربية صريحة) |

## 6) إشعارات الخادم

إشعار ذكي عند تحقق شرط مجدول يصل العملاء المقترنين بلا `id`:

```json
{"jsonrpc":"2.0","method":"notifications/message",
 "params":{"type":"notification","kind":"...","title":"...",
           "message":"...","time":"ISO","job":"id|null","name":"..."}}
```

## 7) محرك الصلاحيات — 3 مستويات

ترتيب الفرض في الجسر نفسه (لا الواجهة): **auth ← allowlist ← فحص مصدر
الهاتف ← validate ← تأكيد حسب المستوى ← تنفيذ ← تدقيق** (`audit.jsonl`
فيه `tier` و`source`، بلا أسرار أبداً).

| المستوى | التنفيذ | الأدوات |
|---|---|---|
| 🟢 `safe` Auto-Run | فوري بلا نافذة، مع تدقيق | قراءة/فحص/بحث فقط (الجدول §9) |
| 🟡 `medium` Preview & Confirm | معاينة (diff/ملخص/أمر) + تأكيد واحد محلي | إنشاء/تعديل/فتح/نقر/كتابة/Python معزول/جدولة |
| 🔴 `critical` Strict Gate | إيقاف + تأكيد مزدوج صريح، الأمر بالأحمر | `delete_file`، `skill_delete`، حذف المؤقتات |
| ⛔ ممنوع دائماً | الرفض لا يلغيه أي تأكيد | Registry، cmd/powershell خارج allowlist، مسارات خارج workspace، أداة غير موجودة |

مستوى ديناميكي حسب `mode`: `organize_downloads` ‏preview=safe /
execute=medium؛ `cleanup_temp_preview` ‏preview=safe / delete=critical.
في `tools/list` يظهر المستوى الافتراضي (preview) لهاتين.
`template` مستواه الافتراضي medium في القائمة، والفعلي مستوى القالب
الموزَّع إليه. الجدولة: safe يعمل وحده في وقته؛ medium/critical بلا
تأكيد مالك حاضر وقت التنفيذ لا يعمل أبداً (تخطي مسجل + إشعار).

## 8) مصدر الهاتف (`_source:"phone"`)

الهاتف يقترن WebRTC مباشرة بتبويب الحاسوب (بلا خادم وسيط)، والتبويب
يرحّل للجسر مع `arguments._source:"phone"`. السياسة تُفرض في الجسر:

- مسموح فقط `REMOTE_ALLOWED` (22 أداة، علامة 📱 في الجدول).
- الباقي مرفوض دائماً (`-32003`) ولا يلغيه تأكيد — ومنه
  `shell/click/type/key/gui_*/browser_*/write/edit/delete/run_python/
  skill_save/skill_delete/schedule_add/schedule_cancel/kill`.
- medium/critical المسموحة من الهاتف (مثل `open_url`، `skill_run`،
  حذف المؤقتات) تطلب تأكيدها **على الحاسوب** بنافذة «📱 أمر من هاتفك».
- التدقيق يسجل `source:"phone"`؛ أي قيمة `_source` أخرى = `local`.

## 9) جدول الأدوات الـ53 (مطابق `ACTIONS` + مهارات `skills/bridge/`)

| الأداة | المستوى | 📱 هاتف |
|---|---|---|
| `audit_tail` | safe | ✅ |
| `browser_click` | medium | — |
| `browser_fill` | medium | — |
| `browser_open` | medium | — |
| `browser_snapshot` | safe | — |
| `cleanup_temp_preview` | safe/critical (`mode`) | ✅ |
| `click` | medium | — |
| `delete_file` | critical | — |
| `disk_report` | safe | ✅ |
| `doc_create` | medium | — |
| `doc_edit` | medium | — |
| `dom` | safe | — |
| `edit_file` | medium | — |
| `gui_click` | medium | — |
| `gui_snapshot` | safe | — |
| `gui_type` | medium | — |
| `heartbeat` | safe | ✅ |
| `history_list` | safe | ✅ |
| `history_snapshot` | medium | — |
| `history_undo` | medium | — |
| `key` | medium | — |
| `network_check` | safe | ✅ |
| `open_app` | medium | ✅ |
| `open_url` | medium | ✅ |
| `organize_downloads` | safe/medium (`mode`) | ✅ |
| `project_scaffold` | medium | — |
| `read_file` | safe | ✅ |
| `remote_status` | safe | ✅ |
| `run_python` | medium | — |
| `schedule_add` | medium | — |
| `schedule_cancel` | medium | — |
| `schedule_list` | safe | ✅ |
| `schedule_log` | safe | ✅ |
| `screenshot` | medium | ✅ |
| `search_text` | safe | ✅ |
| `shell` | safe (allowlist قراءة فقط) | — |
| `skill_delete` | critical | — |
| `skill_list` | safe | ✅ |
| `skill_run` | medium | ✅ |
| `skill_save` | medium | — |
| `system_check` | safe | ✅ |
| `template` | medium (فعلياً مستوى القالب) | عبر القالب |
| `type` | medium | — |
| `video_auto_edit` | medium | — |
| `video_install_ffmpeg` | critical | — |
| `video_setup` | medium | — |
| `video_status` | safe | — |
| `video_style_save` | medium | — |
| `voice_command` | safe (خطة/تنفيذ آمن برك) | ✅ |
| `workspace_list` | safe | ✅ |
| `workspace_read` | safe | ✅ |
| `workspace_search` | safe | ✅ |
| `write_file` | medium | — |

عدّ المستويات الافتراضية: safe ‏24، medium ‏26، critical ‏3 = 53.
`voice_command` آمن كأداة: ينفذ الهدف الآمن برك، والمتوسط/الحرج يرجع خطة تتنادى كأداة حقيقية فتطلب تأكيدها المحلي. `history_undo` متوسط بمعاينة، ويرفض لو تبدل الملف بعد اللقطة إلا بـ`force:true` صريح.
مدخلات كل أداة وشروط أمانها التفصيلية في `../skills/bridge/<tool>.md`.

المونتاج الآلي (2026-12-18): `video_setup` تجهيز مرة واحدة (فحص FFmpeg + `~/MADINDZ/Footage Raw`/`Output`، الناقص سؤال آه/لا بلا تثبيت)، `video_style_save` إلهام محلي (روابط تُخزن لا تُفتح + إيقاع يضبط قص السكوت)، `video_auto_edit` قص سكوت + 9:16 + ترجمة محروقة بعد الدمج من `.srt` جانبي (يُعاد توقيته على خط القص)/`caption_text`/`caption_texts`، خرج باسم فريد والأصلي لا يُمس، `video_install_ffmpeg` التثبيت الوحيد (winget، critical مزدوج)، `video_status` قراءة فقط. كبسولة `capsule/examples/auto-montage.mdz` تجمع الخطوات.
