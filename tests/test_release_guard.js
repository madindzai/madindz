"use strict";
// حارس تحصين التحديثات: يمنع حذف بوابات CI ولا حماية الفرع ولا الرجوع من التوثيق.
const fs = require("fs"), assert = require("assert"), path = require("path");
const root = path.join(__dirname, "..");
const read = (p) => fs.readFileSync(path.join(root, p), "utf8");
let checks = 0;
const ok = (cond, msg) => { assert(cond, msg); checks++; };

const wf = read(".github/workflows/tests.yml");
ok(/^name: Tests$/m.test(wf), "workflow name Tests (required check)");
ok(/^\s+tests:$/m.test(wf), "job id tests (branch protection)");
ok(wf.includes("branches: [main]") && wf.includes("pull_request:"), "triggers push main + PR");
ok(wf.includes("permissions:\n  contents: read"), "least privilege contents:read");
ok(wf.includes("scripts/check_voice.py voice-madindz.mp3"), "voice check step (مصطفى)");
ok(wf.includes("skills/build_index.py --check"), "skills governance step");
ok(wf.includes("scripts/check_release.py"), "release guard step");
ok(wf.includes("for f in tests/*.js") && wf.includes("for f in tests/*.py"), "all tests run");
ok(!/continue-on-error:\s*true/.test(wf), "no continue-on-error weakening");
ok(!wf.includes("secrets."), "no secrets in Tests workflow");

const owners = read(".github/CODEOWNERS");
ok(/^\* @madindzai$/m.test(owners), "CODEOWNERS owner reviews everything");

const workflow = read("WORKFLOW.md");
for (const needle of ["تحصين التحديثات", "حماية الفرع", "ما يندمجش إلا بعد نجاح Tests", "الرجوع", "rollback", "Turnstile صامت", "حوكمة المهارات", "فحص الصوت"]) {
  ok(workflow.includes(needle), "WORKFLOW hardening: " + needle);
}

const pr = read(".github/PULL_REQUEST_TEMPLATE.md");
for (const needle of ["Tests", "Preview", "rollback", "صوت مصطفى", "Turnstile", "أسرار"]) {
  ok(pr.includes(needle), "PR template: " + needle);
}

const release = read("scripts/check_release.py");
for (const needle of ["SYNC-MANIFEST.json", "HUMAN_SKILLS", "SECRET_PATTERNS", "REQUIRED_GATES", "RELEASE_CHECK_OK", "RELEASE_CHECK_WARN", "الضرر الحقيقي فقط"]) {
  ok(release.includes(needle), "check_release: " + needle);
}

for (const needle of ["حراس المستقبل", "ضرر حقيقي فقط", "لا يوقفون اختبار أو دفع"]) {
  ok(workflow.includes(needle), "WORKFLOW future guards: " + needle);
}
console.log(`release guard OK: ${checks} checks`);
