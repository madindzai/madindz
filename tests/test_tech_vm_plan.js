const fs = require("fs");
const path = require("path");
const root = path.join(__dirname, "..");
const read = (name) => fs.readFileSync(path.join(root, name), "utf8");
let checks = 0;
function ok(cond, label) {
  checks++;
  if (!cond) throw new Error("FAIL: " + label);
}

const plan = read("TECH-VM-BRIDGE-PLAN.md");
for (const phrase of [
  "الموقع يتواصل فقط",
  "لا MCP/CLI مكشوف",
  "VM هي مكان التنفيذ الافتراضي",
  "Windows-MCP",
  "Agent TARS",
  "UI-TARS Desktop",
  "Stagehand",
  "Browser Use",
  "QEMU + WHPX",
  "Docker Desktop",
  "Playwright",
  "WebRTC",
  "عرض VM للهاتف فقط",
  "stdio محلي اختياري فقط",
  "browser_observe",
  "browser_extract",
  "الهاتف لا ينفذ",
  "ليست حية",
  "Freefall",
  "معاينة جافة قبل فعل",
  "بوابة أمان في الجسر",
  "Background داخل VM",
]) ok(plan.includes(phrase), "plan contains " + phrase);
ok(plan.includes("```mermaid"), "plan has Mermaid diagram");
ok(plan.includes("```text"), "plan has ASCII diagram");
ok(!/(?:sk-|ghp_|AKIA)[A-Za-z0-9_-]{16,}/.test(plan), "plan has no secret-like token");

const index = read("index.html");
const css = read("app.css");
ok(index.includes('id="pcVmPlan"'), "folded VM plan exists in tech panel");
ok(index.includes("الموقع يتواصل فقط"), "site communication-only copy");
ok(index.includes("الجسر يؤكد"), "bridge confirmation copy");
ok(index.includes("VM تنفذ"), "VM execution copy");
ok(index.includes("النتيجة ترجع"), "result return copy");
ok(index.includes("تصميم قادم"), "honest not-ready label");
ok(index.includes("معاينة جافة بعناصر مرقمة"), "dry-run numbered preview copy");
ok(index.includes("بوابة أمان قبل إرسال/حذف/دفع/كلمة سر"), "safety gate copy");
const pcMore = index.indexOf('id="pcMore"');
const pcVmPlan = index.indexOf('id="pcVmPlan"');
ok(pcMore >= 0 && pcVmPlan > pcMore, "VM plan is inside folded pcMore");
ok(!/<details[^>]*id="pcVmPlan"[^>]*\sopen(?:\s|>)/.test(index), "VM plan starts folded");
const ids = [...index.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
ok(new Set(ids).size === ids.length, "index ids are unique");
ok(css.includes(".pcVmFlow"), "VM flow CSS exists");
ok(css.includes("@media(max-width:720px)"), "responsive CSS exists");

console.log(`tech-vm-plan ${checks}/${checks} OK`);
