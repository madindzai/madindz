/* PR44 retest: one-shot resume notice, one draft copy, visible explain
   result, full Poster title, and Poster tab restore after reload. */
const fs=require('fs'),path=require('path'),assert=require('assert');
const root=path.join(__dirname,'..'),read=f=>fs.readFileSync(path.join(root,f),'utf8');
const html=read('index.html'),js=read('madindz.js'),integrated=read('integrated.js');
let n=0;const ok=(c,m)=>{assert(c,m);n++};
function extract(src,start,end){const a=src.indexOf(start),b=src.indexOf(end,a);
 assert(a>=0&&b>a,'extract '+start);return src.slice(a,b);}
class El{
 constructor(){this.dataset={};this.hidden=false;this.disabled=false;this.value='';
  this.textContent='';this._html='';this.children=[];this.style={};this.attrs={};
  this._classes=new Set();
  this.classList={add:(...x)=>x.forEach(c=>this._classes.add(c)),
   remove:(...x)=>x.forEach(c=>this._classes.delete(c)),
   toggle:(c,force)=>{if(force===undefined)force=!this._classes.has(c);
    force?this._classes.add(c):this._classes.delete(c);return force;},
   contains:c=>this._classes.has(c)};}
 set innerHTML(v){this._html=String(v);this._els={};}
 get innerHTML(){return this._html;}
 setAttribute(k,v){this.attrs[k]=String(v);}
 getAttribute(k){return this.attrs[k];}
 removeAttribute(k){delete this.attrs[k];}
 addEventListener(k,f){(this._on??={})[k]=f;}
 append(...x){this.children.push(...x);}
 appendChild(x){this.children.push(x);return x;}
 querySelector(sel){return (this._els??={})[sel]??=new El();}
 querySelectorAll(){return[];}
 scrollIntoView(){}focus(){}click(){if(this.onclick)this.onclick();}
 closest(){return null;}
}

(async()=>{
 // Adaptive runtime: resume notice + explain shortcut.
 const host=new El(),chip=new El(),ctx=new El(),ctxBtn=new El(),ctxText=new El();
 ctx.hidden=true;ctxBtn.disabled=true;
 const inp={value:'',dataset:{},placeholder:'',focus(){},
  addEventListener(k,f){(this._on??={})[k]=f;}};
 const els={adaptiveSurface:host,heroTitle:new El(),heroSub:new El(),heroTrust:new El(),
  mNormal:new El(),mTech:new El(),bridgeCard:null,ctx,ctxBtn,ctxText};
 const catBtns=['general','merchant','organize','study'].map(m=>{
  const b=new El();b.dataset.category=m;return b;});
 const events=[],toasts=[];
 const code="let adaptiveMode='general',adaptiveIdea='',adaptiveLog=[];"+
  extract(js,'const ADAPTIVE_INTENTS=','let adaptiveResult=null;')+
  extract(js,'let adaptiveResult=null;','function adaptiveCleanSubject')+
  extract(js,'function adaptiveCleanSubject','function renderAdaptiveSurface')+
  extract(js,'function renderAdaptiveSurface','window.MADINDZAdaptive=')+
  extract(js,"inp.addEventListener('input',()=>{\n  const text",'function consentPrompt')+
  extract(js,'const CATEGORY_EXAMPLES=',"document.querySelectorAll('#chips button')");
 const A=new Function('window','document','$','inp','tone','pendingFiles','toast',
  'copyText','effectiveMemory','MADINDZState','CustomEvent','requestAnimationFrame',
  'syncComposer','savePrefs','syncTone',
  code+';return{adaptiveLocalResult,adaptiveFingerprint,setAdaptive,setAdaptiveResult,'+
  'returnGeneral,activateCategory,resumeAdaptiveContext,'+
  'get result(){return adaptiveResult},get mode(){return adaptiveMode},'+
  'get idea(){return adaptiveIdea},get tone(){return tone}};')(
  {confirm:()=>true},
  {body:{dataset:{}},
   querySelectorAll:s=>s==='[data-context-chip]'?[chip]:s==='[data-category]'?catBtns:[],
   addEventListener(){},dispatchEvent:e=>{events.push(e);return true;}},
  id=>els[id]||null,inp,'ودي',[],t=>toasts.push(t),()=>{},()=>false,
  {set:()=>{},saveDraft:()=>{},clearDraft:async()=>{},showDraftBar:()=>{}},
  class{constructor(type,opts){this.type=type;this.detail=opts?.detail;}},
  f=>f(),()=>{},()=>{},()=>{});
 const prepare=(idea,mode)=>{
  inp.value=idea;delete inp.dataset.exampleMode;delete inp.dataset.exampleText;
  A.setAdaptive(mode,idea);
  const localText=A.adaptiveLocalResult(idea,mode,A.tone);
  A.setAdaptiveResult({idea,intent:mode,tone:A.tone,
   fingerprint:A.adaptiveFingerprint(idea,mode,A.tone),localText});
  A.setAdaptive(mode,idea);return localText;};

 const olive='زيت زيتون سطيف قرعة لتر 1200 دج توصيل داخل الولاية';
 prepare(olive,'merchant');A.returnGeneral();
 ok(A.resumeAdaptiveContext()===true&&host.innerHTML.includes('data-resume-notice')&&
    host.innerHTML.includes('رجعت لسياق تجارة'),
  'resume notice appears once in its commerce context');
 inp.value='نظّم لي نهاري';inp._on.input();
 ok(A.mode==='organize'&&host.innerHTML.includes('تنظيم')&&
    !host.innerHTML.includes('رجعت لسياق')&&!host.innerHTML.includes('تجارة حية المحفوظ'),
  'changing category removes stale commerce resume line');
 prepare(olive,'merchant');A.returnGeneral();A.resumeAdaptiveContext();
 inp.value=olive+' جديد';inp._on.input();
 ok(!host.innerHTML.includes('رجعت لسياق'),
  'changing idea removes resume line immediately');

 // Explain from empty general: study example + immediate local result.
 inp.value='';delete inp.dataset.exampleMode;delete inp.dataset.exampleText;
 A.setAdaptive('general','');
 const explainOk=A.activateCategory('general','اشرح لي ببساطة');
 ok(explainOk===true&&A.mode==='study'&&
    inp.value==='اشرح لي درس الكسور ببساطة'&&host.hidden===false&&
    host.innerHTML.includes('دراسة')&&host.querySelector('[data-local-result]').hidden===false&&host.querySelector('[data-local-result]').value.includes('خطة دراسة')&&
    A.result?.intent==='study'&&A.result.localText.includes('الكسور'),
  'explain shortcut shows study result immediately, not focus only');
 inp.value='';delete inp.dataset.exampleMode;delete inp.dataset.exampleText;
 ok(A.activateCategory('general')===true&&A.mode==='general'&&inp.value===''&&
    host.hidden===true,'general rail still returns clean general');

 // One draft copy: commerce card copy wins; composer bar returns when card hidden.
 const bar=new El(),barText=new El(),barDel=new El(),cardDel=new El();
 let cardHidden=false;cardDel.closest=()=>cardHidden?new El():null;
 const store={};
 const stateCode=extract(js,'const MADINDZState=','let tech=false');
 const S=new Function('window','document','$','inp','localStorage','fetch',
  'setTimeout','clearTimeout',stateCode+';return MADINDZState;')(
  {},{documentElement:{dataset:{}},body:{dataset:{}},
   querySelector:s=>s==='#ocCard [data-draft-delete]'?cardDel:null,
   querySelectorAll:s=>s.includes('data-draft-delete')?[barDel,cardDel]:[],
   addEventListener(){},dispatchEvent(){return true}},
  id=>({draftBar:bar,draftBarText:barText,draftDelete:barDel}[id]||null),
  {value:'',dataset:{}},
  {getItem:k=>store[k]||null,setItem:(k,v)=>{store[k]=v;},removeItem:k=>{delete store[k];}},
  async()=>{throw new Error('offline');},setTimeout,clearTimeout);
 S.saveDraft({text:olive,idea:olive});
 ok(bar.hidden===true&&cardDel.hidden===false&&cardDel.disabled===false,
  'commerce card visible: only card draft note/delete copy shows');
 cardHidden=true;S.showDraftBar();
 ok(bar.hidden===false&&barDel.hidden===false&&barText.textContent.includes('مسودة'),
  'card hidden: composer draft copy returns as the single copy');
 ok(integrated.includes('if(d.status)d.status=\'\';'),
  'commerce resume status is one-shot after render');

 // Poster title keeps product, unit, place and price; live preview drops no words.
 const drawn=[];
 const fakeCtx=()=>({font:'',fillStyle:'',strokeStyle:'',lineWidth:0,textAlign:'',
  createLinearGradient:()=>({addColorStop(){}}),
  createRadialGradient:()=>({addColorStop(){}}),
  fillRect(){},strokeRect(){},beginPath(){},roundRect(){},fill(){},clearRect(){},
  measureText(t){const size=Number((this.font.match(/(\d+)px/)||[])[1]||16);
   return{width:String(t).length*size*.52};},
  fillText(t){drawn.push(String(t));}});
 const posterCode=
  extract(integrated,'const STUDIO_STOP=','async function compress')+
  extract(integrated,'const ocValidWhatsApp=','function ocCaptionParts')+
  extract(integrated,'function ocLocalCaption','async function ocOrchestrate')+
  extract(integrated,'function ocWrap','async function ocGeneratePoster')+
  extract(integrated,'function drawLivePrev','function refreshLivePrev');
 const P=new Function('window','document',posterCode+
  ';return{ocLocalCaption,ocPosterCanvas,drawLivePrev};')(
  {__tone:'ودي'},
  {createElement:()=>({width:0,height:0,getContext:fakeCtx})});
 const cap=P.ocLocalCaption(olive,'ودي');
 ok(cap.product.includes('زيت زيتون')&&cap.unit==='قرعة لتر'&&cap.place==='سطيف'&&
    cap.price==='1200 دج','caption extracts product/unit/place/price');
 drawn.length=0;P.ocPosterCanvas(olive,cap);
 const posterText=drawn.join(' ');
 ok(posterText.includes('زيت زيتون')&&posterText.includes('قرعة لتر')&&
    posterText.includes('سطيف')&&posterText.includes('1200 دج'),
  'generated Poster title keeps unit and place, price separate');
 drawn.length=0;
 P.drawLivePrev({width:540,height:675,getContext:fakeCtx},
  cap.caption.split('\n')[0],'Poster · بموافقتك');
 const liveText=drawn.join(' ');
 ok(liveText.includes('زيت زيتون')&&liveText.includes('قرعة لتر')&&
    liveText.includes('سطيف'),'live Poster preview wraps without dropping words');

 // Poster tab restore: session stores only sheet id; close/other sheet clears it.
 const sheetEls={sheetStudio:new El(),sheetPlatform:new El(),sheetSettings:new El(),
  sheetChats:new El(),scrim:new El()};
 const session=new Map();
 const sessionStorage={getItem:k=>session.get(k)||null,
  setItem:(k,v)=>session.set(k,String(v)),removeItem:k=>session.delete(k)};
 const navCode=extract(js,'let returnFocus=null,openId=null,',"on('scrim',()=>closeSheets());");
 const N=new Function('window','document','$','sessionStorage','sheets','carry',
  'markPlace','selectSettingsTab','focusablesIn','chat','syncResumeShortcut',
  'let zTop=9,settingsTabId="settingsInterface";'+navCode+';return{openSheet,closeSheets,get openId(){return openId}};')(
  {},{activeElement:null,contains:()=>false,
   querySelectorAll:()=>[],querySelector:()=>null},
  id=>sheetEls[id]||null,sessionStorage,
  ['sheetStudio','sheetPlatform','sheetSettings','sheetChats'],
  ()=>{},()=>{},()=>{},()=>[],{scrollTo(){}},()=>{});
 N.openSheet('sheetPlatform');
 ok(N.openId==='sheetPlatform'&&sheetEls.sheetPlatform.classList.contains('show')&&
    session.get('madindz-open-sheet')==='sheetPlatform'&&
    ![...session.values()].join(' ').includes('زيت'),
  'opening Poster remembers only the sheet id for reload');
 N.closeSheets();
 ok(N.openId===null&&!session.has('madindz-open-sheet'),
  'closing Poster clears reload restore');
 N.openSheet('sheetPlatform');N.openSheet('sheetSettings');
 ok(N.openId==='sheetSettings'&&sheetEls.sheetPlatform.classList.contains('show')&&
    session.get('madindz-open-sheet')==='sheetSettings>sheetPlatform',
  'Settings keeps Poster visible underneath and remembers it as return sheet');
 N.closeSheets();
 ok(N.openId==='sheetPlatform'&&!sheetEls.sheetSettings.classList.contains('show')&&
    session.get('madindz-open-sheet')==='sheetPlatform',
  'closing Settings returns to Poster, not chat');
 N.closeSheets();
 let restored=null;
 const restoreCode=extract(js,'function restoreSheets()',"\non('scrim'");
 new Function('location','readSheetSession','openSheet','setTimeout',restoreCode+';restoreSheets();')(
  {hash:''},()=>({open:'sheetPlatform',returnTo:null}),
  (id,opts)=>{restored=id;},f=>f());
 ok(restored==='sheetPlatform','reload restores Poster tab from session');
 ok(integrated.includes("if($('sheetPlatform')?.classList.contains('show')){prefillPosterFields();renderSheetPosters();refreshLivePrev();}"),
  'restored Poster refreshes safe draft context after load');
 ok(integrated.trimEnd().endsWith('})();')&&integrated.indexOf('function drawLivePrev')<integrated.lastIndexOf('})();'),
  'live preview stays inside integrated scope with Poster context');
 ok(html.includes('madindz.js?v=2026d27ad')&&html.includes('integrated.js?v=2026d27ad'),
  'cache bump for PR44 fixes');

 console.log('pr44 regressions OK',n,'checks');
})().catch(e=>{console.error(e);process.exit(1);});
