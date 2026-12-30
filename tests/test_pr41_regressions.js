/* PR41 retest: hidden Poster canvas, organize intent, delete everywhere. */
const fs=require('fs'),path=require('path'),assert=require('assert');
const root=path.join(__dirname,'..'),read=f=>fs.readFileSync(path.join(root,f),'utf8');
const html=read('index.html'),js=read('madindz.js'),integrated=read('integrated.js'),css=read('madindz.css');
let n=0;const ok=(c,m)=>{assert(c,m);n++};
function extract(src,start,end){const a=src.indexOf(start),b=src.indexOf(end,a);
 assert(a>=0&&b>a,'extract '+start);return src.slice(a,b);}
class El{
 constructor(){this.dataset={};this.hidden=false;this.value='';this.textContent='';
  this._html='';this.children=[];this.style={};this.attrs={};
  this.classList={add(){},remove(){},toggle(){}};}
 set innerHTML(v){this._html=String(v);this._els={};}
 get innerHTML(){return this._html;}
 setAttribute(k,v){this.attrs[k]=String(v);this.dataset[k]=v;}
 getAttribute(k){return this.attrs[k];}
 removeAttribute(k){delete this.attrs[k];delete this.dataset[k];}
 addEventListener(k,f){(this._on??={})[k]=f;}
 append(...x){this.children.push(...x);}
 appendChild(x){this.children.push(x);return x;}
 querySelector(sel){return (this._els??={})[sel]??=new El();}
 querySelectorAll(){return[];}
 scrollIntoView(){}focus(){}
}

(async()=>{
 const host=new El(),chip=new El();
 const inp={value:'',dataset:{},placeholder:'',focus(){}};
 const els={adaptiveSurface:host,heroTitle:new El(),heroSub:new El(),heroTrust:new El(),
  mNormal:new El(),mTech:new El(),bridgeCard:null};
 let confirmAnswer=false,clearCount=0,toasts=[];
 const code="let adaptiveMode='general',adaptiveIdea='',adaptiveLog=[];"+
  extract(js,'const ADAPTIVE_INTENTS=','let adaptiveResult=null;')+
  extract(js,'let adaptiveResult=null;','function adaptiveCleanSubject')+
  extract(js,'function adaptiveCleanSubject','function renderAdaptiveSurface')+
  extract(js,'function renderAdaptiveSurface','window.MADINDZAdaptive=')+
  extract(js,'async function deleteDraftEverywhere',";inp.addEventListener('input'");
 const win={confirm:()=>confirmAnswer};
 const A=new Function('window','document','$','inp','tone','pendingFiles','toast',
  'copyText','effectiveMemory','MADINDZState','CustomEvent','requestAnimationFrame','syncComposer',
  code+';return{adaptiveDetect,adaptiveLocalResult,setAdaptive,setAdaptiveResult,deleteDraftEverywhere,'+
  'get result(){return adaptiveResult},get mode(){return adaptiveMode},get idea(){return adaptiveIdea}};')(
  win,
  {body:{dataset:{}},querySelectorAll:s=>s==='[data-context-chip]'?[chip]:[],
   addEventListener(){},dispatchEvent(){return true}},
  id=>els[id]||null,inp,'ودي',[],t=>toasts.push(t),()=>{},()=>false,
  {set:()=>{},saveDraft:()=>{},clearDraft:async()=>{clearCount++;}},
  class{},f=>f(),()=>{});

 // 2) Day organization is organize/general; home only when explicit.
 ok(A.adaptiveDetect('نظّم لي نهاري')==='organize'&&
    A.adaptiveDetect('عاونني في تنظيم النهار')==='organize'&&
    A.adaptiveDetect('نظّم قضيان البيت والعائلة')==='home'&&
    A.adaptiveDetect('وصفة طبخ للبيت')==='home',
  'organize day vs explicit home/family');
 inp.value='نظّم لي نهاري';A.setAdaptive('organize',inp.value);
 ok(els.heroTitle.textContent==='نظّم نهارك'&&chip.dataset.intent==='organize'&&
    chip.textContent==='تنظيم'&&host.innerHTML.includes('<b>تنظيم</b>')&&
    !host.innerHTML.includes('بيت وعائلة'),
  'organize chip/title, no home/family label');
 host.querySelector('[data-adaptive-continue]').onclick();
 ok(A.result.localText.includes('خطة نهار بسيطة')&&
    host.querySelector('[data-local-result]').value.includes('خطة نهار'),
  'organize body stays day plan');

 // 3) Delete: cancel keeps everything; confirm clears card/result/input/storage.
 const product='عندي زيت زيتون للبيع في سطيف 1200 دج';
 inp.value=product;inp.dataset.fromDraft='1';
 A.setAdaptive('merchant',product);
 A.setAdaptiveResult({idea:product,intent:'merchant',tone:'ودي',
  fingerprint:'merchant:test',localText:'إعلان زيت زيتون'});
 host.hidden=false;host.dataset.resultReady='1';host.innerHTML='<article>زيت زيتون</article>';
 confirmAnswer=false;
 ok(await A.deleteDraftEverywhere()===false&&clearCount===0&&inp.value===product&&
    A.mode==='merchant'&&A.result.localText.includes('زيت')&&host.innerHTML.includes('زيت'),
  'cancel delete keeps card result input storage');
 confirmAnswer=true;
 ok(await A.deleteDraftEverywhere()===true&&clearCount===1&&inp.value===''&&
    !inp.dataset.fromDraft&&A.mode==='general'&&A.idea===''&&A.result===null&&
    host.hidden===true&&host.innerHTML===''&&!host.innerHTML.includes('زيت')&&
    els.heroTitle.textContent==='واش حاب تدير؟'&&chip.dataset.intent==='general',
  'confirm delete clears card result input saved draft together');
 ok(integrated.includes("$('ocDraftDelete').onclick=()=>window.MADINDZDeleteDraft?.();")&&
    js.includes("del.onclick=()=>window.MADINDZDeleteDraft"),
  'both delete buttons use delete-everywhere');

 // 1) Poster health/non-commerce: canvas element itself hidden, guide clean.
 let currentIdea='راسي يوجع وعندي حمى ودوخة',currentMode='health',drawn=[],cleared=0;
 const figure=new El(),guide=new El(),caption=new El();
 const canvas=new El();canvas.width=540;canvas.height=675;
 canvas.closest=()=>figure;canvas.getContext=()=>({clearRect:()=>{cleared++;}});
 const pEls={posterCaption:new El(),posterCanvas:canvas,posterPosterPreview:guide,
  posterPrevCap:caption,studioCanvas:new El()};
 pEls.posterCaption.value='';
 const posterCode='const syncStudioFields=()=>{},studioManualText=()=>"";'+
  extract(integrated,'function posterContext','function prefillPosterFields')+
  extract(integrated,'function refreshLivePrev',"document.addEventListener('input'");
 const P=new Function('window','$','ocCurrentIdea','ocFingerprint','posterManualCaption',
  'drawLivePrev','renderSheetPosters',
  posterCode+';return{refreshLivePrev};')(
  {__tone:'ودي',MADINDZAdaptive:{get mode(){return currentMode},get idea(){return currentIdea},
   detect:()=>currentMode,cleanSubject:()=>currentIdea}},
  id=>pEls[id]||null,()=>currentIdea,()=>currentMode+':fp',()=>'',
  (cv,text,sub)=>drawn.push([cv===canvas,text,sub]),()=>{});
 P.refreshLivePrev();
 ok(figure.hidden===true&&canvas.hidden===true&&canvas.style.display==='none'&&
    canvas.attrs['aria-hidden']==='true'&&figure.attrs['aria-hidden']==='true'&&
    caption.hidden===true&&cleared===1&&!drawn.some(d=>d[0])&&
    guide.innerHTML.includes('posterPreviewGuide')&&!guide.innerHTML.includes('يوجع'),
  'health Poster canvas+container+caption actually hidden, clean guide');
 ok(html.includes('id="posterPreviewFigure" hidden')&&
    html.includes('id="posterCanvas" width="540" height="675" aria-label="معاينة المنشور" aria-hidden="true" hidden')&&
    css.includes('.livePrev[hidden],.livePrev canvas[hidden],.livePrev figcaption[hidden]{display:none!important}'),
  'initial DOM/CSS preview invisible, no black flash');

 // Manual/commerce preview returns visibly.
 currentIdea='عندي عسل للبيع';currentMode='merchant';drawn=[];
 P.refreshLivePrev();
 ok(figure.hidden===false&&canvas.hidden===false&&canvas.style.display===''&&
    canvas.attrs['aria-hidden']==='false'&&caption.hidden===false&&drawn.some(d=>d[0]),
  'commerce Poster preview returns');

 console.log('pr41 regressions OK',n,'checks');
})().catch(e=>{console.error(e);process.exit(1)});
