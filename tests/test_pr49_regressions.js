/* PR49 retest: study draft chip/button/pressed coherence, clean general
   return, and formal-letter header subject without body duplication. */
const fs=require('fs'),path=require('path'),assert=require('assert');
const root=path.join(__dirname,'..'),read=f=>fs.readFileSync(path.join(root,f),'utf8');
const html=read('index.html'),js=read('madindz.js'),hybrid=read('hybrid.js');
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
 appendChild(x){this.children.push(x);return x;}
 querySelector(sel){return (this._els??={})[sel]??=new El();}
 querySelectorAll(){return[];}
 scrollIntoView(){}focus(){}click(){if(this.onclick)this.onclick();}
 closest(){return null;}
}

(async()=>{
 // Explain shortcut belongs to study, so its pressed state can sync.
 ok(html.includes('data-q="اشرح لي ببساطة" data-intent="study" data-category="study"')&&
    html.includes('<b>اشرح لي</b>'),
  'explain shortcut is a study-category button in first HTML');

 const host=new El(),chip=new El(),ctx=new El(),ctxBtn=new El(),ctxText=new El();
 ctx.hidden=true;ctxBtn.disabled=true;
 const inp={value:'',dataset:{},placeholder:'',focus(){},
  addEventListener(k,f){(this._on??={})[k]=f;}};
 const els={adaptiveSurface:host,heroTitle:new El(),heroSub:new El(),
  heroTrust:new El(),mNormal:new El(),mTech:new El(),bridgeCard:null,
  ctx,ctxBtn,ctxText};
 const explainBtn=new El();explainBtn.dataset.category='study';
 const catBtns=['general','merchant','study','writing'].map(m=>{
  const b=new El();b.dataset.category=m;return b;});
 catBtns.push(explainBtn);
 const pressed=m=>catBtns.filter(b=>b.dataset.category===m)
  .map(b=>b.getAttribute('aria-pressed'));
 const code="let adaptiveMode='general',adaptiveIdea='',adaptiveLog=[];"+
  extract(js,'const ADAPTIVE_INTENTS=','let adaptiveResult=null;')+
  extract(js,'let adaptiveResult=null;','function adaptiveCleanSubject')+
  extract(js,'function adaptiveCleanSubject','function renderAdaptiveSurface')+
  extract(js,'function renderAdaptiveSurface','window.MADINDZAdaptive=')+
  extract(js,"inp.addEventListener('input',()=>{\nconst text",'function consentPrompt')+
  extract(js,'const CATEGORY_EXAMPLES=',"document.querySelectorAll('#chips button')");
 const A=new Function('window','document','$','inp','tone','pendingFiles','toast',
  'copyText','effectiveMemory','MADINDZState','CustomEvent',
  'requestAnimationFrame','syncComposer','savePrefs','syncTone',
  code+';return{adaptiveDetect,adaptiveCleanSubject,adaptiveLocalResult,'+
  'setAdaptive,returnGeneral,activateCategory,'+
  'get result(){return adaptiveResult},get mode(){return adaptiveMode}};')(
  {confirm:()=>true},
  {body:{dataset:{}},
   querySelectorAll:s=>s==='[data-context-chip]'?[chip]:
    s==='[data-category]'?catBtns:[],
   addEventListener(){},dispatchEvent(){return true;}},
  id=>els[id]||null,inp,'ودي',[],()=>{},()=>{},()=>false,
  {set:()=>{},saveDraft:()=>{},clearDraft:async()=>{},showDraftBar:()=>{}},
  class{constructor(type,opts){this.type=type;this.detail=opts?.detail;}},
  f=>f(),()=>{},()=>{},()=>{});

 // 1) Explicit study writing activates full study coherence.
 ok(A.adaptiveDetect('نحب نفهم الكسور')==='study',
  'explicit fractions writing detects study');
 ok(A.adaptiveCleanSubject('نحب نفهم الكسور','study')==='الكسور',
  'study subject is clean fractions topic');
 inp.value='نحب نفهم الكسور';inp._on.input();
 ok(A.mode==='study'&&chip.textContent==='دراسة'&&chip.dataset.intent==='study'&&
    els.heroTitle.textContent==='واش تقرا؟'&&host.hidden===false&&
    host.innerHTML.includes('دراسة')&&host.innerHTML.includes('الكسور'),
  'typing fractions syncs chip, title and study card');
 ok(pressed('study').every(v=>v==='true')&&
    pressed('general').every(v=>v==='false')&&
    pressed('merchant').every(v=>v==='false'),
  'explain/study buttons pressed, general not pressed, in study');
 host.querySelector('[data-adaptive-continue]').onclick();
 ok(A.result?.intent==='study'&&A.result.localText.includes('خطة دراسة')&&
    A.result.localText.includes('الكسور'),
  'continue here produces study result for fractions');

 // Return to general cancels every pressed state.
 A.returnGeneral();
 ok(A.mode==='general'&&chip.textContent==='عام'&&chip.dataset.intent==='general'&&
    els.heroTitle.textContent==='واش حاب تدير؟'&&host.hidden===true&&
    inp.value===''&&catBtns.every(b=>b.getAttribute('aria-pressed')==='false'),
  'return general is clean with no pressed category/explain button');

 // General with an unrelated draft also shows no pressed shortcut.
 inp.value='سلام، واش راك؟';inp._on.input();
 ok(A.mode==='general'&&chip.textContent==='عام'&&
    catBtns.every(b=>b.getAttribute('aria-pressed')==='false'),
  'general draft keeps chip general and no pressed button');
 inp.value='';inp._on.input();
 ok(A.activateCategory('study','اشرح لي ببساطة')===true&&A.mode==='study'&&
    inp.value==='اشرح لي درس الكسور ببساطة'&&
    pressed('study').every(v=>v==='true')&&
    A.result?.intent==='study',
  'explain button activates study example, pressed state and result');

 // 2) Old draft saved as general reclassifies on restore.
 {
  const store={'madindz-draft-sync-v1':JSON.stringify({
   text:'نحب نفهم الكسور',idea:'نحب نفهم الكسور',surface:'general',
   intent:'general',tone:'ودي',fingerprint:'',caption:'',resultText:'',
   expiresAt:Date.now()+86400000})};
  const draftInp={value:'',dataset:{}};
  let restored=null;
  const stateCode=extract(js,'const MADINDZState=','let tech=false');
  new Function('window','document','$','inp','localStorage','fetch',
   'setTimeout','clearTimeout',stateCode)(
   {MADINDZAdaptive:{detect:A.adaptiveDetect,intents:{study:{}},
     restoreResult:()=>false,setTone:()=>{},
     set:(mode,text)=>{restored={mode,text};}}},
   {documentElement:{dataset:{}},body:{dataset:{}},
    querySelector:()=>null,querySelectorAll:()=>[],
    addEventListener(){},dispatchEvent(){return true;}},
   ()=>null,draftInp,
   {getItem:k=>store[k]||null,setItem:(k,v)=>{store[k]=v;},
    removeItem:k=>{delete store[k];}},
   async()=>{throw new Error('offline');},setTimeout,clearTimeout);
  await new Promise(r=>setTimeout(r,20));
  ok(restored?.mode==='study'&&restored.text==='نحب نفهم الكسور'&&
     draftInp.value==='نحب نفهم الكسور',
   'restored old general fractions draft becomes study');
 }

 // 3) Formal letter: one filled header subject, no verbatim repeat in body.
 const cases=[
  ['نحب نكتب رسالة رسمية بخصوص شهادة إقامة','شهادة إقامة'],
  ['رسالة رسمية إلى الإدارة لطلب شهادة إقامة','شهادة إقامة'],
  ['رسالة رسمية إلى مديرية التربية لطلب شهادة عمل','شهادة عمل'],
  ['اكتب رسالة رسمية بموضوع شهادة إقامة للإدارة','شهادة إقامة'],
  ['رسالة رسمية بموضوع طلب شهادة عمل','طلب شهادة عمل'],
  ['رسالة رسمية لشهادة إقامة','شهادة إقامة']];
 for(const [idea,subject] of cases){
  const out=A.adaptiveLocalResult(idea,'writing','رسمي');
  const header='الموضوع: '+subject;
  const body=out.slice(out.indexOf(header)+header.length);
  ok(A.adaptiveCleanSubject(idea,'writing')===subject&&
     out.split('الموضوع:').length-1===1&&out.includes('\n'+header+'\n')&&
     !body.includes(subject)&&body.includes('المذكور')&&
     !out.includes('[اكتب موضوع الطلب هنا]')&&
     !out.includes('[اكتب الهدف في جملة واضحة]')&&
     !/الموضوع:\s*\n/.test(out),
   'letter header filled once, body referential: '+idea);
 }
 const bare=A.adaptiveLocalResult('نحب نكتب رسالة رسمية','writing','رسمي');
 ok(bare.split('الموضوع:').length-1===1&&
    bare.includes('الموضوع: [اكتب موضوع الطلب هنا]'),
  'bare letter keeps exactly one placeholder header subject');
 const recipient=A.adaptiveLocalResult('رسالة رسمية للإدارة','writing','رسمي');
 ok(recipient.includes('الموضوع: [اكتب موضوع الطلب هنا]')&&
    !recipient.includes('الموضوع: الإدارة'),
  'recipient alone is not invented as header subject');

 ok(/madindz\.js\?v=[0-9a-f]{12}/.test(html)&&
    /integrated\.js\?v=[0-9a-f]{12}/.test(html)&&
    /extras\.js\?v=[0-9a-f]{12}/.test(hybrid),
  'cache bump for PR49 fixes');
 console.log('pr49 regressions OK '+n+' checks');
})().catch(e=>{console.error(e);process.exit(1);});
