/* PR52 retest: a manually chosen category and its example source must
   survive reload and win over automatic classification, for every
   category, until the user explicitly edits the idea or returns to
   general. Free writing classification must stay intact. */
const fs=require('fs'),path=require('path'),assert=require('assert');
const root=path.join(__dirname,'..'),read=f=>fs.readFileSync(path.join(root,f),'utf8');
const html=read('index.html'),js=read('madindz.js'),extras=read('extras.js');
let n=0;const ok=(c,m)=>{assert(c,m);n++};
function extract(src,start,end){const a=src.indexOf(start),b=src.indexOf(end,a);
 assert(a>=0&&b>a,'extract '+start);return src.slice(a,b);}
class El{
 constructor(){this.dataset={};this.hidden=false;this.disabled=false;this.value='';
  this.textContent='';this._html='';this.style={};this.attrs={};
  this.classList={add(){},remove(){},toggle(){}};}
 set innerHTML(v){this._html=String(v);this._els={};}
 get innerHTML(){return this._html;}
 setAttribute(k,v){this.attrs[k]=String(v);}
 getAttribute(k){return this.attrs[k];}
 removeAttribute(k){delete this.attrs[k];}
 addEventListener(k,f){(this._on??={})[k]=f;}
 append(...x){(this.children??=[]).push(...x);}
 appendChild(x){(this.children??=[]).push(x);return x;}
 querySelector(sel){return (this._els??={})[sel]??=new El();}
 querySelectorAll(){return[];}
 scrollIntoView(){}focus(){}
}

(async()=>{
 const host=new El(),chip=new El();
 const inp={value:'',dataset:{},placeholder:'',focus(){},
  addEventListener(k,f){(this._on??={})[k]=f;}};
 const els={adaptiveSurface:host,heroTitle:new El(),heroSub:new El(),heroTrust:new El(),
  mNormal:new El(),mTech:new El(),bridgeCard:null};
 const catBtns=['general','merchant','study','writing','media','admin','support',
  'developer','health','legal','organize','home','travel','farm']
  .map(m=>{const b=new El();b.dataset.category=m;return b;});
 let clearCount=0;const savedDrafts=[];
 const code="let adaptiveMode='general',adaptiveIdea='',adaptiveLog=[];"+
  extract(js,'const ADAPTIVE_INTENTS=','let adaptiveResult=null;')+
  extract(js,'let adaptiveResult=null;','function adaptiveCleanSubject')+
  extract(js,'function adaptiveCleanSubject','function renderAdaptiveSurface')+
  extract(js,'function renderAdaptiveSurface','window.MADINDZAdaptive=')+
  extract(js,"inp.addEventListener('input',()=>{\nconst text",'function consentPrompt')+
  extract(js,'const CATEGORY_EXAMPLES=',"document.querySelectorAll('#chips button')");
 const A=new Function('window','document','$','inp','tone','pendingFiles','toast',
  'copyText','effectiveMemory','MADINDZState','CustomEvent','requestAnimationFrame',
  'syncComposer','savePrefs','syncTone',
  code+';return{ADAPTIVE_INTENTS,ADAPTIVE_EXAMPLES,adaptiveDetect,adaptiveEffectiveMode,'+
  'adaptiveManualMode,setAdaptive,setAdaptiveResult,returnGeneral,activateCategory,'+
  'get result(){return adaptiveResult},get mode(){return adaptiveMode},get idea(){return adaptiveIdea}};')(
  {confirm:()=>true},
  {body:{dataset:{}},
   querySelectorAll:s=>s==='[data-context-chip]'?[chip]:s==='[data-category]'?catBtns:[],
   addEventListener(){},dispatchEvent(){return true}},
  id=>els[id]||null,inp,'ودي',[],()=>{},()=>{},()=>false,
  {set:()=>{},saveDraft:d=>savedDrafts.push({...d}),
   clearDraft:async()=>{clearCount++;}},
  class{},f=>f(),()=>{},()=>{},()=>{});

 const reset=()=>{inp.value='';inp.dataset={};A.setAdaptive('general','');};
 const reloadWith=(saved)=>{
  // Real MADINDZState boot/applyDraft against the local mirror, with the
  // automatic classifier deliberately disagreeing ('study') every time.
  const inp2={value:'',dataset:{},focus(){}};
  const store={'madindz-draft-sync-v1':JSON.stringify(
   {...saved,expiresAt:Date.now()+86400000})};
  let applied=null;
  const stateCode=extract(js,'const MADINDZState=','let tech=false');
  new Function('window','document','$','inp','localStorage','fetch','setTimeout','clearTimeout',
   stateCode+';return MADINDZState;')(
   {MADINDZAdaptive:{detect:()=>'study',intents:A.ADAPTIVE_INTENTS,
     set:(m,t)=>{applied={m,t};},restoreResult:()=>false,setTone:()=>{}}},
   {documentElement:{dataset:{}},body:{dataset:{}},
    querySelector:()=>null,querySelectorAll:()=>[],
    addEventListener(){},dispatchEvent(){return true}},
   ()=>null,inp2,
   {getItem:k=>store[k]||null,setItem:(k,v)=>{store[k]=v;},
    removeItem:k=>{delete store[k];}},
   async()=>{throw new Error('offline');},
   fn=>{fn();return 1;},()=>{});
  return{inp2,applied};
 };

 // Every manual category: activate -> saved manual source -> reload wins.
 for(const mode of Object.keys(A.ADAPTIVE_EXAMPLES)){
  if(mode==='general')continue;
  reset();savedDrafts.length=0;
  ok(A.activateCategory(mode)===true&&A.mode===mode&&
     inp.dataset.exampleMode===mode&&inp.dataset.intentSource==='manual'&&
     inp.dataset.exampleText===inp.value.trim(),
   'manual category marked: '+mode);
  const saved=savedDrafts[savedDrafts.length-1];
  ok(saved&&saved.intent===mode&&saved.surface===mode&&
     saved.intentSource==='manual'&&saved.exampleMode===mode&&
     saved.exampleText===inp.value.trim(),
   'manual category saved immediately: '+mode);
  const{inp2,applied}=reloadWith(saved);
  ok(applied&&applied.m===mode&&inp2.value===saved.text&&
     inp2.dataset.exampleMode===mode&&inp2.dataset.intentSource==='manual'&&
     inp2.dataset.exampleText===saved.exampleText,
   'manual category survives reload over auto-classify: '+mode);
 }

 // The exact retest shape: organize example mentioning weekly lessons.
 reset();savedDrafts.length=0;
 const sample='تنظيم: ذكّرني نراجع دروس الأسبوع…';
 ok(A.activateCategory('organize',sample)===true&&A.mode==='organize'&&
    A.adaptiveManualMode(sample)==='organize'&&
    A.adaptiveEffectiveMode(sample)==='organize',
  'organize example manual mode wins in-session');
 // «أكمل هنا» must not reclassify the untouched manual example.
 host.querySelector('[data-adaptive-continue]').onclick();
 ok(A.mode==='organize'&&A.result&&A.result.intent==='organize',
  'continue keeps manual organize, no study reclassification');
 const saved=savedDrafts[savedDrafts.length-1];
 ok(saved.intent==='organize'&&saved.intentSource==='manual'&&
    saved.exampleMode==='organize'&&saved.exampleText===sample,
  'continue result draft keeps manual source');
 const reloaded=reloadWith(saved);
 ok(reloaded.applied.m==='organize'&&
    reloaded.inp2.dataset.exampleMode==='organize',
  'organize example still organize after reload, not study');

 // Explicit edit ends manual ownership; free classification takes over.
 inp.value='نحب نفهم الكسور';inp._on.input();
 ok(A.mode==='study'&&!inp.dataset.exampleMode&&!inp.dataset.intentSource,
  'explicit edit reclassifies freely');
 reset();
 inp.value='هاتفي يطفى والبطارية تخلص';inp._on.input();
 ok(A.mode==='support'&&!inp.dataset.exampleMode,
  'free writing classification intact');
 reset();
 inp.value='نظّم لي نهاري';inp._on.input();
 ok(A.mode==='organize'&&!inp.dataset.exampleMode,
  'free organize writing still organize without manual mark');

 // Return to general clears manual ownership and the saved example.
 reset();const clearsBefore=clearCount;
 ok(A.activateCategory('organize',sample)===true&&A.returnGeneral()===true&&
    A.mode==='general'&&inp.value===''&&!inp.dataset.exampleMode&&
    !inp.dataset.intentSource&&clearCount>clearsBefore,
  'return general clears manual example');

 // IndexedDB draft engine preserves the manual source fields too.
 let engine=null;
 const engineCode=extract(extras,'/* Safe local draft engine','const TOASTS=');
 const stateMock={registerDraft:m=>{engine=m;},state:{draft:{}},
  showDraftBar(){},set(){}};
 new Function('window','MADINDZState','localStorage',engineCode)(
  {MADINDZState:stateMock},stateMock,{removeItem(){}});
 const rec=await engine.save({text:sample,idea:sample,surface:'organize',
  intent:'organize',intentSource:'manual',exampleMode:'organize',
  exampleText:sample,tone:'ودي',fingerprint:'organize:test'});
 ok(rec.intentSource==='manual'&&rec.exampleMode==='organize'&&
    rec.exampleText===sample&&rec.intent==='organize',
  'IndexedDB draft record keeps manual source');
 ok(js.includes("intentSource:cleanMirror(d.intentSource,24)")&&
    extras.includes('intentSource:clean(d.intentSource,24)'),
  'mirror and IndexedDB both persist intent source');
 ok(/madindz\.js\?v=[0-9a-f]{12}/.test(html)&&
    /integrated\.js\?v=[0-9a-f]{12}/.test(html),
  'cache bumped for manual-category fix');

 console.log('pr52 regressions OK '+n+' checks');
})().catch(e=>{console.error(e);process.exit(1);});
