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
const css = read("madindz.css");
ok(index.includes('id="bridgeCard"'), "bridge card exists in settings");
ok(index.includes("كل فعل وحدو"), "per-action approval copy");
ok(index.includes("زر الإيقاف يوقف العمل مباشرة"), "kill switch copy");
const ids = [...index.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
ok(new Set(ids).size === ids.length, "index ids are unique");
ok(css.length > 1000, "live CSS exists");

console.log(`tech-vm-plan ${checks}/${checks} OK`);
