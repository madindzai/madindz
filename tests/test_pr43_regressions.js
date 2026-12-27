/* PR43 retest: clean general return hides the adaptive result card while
   preserving a truly resumable context; «كمّل من هنا» restores it visibly. */
const fs=require('fs'),path=require('path'),assert=require('assert');
const root=path.join(__dirname,'..'),read=f=>fs.readFileSync(path.join(root,f),'utf8');
const html=read('index.html'),js=read('madindz.js'),integrated=read('integrated.js'),css=read('madindz.css');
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
 scrollIntoView(){}focus(){}
}

const host=new El(),chip=new El(),ctx=new El(),ctxBtn=new El(),ctxText=new El();
ctx.hidden=true;ctxBtn.disabled=true;
const inp={value:'',dataset:{},placeholder:'',focus(){},
 addEventListener(k,f){(this._on??={})[k]=f;}};
const els={adaptiveSurface:host,heroTitle:new El(),heroSub:new El(),heroTrust:new El(),
 mNormal:new El(),mTech:new El(),bridgeCard:null,ctx,ctxBtn,ctxText};
const catBtns=['general','merchant','health','study'].map(m=>{
 const b=new El();b.dataset.category=m;return b;});
let clearCount=0;const events=[],toasts=[];
const code="let adaptiveMode='general',adaptiveIdea='',adaptiveLog=[];"+
 extract(js,'const ADAPTIVE_INTENTS=','let adaptiveResult=null;')+
 extract(js,'let adaptiveResult=null;','function adaptiveCleanSubject')+
 extract(js,'function adaptiveCleanSubject','function renderAdaptiveSurface')+
 extract(js,'function renderAdaptiveSurface','window.MADINDZAdaptive=')+
 extract(js,"inp.addEventListener('input',()=>{\n  const text","function consentPrompt")+
 extract(js,'const CATEGORY_EXAMPLES=','document.querySelectorAll(\'#chips button\')');
const A=new Function('window','document','$','inp','tone','pendingFiles','toast',
 'copyText','effectiveMemory','MADINDZState','CustomEvent','requestAnimationFrame','syncComposer','savePrefs','syncTone',
 code+';return{adaptiveDetect,adaptiveLocalResult,adaptiveFingerprint,setAdaptive,'+
 'setAdaptiveResult,returnGeneral,activateCategory,resumeAdaptiveContext,syncResumeShortcut,'+
 'get result(){return adaptiveResult},get resume(){return adaptiveResume},'+
 'get mode(){return adaptiveMode},get idea(){return adaptiveIdea},get tone(){return tone}};')(
 {confirm:()=>true},
 {body:{dataset:{}},
  querySelectorAll:s=>s==='[data-context-chip]'?[chip]:s==='[data-category]'?catBtns:[],
  addEventListener(){},dispatchEvent:e=>{events.push(e);return true;}},
 id=>els[id]||null,inp,'ودي',[],t=>toasts.push(t),()=>{},()=>false,
 {set:()=>{},saveDraft:()=>{},clearDraft:async()=>{clearCount++;}},
 class{constructor(type,opts){this.type=type;this.detail=opts?.detail;}},
 f=>f(),()=>{},()=>{},()=>{});
const prepare=(idea,mode)=>{
 inp.value=idea;delete inp.dataset.exampleMode;delete inp.dataset.exampleText;
 A.setAdaptive(mode,idea);
 const localText=A.adaptiveLocalResult(idea,mode,A.tone);
 A.setAdaptiveResult({idea,intent:mode,tone:A.tone,
  fingerprint:A.adaptiveFingerprint(idea,mode,A.tone),localText});
 A.setAdaptive(mode,idea);return localText;};
const ctxShown=()=>ctx.hidden===false&&ctx.classList.contains('show')&&ctxBtn.disabled===false;
const ctxHidden=()=>ctx.hidden===true&&!ctx.classList.contains('show')&&ctxBtn.disabled===true;

// No context: shortcut starts hidden and cannot resume.
ok(ctxHidden()&&A.resumeAdaptiveContext()===false&&ctxHidden(),
 'no resumable context: shortcut hidden and inert');

// Commerce prepared -> return general: clean general, card hidden, context kept.
const olive='عندي زيت زيتون للبيع في سطيف قرعة لتر 1200 دج توصيل داخل الولاية';
const oliveResult=prepare(olive,'merchant');
ok(A.mode==='merchant'&&host.hidden===false&&host.innerHTML.includes('تجارة')&&
   host.innerHTML.includes('1200'),'commerce result prepared and visible');
A.returnGeneral();
ok(A.mode==='general'&&els.heroTitle.textContent==='واش حاب تدير؟'&&
   chip.textContent==='عام'&&chip.dataset.intent==='general',
 'return general: clean general title and chip');
ok(host.hidden===true&&host.innerHTML===''&&!host.innerHTML.includes('تجارة')&&
   !host.dataset.resultReady,'return general: adaptive commerce card hidden, not under general');
ok(inp.value===olive&&A.idea===olive&&A.result?.localText===oliveResult&&
   A.resume?.intent==='merchant'&&A.resume?.result?.localText===oliveResult,
 'return general: idea and prepared result preserved');
ok(ctxShown()&&ctxText.textContent.includes('تجارة')&&
   ctxText.textContent.includes('محفوظين وما يبانوش'),
 'resumable commerce context shows explained shortcut');

// Resume restores intent, idea and result visually, with a short explanation.
ok(A.resumeAdaptiveContext()===true&&A.mode==='merchant'&&inp.value===olive&&
   host.hidden===false&&host.innerHTML.includes('تجارة')&&
   host.innerHTML.includes('1200')&&host.innerHTML.includes('data-resume-notice')&&
   host.innerHTML.includes('رجعت لسياق')&&ctxHidden()&&
   events.some(e=>e.type==='madindz:resume-context'&&e.detail.intent==='merchant')&&
   toasts.some(t=>t.includes('رجعت لسياق')),
 'resume restores commerce context visibly with explanation, shortcut hides');

// Health prepared -> return -> empty input: still truly resumable.
const health='راسي يوجع وعندي حمى ودوخة';
const healthResult=prepare(health,'health');
A.returnGeneral();
ok(A.mode==='general'&&host.hidden===true&&host.innerHTML===''&&ctxShown()&&
   ctxText.textContent.includes('صحة'),'health return general hides card, shortcut shown');
inp.value='';inp._on.input();
ok(A.mode==='general'&&A.result?.localText===healthResult&&A.resume?.intent==='health'&&
   ctxShown(),'emptying input keeps health context resumable');

// Study example replaces health; returning from an example leaves no shortcut.
ok(A.activateCategory('study')===true&&A.mode==='study'&&A.resume===null&&ctxHidden(),
 'study replaces old health resume context');
host.querySelector('[data-adaptive-reset]').onclick();
ok(A.mode==='general'&&inp.value===''&&A.resume===null&&ctxHidden()&&clearCount>=1,
 'study example return general: no context, shortcut disappears');

// Real study result -> return -> resume study, never stale health.
const study='عندي درس رياضيات وامتحان غدوة';
const studyResult=prepare(study,'study');
A.returnGeneral();
ok(ctxShown()&&ctxText.textContent.includes('دراسة')&&host.hidden===true&&
   host.innerHTML===''&&A.resume?.intent==='study',
 'study return general: clean surface and study shortcut');
ok(A.resumeAdaptiveContext()===true&&A.mode==='study'&&inp.value===study&&
   host.hidden===false&&host.innerHTML.includes('دراسة')&&
   host.innerHTML.includes('خطة دراسة')&&host.innerHTML.includes('رجعت لسياق')&&
   !host.innerHTML.includes('حمى')&&ctxHidden(),
 'resume restores study result, not stale health');

// Editing to a different general idea invalidates the shortcut.
A.returnGeneral();
ok(ctxShown(),'study context resumable again after second return');
inp.value='سلام، واش راك؟';inp._on.input();
ok(A.mode==='general'&&A.resume===null&&ctxHidden()&&host.hidden===true,
 'different general idea: stale shortcut disappears');

ok(html.includes('id="ctx" hidden')&&html.includes('id="ctxText"')&&
   html.includes('id="ctxBtn" disabled')&&css.includes('.ctx[hidden]')&&
   js.includes("on('ctxBtn',()=>resumeAdaptiveContext())")&&
   !js.includes("chat.scrollTo({top:chat.scrollHeight,behavior:'smooth'});inp.focus()});\nfunction eyeGreet"),
 'shortcut DOM starts hidden and button resumes, not scroll-only');
ok(integrated.includes("window.MADINDZAdaptive?.mode==='general'")&&
   integrated.includes("madindz:resume-context")&&
   integrated.includes('ocDraft.status=(d.notice'),
 'integrated commerce card cannot render under general and re-renders on resume');
ok(html.includes('madindz.js?v=2026d27ab')&&html.includes('integrated.js?v=2026d27ab'),
 'cache bump for resume fix');

console.log('pr43 regressions OK',n,'checks');
