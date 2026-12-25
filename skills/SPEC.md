# MADINDZ Skill Spec — `madindz-skill/1` (أصلي)

صيغة موحدة واحدة لكل مهارة: موقع، أداة جسر، أو مهارة محلية مولّدة ذاتياً.
قابلة للتوسع (ملف جديد = مهارة جديدة)، للمشاركة برابط، وللتنفيذ عبر الجسر.

## 1) الملف

Markdown واحد + frontmatter، والأقسام الأربعة إلزامية بنفس الترتيب:

```markdown
---
id: bac                 # [a-z0-9_-]{1,40} فريد
title: تعليم وباكالوريا
kind: site              # site | bridge | bridge-local
persona: general        # site فقط
tier: medium            # bridge/bridge-local: safe|medium|critical
trigger: حضرني للباك    # اختياري: عبارة صوتية
source: <المنفّذ>
mode: auto            # site: auto|human
license: Apache-2.0
origin: unverified
dependencies: unverified-see-body
permissions: prompt-only-no-code
cost: zero-dollar-policy
status: active-governance-unreviewed
version: 1
sha256: <بصمة التحقق — تُولَّد، لا تُكتب يدوياً>
---

# العنوان (`id`)
## الوصف
## الأوامر المسموحة
## المدخلات المطلوبة
## شروط الأمان
## الحوكمة
## Prompt (متوافق skills.json)   <!-- site فقط -->
```

## 2) بصمة التحقق (checksum)

`sha256` على الصيغة القانونية UTF-8:
`madindz-skill-v1\n{id}\n{kind}\n{title}\n{persona|tier}\n{body.strip()}\n{code.strip()}\n`
(`code` للمهارات المحلية فقط، فارغ لغيرها). أي عبث بالمحتوى يكسر البصمة
ويُرفض الاستيراد/التشغيل. البصمة إثبات سلامة لا توقيع هوية: الثقة من
المصدر (مستودع رسمي/رابط من شخص تثق فيه) + تأكيدك قبل أي تطبيق.

## 3) الفهرس والتوليد

`python3 skills/build_index.py` يحدّث البصمات ويولّد:
- `skills/index.json` — كتالوج الكل مع روابط مشاركة لكل مهارة.
- `skills.json` (جذر المستودع) — مهارات الموقع للويبهوك GitHub→KV.
`--check` يتحقق فقط: أقسام، بصمات، تفرّد ids، ومطابقة tier مع كود الجسر.

## 4) المشاركة برابط (بلا خادم)

- **رابط ذاتي `#skill=<gzip+base64url>`**: الحزمة `{v:1,kind:"skill-pack",skill:{…}}`
  داخل الرابط نفسه — أي حامل للرابط يقرأها. الاستيراد: فكّ → تحقق بصمة →
  تأكيد صريح → تطبيق حسب النوع (تحت). روابط كل المهارات في `index.json`.
- **رابط GitHub `?skill=github:owner/repo[/path]`**: الموقع يجلب `skills.json`
  أو ملف مهارة `.md` من مستودع عام عبر `/api/skill-link` (تنظيف + حدود حجم)،
  يعرضه كمحتوى غير موثوق، ولا يطبّق إلا بتأكيدك.

## 5) التنفيذ حسب النوع ومستوى الأمان

| kind | التنفيذ | الأمان |
|---|---|---|
| `site` | prompt يُحفظ محلياً في جهازك ويوجّه الرد | تأكيد استيراد؛ لا كود |
| `bridge` | أداة مدمجة عبر JSON-RPC `tools/call` للجسر المحلي | tier الأداة: safe فوري، medium معاينة+تأكيد على الحاسوب، critical تأكيد مزدوج أحمر — الاستيراد وحده لا ينفّذ شيئاً |
| `bridge-local` | سكربت Python يُحفظ في الجسر `skill_save` ثم `skill_run` | فحص AST + بصمة + تأكيد حفظ وكل تشغيل؛ PowerShell/cmd/registry ممنوعة دائماً |

من الهاتف (`_source:"phone"`) تبقى قائمة `REMOTE_ALLOWED` مفروضة في الجسر
نفسه مهما كان مصدر المهارة. لا مهارة مستوردة تتجاوز مستوى أمانها أبداً.

## 6) التوسع

مهارة جديدة = نسخ [_template.md](_template.md) + منفّذ في الكود +
`build_index.py` + سطر في [README.md](README.md). لا تسجيل مركزي، لا حساب.
