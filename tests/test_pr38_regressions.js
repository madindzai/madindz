/* PR38 retest regressions: click, persistence, Studio, Settings, Poster. */
const fs=require('fs'),path=require('path'),assert=require('assert');
const root=path.join(__dirname,'..'),read=f=>fs.readFileSync(path.join(root,f),'utf8');
const js=read('madindz.js'),integrated=read('integrated.js'),html=read('index.html'),
 css=read('madindz.css'),extras=read('extras.js');
let n=0;const ok=(c,m)=>{assert(c,m);n++};
function extract(src,start,end){const a=src.indexOf(start),b=src.indexOf(end,a);
 assert(a>=0&&b>a,'extract '+start);return src.slice(a,b);}
const olive='عندي زيت زيتون للبيع في سطيف، قرعة لتر بـ 1200 دج، التوصيل داخل الولاية، اكتب لي إعلان بيع محلي واجد للنشر';

(async()=>{
 // 1) Runtime click: pipeline unavailable -> visible complete local fallback.
 const adaptiveCode=extract(js,'const ADAPTIVE_INTENTS=','let adaptiveResult=null;')+
  extract(js,'let adaptiveResult=null;','function setContextTone')+
  extract(js,'function adaptiveCleanSubject','function renderAdaptiveSurface');
 let host={hidden:true,dataset:{},innerHTML:'',setAttribute(){},removeAttribute(){},
  querySelector(sel){return sel==='[data-local-result]'?{value:this.innerHTML}:null},
  scrollIntoView(){}};
 let savedDraft=null,result=null,mode='merchant';
 const clickFn=new Function('window','document','$','inp','pendingFiles','adaptiveIdea','tone',
  'toast','adaptiveMode','setAdaptive','setAdaptiveResult','MADINDZState','contextBarHtml',
  'bindContextControls','syncContextChip','copyText',
  adaptiveCode+';return startAdaptivePipeline;')(
  {}, {contains:()=>true,body:{dataset:{}},querySelectorAll:()=>[]}, ()=>host, {value:olive,focus(){}}, [], olive, 'ودي',
  ()=>{}, 'merchant', (m)=>{mode=m}, r=>{result=r}, {set:()=>{},saveDraft:d=>{savedDraft=d}},
  ()=>'', ()=>{}, ()=>{}, ()=>{});
 const btn={disabled:false,textContent:'جهّز النتيجة',setAttribute(){},removeAttribute(){}};
 const out=await clickFn(btn);
 ok(out&&out.fallback&&out.localText.includes('زيت زيتون')&&
  out.localText.includes('1200 دج')&&out.localText.includes('التوصيل داخل الولاية')&&
  !out.localText.includes('اكتب لي'),'olive click generates complete local result, no echo');
 ok(host.dataset.resultReady==='1'&&host.innerHTML.includes('النتيجة واجدة')&&
  savedDraft.caption===out.localText,'click feedback + result saved with draft');
 ok(js.includes("closest?.('[data-adaptive-pipeline]')")&&js.includes('force:true'),
  'delegated click binding cannot go dead on rerender');

 // 2) Persistence: later input save with same fingerprint keeps caption;
 // changed fingerprint clears it. Mirror carries result for reload.
 const core=extract(js,'const MADINDZState=','\nlet tech=');
 const store={};let engineSaved=null;
 const S=new Function('window','document','inp','$','localStorage','CustomEvent','fetch',
  core+';return window.MADINDZState;')(
  {},{documentElement:{dataset:{}},body:{dataset:{}},getElementById:()=>null,
   addEventListener(){},dispatchEvent(){return true}},
  {value:'',dataset:{}},()=>null,
  {getItem:k=>store[k]||null,setItem:(k,v)=>{store[k]=v},removeItem:k=>{delete store[k]}},
  class{constructor(t,o){this.type=t;this.detail=o&&o.detail}},
  async()=>({ok:true,json:async()=>({services:{}})}));
 S.registerDraft({save:async d=>{engineSaved=d;return d},load:async()=>engineSaved,
  clear:async()=>{engineSaved=null}});
 S.saveDraft({idea:olive,text:olive,intent:'merchant',tone:'ودي',fingerprint:'fp1',
  caption:'نتيجة زيت',resultText:'نتيجة زيت',hashtags:'#زيت_زيتون',price:'1200 دج'});
 await new Promise(r=>setTimeout(r,700));
 S.saveDraft({idea:olive,text:olive,intent:'merchant',tone:'ودي',fingerprint:'fp1'});
 await new Promise(r=>setTimeout(r,700));
 ok(engineSaved.caption==='نتيجة زيت'&&engineSaved.hashtags==='#زيت_زيتون',
  'same fingerprint input save does not erase result');
 const mirror=JSON.parse(store['madindz-draft-sync-v1']);
 ok(mirror.caption==='نتيجة زيت'&&mirror.fingerprint==='fp1'&&mirror.expiresAt>Date.now(),
  'reload mirror carries bounded result with expiry');
 S.saveDraft({idea:'طلب جديد',text:'طلب جديد',intent:'general',tone:'ودي',fingerprint:'fp2'});
 await new Promise(r=>setTimeout(r,700));
 ok(!engineSaved.caption,'changed fingerprint invalidates stored result');
 await S.clearDraft();
 ok(!store['madindz-draft-sync-v1'],'delete draft deletes result mirror');
 ok(extras.includes('hashtags:clean(d.hashtags,240)')&&
  integrated.includes("localStorage.getItem('madindz-draft-sync-v1')"),
  'IndexedDB + mirror restore path');

 // 3) Studio: new media request has clean subject, no prior delivery context.
 const studioCode=extract(integrated,'const STUDIO_STOP=','window.MADINDZStudioSubject');
 const studio=new Function(studioCode+';return{studioCleanSubject,studioCategory};')();
 ok(studio.studioCleanSubject('حاب صورة غروب وفيديو قصير')==='غروب',
  'studio subject strips request words');
 ok(!studio.studioCategory('صورة غروب وفيديو').cta.includes('توصيل'),
  'studio new media carries no delivery context');
 ok(integrated.includes('ocDraft.fingerprint===current0.fingerprint')&&
  integrated.includes('posterContext(idea).commerce')&&integrated.includes('studioCleanSubject(idea)'),
  'studio context only from current fingerprint');

 // 4) Settings close + copy toast position.
 ok(html.includes('id="settingsClose"')&&html.includes('أغلق ×')&&
  js.includes("on('settingsClose',()=>closeSheets())")&&
  js.includes("if(to==='chat')")&&js.includes('closeSheets(true);chat.scrollTo'),
  'chat nav and visible button close Settings');
 ok(css.includes('.toast{top:calc(8px')&&css.includes('bottom:auto!important}'),
  'copy toast at top, never covers draft note');

 // 5) Poster leave-empty, clear disabled, semantic hashtags.
 const helper=extract(integrated,'const ocValidWhatsApp=','function ocClearResultState');
 const caption=extract(integrated,'function ocLocalCaption','async function ocOrchestrate');
 const tools=new Function('window','$','MADINDZStore','ocDraft',helper+caption+
  ';return{ocUniqueHashtags,ocCaptionParts,ocLocalCaption};')(
  {__tone:'ودي'},()=>null,{state:{idea:''}},null);
 const tags=tools.ocUniqueHashtags('#زيت_زيتون #زيت #زيتون #سطيف #الجزائر #منتجات_جزائرية #منتجات');
 ok(tags.join(' ')==='#زيت_زيتون #سطيف #منتجات_جزائرية',
  'semantic hashtags: compound wins, components/Algeria variants dropped');
 const cap=tools.ocLocalCaption(olive,'ودي');
 ok(cap.hashtags==='#زيت_زيتون #سطيف #منتجات_جزائرية','olive hashtags semantic, no duplicates');
 const els={posterCaption:{value:'',dataset:{}},posterWhen:{value:'2026-12-28T19:00',dataset:{}},
  posterWa:{value:'',dataset:{}}};
 const prefillCode=extract(integrated,'function posterLocalWhen','async function ensurePosterForIdea');
 const prefill=new Function('window','$','ocCurrentIdea','ocFingerprint','ocDraft',
  'ocLocalCaption','ocCaptionParts','ocExplicitWhatsApp','ocBestTime',
  prefillCode+';return prefillPosterFields;')(
  {MADINDZAdaptive:{detect:()=>'merchant'},__tone:'ودي',MADINDZPosterReady:()=>{}},
  id=>els[id],()=>'عندي زيت للبيع، خليه فارغًا',()=>'fp-leave',
  {fingerprint:'fp-leave',caption:'نص',hashtags:'#زيت',when:new Date(Date.now()+86400000),whatsapp:''},
  tools.ocLocalCaption,tools.ocCaptionParts,()=>'',()=>new Date(Date.now()+86400000));
 prefill();
 ok(els.posterWhen.value===''&&els.posterWhen.dataset.leaveEmpty==='1',
  'poster time stays empty when user said leave it empty');
 ok(integrated.includes("clear.disabled=!wa.value.trim()"),
  'clear-number button disabled with no number');

 // 6) Formal letter subject complete or clear editable placeholder.
 const local=new Function(extract(js,'function adaptiveCleanSubject','function renderAdaptiveSurface')+
  ';return adaptiveLocalResult;')();
 const letter=local('اكتب لي رسالة رسمية للإدارة','writing','رسمي');
 ok(letter.includes('الموضوع: [اكتب موضوع الطلب هنا]')&&!letter.includes('طلب بخصوص \n'),
  'formal letter clear editable subject placeholder');
 const letter2=local('اكتب لي رسالة رسمية بخصوص طلب شهادة عمل','writing','رسمي');
 ok(letter2.includes('الموضوع: طلب شهادة عمل'),'formal letter completed subject from purpose');

 console.log('pr38 regressions OK',n,'checks');
})().catch(e=>{console.error(e);process.exit(1)});
