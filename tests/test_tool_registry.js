const assert=require("assert"),fs=require("fs");
const s=fs.readFileSync("_worker.js","utf8");
for(const t of ["generate_image","make_file","save_drive","live_info"])
  assert.ok(s.includes(t+":"),"tool "+t);
assert.ok(s.includes("approvalGate"),"gate");
console.log("TOOL_REGISTRY_OK");
