# MADINDZ Agent Skills

مهارات وكيل منظمة على طريقة Addy Osmani (سير عمل صارم + بوابات تحقق، لا برومبتات طويلة تُعاد)، بتنفيذنا الخاص. كل مهارة مجلد صغير فيه `SKILL.md`: غرض، مدخلات، خطوات، بوابات تحقق بالدليل، ممنوعات، معيار إتمام. MCP-ready: تعريف المدخلات/المخرجات/البوابات ثابت لأي ربط MCP مستقبلي.

| Skill | Surface / السطح | Guard tests / الحراس |
|---|---|---|
| madindz-chat-quality | المحادثة الرئيسية | tests/test_dialect_identity.js, tests/test_reply_clean.js |
| madindz-studio-video | Studio (فيديو/سالفي/إعادة تأطير) | tests/test_studio_unified.js |
| madindz-poster | Poster wing | tests/test_platform_policy.js, tests/test_poster_worker_share.js |
| madindz-tech | تقني /tech والجسر | tests/test_tech_page.js, tests/test_tech_draft_routing.js |
| madindz-speed-quality | السرعة وجودة الويب | tests/test_speed_fast_reply.js, tests/test_web_quality.js |
| madindz-publish | النشر والتحقق الحي | tests/test_release_guard.js, tests/test_agent_skills.js |

قاعدة عامة: الدليل قبل الادعاء، الأسرار بيد المالك فقط، لا نشر بلا موافقة، لا أرقام وهمية.
