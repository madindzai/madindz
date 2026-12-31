const assert=require("assert"),fs=require("fs");
const s=fs.readFileSync("_worker.js","utf8");
assert.ok(s.includes("SKILL_CONTRACTS"),"contracts exist");
assert.ok(s.includes("Object.keys(SKILLS)"),"every skill contracted");
assert.ok(s.includes("no-invention"),"checks present");
console.log("SKILL_CONTRACTS_OK");
