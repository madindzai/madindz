"use strict";
const fs=require("fs"),assert=require("assert");
const src=fs.readFileSync(__dirname+"/../app.js","utf8");
const html=fs.readFileSync(__dirname+"/../index.html","utf8");
const css=fs.readFileSync(__dirname+"/../app.css","utf8");
const start=src.indexOf("let undoDelete");
const end=src.indexOf("function renderHist",start);
assert(start>=0&&end>start);
let chats,cur,confirmAnswer,saved,newChatCalled,notices;
const askConfirm=async()=>confirmAnswer;
const save=()=>{saved=JSON.parse(JSON.stringify(chats));};
const renderHist=()=>{};
const newChat=()=>{cur=null;newChatCalled=true;};
const notice=m=>notices.push(m);
let undoBarEl=null;
const $=()=>undoBarEl;
const document={body:{appendChild(el){undoBarEl=el;}},createElement(){return{children:[],append(...c){this.children.push(...c);},remove(){undoBarEl=null;},setAttribute(){}};}};
const openChat=i=>{cur=i;};
eval(src.slice(start,end)+";globalThis.deleteChat=deleteChat;");
(async()=>{
  // delete one, others + memory untouched (memory is server-side, not in chats)
  chats=[{title:"أ",msgs:[]},{title:"ب",msgs:[]},{title:"ج",msgs:[]}];cur=2;confirmAnswer=true;notices=[];newChatCalled=false;
  await globalThis.deleteChat(0);
  assert.deepStrictEqual(chats.map(c=>c.title),["ب","ج"]);assert.strictEqual(cur,1);
  assert.strictEqual(saved.length,2);assert(!newChatCalled);
  // cancel deletes nothing
  confirmAnswer=false;await globalThis.deleteChat(0);
  assert.strictEqual(chats.length,2);
  // delete current -> fresh empty chat
  confirmAnswer=true;cur=1;await globalThis.deleteChat(1);
  assert.strictEqual(chats.length,1);assert(newChatCalled);assert.strictEqual(cur,null);
  // no repetition: memory delete once, clear-all once inside danger zone, not sidebar tools
  assert.strictEqual((html.match(/امسح الذاكرة/g)||[]).length,1);
  assert.strictEqual((html.match(/id="clearBtn"/g)||[]).length,1);
  assert(html.indexOf("dangerzone")<html.indexOf('id="clearBtn"'));
  assert(!html.slice(html.indexOf("sidetools")).includes('id="clearBtn"'));
  assert(css.includes(".histdel")&&css.includes("@media(hover:none)"));
  // undo restores fully within the bar
  const undoBtn=undoBarEl.children[1]; assert(undoBtn&&undoBtn.textContent==="تراجع");
  undoBtn.onclick();
  assert.strictEqual(chats.length,2);assert.strictEqual(cur,1);
  assert.strictEqual(chats[1].title,"ج");
  console.log("delete UX OK: 15 checks");
})();
