/* PR46 retest: Settings returns to the sheet/context it was opened from. */
const fs=require('fs'),path=require('path'),assert=require('assert');
const root=path.join(__dirname,'..'),read=f=>fs.readFileSync(path.join(root,f),'utf8');
const html=read('index.html'),js=read('madindz.js'),hybrid=read('hybrid.js');
let n=0;const ok=(c,m)=>{assert(c,m);n++};
function extract(src,start,end){const a=src.indexOf(start),b=src.indexOf(end,a);
 assert(a>=0&&b>a,'extract '+start);return src.slice(a,b);}
class El{
 constructor(id=''){this.id=id;this.dataset={};this.hidden=false;this.disabled=false;
  this.value='';this.textContent='';this.style={};this.attrs={};this.scrollTop=0;
  this.focusCount=0;this.sheetId='';this.focusables=[];this._classes=new Set();
  this.classList={add:(...x)=>x.forEach(c=>this._classes.add(c)),
   remove:(...x)=>x.forEach(c=>this._classes.delete(c)),
   toggle:(c,force)=>{if(force===undefined)force=!this._classes.has(c);
    force?this._classes.add(c):this._classes.delete(c);return force;},
   contains:c=>this._classes.has(c)};}
 setAttribute(k,v){this.attrs[k]=String(v);}
 getAttribute(k){return this.attrs[k];}
 removeAttribute(k){delete this.attrs[k];}
 hasAttribute(k){return k in this.attrs;}
 focus(){this.focusCount++;if(this.ownerDocument)this.ownerDocument.activeElement=this;}
 closest(sel){
  if(sel.startsWith('#'))return this.sheetId===sel.slice(1)?this.sheetEl||this:null;
  if(sel.includes('.sheet'))return this.sheetId?this.sheetEl||this:null;
  if(sel.includes('[inert]'))return this.hasAttribute('inert')?this:null;
  return null;}
}
function makeNav({session=new Map(),hash='',withChats=true,loadExtras=null}={}){
 const sheetIds=['sheetStudio','sheetPlatform','sheetSettings','sheetChats'];
 const els={scrim:new El('scrim')};
 for(const id of sheetIds)if(withChats||id!=='sheetChats'){
  const el=new El(id);el.sheetId=id;el.sheetEl=el;
  const first=new El(id+'First');first.sheetId=id;first.sheetEl=el;
  el.focusables=[first];els[id]=el;}
 const settingsTab=new El('settingsTab');
 const nav={};for(const id of['chat',...sheetIds])nav[id]=new El('nav-'+id);
 const bg=[new El('header'),new El('main'),new El('composer')];
 const document={body:new El('body'),activeElement:null,
  contains:()=>true,
  querySelector(sel){
   if(sel.includes('data-settings-target'))return settingsTab;
   const m=sel.match(/data-pass="([^"]+)"/);return m?nav[m[1]]||null:null;},
  querySelectorAll(sel){return sel.includes('header')?bg:[];}};
 for(const el of[...Object.values(els),settingsTab,...Object.values(nav),...bg])
  el.ownerDocument=document;
 const sessionStorage={getItem:k=>session.get(k)||null,
  setItem:(k,v)=>session.set(k,String(v)),removeItem:k=>session.delete(k)};
 const marks=[];let carryCount=0;
 const navCode=extract(js,'let returnFocus=null,openId=null,',
  "on('scrim',()=>closeSheets());");
 const api=new Function('window','document','$','sessionStorage','sheets','carry',
  'markPlace','selectSettingsTab','focusablesIn','chat','syncResumeShortcut',
  'location','setTimeout',
  'let zTop=9,settingsTabId="settingsInterface";'+navCode+
  ';return{openSheet,closeSheets,forgetReturn,restoreSheets,readSheetSession,'+
  'get openId(){return openId},get returnSheet(){return returnSheet}};')(
  loadExtras?{MDZHybrid:{loadExtras}}:{},document,id=>els[id]||null,sessionStorage,
  sheetIds,()=>{carryCount++;},id=>marks.push(id),()=>{},
  el=>el.focusables||[],{scrollTo(){}},()=>{},{hash},f=>{f();return 0;});
 return{api,els,session,document,nav,bg,marks,settingsTab,
  get carryCount(){return carryCount;}};
}
const shown=(env,id)=>env.els[id]?.classList.contains('show');
const active=(env,id)=>shown(env,id)&&!env.els[id].hasAttribute('inert')&&
 env.els[id].getAttribute('aria-hidden')==='false';
const behind=(env,id)=>shown(env,id)&&env.els[id].hasAttribute('inert')&&
 env.els[id].getAttribute('aria-hidden')==='true';

(async()=>{
 // Poster -> Settings -> close: same sheet, DOM field, scroll and focus context.
 {
  const env=makeNav();env.api.openSheet('sheetPlatform');
  const poster=env.els.sheetPlatform,field=poster.focusables[0];
  poster.scrollTop=321;field.value='زيت زيتون سطيف';env.document.activeElement=field;
  env.api.openSheet('sheetSettings');
  ok(env.api.openId==='sheetSettings'&&active(env,'sheetSettings')&&
     behind(env,'sheetPlatform')&&env.marks.at(-1)==='sheetSettings',
   'Poster stays visible behind Settings, inert, while Settings is active');
  ok(env.session.get('madindz-open-sheet')==='sheetSettings>sheetPlatform'&&
     ![...env.session.values()].join(' ').includes('زيت'),
   'session stores only sheet ids, no Poster content or secret');
  env.api.closeSheets();
  ok(env.api.openId==='sheetPlatform'&&active(env,'sheetPlatform')&&
     !shown(env,'sheetSettings')&&env.marks.at(-1)==='sheetPlatform',
   'closing Settings returns to Poster, not chat');
  ok(poster.scrollTop===321&&field.value==='زيت زيتون سطيف'&&field.focusCount>0&&
     env.session.get('madindz-open-sheet')==='sheetPlatform',
   'Poster scroll, field and focus context survive Settings');
  env.api.closeSheets();
  ok(env.api.openId===null&&!env.session.has('madindz-open-sheet')&&
     env.bg.every(el=>!el.hasAttribute('inert')),
   'closing Poster then returns to chat and clears session restore');
 }
 // Studio -> Settings -> close.
 {
  const env=makeNav();env.api.openSheet('sheetStudio');
  env.els.sheetStudio.scrollTop=123;
  env.document.activeElement=env.els.sheetStudio.focusables[0];
  env.api.openSheet('sheetSettings');env.api.closeSheets();
  ok(env.api.openId==='sheetStudio'&&active(env,'sheetStudio')&&
     env.els.sheetStudio.scrollTop===123&&
     env.session.get('madindz-open-sheet')==='sheetStudio',
   'Studio -> Settings -> close returns to same Studio context');
 }
 // Chats -> Settings -> close (all sheets, not only Poster/Studio).
 {
  const env=makeNav();env.api.openSheet('sheetChats');
  env.api.openSheet('sheetSettings');
  ok(behind(env,'sheetChats')&&
     env.session.get('madindz-open-sheet')==='sheetSettings>sheetChats',
   'Chats stays behind Settings with return id remembered');
  env.api.closeSheets();
  ok(env.api.openId==='sheetChats'&&active(env,'sheetChats'),
   'closing Settings returns to Chats');
 }
 // Chat -> Settings -> close still returns to chat and restores focus.
 {
  const env=makeNav();const opener=env.nav.sheetSettings;
  env.document.activeElement=opener;env.api.openSheet('sheetSettings');
  ok(env.api.returnSheet===null&&
     env.session.get('madindz-open-sheet')==='sheetSettings',
   'Settings from chat has no return sheet');
  env.api.closeSheets();
  ok(env.api.openId===null&&env.marks.at(-1)===null&&opener.focusCount>0&&
     !env.session.has('madindz-open-sheet'),
   'chat -> Settings -> close returns to chat with focus restored');
 }
 // Reload while Settings is over Poster: restore both layers, then close to Poster.
 {
  const session=new Map([['madindz-open-sheet','sheetSettings>sheetPlatform']]);
  const env=makeNav({session});env.api.restoreSheets();
  ok(env.api.openId==='sheetSettings'&&active(env,'sheetSettings')&&
     behind(env,'sheetPlatform'),
   'reload restores Settings over Poster from ids-only session state');
  env.api.closeSheets();
  ok(env.api.openId==='sheetPlatform'&&active(env,'sheetPlatform'),
   'after reload, closing Settings still returns to Poster');
 }
 // Reload directly into each sheet; legacy plain Poster value still works.
 for(const id of['sheetStudio','sheetPlatform','sheetSettings','sheetChats']){
  const env=makeNav({session:new Map([['madindz-open-sheet',id]])});
  env.api.restoreSheets();
  ok(env.api.openId===id&&active(env,id),'reload restores '+id);
 }
 {
  const env=makeNav({session:new Map([['madindz-open-sheet','sheetPlatform']])});
  env.api.restoreSheets();
  ok(env.api.openId==='sheetPlatform','legacy plain Poster session value still restores');
 }
 // Invalid/tampered session ids are ignored or sanitised, never opened.
 {
  const env=makeNav({session:new Map([['madindz-open-sheet','evil>sheetPlatform']])});
  env.api.restoreSheets();
  ok(env.api.openId===null,'invalid session sheet id is not restored');
  const env2=makeNav({session:new Map([['madindz-open-sheet','sheetSettings>evil']])});
  env2.api.restoreSheets();
  ok(env2.api.openId==='sheetSettings'&&env2.api.returnSheet===null,
   'invalid return sheet id is sanitised to chat return');
 }
 // Lazy Chats: restore Settings>Chats before extras exists, load it behind
 // Settings, then close into Chats. Direct Chats restore loads extras too.
 {
  const session=new Map([['madindz-open-sheet','sheetSettings>sheetChats']]);
  let env;
  env=makeNav({session,withChats:false,loadExtras:async()=>{
   const el=new El('sheetChats');el.sheetId='sheetChats';el.sheetEl=el;
   el.focusables=[new El('chatsFirst')];el.focusables[0].sheetId='sheetChats';
   el.focusables[0].sheetEl=el;el.ownerDocument=env.document;
   el.focusables[0].ownerDocument=env.document;env.els.sheetChats=el;}});
  env.api.restoreSheets();
  await new Promise(r=>setImmediate(r));
  ok(env.api.openId==='sheetSettings'&&behind(env,'sheetChats'),
   'lazy Chats loads behind restored Settings');
  env.api.closeSheets();
  ok(env.api.openId==='sheetChats'&&active(env,'sheetChats'),
   'closing restored Settings returns to lazy Chats');
 }
 {
  let env;
  env=makeNav({session:new Map([['madindz-open-sheet','sheetChats']]),
   withChats:false,loadExtras:async()=>{
    const el=new El('sheetChats');el.sheetId='sheetChats';el.sheetEl=el;
    el.focusables=[new El('chatsFirst')];el.ownerDocument=env.document;
    env.els.sheetChats=el;}});
  env.api.restoreSheets();
  await new Promise(r=>setImmediate(r));
  ok(env.api.openId==='sheetChats'&&active(env,'sheetChats'),
   'reload into lazy Chats loads extras then opens Chats');
 }
 // Explicit chat/force navigation clears the return stack; direct sheet
 // navigation from Settings replaces it instead of resurrecting Poster later.
 {
  const env=makeNav();env.api.openSheet('sheetPlatform');
  env.api.openSheet('sheetSettings');env.api.closeSheets(true);
  ok(env.api.openId===null&&!shown(env,'sheetPlatform')&&
     !env.session.has('madindz-open-sheet'),
   'force close from Settings goes to chat and clears return stack');
 }
 {
  const env=makeNav();env.api.openSheet('sheetPlatform');
  env.api.openSheet('sheetSettings');env.api.openSheet('sheetStudio');
  ok(env.api.openId==='sheetStudio'&&!shown(env,'sheetSettings')&&
     !shown(env,'sheetPlatform')&&
     env.session.get('madindz-open-sheet')==='sheetStudio',
   'direct Studio navigation from Settings replaces Poster return context');
  env.api.closeSheets();
  ok(env.api.openId===null,'closing Studio after direct navigation returns to chat');
 }
 // Wipe/consent semantics are wired to forget/force, and click events cannot
 // be mistaken for the force flag.
 ok(js.includes("on('scrim',()=>closeSheets());on('settingsClose',()=>closeSheets());")&&
    js.includes('force!==true'),
  'scrim/settings close handlers return to previous sheet, event is not force');
 ok(js.includes('wipeBusy=true;')&&!js.includes('wipeArm')&&js.includes('forgetReturn();')&&
    js.includes('consentAsked=false;closeSheets(true);consentPrompt();'),
  'memory wipe forgets under-sheet context; consent prompt forces chat');
 ok(html.includes('madindz.js?v=2026d28q')&&
    html.includes('integrated.js?v=2026d28p')&&
    hybrid.includes('extras.js?v=2026d28m'),
  'cache bump for PR46 sheet-return fixes');

 console.log('pr46 regressions OK',n,'checks');
})().catch(e=>{console.error(e);process.exit(1);});
