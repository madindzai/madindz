/* State & Truth Core: execute the shipped core with stubs. */
const fs=require('fs'),path=require('path'),assert=require('assert');
const root=path.join(__dirname,'..');
const read=f=>fs.readFileSync(path.join(root,f),'utf8');
const js=read('madindz.js'),integrated=read('integrated.js'),html=read('index.html'),auth=read('auth.js'),extras=read('extras.js'),css=read('madindz.css'),res=read('resilience.js');
let n=0;const ok=(c,m)=>{assert(c,m);n++};
const a=js.indexOf('const MADINDZState='),b=js.indexOf(';let tone=',a);
assert(a>=0&&b>a,'core extract');
const core=js.slice(a,b);
const inp={value:'',dataset:{}};
global.window=global;global.inp=inp;global.$=()=>null;
global.document={getElementById:()=>null,addEventListener:()=>{},
 dispatchEvent:()=>true,documentElement:{dataset:{}},body:{dataset:{}}};
global.CustomEvent=class{constructor(t,o){this.type=t;this.detail=o&&o.detail}};
global.localStorage={removeItem:()=>{},getItem:()=>null,setItem:()=>{}};
let mode='off';
global.fetch=async url=>{
 if(mode==='fail')throw new Error('offline');
 const body=url.includes('health')
  ?{ok:true,services:{chat:false,poster:false,remote_bridge:false}}
  :{ok:true,google:false,email:false,phoneOtp:false,role:'guest',chat:false,turnstile:false,poster:false};
 return{ok:true,json:async()=>body}};
eval(core);
(async()=>{
 const S=window.MADINDZState;
 ok(S&&S.state.features.chat==='unknown','starts unknown fail-closed');
 let events=[];S.subscribe((st,name)=>events.push(name));
 await S.refreshTruth(true);
 ok(S.features.chat==='off'&&S.features.oauth==='off'&&S.features.poster==='off',
    'false services stay off, never claimed live');
 ok(S.features.turnstile==='off'&&!('webhook' in S.features)&&!('memory' in S.features),'hidden health fields not read by client');
 ok(await S.requireTruth('poster')===false,'external poster blocked when off');
 ok(events.includes('truth'),'truth event emitted');
 mode='fail';await S.refreshTruth(true);
 ok(S.truth.status==='unknown'&&S.features.poster==='unknown',
    'network failure = unknown');
 ok(await S.requireTruth('poster')===false,'unknown fail-closed for external');
 // Draft delegation: queued before lazy engine registers, then flushed.
 let saved=null;
 S.saveDraft({idea:'عسل',caption:'نص',price:'1500 دج'});
 await new Promise(r=>setTimeout(r,750));
 ok(S.state.draft.status==='memory','queued draft honest before engine loads');
 S.registerDraft({save:async d=>{saved=d;S.state.draft={status:'saved',updatedAt:1,expiresAt:2,hasImage:false};return d},
  load:async()=>saved,clear:async()=>{saved=null}});
 await new Promise(r=>setTimeout(r,50));
 ok(saved&&saved.price==='1500 دج','queued draft flushed to lazy engine');
 ok((await S.loadDraft()).caption==='نص','draft restored via engine');
 await S.clearDraft();
 ok(saved===null&&S.state.draft.status==='empty','draft deleted');
 // Static contract guards
 ok(extras.includes("indexedDB.open('madindz-draft-v1'")&&extras.includes('MAX=350*1024')&&
    extras.includes('24*60*60*1000')&&extras.includes('[رقم محذوف]'),
    'lazy IndexedDB engine strict size + 24h expiry + sanitize');
 ok(js.includes('requestIdleCallback')&&js.includes("cache:'no-store'"),
    'truth after first paint, short cache');
 ok(integrated.includes("const MADINDZStore=window.MADINDZState")&&
    integrated.includes("requireTruth('poster')")&&
    integrated.includes('truthLine')&&integrated.includes('ocDraftDelete'),
    'one store, simulation truth, draft delete');
 ok(!integrated.includes('madindz-oneclick-draft'),'legacy draft storage retired');
 ok(html.includes('id="draftBar"')&&html.includes('id="draftDelete"')&&
    /madindz\.js\?v=[0-9a-f]{12}/.test(html),'draft bar visible + cache bump');
 ok(auth.includes('MADINDZState.refreshTruth'),'auth shares truth core, no duplicate config fetch');
 ok(js.includes('speechSynthesis')&&js.includes('voice-madindz.mp3'),'reply voice + sample both present');
 ok(js.includes('__madindzSendTried')&&!auth.includes('turnstileStatus'),
  'verification banner only after send attempt');
 ok(!js.includes("$('chips').style.display='none';$('moreIdeas').style.display='none';\n  let lastQ"),
  'restored chat keeps first-screen shortcuts');
 ok(js.includes("setAdaptive('general',lastIdea)")&&js.includes('rec.surface')&&js.includes('recText'),
  'surface restored after reload');
 ok(css.includes('scroll-margin-bottom:190px')&&css.includes('.srow .val{max-width:34%'),
  'narrow card and guest account do not clip');
 ok(integrated.includes('التاريخ فات')&&integrated.includes('ocBestTime()'),
  'expired schedule blocked with new date proposed');
 ok(res.includes('const saved=safeGet()')&&res.includes("inp.dataset.fromDraft='1'")&&
    !js.includes('hasOld'),'input draft restored after reload even with old chat');
 ok(html.includes('id="regForm" hidden novalidate aria-hidden="true"')&&html.includes('id="otpForm" hidden novalidate')&&
    !html.includes('id="regEmail" type="email" required')&&
    html.includes('data-href="/api/auth/google/start" aria-disabled="true"')&&
    auth.includes('reg.hidden=!c.email')&&auth.includes('otpF.hidden=!c.phoneOtp'),
  'unconnected auth: no active-looking form, honest disabled Gmail');
 ok(js.includes("chat.scrollTop=0")&&js.includes("syncResumeShortcut();chat.scrollTop=0")&&
    html.includes('id="ctx" hidden')&&html.includes('id="ctxBtn" disabled'),
  'long history starts at hero/shortcuts; continue only with resumable context');
 ok(res.includes("sessionStorage.getItem('madindz-err-toast')")&&res.includes('if(!interacted)return')&&
    js.includes('t===lastToast')&&js.includes("st.hidden=true;st.textContent=''"),
  'error toast once, deduped, settings status does not cover panel');
 console.log('state-truth OK',n,'checks');
})().catch(e=>{console.error(e);process.exit(1)});
