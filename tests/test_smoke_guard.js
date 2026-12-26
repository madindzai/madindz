"use strict";
/* حارس Smoke Test: يمنع حذف فحص Backend/الوهمي/الأداء من CI ولا من السكربت. */
const fs = require("fs"), assert = require("assert"), path = require("path");
const root = path.join(__dirname, "..");
const read = (p) => fs.readFileSync(path.join(root, p), "utf8");
let checks = 0;
const ok = (cond, msg) => { assert(cond, msg); checks++; };

const wf = read(".github/workflows/tests.yml");
ok(wf.includes("node scripts/smoke_test.mjs"), "smoke step in Tests workflow");
ok(!/continue-on-error:\s*true/.test(wf), "smoke cannot be softened");

const smoke = read("scripts/smoke_test.mjs");
for (const needle of [
  "_worker.js", "/api/health", "no token -> 403", "fake token -> 403",
  "foreign hostname", "oversized token", "foreign origin",
  "missing secret fails closed", "AI never ran",
  "every initial script defer", "Turnstile script not in first load",
  "first-load gzip", "SMOKE_OK",
]) ok(smoke.includes(needle), "smoke covers: " + needle);
ok(!smoke.includes("madindz.eu.org/api/chat\"") || smoke.includes("new Request"),
   "smoke runs worker locally, no live calls");

const release = read("scripts/check_release.py");
ok(release.includes("scripts/smoke_test.mjs"), "release guard requires smoke script");
ok(release.includes("tests/test_smoke_guard.js"), "release guard requires smoke guard");

console.log(`smoke guard OK: ${checks} checks`);
