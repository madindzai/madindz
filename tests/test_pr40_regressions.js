/* PR40 retest: non-commerce Poster preview + cancelled category replacement. */
const fs=require('fs'),path=require('path'),assert=require('assert');
const root=path.join(__dirname,'..'),read=f=>fs.readFileSync(path.join(root,f),'utf8');
const js=read('madindz.js'),integrated=read('integrated.js'),css=read('madindz.css');
let n=0;const ok=(c,m)=>{assert(c,m);n++};
function extract(src,start,end){const a=src.indexOf(start),b=src.indexOf(end,a);
 assert(a>=0&&b>a,'extract '+start);return src.slice(a,b);}
class El{
 constructor(){this.dataset={};this.hidden=false;this.value='';this.textContent='';
  this._html='';this.children=[];this.style={};this.attrs={};this.classList={add(){},remove(){},toggle(){}};}
 set innerHTML(v){this._html=String(v);this._els={};}
 get innerHTML(){return this._html;}
 setAttribute(k,v){this.attrs[k]=String(v);this.dataset[k]=v;}removeAttribute(k){delete this.dataset[k];}
 addEventListener(k,f){(this._on??={})[k]=f;}
 append(...x){this.children.push(...x);}
 appendChild(x){this.children.push(x);return x;}
 querySelector(sel){return (this._els??={})[sel]??=new El();}
 querySelectorAll(){return[];}
 scrollIntoView(){}focus(){}
}

(async()=>{
 // Adaptive runtime + real activateCategory.
 const host=new El(),chip=new El(),inp={value:'',dataset:{},placeholder:'',focus(){}};
 const els={adaptiveSurface:host,heroTitle:new El(),heroSub:new El(),heroTrust:new El(),
  mNormal:new El(),mTech:new El(),bridgeCard:null};
 const catButtons=['study','developer','health','merchant'].map(m=>{
  const b=new El();b.dataset.category=m;return b;});
 let confirmAnswer=false;
 const code="let adaptiveMode='general',adaptiveIdea='',adaptiveLog=[];"+
  extract(js,'const ADAPTIVE_INTENTS=','let adaptiveResult=null;')+
  extract(js,'let adaptiveResult=null;','function adaptiveCleanSubject')+
  extract(js,'function adaptiveCleanSubject','function renderAdaptiveSurface')+
  extract(js,'function renderAdaptiveSurface','window.MADINDZAdaptive=')+
  extract(js,'const CATEGORY_EXAMPLES=','document.querySelectorAll(\'#chips button\')');
 const A=new Function('window','document','$','inp','tone','pendingFiles','toast',
  'copyText','effectiveMemory','MADINDZState','CustomEvent','requestAnimationFrame','syncComposer',
  code+';return{adaptiveFingerprint,adaptiveLocalResult,setAdaptive,activateCategory,'+
  'get result(){return adaptiveResult},get mode(){return adaptiveMode},get idea(){return adaptiveIdea}};')(
  {confirm:()=>confirmAnswer},
  {body:{dataset:{}},querySelectorAll:s=>s==='[data-context-chip]'?[chip]:
    s==='[data-category]'?catButtons:[],addEventListener(){},dispatchEvent(){return true}},
  id=>els[id]||null,inp,'ودي',[],()=>{},()=>{},()=>false,
  {set:()=>{},saveDraft:()=>{}},class{},f=>f(),()=>{});

 // Study result -> click Command Center -> cancel replacement: all stays study.
 const studyIdea='عندي درس وامتحان، عاونّي نراجع';
 inp.value=studyIdea;A.setAdaptive('study',studyIdea);
 host.querySelector('[data-adaptive-continue]').onclick();
 const studyHtml=host.innerHTML,studyFp=A.result.fingerprint;
 ok(A.mode==='study'&&host.innerHTML.includes('دراسة')&&A.result.localText.includes('خطة دراسة')&&
  chip.dataset.intent==='study','study result ready before category switch');
 confirmAnswer=false;
 ok(!A.activateCategory('developer')&&A.mode==='study'&&A.idea===studyIdea&&
  inp.value===studyIdea&&A.result.fingerprint===studyFp&&host.innerHTML===studyHtml&&
  chip.dataset.intent==='study'&&
  catButtons.find(b=>b.dataset.category==='study').dataset['aria-pressed']==='true'&&
  catButtons.find(b=>b.dataset.category==='developer').dataset['aria-pressed']==='false',
  'cancelled Command Center switch keeps study title/chip/body/result');

 // Command Center -> click study -> cancel: all stays developer.
 const devIdea='راجع الكود والجسر';
 inp.value=devIdea;A.setAdaptive('developer',devIdea);
 const devHtml=host.innerHTML;
 ok(A.mode==='developer'&&host.innerHTML.includes('Command Center')&&
  chip.dataset.intent==='developer','Command Center ready before category switch');
 ok(!A.activateCategory('study')&&A.mode==='developer'&&A.idea===devIdea&&
  inp.value===devIdea&&host.innerHTML===devHtml&&chip.dataset.intent==='developer',
  'cancelled study switch keeps Command Center title/chip/body');

 // Poster runtime: health context, stale fields, preview figure/guide/canvas.
 const healthIdea='راسي يوجع وعندي حمى ودوخة';
 let currentIdea=healthIdea,currentMode='health',drawn=[],cleared=0;
 const figure=new El(),guide=new El();
 const canvas=new El();canvas.width=540;canvas.height=675;
 canvas.closest=()=>figure;
 canvas.getContext=()=>({clearRect:()=>{cleared++;}});
 const pEls={posterCaption:new El(),posterWhen:new El(),posterWa:new El(),
  posterTools:new El(),posterContextNotice:new El(),posterWhenSuggestion:new El(),
  posterWhenSuggestionText:new El(),posterCanvas:canvas,posterPosterPreview:guide,
  studioCanvas:new El()};
 const posterCode='const syncStudioFields=()=>{},studioManualText=()=>"";'+
  extract(integrated,'function sheetPosterHtml','function renderSheetPosters')+
  extract(integrated,'function posterLocalWhen','window.MADINDZPrefillPoster')+
  extract(integrated,'function refreshLivePrev','document.addEventListener(\'input\'');
 const P=new Function('window','$','ocDraft','ocCurrentIdea','ocFingerprint',
  'studioCurrentFingerprint','ocEsc','ocLocalCaption','ocCaptionParts',
  'ocExplicitWhatsApp','ocBestTime','drawLivePrev','renderSheetPosters',
  posterCode+';return{prefillPosterFields,refreshLivePrev,sheetPosterHtml,posterManualCaption};')(
  {__tone:'ودي',MADINDZAdaptive:{get mode(){return currentMode},get idea(){return currentIdea},
   detect:()=>currentMode,cleanSubject:()=>currentIdea},MADINDZPosterReady:()=>{}},
  id=>id==='inp'?{value:currentIdea}:pEls[id]||null,null,
  ()=>currentIdea,(idea,intent,tone)=>intent+':'+tone+':'+idea.length,
  ()=>({fingerprint:currentMode+':ودي:'+currentIdea.length,idea:currentIdea,intent:currentMode}),
  s=>String(s),()=>({caption:'إعلان',hashtags:''}),c=>({text:c}),
  ()=>'',()=>new Date(Date.now()+86400000),
  (cv,text,sub)=>drawn.push([cv===canvas,text,sub]),()=>{});
 const healthFp='health:ودي:'+healthIdea.length;
 pEls.posterCaption.value='نص صحي منقول';pEls.posterCaption.dataset.fingerprint=healthFp;
 pEls.posterWa.value='0550123456';pEls.posterWhen.value='2026-12-28T19:00';
 P.prefillPosterFields();P.refreshLivePrev();
 const sheetHtml=P.sheetPosterHtml(true);
 ok(pEls.posterCaption.value===''&&pEls.posterWa.value===''&&pEls.posterWhen.value===''&&
  pEls.posterTools.dataset.commerce==='0'&&pEls.posterContextNotice.hidden===false,
  'health Poster context fields empty');
 ok(figure.hidden===true&&canvas.hidden===true&&canvas.style.display==='none'&&cleared===1&&!drawn.some(d=>d[0])&&
  guide.innerHTML.includes('posterPreviewGuide')&&
  !guide.innerHTML.includes(healthIdea)&&!guide.innerHTML.includes('يوجع')&&
  sheetHtml.includes('posterPreviewGuide')&&!sheetHtml.includes('يوجع'),
  'health Poster: no black/empty canvas, clean guide, no health text');
 ok(css.includes('.livePrev[hidden],.livePrev canvas[hidden],.livePrev figcaption[hidden]{display:none!important}')&&
  css.includes('.posterPreviewGuide,.studioPreviewGuide{'),'guide replaces preview in layout');

 // User writes own content in Poster: preserved and preview returns, still no health.
 pEls.posterCaption.value='منشور تعريفي بخدمة جديدة';
 pEls.posterCaption.dataset.manual='1';pEls.posterCaption.dataset.fingerprint=healthFp;
 drawn=[];P.prefillPosterFields();P.refreshLivePrev();
 ok(P.posterManualCaption()==='منشور تعريفي بخدمة جديدة'&&
  pEls.posterCaption.value==='منشور تعريفي بخدمة جديدة'&&figure.hidden===false&&canvas.hidden===false&&canvas.style.display===''&&
  drawn.some(d=>d[0]&&d[1]==='منشور تعريفي بخدمة جديدة')&&
  P.sheetPosterHtml(true).includes('محتواك في Poster')&&
  !P.sheetPosterHtml(true).includes('يوجع'),
  'manual Poster content preserved and previewed without health context');

 // Changing back to a new non-commerce idea clears manual content again.
 currentIdea='عندي عقد وحاب نفهمو';currentMode='legal';
 P.prefillPosterFields();P.refreshLivePrev();
 ok(pEls.posterCaption.value===''&&!pEls.posterCaption.dataset.manual&&
  figure.hidden===true&&canvas.hidden===true,'new non-commerce idea clears manual Poster context');

 console.log('pr40 regressions OK',n,'checks');
})().catch(e=>{console.error(e);process.exit(1)});
