/* PR39 retest regressions: restore all categories, Poster time/context,
   toast placement, category shortcuts, Studio invented-context guard. */
const fs=require('fs'),path=require('path'),assert=require('assert');
const root=path.join(__dirname,'..'),read=f=>fs.readFileSync(path.join(root,f),'utf8');
const js=read('madindz.js'),integrated=read('integrated.js'),html=read('index.html'),
 css=read('madindz.css'),resCss=read('resilience.css');
let n=0;const ok=(c,m)=>{assert(c,m);n++};
function extract(src,start,end){const a=src.indexOf(start),b=src.indexOf(end,a);
 assert(a>=0&&b>a,'extract '+start);return src.slice(a,b);}

class El{
 constructor(){this.dataset={};this.hidden=false;this.value='';this.textContent='';
  this._html='';this.children=[];this.classList={add(){},remove(){},toggle(){}};}
 set innerHTML(v){this._html=String(v);this._els={};}
 get innerHTML(){return this._html;}
 setAttribute(k,v){this.dataset[k]=v;}removeAttribute(k){delete this.dataset[k];}
 addEventListener(k,f){(this._on??={})[k]=f;}
 append(...x){this.children.push(...x);}
 querySelector(sel){return (this._els??={})[sel]??=new El();}
 querySelectorAll(){return[];}
 scrollIntoView(){}focus(){}
}

(async()=>{
 // 1) Restore result for every category by exact fingerprint, health first.
 const host=new El(),chip=new El(),inp={value:'',dataset:{},placeholder:'',focus(){}};
 const els={adaptiveSurface:host,heroTitle:new El(),heroSub:new El(),heroTrust:new El(),
  mNormal:new El(),mTech:new El(),bridgeCard:null};
 const saved=[];
 const code="let adaptiveMode='general',adaptiveIdea='',adaptiveLog=[];"+extract(js,'const ADAPTIVE_INTENTS=','let adaptiveResult=null;')+
  extract(js,'let adaptiveResult=null;','function adaptiveCleanSubject')+
  extract(js,'function adaptiveCleanSubject','function renderAdaptiveSurface')+
  extract(js,'function renderAdaptiveSurface','window.MADINDZAdaptive=');
 const A=new Function('window','document','$','inp','tone','pendingFiles','toast',
  'copyText','effectiveMemory','MADINDZState','CustomEvent','requestAnimationFrame',
  code+';return{adaptiveDetect,adaptiveFingerprint,adaptiveLocalResult,restoreAdaptiveResult,setAdaptive,setAdaptiveResult,get result(){return adaptiveResult},get mode(){return adaptiveMode}};')(
  {},{body:{dataset:{}},querySelectorAll:s=>s==='[data-context-chip]'?[chip]:[],
   addEventListener(){},dispatchEvent(){return true}},
  id=>els[id]||null,inp,'ودي',[],()=>{},()=>{},()=>false,
  {set:()=>{},saveDraft:d=>saved.push(d)},class{},f=>f());
 const examples={general:'اشرح لي ببساطة',merchant:'عندي زيت زيتون للبيع في سطيف 1200 دج',
  study:'عندي درس وامتحان',writing:'اكتب لي رسالة رسمية للإدارة',
  media:'حاب صورة منتج وفيديو إعلان',admin:'ننظم وثائق وفاتورة',
  support:'هاتفي يطفى وحدو والبطارية تخلص',developer:'راجع الكود والجسر',
  health:'راسي يوجع وعندي حمى ودوخة',legal:'عندي عقد وحاب نفهمو',
  organize:'نظّم لي نهاري',home:'نظّم قضيان البيت والعائلة',travel:'حاب رحلة لوهران',farm:'سقي القمح في الفلاحة'};
 for(const [mode,idea] of Object.entries(examples)){
  const toneName=mode==='writing'?'رسمي':'ودي';
  const text=A.adaptiveLocalResult(idea,mode,toneName);
  const fingerprint=A.adaptiveFingerprint(idea,mode,toneName);
  A.setAdaptiveResult(null);host.innerHTML='';delete host.dataset.resultReady;inp.value='';
  ok(A.restoreAdaptiveResult({idea,text:idea,intent:mode,tone:toneName,fingerprint,resultText:text}),
   'reload restores result '+mode);
  ok(A.mode===mode&&A.result.fingerprint===fingerprint&&
   (mode==='general'
    ?host.hidden===true&&host.innerHTML===''
    :host.innerHTML.includes('data-result-intent="'+mode+'"')&&
     host.innerHTML.includes('النتيجة واجدة')),'restored card fingerprint '+mode);
 }
 const healthIdea=examples.health;
 ok(!A.restoreAdaptiveResult({idea:healthIdea,text:healthIdea,intent:'health',tone:'ودي',
  fingerprint:'health:ودي:wrong:1',resultText:'نتيجة قديمة'}),
  'fingerprint mismatch does not restore stale health result');

 // 2) Poster: time always empty by default; suggestion separate; health gate.
 const pEls={posterCaption:new El(),posterWhen:new El(),posterWa:new El(),
  posterTools:new El(),posterContextNotice:new El(),posterWhenSuggestion:new El(),
  posterWhenSuggestionText:new El(),posterReadyHint:new El()};
 let currentIdea=healthIdea,currentMode='health';
 const posterCode=extract(integrated,'function posterLocalWhen','window.MADINDZPrefillPoster')+
  extract(integrated,'const ocValidWhatsApp=','function ocClearResultState')+
  extract(integrated,'function ocBestTime','async function ocOrchestrate');
 const P=new Function('window','$','ocDraft','MADINDZStore',
  posterCode+';return{prefillPosterFields,posterContext,ocLocalCaption};')(
  {__tone:'ودي',MADINDZAdaptive:{get mode(){return currentMode},get idea(){return currentIdea},
   detect:()=>currentMode,fingerprint:(idea,intent,tone)=>intent+':'+tone+':'+idea.length},MADINDZPosterReady:()=>{}},
  id=>id==='inp'?{value:currentIdea}:pEls[id]||null,
  {fingerprint:'merchant:ودي:'+examples.merchant.length,
   caption:'إعلان زيت',hashtags:'#زيت_زيتون',when:new Date(Date.now()+86400000),whatsapp:''},{state:{idea:''}});
 pEls.posterCaption.value='نص صحي قديم';pEls.posterWhen.value='2026-12-28T19:00';
 P.prefillPosterFields();
 ok(pEls.posterCaption.value===''&&pEls.posterWhen.value===''&&
  pEls.posterContextNotice.hidden===false&&pEls.posterTools.dataset.commerce==='0',
  'health Poster: no share text, empty time, honest context notice');
 ok(pEls.posterWhen.dataset.suggestedWhen&&pEls.posterWhenSuggestion.hidden===false&&
  pEls.posterWhenSuggestionText.textContent.includes('لا يُملأ'),
  'suggested time shown separately, not filled');
 currentIdea=examples.merchant;currentMode='merchant';
 P.prefillPosterFields();
 ok(pEls.posterCaption.value.includes('إعلان زيت')&&pEls.posterWhen.value===''&&
  pEls.posterWhen.dataset.suggestedWhen,'merchant Poster time still empty by default');
 pEls.posterWhen.value=pEls.posterWhen.dataset.suggestedWhen;
 pEls.posterWhen.dataset.userChosen='1';P.prefillPosterFields();
 ok(pEls.posterWhen.value===pEls.posterWhen.dataset.suggestedWhen,
  'explicit user choice of suggested time is preserved');
 currentIdea='عندي عسل للبيع';P.prefillPosterFields();
 ok(pEls.posterWhen.value===''&&!pEls.posterWhen.dataset.userChosen,
  'new idea resets Poster time to empty default');
 ok(integrated.includes("$('posterUseSuggestedWhen').onclick")&&
  !integrated.includes("$('posterWhen').value=leaveEmpty?'':")&&
  !integrated.includes("$('posterWhen').value=w.getFullYear()"),
  'only explicit suggestion button fills Poster time');

 // 3) Toast: header dock, close button, short duration, no card overlay.
 const toastEl=new El();let timerMs=0,timerFn=null;
 const toastCode=extract(js,'let toastT','window.toast=toast;');
 const toast=new Function('document','$','setTimeout','clearTimeout',
  'localizeToast','L3',
  toastCode+';return toast;')(
  {querySelector:()=>null,createElement:()=>new El()},()=>toastEl,
  (f,ms)=>{timerFn=f;timerMs=ms;return 1},()=>{},
  t=>t,(ar)=>ar);
 toast('⚠️ صرا خلل صغير');
 ok(toastEl.children.length===2&&toastEl.children[1].dataset['aria-label']==='أغلق التنبيه'&&
  timerMs===2400,'toast has safe close and 2.4s duration');
 toastEl.children[1].onclick();
 ok(!toastEl.innerHTML&&toastEl.textContent==='','toast close clears immediately');
 ok(css.includes('.toast{top:calc(8px + env(safe-area-inset-top))!important')&&
  css.includes('max-height:56px')&&css.includes('pointer-events:none')&&
  resCss.includes('top:calc(8px + env(safe-area-inset-top))'),
  'toast/banner docked above card, never over tone/voice controls');

 // 4) Category shortcuts: switch title/card/chip; preserve idea unless confirmed.
 const catCode=extract(js,'const ADAPTIVE_EXAMPLES=','const ADAPTIVE_ACTION=')+extract(js,'const CATEGORY_EXAMPLES=','document.querySelectorAll(\'#chips button\')');
 let confirmAnswer=false,lastSet=null;
 const catInp={value:'',dataset:{},focus(){}};
 const catButtons=Object.keys(examples).map(m=>{const b=new El();b.dataset.category=m;return b;});
 const activate=new Function('window','document','$','inp','ADAPTIVE_INTENTS',
  'adaptiveIntentLabel','setAdaptive','syncComposer','adaptiveMode','syncContextChip','returnGeneral','MADINDZState','tone','pendingFiles','adaptiveFingerprint',
  catCode+';return activateCategory;')(
  {confirm:()=>confirmAnswer},
  {querySelectorAll:s=>s==='[data-category]'?catButtons:[]},
  id=>id==='adaptiveSurface'?host:null,catInp,
  Object.fromEntries(Object.keys(examples).filter(m=>m!=='general').map(m=>[m,{}])),
  m=>m,(m,idea)=>{lastSet=[m,idea]},()=>{},'health',()=>{},()=>{},{saveDraft:()=>{}},'ودي',[],()=> 'fp');
 ok(activate('health')&&catInp.value==='راسي يوجع وعندي حمى'&&lastSet[0]==='health',
  'category shortcut prepares example and switches context');
 catInp.value='فكرتي الخاصة';confirmAnswer=false;
 ok(!activate('merchant')&&catInp.value==='فكرتي الخاصة'&&lastSet[0]==='health',
  'category switch stays on previous intent when replacement declined');
 confirmAnswer=true;
 ok(activate('merchant')&&catInp.value==='عندي سلعة للبيع، عاونّي نبيعها',
  'category example replaces only after confirmation');
 ok(!html.includes('id="categoryRail"')&&!js.includes('categoryRail')&&
  (html.match(/data-category=/g)||[]).length===4,'four chips are the one entry per intent, no rail');

 // 5) Studio/Poster context: no invented delivery or prior caption context.
 const cap=P.ocLocalCaption('عندي زيت زيتون للبيع في سطيف 1200 دج','ودي');
 ok(!cap.caption.includes('توصيل')&&!cap.delivery,'place alone does not invent delivery');
 const cap2=P.ocLocalCaption('عندي زيت للبيع في سطيف، التوصيل داخل الولاية','ودي');
 ok(cap2.caption.includes('التوصيل داخل الولاية'),'explicit delivery retained');
 ok(integrated.includes('const cat=studioCategory(idea);')&&
  integrated.includes("/توصيل/.test(String(idea||''))&&cap?.delivery")&&
  !integrated.includes("cap?.place?'التوصيل داخل '"),
  'Studio canvas uses current idea only for delivery context');
 ok(integrated.includes("const showPoster=posterCtx.commerce||!!manual")&&
  integrated.includes('Poster للتجارة والمحتوى')&&
  integrated.includes('forPoster&&!posterContext(idea).commerce'),
  'non-commerce Poster canvas/card honest, no health share card');

 // 6) Sequence: health restore -> Poster gate -> merchant shortcut -> empty time.
 A.setAdaptiveResult(null);host.innerHTML='';inp.value='';
 const hText=A.adaptiveLocalResult(healthIdea,'health','ودي');
 const hFp=A.adaptiveFingerprint(healthIdea,'health','ودي');
 ok(A.restoreAdaptiveResult({idea:healthIdea,intent:'health',tone:'ودي',fingerprint:hFp,resultText:hText}),
  'sequence health result restored');
 currentIdea=healthIdea;currentMode='health';P.prefillPosterFields();
 ok(pEls.posterCaption.value===''&&pEls.posterWhen.value==='','sequence Poster health gate');
 catInp.value=healthIdea;confirmAnswer=true;activate('merchant');
 currentIdea=catInp.value;currentMode='merchant';P.prefillPosterFields();
 ok(pEls.posterWhen.value===''&&pEls.posterWhen.dataset.suggestedWhen,
  'sequence merchant Poster suggestion remains unfilled');

 console.log('pr39 regressions OK',n,'checks');
})().catch(e=>{console.error(e);process.exit(1)});
