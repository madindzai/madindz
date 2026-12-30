/* PR48 retest: stable general shortcuts, explicit letter subject/goal,
   clear voice durations, single wipe state, settings-tab reload restore. */
const fs=require('fs'),path=require('path'),assert=require('assert');
const root=path.join(__dirname,'..'),read=f=>fs.readFileSync(path.join(root,f),'utf8');
const html=read('index.html'),css=read('madindz.css'),js=read('madindz.js'),
 hybrid=read('hybrid.js');
let n=0;const ok=(c,m)=>{assert(c,m);n++};
function extract(src,start,end){const a=src.indexOf(start),b=src.indexOf(end,a);
 assert(a>=0&&b>a,'extract '+start);return src.slice(a,b);}
class El{
 constructor(id=''){this.id=id;this.dataset={};this.hidden=false;this.disabled=false;
  this.value='';this.textContent='';this.style={};this.attrs={};this.tabIndex=0;
  this.children=[];this._classes=new Set();
  this.classList={add:(...x)=>x.forEach(c=>this._classes.add(c)),
   remove:(...x)=>x.forEach(c=>this._classes.delete(c)),
   toggle:(c,force)=>{if(force===undefined)force=!this._classes.has(c);
    force?this._classes.add(c):this._classes.delete(c);return force;},
   contains:c=>this._classes.has(c)};}
 setAttribute(k,v){this.attrs[k]=String(v);}
 getAttribute(k){return this.attrs[k];}
 removeAttribute(k){delete this.attrs[k];}
 querySelectorAll(){return this.children;}
 focus(){this.focused=true;}
 closest(){return null;}
}

(async()=>{
 // 1) Explain shortcut is visible/clickable from first paint and after
 // hydration with existing memory/general state.
 ok(html.includes('data-q="اشرح لي ببساطة"')&&html.includes('<b>اشرح لي</b>'),
  'explain shortcut exists in first HTML');
 ok(css.includes('html[data-madindz-sync="pending"] #chips{visibility:visible;pointer-events:auto}')&&
    !css.includes('#pending"] #chips{visibility:hidden')&&
    !css.includes('pending"] #adaptiveSurface,html[data-madindz-sync="pending"] #chips'),
  'hydration pending never hides general chips');
 {
  const hero=new El('hero'),chips=new El('chips'),more=new El('moreIdeas');
  hero.style.display='none';chips.style.display='none';more.style.display='none';
  chips.hidden=true;chips.setAttribute('inert','');
  const explain=new El();explain.disabled=true;explain.hidden=true;
  explain.setAttribute('aria-hidden','true');chips.children=[explain];
  const els={hero,chips,moreIdeas:more};
  const code="let adaptiveMode='general';"+
   extract(js,'function syncGeneralShortcuts','function renderAdaptiveSurface')+
   ';return{syncGeneralShortcuts,setMode:v=>adaptiveMode=v};';
  const A=new Function('$',code)(id=>els[id]||null);
  A.syncGeneralShortcuts();
  ok(hero.style.display===''&&chips.style.display===''&&more.style.display==='none'&&
     chips.hidden===false&&explain.disabled===false&&explain.hidden===false&&
     explain.getAttribute('aria-hidden')===undefined,
   'general hydration restores explain shortcut visible and clickable');
  chips.style.display='none';A.setMode('merchant');A.syncGeneralShortcuts();
  ok(chips.style.display==='none','shortcut sync does not fight non-general state');
 }

 // 2) Explicit formal-letter subject fills subject and goal; bare letter
 // keeps clean placeholders only for subject/goal.
 {
  const code=extract(js,'function adaptiveCleanSubject','function renderAdaptiveSurface')+
   ';return{adaptiveCleanSubject,adaptiveLocalResult};';
  const A=new Function(code)();
  const cases=[
   ['نحب نكتب رسالة رسمية بخصوص شهادة إقامة','شهادة إقامة','الحصول على الوثيقة المذكورة أعلاه'],
   ['رسالة رسمية لطلب شهادة إقامة','شهادة إقامة','الحصول على الوثيقة المذكورة أعلاه'],
   ['رسالة رسمية لشهادة إقامة','شهادة إقامة','الحصول على الوثيقة المذكورة أعلاه'],
   ['رسالة رسمية شهادة إقامة','شهادة إقامة','الحصول على الوثيقة المذكورة أعلاه'],
   ['رسالة رسمية بموضوع طلب شهادة عمل','طلب شهادة عمل','النظر في الموضوع المذكور أعلاه']];
  for(const [idea,subject,goal] of cases){
   const out=A.adaptiveLocalResult(idea,'writing','رسمي');
   ok(A.adaptiveCleanSubject(idea,'writing')===subject&&
      out.includes('الموضوع: '+subject)&&out.includes('قصد '+goal+'.')&&
      !out.includes('[اكتب موضوع الطلب هنا]')&&
      !out.includes('[اكتب الهدف في جملة واضحة]'),
    'explicit letter subject/goal filled: '+idea);
  }
  const bare=A.adaptiveLocalResult('نحب نكتب رسالة رسمية','writing','رسمي');
  ok(bare.includes('الموضوع: [اكتب موضوع الطلب هنا]')&&
     bare.includes('قصد [اكتب الهدف في جملة واضحة].'),
   'bare formal letter keeps subject/goal placeholders');
  const recipient=A.adaptiveLocalResult('رسالة رسمية للإدارة','writing','رسمي');
  ok(recipient.includes('الموضوع: [اكتب موضوع الطلب هنا]'),
   'recipient alone is not invented as subject');
 }

 // 3) Voice player explains native 0:18 vs sped-up duration, dynamically.
 ok(html.includes('data-voice-duration-note>المدة الأصلية 0:18، عند 1.25× حوالي 0:15</p>')&&
    !html.includes('data-voice-duration aria-hidden="true">0:15'),
  'settings player has one clear original-vs-speed duration note');
 {
  const code='let voiceRate=1.25;'+
   extract(js,'function voiceDurationLabel','function applyVoiceRate')+
   ';return{voiceDurationLabel,voiceDurationNote,setRate:v=>voiceRate=v};';
  const V=new Function(code)();
  ok(V.voiceDurationNote()==='المدة الأصلية 0:18، عند 1.25× حوالي 0:15',
   '1.25x note explains 0:18 original and about 0:15 playback');
  V.setRate(1);
  ok(V.voiceDurationNote()==='المدة الأصلية 0:18',
   '1x note has no contradictory second duration');
  V.setRate(.75);
  ok(V.voiceDurationNote()==='المدة الأصلية 0:18، عند 0.75× حوالي 0:24',
   '0.75x note syncs playback duration');
 }

 // 4) Wipe silent (owner 28 Dec «مسح صامت»): one press wipes at once,
 // tech tasks deleted with await, undo restores them, busy guard
 // prevents refetch, and the note is honest about subdomain storage.
 {
  const els={};['wipeBtn','wipeTitle','wipeDesc','swMemory',
   'hero','chips','moreIdeas','clearedNote'].forEach(id=>els[id]=new El(id));
  els.clearedNote.appendChild=function(c){this.children.push(c);};
  const toasts=[];let handler=null,fetchCalls=0,resolveFetch;
  const timeouts=[];const store=new Map([['chat','old']]);
  let techDeleted=0,techRestored=null;
  const code=extract(js,'let wipeBusy=false','function eyeGreet')+
   ';return{get wipeBusy(){return wipeBusy},'+
   'get wipeDoneUntil(){return wipeDoneUntil}};';
  const W=new Function('on','$','toast','fetch','MADINDZState','msgs','inp',
   'conversation','consentAsked','localStorage','CHAT_KEY','CONSENT_KEY',
   'setAdaptive','clearAdaptiveResume','carry','savePrefs','forgetReturn',
   'deviceId','setTimeout','window','document','L3',
   'techDbRead','techDbDelete','techDbRestore',
   'let lastIdea="x",memoryOn=true,confirmSave=false;'+code)(
   (id,fn)=>{if(id==='wipeBtn')handler=fn;},id=>els[id]||null,
   t=>toasts.push(t),
   ()=>{fetchCalls++;return new Promise(r=>resolveFetch=()=>r({ok:true}));},
   {clearDraft:async()=>{}},{innerHTML:'x'},{value:'x'},[],false,
   {getItem:k=>store.has(k)?store.get(k):null,
    setItem:(k,v)=>store.set(k,v),removeItem:k=>store.delete(k)},
   'chat','consent',()=>{},()=>{},()=>{},()=>{},()=>{},
   'device_test_1234567890',
   (fn,ms)=>{timeouts.push(fn);return timeouts.length;},
   {},{createElement:()=>{const e=new El();e.appendChild=function(c){this.children.push(c);};return e;},
       createTextNode:t=>({textContent:t})},
   (ar)=>ar,
   async()=>[{id:'t1',result:'code'}],
   async()=>{techDeleted++;return true;},
   async rows=>{techRestored=rows;return true;});
  const first=handler(); // one press wipes at once
  await new Promise(r=>setTimeout(r,0));
  ok(W.wipeBusy===true&&els.wipeBtn.disabled===true&&fetchCalls===1,
   'one press wipes after no confirmation');
  await handler(); // extra click while busy
  ok(fetchCalls===1,'extra click during wipe cannot refetch');
  resolveFetch();await first;
  ok(W.wipeBusy===false&&W.wipeDoneUntil>Date.now()&&
     els.wipeBtn.disabled===false&&
     els.wipeTitle.textContent==='تم مسح الذاكرة — تراجع'&&
     techDeleted===1,
   'wipe done: tech db deleted with await, undo offered in place');
  await handler(); // undo press
  ok(Array.isArray(techRestored)&&techRestored.length===1&&
     store.get('chat')==='old'&&toasts.includes('رجعت ذاكرتك.'),
   'undo restores memory and tech tasks');
 }

 // 5) Reload inside Settings > Voice restores Voice tab; invalid saved
 // tab falls back to Interface and is sanitised in session storage.
 function makeSettings(session){
  const ids=['settingsInterface','settingsVoice','settingsMemory',
   'settingsBridge','settingsAccount'];
  const tabs=ids.map(id=>{const b=new El(id+'Tab');
   b.dataset.settingsTarget=id;if(id==='settingsBridge')b.hidden=true;return b;});
  const panels=ids.map(id=>new El(id));
  const drawer=new El('sheetSettings');drawer.scrollTop=99;
  const document={activeElement:null,
   querySelectorAll(sel){return sel.includes('data-settings-target')?tabs:
    sel.includes('data-settings-panel')?panels:[];}};
  const sessionStorage={getItem:k=>session.get(k)||null,
   setItem:(k,v)=>session.set(k,String(v)),removeItem:k=>session.delete(k)};
  const code=extract(js,'const SETTINGS_TABS=','function focusablesIn')+
   ';return{selectSettingsTab,get settingsTabId(){return settingsTabId}};';
  const api=new Function('document','$','sessionStorage',code)(
   document,id=>id==='sheetSettings'?drawer:null,sessionStorage);
  return{api,tabs,panels,drawer,session};
 }
 {
  const session=new Map([['madindz-settings-tab','settingsVoice'],
   ['madindz-open-sheet','sheetSettings']]);
  const env=makeSettings(session);
  ok(env.api.settingsTabId==='settingsVoice',
   'reload reads saved Voice settings tab');
  env.api.selectSettingsTab(env.api.settingsTabId);
  const voiceTab=env.tabs[1],voicePanel=env.panels[1];
  ok(voiceTab.getAttribute('aria-selected')==='true'&&
     voicePanel.hidden===false&&env.panels[0].hidden===true&&
     session.get('madindz-settings-tab')==='settingsVoice',
   'reload inside voice settings shows Voice panel only');
  env.api.selectSettingsTab('settingsMemory');
  ok(session.get('madindz-settings-tab')==='settingsMemory'&&
     env.panels[2].hidden===false,
   'changing settings tab updates session restore');
 }
 {
  const session=new Map([['madindz-settings-tab','evil']]);
  const env=makeSettings(session);env.api.selectSettingsTab(env.api.settingsTabId);
  ok(env.api.settingsTabId==='settingsInterface'&&
     session.get('madindz-settings-tab')==='settingsInterface',
   'invalid saved settings tab falls back safely');
 }

 ok(/madindz\.js\?v=[0-9a-f]{12}/.test(html)&&
    /integrated\.js\?v=[0-9a-f]{12}/.test(html)&&
    /extras\.js\?v=[0-9a-f]{12}/.test(hybrid),
  'cache bump for PR48 fixes');
 console.log('pr48 regressions OK '+n+' checks');
})().catch(e=>{console.error(e);process.exit(1);});
