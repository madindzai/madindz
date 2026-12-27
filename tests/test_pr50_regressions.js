/* PR50 retest: manual Studio quote syncs every tool to one current
   fingerprint/text, Poster image title wraps/shrinks in full without
   ellipsis, and the organize category is always named «تنظيم». */
const fs=require('fs'),path=require('path'),assert=require('assert');
const root=path.join(__dirname,'..'),read=f=>fs.readFileSync(path.join(root,f),'utf8');
const html=read('index.html'),js=read('madindz.js'),
 integrated=read('integrated.js'),hybrid=read('hybrid.js'),extras=read('extras.js');
let n=0;const ok=(c,m)=>{assert(c,m);n++};
function extract(src,start,end){const a=src.indexOf(start),b=src.indexOf(end,a);
 assert(a>=0&&b>a,'extract '+start);return src.slice(a,b);}
class El{
 constructor(id=''){this.id=id;this.dataset={};this.hidden=false;this.disabled=false;
  this.value='';this.textContent='';this._html='';this.style={};this.attrs={};}
 set innerHTML(v){this._html=String(v);}
 get innerHTML(){return this._html;}
 setAttribute(k,v){this.attrs[k]=String(v);}
 getAttribute(k){return this.attrs[k];}
 dispatchEvent(e){this.lastEvent=e;return true;}
 focus(){}scrollIntoView(){}
}
function canvasMock(record){
 const ctx={font:'',fillStyle:'',strokeStyle:'',lineWidth:1,textAlign:'',
  createLinearGradient:()=>({addColorStop(){}}),
  createRadialGradient:()=>({addColorStop(){}}),
  fillRect(){},strokeRect(){},beginPath(){},roundRect(){},fill(){},
  measureText(t){const size=Number((ctx.font.match(/(\d+)px/)||[])[1]||16);
   return{width:String(t).length*size*.52};},
  fillText(t,x,y){record.push({text:String(t),x,y,font:ctx.font});}};
 return{width:0,height:0,getContext:()=>ctx};
}

(()=>{
 // Studio subject/headline helpers, without truncation or ellipsis.
 const studioCode=extract(integrated,'const STUDIO_STOP','function studioFitFont')+
  extract(integrated,'function studioFitFont','async function compress');
 const S=new Function('window',studioCode+
  ';return{studioCleanSubject,studioHeadline,studioCategory,studioFitFont};')({});
 const longSubject='زيت زيتون طبيعي من سطيف قرعة لتر كاملة للعائلة الجزائرية '+
  'مع توصيل سريع داخل الولاية وجودة مضمونة من المنتج إلى باب الدار';
 ok(S.studioCleanSubject(longSubject).length>90&&
    S.studioCleanSubject(longSubject).includes('باب الدار'),
  'clean Studio subject is not truncated at 90 chars');
 ok(!S.studioHeadline('زيت زيتون سطيف').includes('…')&&
    !S.studioHeadline('زيت زيتون سطيف').includes('...'),
  'Studio headline adds no ellipsis');

 // 1) Manual quote edit becomes the single current Studio context.
 const els={};['studioTools','studioQuote','studioPhoto','studioMontage',
  'studioVideo','studioOut','inp'].forEach(id=>els[id]=new El(id));
 const phone='هاتف يطفى والبطارية تخلص';
 els.inp.value=phone;els.inp.dataset.exampleMode='support';
 els.studioTools.dataset.fp='support:phone';
 els.studioQuote.value='هاتف بطارية';els.studioQuote.dataset.fp='support:phone';
 els.studioOut.innerHTML='<a>old phone output</a>';
 const status=new El('status');status.innerHTML='<p>old phone plan</p>';
 const toolState={tool:'studio.auto-montage',
  plans:{'studio.auto-montage':{plan:{title:phone}}},lastError:'old'};
 const win={__tone:'تسويقي',__studioPreview:'old',__studioBlob:'old',
  __studioPreviewFingerprint:'support:phone',__mediaUrl:'old',
  MADINDZAdaptive:{detect:t=>String(t).includes('زيت')?'media':'support'}};
 let refreshes=0,renders=0;
 const syncCode=extract(integrated,'function studioManualText',
   'async function ensurePosterForIdea')+
  extract(integrated,'function toolIdea','async function toolPlan');
 const M=new Function('$','studioCleanSubject','window','ocFingerprint',
  'toolState','document','renderSheetPosters','refreshLivePrev','Event',
  syncCode+';return{studioManualText,syncStudioFields,syncStudioManualText,toolIdea};')(
  id=>els[id]||null,S.studioCleanSubject,win,
  (idea,intent,tone)=>intent+':'+idea+':'+tone,toolState,
  {querySelector:sel=>sel==='#sheetStudio .toolStatus'?status:null},
  ()=>{renders++;},()=>{refreshes++;},
  class{constructor(type,opts){this.type=type;this.bubbles=opts?.bubbles;}});
 const manual='زيت زيتون سطيف قرعة لتر إعلان نظيف';
 ok(M.syncStudioManualText(manual)===true&&els.inp.value===manual&&
    els.inp.dataset.exampleMode===undefined&&els.studioQuote.value===manual&&
    els.studioQuote.dataset.manual==='1',
  'manual quote edit syncs conversation idea and quote text');
 const fp='media:'+manual+':تسويقي';
 ok(['studioTools','studioQuote','studioPhoto','studioMontage','studioVideo',
     'studioOut'].every(id=>els[id].dataset.fp===fp)&&
    els.studioOut.innerHTML===''&&status.innerHTML===''&&
    Object.keys(toolState.plans).length===0&&toolState.lastError===''&&
    win.__studioPreview===null&&win.__studioBlob===null&&refreshes>0&&renders>0,
  'manual edit updates every Studio field fingerprint and clears stale plan/output/preview');
 els.inp.value=phone; // stale conversation value must not win on tool switch
 ok(M.toolIdea(null)===manual&&els.inp.value===manual&&
    !M.toolIdea(null).includes('بطارية'),
  'switching to a video tool uses manual text, never old phone/battery idea');
 ok(M.syncStudioFields(fp,manual)===false&&els.studioQuote.value===manual,
  'same manual fingerprint preserves exact edited quote');
 ok(integrated.includes("$('studioQuote').addEventListener('input',e=>syncStudioManualText(e.target.value))")&&
    integrated.includes("syncStudioManualText($('studioQuote').value);const q=$('studioQuote').value;"),
  'quote input and quote button both sync manual context');
 ok(M.syncStudioFields('support:new-phone','هاتف جديد يطفى')===true&&
    M.studioManualText()===''&&!els.studioQuote.value.includes('زيت'),
  'a genuinely new external idea clears manual Studio context');

 // 2) Poster canvas + live preview: full title, wrap/shrink, no ellipsis.
 const posterCode=extract(integrated,'function ocWrap','async function ocGeneratePoster');
 const drawn=[];
 const P=new Function('document','studioCategory','studioCleanSubject',
  'studioFitFont',posterCode+';return{ocWrap,ocPosterCanvas};')(
  {createElement:()=>canvasMock(drawn)},S.studioCategory,
  S.studioCleanSubject,S.studioFitFont);
 const wrapCtx=canvasMock([]).getContext();
 const wrapped=P.ocWrap(wrapCtx,longSubject,180,4);
 ok(wrapped.length>4&&wrapped.join(' ')===longSubject,
  'ocWrap returns every line instead of truncating to maxLines');
 P.ocPosterCanvas(longSubject+' 1200 دج توصيل داخل الولاية',
  {product:longSubject,unit:'قرعة لتر',place:'سطيف',price:'1200 دج',
   delivery:'التوصيل داخل الولاية'});
 const posterText=drawn.map(x=>x.text).join(' ');
 ok(longSubject.split(' ').every(w=>posterText.includes(w))&&
    posterText.includes('قرعة لتر')&&posterText.includes('من سطيف')&&
    posterText.includes('1200 دج'),
  'Poster image draws the complete clean title, unit, place and price');
 ok(!drawn.some(x=>x.text.includes('…')||x.text.includes('...')),
  'Poster image title adds no ellipsis');
 ok(integrated.includes('const title=titleBase.replace')&&
    !integrated.includes('const title=studioHeadline(titleBase)'),
  'Poster canvas uses clean titleBase, not ellipsis headline');

 const liveDrawn=[];
 const liveCode=extract(integrated,'function drawLivePrev','function refreshLivePrev');
 const L=new Function('ocWrap',liveCode+';return{drawLivePrev};')(P.ocWrap);
 L.drawLivePrev(canvasMock(liveDrawn),longSubject+'…','Poster · بموافقتك');
 const liveText=liveDrawn.map(x=>x.text).join(' ');
 ok(longSubject.split(' ').every(w=>liveText.includes(w))&&
    !liveDrawn.some(x=>x.text.includes('…')||x.text.includes('...')),
  'live Poster preview wraps/shrinks full title and strips trailing ellipsis');

 // 3) Organize category name is one fixed label in every context.
 const labelCode=extract(js,'const ADAPTIVE_INTENTS=','let adaptiveResult=null;')+
  extract(js,'function adaptiveIntentLabel','function syncContextChip');
 const A=new Function(labelCode+
  ';return{ADAPTIVE_INTENTS,adaptiveIntentLabel};')();
 ok(A.ADAPTIVE_INTENTS.organize.title==='تنظيم'&&
    A.adaptiveIntentLabel('organize')==='تنظيم',
  'organize intent title and label are exactly تنظيم');
 ok(js.includes('rail.innerHTML=Object.keys(CATEGORY_EXAMPLES)')&&
    js.includes('adaptiveIntentLabel(m)')&&
    js.includes('chip.textContent=adaptiveIntentLabel(mode)')&&
    js.includes('intent.title')&&
    js.includes('adaptiveIntentLabel(adaptiveResume.intent)'),
  'category rail, chip, card and resume all use the same organize label source');
 ok(![html,js,integrated,extras,hybrid].some(s=>s.includes('تنظيم وقتي')),
  'no تنظيم وقتي label remains in frontend contexts');

 ok(html.includes('madindz.js?v=2026d27ak')&&
    html.includes('integrated.js?v=2026d27ak')&&
    hybrid.includes('extras.js?v=2026d27ak'),
  'cache bump for PR50 fixes');
 console.log('pr50 regressions OK '+n+' checks');
})();
