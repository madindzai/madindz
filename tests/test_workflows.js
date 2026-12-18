"use strict";
const fs=require("fs"),assert=require("assert");
const src=fs.readFileSync(__dirname+"/../app.js","utf8");
const start=src.indexOf("const WORKFLOWS =");
const end=src.indexOf("/* Lazy feature packs",start);
assert(start>=0&&end>start,"WORKFLOWS block");
const SUBJECTS=["رياضيات"],BRANCHES=["علوم تجريبية"];
const WORKFLOWS=eval(src.slice(start+"const WORKFLOWS =".length,end).trim().replace(/;$/,""));
assert(WORKFLOWS.length>=15,"workflow count");
assert.strictEqual(new Set(WORKFLOWS.map(w=>w.id)).size,WORKFLOWS.length,"unique ids");
const personas=new Set(["general","code","content","tech"]);
const studio=new Set(["lecture","story3","faceless","capfr"]);
const bridge=new Set(["system_check","organize_downloads","network_check"]);
let checks=0;
for(const wf of WORKFLOWS){
  assert(/^[a-z0-9-]+$/.test(wf.id),wf.id);checks++;
  assert(personas.has(wf.persona)&&wf.title&&wf.sub,wf.id);checks++;
  assert(Array.isArray(wf.fields)&&typeof wf.build==="function",wf.id);checks++;
  assert.strictEqual(new Set(wf.fields.map(f=>f.k)).size,wf.fields.length,wf.id+" fields");checks++;
  if(wf.studio){assert(studio.has(wf.studio),wf.id+" studio");checks++;}
  if(wf.bridge){assert(bridge.has(wf.bridge),wf.id+" bridge");checks++;}
  const values={};
  for(const f of wf.fields){
    assert(f.k&&f.label,wf.id+" field");checks++;
    if(f.type==="chips"){assert(f.options&&f.options.length,wf.id+" chips");values[f.k]=f.options[0];}
    else values[f.k]=f.required?"مثال صحيح":"";
    checks++;
  }
  const out=String(wf.build(values)||"");
  assert(out.trim().length>=3,wf.id+" output");checks++;
  assert(!/\bundefined\b|\bNaN\b|\[object Object\]/.test(out),wf.id+" clean output");checks++;
  assert(out.length<=12000,wf.id+" output size");checks++;
}
// Runtime quality gates stay wired in submit path.
for(const needle of ["go.disabled = true","file-summary","ما قدرناش نجهزو","الجسر ما هوش جاهز"]){
  assert(src.includes(needle),"gate "+needle);checks++;
}
console.log(`workflows OK: ${WORKFLOWS.length} tasks, ${checks} checks`);
