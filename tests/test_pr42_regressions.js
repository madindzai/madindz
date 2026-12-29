/* PR42 retest: Studio guide, formal-letter subject, draft-delete visibility,
   clean return to general after a category example. */
const fs=require('fs'),path=require('path'),assert=require('assert');
const root=path.join(__dirname,'..'),read=f=>fs.readFileSync(path.join(root,f),'utf8');
const html=read('index.html'),js=read('madindz.js'),integrated=read('integrated.js'),css=read('madindz.css');
let n=0;const ok=(c,m)=>{assert(c,m);n++};
function extract(src,start,end){const a=src.indexOf(start),b=src.indexOf(end,a);
 assert(a>=0&&b>a,'extract '+start);return src.slice(a,b);}
class El{
 constructor(){this.dataset={};this.hidden=false;this.disabled=false;this.value='';
  this.textContent='';this._html='';this.children=[];this.style={};this.attrs={};
  this.classList={add(){},remove(){},toggle(){}};}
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

(async()=>{
 // 2) Formal letter: no invented subject; explicit purpose only.
 const host=new El(),chip=new El();
 const inp={value:'',dataset:{},placeholder:'',focus(){},
  addEventListener(k,f){(this._on??={})[k]=f;}};
 const els={adaptiveSurface:host,heroTitle:new El(),heroSub:new El(),heroTrust:new El(),
  mNormal:new El(),mTech:new El(),bridgeCard:null};
 const catBtns=['general','study','writing'].map(m=>{
  const b=new El();b.dataset.category=m;return b;});
 let clearCount=0;
 const code="let adaptiveMode='general',adaptiveIdea='',adaptiveLog=[];"+
  extract(js,'const ADAPTIVE_INTENTS=','let adaptiveResult=null;')+
  extract(js,'let adaptiveResult=null;','function adaptiveCleanSubject')+
  extract(js,'function adaptiveCleanSubject','function renderAdaptiveSurface')+
  extract(js,'function renderAdaptiveSurface','window.MADINDZAdaptive=')+
  extract(js,"inp.addEventListener('input',()=>{\nconst text","function consentPrompt")+
  extract(js,'const CATEGORY_EXAMPLES=','document.querySelectorAll(\'#chips button\')');
 const A=new Function('window','document','$','inp','tone','pendingFiles','toast',
  'copyText','effectiveMemory','MADINDZState','CustomEvent','requestAnimationFrame','syncComposer','savePrefs','syncTone',
  code+';return{adaptiveDetect,adaptiveLocalResult,adaptiveCleanSubject,setAdaptive,'+
  'setAdaptiveResult,returnGeneral,activateCategory,'+
  'get result(){return adaptiveResult},get mode(){return adaptiveMode},get idea(){return adaptiveIdea}};')(
  {confirm:()=>true},
  {body:{dataset:{}},
   querySelectorAll:s=>s==='[data-context-chip]'?[chip]:s==='[data-category]'?catBtns:[],
   addEventListener(){},dispatchEvent(){return true}},
  id=>els[id]||null,inp,'ودي',[],()=>{},()=>{},()=>false,
  {set:()=>{},saveDraft:()=>{},clearDraft:async()=>{clearCount++;}},
  class{},f=>f(),()=>{},()=>{},()=>{});
 const bare=A.adaptiveLocalResult('نحب نكتب رسالة رسمية','writing','رسمي');
 ok(bare.includes('الموضوع: [اكتب موضوع الطلب هنا]')&&
    !bare.includes('الموضوع: نحب نكتب')&&!bare.includes('الموضوع: نحب'),
  'formal letter clean subject placeholder');
 ok(A.adaptiveCleanSubject('نحب نكتب رسالة رسمية بخصوص شهادة إقامة','writing')==='شهادة إقامة'&&
    A.adaptiveLocalResult('رسالة رسمية لطلب شهادة إقامة','writing','رسمي')
      .includes('الموضوع: شهادة إقامة')&&
    A.adaptiveLocalResult('اكتبلي رسالة رسمية للإدارة','writing','رسمي')
      .includes('الموضوع: [اكتب موضوع الطلب هنا]'),
  'subject only from explicit purpose, recipient is not subject');

 // 4) Category example -> return general is clean; edited real idea survives.
 ok(A.activateCategory('study')===true&&inp.value.includes('درس')&&
    inp.dataset.exampleMode==='study'&&A.mode==='study',
  'category example marked as example');
 host.querySelector('[data-adaptive-reset]').onclick();
 ok(inp.value===''&&A.idea===''&&A.mode==='general'&&A.result===null&&
    !inp.dataset.exampleMode&&clearCount===1&&
    catBtns.every(b=>b.attrs['aria-pressed']==='false')&&
    els.heroTitle.textContent==='واش حاب تدير؟',
  'return general clears example, no misleading active shortcut');
 ok(A.activateCategory('writing')===true,'writing example activates');
 inp.value='نحب نكتب رسالة رسمية بخصوص شهادة إقامة';
 inp._on.input();
 ok(!inp.dataset.exampleMode&&A.mode==='writing','edited example becomes real idea');
 const real=A.adaptiveLocalResult(inp.value,'writing','رسمي');
 A.setAdaptiveResult({idea:inp.value,intent:'writing',tone:'رسمي',
  fingerprint:'writing:test',localText:real});
 // Real idea kept only in resume; general field clean, no active category.
 ok(A.returnGeneral()===false&&inp.value===''&&A.mode==='general'&&
    catBtns.find(b=>b.dataset.category==='general').attrs['aria-pressed']==='false'&&
    catBtns.find(b=>b.dataset.category==='writing').attrs['aria-pressed']==='false',
  'return general clean field, real idea in resume only');
 inp.value='';delete inp.dataset.exampleMode;delete inp.dataset.exampleText;
 ok(A.activateCategory('general')===true&&inp.value===''&&A.mode==='general'&&
    catBtns.every(b=>b.attrs['aria-pressed']==='false'),
  'general shortcut itself leaves clean general, no example text');

 // 3) Draft-delete buttons follow actual draft content.
 const bar=new El(),del1=new El(),del2=new El();
 const stateEls={draftBar:bar,draftBarText:new El(),draftDelete:del1};
 const store={};
 const stateCode=extract(js,'const MADINDZState=','let tech=false');
 const S=new Function('window','document','$','inp','localStorage','fetch','setTimeout','clearTimeout',
  stateCode+';return MADINDZState;')(
  {},{documentElement:{dataset:{}},body:{dataset:{}},
   querySelector:()=>null,
   querySelectorAll:s=>s.includes('data-draft-delete')?[del1,del2]:[],
   addEventListener(){},dispatchEvent(){return true}},
  id=>stateEls[id]||null,{value:'',dataset:{}},
  {getItem:k=>store[k]||null,setItem:(k,v)=>{store[k]=v;},removeItem:k=>{delete store[k];}},
  async()=>{throw new Error('offline');},setTimeout,clearTimeout);
 S.showDraftBar();
 ok(bar.hidden===true&&del1.hidden===true&&del1.disabled===true&&
    del2.hidden===true&&del2.disabled===true,
  'no draft: delete buttons hidden and disabled');
 S.saveDraft({text:'فكرة حقيقية',idea:'فكرة حقيقية'});
 ok(bar.hidden===false&&del1.hidden===false&&del1.disabled===false&&
    del2.hidden===false&&del2.disabled===false,
  'visible/saved draft: delete buttons shown');
 S.saveDraft({text:'',idea:''});
 ok(bar.hidden===true&&del1.hidden===true&&del2.hidden===true&&
    S.state.draft.status==='empty',
  'emptied draft: delete buttons disappear immediately');
 S.saveDraft({text:'مسودة ثانية',idea:'مسودة ثانية'});
 await S.clearDraft();
 ok(bar.hidden===true&&del1.hidden===true&&del1.disabled===true&&
    del2.hidden===true&&del2.disabled===true,
  'cleared draft: delete buttons hidden and disabled');
 ok(html.includes('id="draftDelete" data-draft-delete hidden disabled')&&
    integrated.includes('id="ocDraftDelete" data-draft-delete'),
  'both delete buttons share draft visibility sync');

 // 1) Studio: guide instead of black empty preview; real preview returns.
 let currentIdea='',currentMode='general',drawn=[],cleared=0;
 const fig=new El(),guide=new El(),cap=new El(),canvas=new El();
 canvas.width=540;canvas.height=675;canvas.closest=()=>fig;
 canvas.getContext=()=>({clearRect:()=>{cleared++;}});
 const pFig=new El(),pGuide=new El(),pCap=new El(),pCanvas=new El();
 pCanvas.width=540;pCanvas.height=675;pCanvas.closest=()=>pFig;
 pCanvas.getContext=()=>({clearRect(){}});
 const sEls={posterCaption:new El(),posterCanvas:pCanvas,posterPosterPreview:pGuide,
  posterPrevCap:pCap,studioCanvas:canvas,studioPreviewFigure:fig,
  studioPreviewGuide:guide,studioPrevCap:cap};
 sEls.posterCaption.value='';
 const win={__tone:'ودي',__studioPreview:null,__studioPreviewFingerprint:null,
  MADINDZAdaptive:{get mode(){return currentMode},get idea(){return currentIdea},
   detect:()=>currentMode,cleanSubject:()=>currentIdea||'نتيجة Studio'}};
 const studioCode='const syncStudioFields=()=>{},studioManualText=()=>"";'+
  extract(integrated,'function posterContext','function prefillPosterFields')+
  extract(integrated,'function refreshLivePrev',"document.addEventListener('input'");
 const P=new Function('window','$','ocCurrentIdea','ocFingerprint','posterManualCaption',
  'drawLivePrev','renderSheetPosters','ocDraft',
  studioCode+';return{refreshLivePrev};')(
  win,id=>sEls[id]||null,()=>currentIdea,()=>currentMode+':fp',()=>'',
  (cv,text,sub)=>drawn.push([cv===canvas,text,sub]),()=>{},null);
 P.refreshLivePrev();
 ok(fig.hidden===true&&canvas.hidden===true&&canvas.style.display==='none'&&
    canvas.attrs['aria-hidden']==='true'&&cap.hidden===true&&
    guide.hidden===false&&cleared===1&&!drawn.some(d=>d[0]),
  'Studio before file/generation: clean guide, no black preview');
 win.__studioPreview='blob:real';win.__studioPreviewFingerprint='general:fp';
 P.refreshLivePrev();
 ok(fig.hidden===false&&canvas.hidden===false&&canvas.style.display===''&&
    canvas.attrs['aria-hidden']==='false'&&cap.hidden===false&&
    guide.hidden===true&&drawn.some(d=>d[0]),
  'Studio preview appears only with real generated content');
 ok(!html.includes('id="studioPreviewGuide"')&&
    html.includes('id="studioPreviewFigure" hidden')&&
    html.includes('id="studioCanvas" width="540" height="675" aria-label="معاينة حية" aria-hidden="true" hidden')&&
    css.includes('.studioPreviewGuide[hidden]')&&/madindz\.js\?v=[0-9a-f]{12}/.test(html),
  'initial Studio DOM guide-first, no black flash, cache bump');

 console.log('pr42 regressions OK',n,'checks');
})().catch(e=>{console.error(e);process.exit(1);});
