/* PR45 retest: memory-delete contract (frontend + real _worker.js),
   Studio fields bound to current idea fingerprint, clean general field
   with resume-only context. */
const fs=require('fs'),path=require('path'),assert=require('assert');
const {pathToFileURL}=require('url');
const root=path.join(__dirname,'..'),read=f=>fs.readFileSync(path.join(root,f),'utf8');
const html=read('index.html'),js=read('madindz.js'),integrated=read('integrated.js'),
 proactive=read('proactive.js'),hybrid=read('hybrid.js');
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

(async()=>{
 // 1) Frontend contract: JSON body with deviceId + all-workspaces + confirm.
 ok(js.includes("fetch('/api/memory',{method:'DELETE',headers:{'content-type':'application/json'},body:JSON.stringify({deviceId,workspace:'*',confirm:true})})"),
  'wipe sends JSON DELETE contract, never bare DELETE (415 root cause)');
 ok(!js.includes("fetch('/api/memory',{method:'DELETE'})"),
  'no bare memory DELETE remains');
 ok(!proactive.includes("fetch('/api/memory'")&&
    proactive.includes('تنسات ذاكرة خدمتك من هذا الجهاز.'),
  'proactive forget is honest local-only, no invalid delete-by-text claim');

 // 1b) Real worker: authorized delete succeeds; unauthorized rejected.
 const worker=(await import(pathToFileURL(path.join(root,'_worker.js')))).default;
 const deviceId='device_test_1234567890';
 const deleted=[];
 const stmt=sql=>({sql,args:[],bind(...a){this.args=a;return this;},
  async all(){return{results:sql.startsWith('SELECT id FROM memories')
   ?[{id:'mem1'},{id:'mem2'}]:[]};},
  async first(){return{n:0};},
  async run(){deleted.push(sql);return{success:true};}});
 const kv=new Map();
 const env={DB:{prepare:stmt,async batch(stmts){
    for(const s of stmts)await s.run();return stmts.map(()=>({success:true}));}},
  CACHE:{async get(k){return kv.get(k)??null;},
   async put(k,v){kv.set(k,v);},async delete(k){kv.delete(k);}},
  VECTORIZE:{async deleteByIds(ids){deleted.push('vectors:'+ids.join(','));}}};
 const ctx={waitUntil(p){this.p=p;}};
 const call=(init)=>worker.fetch(
  new Request('https://madindz.eu.org/api/memory',init),env,ctx);
 const jsonInit=(body,origin='https://madindz.eu.org')=>({method:'DELETE',
  headers:{'content-type':'application/json',origin},
  body:JSON.stringify(body)});
 let res=await call(jsonInit({deviceId,workspace:'*',confirm:true}));
 let body=await res.json();
 ok(res.status===200&&body.ok===true&&body.workspace==='*'&&
    body.vectors_deleted===2,
  'worker authorized all-workspace memory delete succeeds');
 ok(deleted.some(s=>s.startsWith('DELETE FROM memories'))&&
    deleted.some(s=>s.startsWith('DELETE FROM messages'))&&
    deleted.includes('vectors:mem1,mem2'),
  'worker deletes memories, messages and vectors');
 res=await call(jsonInit({deviceId,workspace:'*',confirm:true},
  'https://evil.example'));
 ok(res.status===403&&(await res.json()).error==='origin',
  'foreign origin memory delete rejected 403');
 res=await call({method:'DELETE',headers:{origin:'https://madindz.eu.org'}});
 ok(res.status===415&&(await res.json()).error==='content_type',
  'bare DELETE without JSON rejected 415 (old bug reproduced at worker)');
 res=await call(jsonInit({workspace:'*',confirm:true}));
 ok(res.status===400&&(await res.json()).error==='device',
  'missing deviceId rejected 400, no unauthenticated wipe');
 res=await call(jsonInit({deviceId:'short',workspace:'*'}));
 ok(res.status===400,'invalid deviceId rejected');

 // 2) Studio fields: phone/battery quote never survives a creative idea.
 const els={};['studioTools','studioQuote','studioPhoto','studioMontage',
  'studioVideo','studioOut'].forEach(id=>els[id]=new El());
 els.studioQuote.value='هاتف يطفى والبطارية تخلص';
 els.studioPhoto.value='phone.png';els.studioMontage.value='a.png';
 els.studioVideo.value='clip.mp4';
 els.studioOut.innerHTML='<a>old phone result</a>';
 const studioCode=extract(integrated,'function syncStudioFields',
  'async function ensurePosterForIdea');
 const S=new Function('$','studioCleanSubject','window',
  studioCode+';return{syncStudioFields};')(
  id=>els[id]||null,
  idea=>String(idea).includes('زيت')?'زيت زيتون سطيف':String(idea),{});
 ok(S.syncStudioFields('media:olive','نحب صورة منتج وفيديو إعلان لزيت زيتون سطيف')===true&&
    els.studioQuote.value==='زيت زيتون سطيف'&&
    !els.studioQuote.value.includes('بطارية')&&
    els.studioPhoto.value===''&&els.studioMontage.value===''&&
    els.studioVideo.value===''&&els.studioOut.innerHTML===''&&
    els.studioTools.dataset.fp==='media:olive'&&
    els.studioQuote.dataset.fp==='media:olive',
  'new creative fingerprint clears quote/files/output from phone context');
 els.studioQuote.value='جملة كتبها المستخدم بنفسه';
 ok(S.syncStudioFields('media:olive','نحب صورة منتج وفيديو إعلان لزيت زيتون سطيف')===false&&
    els.studioQuote.value==='جملة كتبها المستخدم بنفسه',
  'same fingerprint preserves user-edited quote');
 ok(S.syncStudioFields('general:empty','')===true&&els.studioQuote.value===''&&
    els.studioOut.innerHTML==='',
  'empty/general fingerprint clears Studio fields');
 ok(integrated.includes('syncStudioFields(fingerprint,idea);')&&
    integrated.includes('syncStudioFields(fp,idea);'),
  'Studio sync runs on sheet open and every live idea refresh');

 // 3) Return general: clean field, resume-only, click restores.
 const host=new El(),chip=new El(),ctxEl=new El(),ctxBtn=new El(),ctxText=new El();
 ctxEl.hidden=true;ctxBtn.disabled=true;
 const inp={value:'',dataset:{},placeholder:'',focus(){},
  addEventListener(k,f){(this._on??={})[k]=f;}};
 const aels={adaptiveSurface:host,heroTitle:new El(),heroSub:new El(),
  heroTrust:new El(),mNormal:new El(),mTech:new El(),bridgeCard:null,
  ctx:ctxEl,ctxBtn,ctxText};
 const catBtns=['general','merchant'].map(m=>{
  const b=new El();b.dataset.category=m;return b;});
 const code="let adaptiveMode='general',adaptiveIdea='',adaptiveLog=[];"+
  extract(js,'const ADAPTIVE_INTENTS=','let adaptiveResult=null;')+
  extract(js,'let adaptiveResult=null;','function adaptiveCleanSubject')+
  extract(js,'function adaptiveCleanSubject','function renderAdaptiveSurface')+
  extract(js,'function renderAdaptiveSurface','window.MADINDZAdaptive=')+
  extract(js,"inp.addEventListener('input',()=>{\n  const text",
   'function consentPrompt')+
  extract(js,'const CATEGORY_EXAMPLES=',
   "document.querySelectorAll('#chips button')");
 const A=new Function('window','document','$','inp','tone','pendingFiles',
  'toast','copyText','effectiveMemory','MADINDZState','CustomEvent',
  'requestAnimationFrame','syncComposer','savePrefs','syncTone',
  code+';return{adaptiveLocalResult,adaptiveFingerprint,setAdaptive,'+
  'setAdaptiveResult,returnGeneral,resumeAdaptiveContext,'+
  'get result(){return adaptiveResult},get resume(){return adaptiveResume},'+
  'get mode(){return adaptiveMode},get idea(){return adaptiveIdea}};')(
  {confirm:()=>true},
  {body:{dataset:{}},
   querySelectorAll:s=>s==='[data-context-chip]'?[chip]:
    s==='[data-category]'?catBtns:[],
   addEventListener(){},dispatchEvent(){return true;}},
  id=>aels[id]||null,inp,'ودي',[],()=>{},()=>{},()=>false,
  {set:()=>{},saveDraft:()=>{},clearDraft:async()=>{}},
  class{constructor(type,opts){this.type=type;this.detail=opts?.detail;}},
  f=>f(),()=>{},()=>{},()=>{});
 const olive='زيت زيتون سطيف قرعة لتر 1200 دج توصيل داخل الولاية';
 inp.value=olive;A.setAdaptive('merchant',olive);
 const localText=A.adaptiveLocalResult(olive,'merchant','ودي');
 A.setAdaptiveResult({idea:olive,intent:'merchant',tone:'ودي',
  fingerprint:A.adaptiveFingerprint(olive,'merchant','ودي'),localText});
 A.setAdaptive('merchant',olive);
 A.returnGeneral();
 ok(A.mode==='general'&&inp.value===''&&A.idea===''&&host.hidden===true&&
    host.innerHTML===''&&aels.heroTitle.textContent==='واش حاب تدير؟'&&
    chip.textContent==='عام',
  'return general from commerce: clean field and surface');
 ok(A.resume?.idea===olive&&A.resume?.intent==='merchant'&&
    A.resume?.result?.localText===localText&&ctxEl.hidden===false&&
    ctxBtn.disabled===false&&ctxText.textContent.includes('محفوظ'),
  'idea/result saved only in explained resume shortcut');
 ok(integrated.includes("if(typed||A?.mode==='general')return typed;")&&
    !integrated.includes("$('ocGeneral').onclick=()=>{const idea=ocDraft.idea;if($('inp'))$('inp').value=idea;"),
  'Studio/Poster current idea cannot leak commerce under general');
 ok(A.resumeAdaptiveContext()===true&&A.mode==='merchant'&&inp.value===olive&&
    host.hidden===false&&host.innerHTML.includes('1200'),
  'resume click restores commerce idea and result visibly');

 ok(html.includes('madindz.js?v=2026d27ac')&&
    html.includes('integrated.js?v=2026d27ac')&&
    hybrid.includes('proactive.js?v=2026d27ac'),
  'cache bump for PR45 fixes');
 console.log('pr45 regressions OK '+n+' checks');
})().catch(e=>{console.error(e);process.exit(1);});
