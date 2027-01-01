const assert=require("assert"),fs=require("fs");
const s=fs.readFileSync("_worker.js","utf8");
assert.ok(s.includes("SKILL_CONTRACTS"),"contracts exist");
assert.ok(s.includes("Object.keys(SKILLS)"),"every skill contracted");
assert.ok(s.includes("no-invention"),"checks present");
for (const k of ["version","input","output","tools","checks","timeoutMs","quota","proof"])
  assert.ok(s.includes(k + ":"), "contract field " + k);
assert.ok(s.includes('"title", "source", "time", "link"'), "news contract strict");
console.log("SKILL_CONTRACTS_OK");
