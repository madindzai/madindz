---
id: <skill-id>
title: <العنوان>
kind: site | bridge | bridge-local
persona: general        # site only
tier: safe | medium | critical   # bridge only
source: <الملف المنفّذ>
mode: auto | human   # site only
license: Apache-2.0
origin: unverified
dependencies: unverified-see-body
permissions: prompt-only-no-code | tier-gated-local-bridge
cost: zero-dollar-policy
status: active-governance-unreviewed
version: 1
sha256: <يُولَّد بـ build_index.py>
---

# <العنوان> (`<skill-id>`)

## الوصف
<سطر أو سطران: ماذا تفعل ولمن>

## الأوامر المسموحة
- <الأمر/الاستدعاء بالضبط، وما لا يُسمح>

## المدخلات المطلوبة
- <كل مدخل: الاسم، النوع، إلزامي/اختياري، الحدود>

## شروط الأمان
- <المستوى، التأكيد، القوائم البيضاء، الحدود، ما يُرفض دائماً>

## الحوكمة
- الرخصة والأصل والاعتماديات والكلفة بصدق؛ unverified إذا لم تثبت.

## Prompt (متوافق skills.json)   <!-- مهارات الموقع فقط -->
<نص prompt حرفياً كما في skills.json>
