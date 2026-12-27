/* PR51 retest: manual Studio quote editing must preserve spaces and
   punctuation while typing/pasting/filling, in field, preview, summary,
   context and merchant classification. Trimming is only for the derived
   classification/fingerprint copy, never a rewrite of the user's field. */
const fs=require('fs'),path=require('path'),assert=require('assert');
const root=path.join(__dirname,'..'),read=f=>fs.readFileSync(path.join(root,f),'utf8');
const html=read('index.html'),js=read('madindz.js'),
 integrated=read('integrated.js'),hybrid=read('hybrid.js');
let n=0;const ok=(c,m)=>{assert(c,m);n++};
function extract(src,start,end){const a=src.indexOf(start),b=src.indexOf(end,a);
 assert(a>=0&&b>a,'extract '+start);return src.slice(a,b);}

class El{
 constructor(id=''){this.id=id;this.dataset={};this.hidden=false;this.disabled=false;
  this.value='';this.textContent='';this._html='';this.style={};this.attrs={};
  this.children=[];this.width=540;this.height=675;}
 set innerHTML(v){this._html=String(v);}
 get innerHTML(){return this._html;}
 setAttribute(k,v){this.attrs[k]=String(v);}
 getAttribute(k){return this.attrs[k];}
 appendChild(c){this.children.push(c);return c;}
 closest(){return this._closest||null;}
 getContext(){return this._ctx;}
 dispatchEvent(e){this.lastEvent=e;if(this.onDispatch)this.onDispatch(e);return true;}
 focus(){}scrollIntoView(){}
}
function textOf(el){
 return [el.textContent||'',...(el.children||[]).map(c=>
  typeof c==='string'?c:(c.textContent!==undefined&&!c.children?c.textContent:textOf(c)))].join('');
}
function canvasMock(record){
 const ctx={font:'',fillStyle:'',strokeStyle:'',lineWidth:1,textAlign:'',
  createLinearGradient:()=>({addColorStop(){}}),
  createRadialGradient:()=>({addColorStop(){}}),
  fillRect(){},strokeRect(){},beginPath(){},roundRect(){},fill(){},clearRect(){},
  measureText(t){const size=Number((ctx.font.match(/(\d+)px/)||[])[1]||16);
   return{width:String(t).length*size*.52};},
  fillText(t,x,y){record.push({text:String(t),x,y,font:ctx.font});}};
 const el=new El('canvas');el._ctx=ctx;return el;
}

(()=>{
 // Real adaptive classification + local merchant summary.
 const adaptiveCode=extract(js,'const ADAPTIVE_INTENTS=','function adaptiveEsc')+
  extract(js,'function adaptiveCleanSubject','async function startAdaptivePipeline');
 const A=new Function(adaptiveCode+
  ';return{ADAPTIVE_INTENTS,adaptiveDetect,adaptiveLocalResult,adaptiveCleanSubject};')();
 const exact='زيت زيتون سطيف — قرعة لتر 1200 دج';
 ok(A.adaptiveDetect(exact)==='merchant',
  'exact olive-oil price text classifies as merchant/commerce');
 ok(A.adaptiveDetect('زيت زيتون سطيف — قرعة لتر')==='merchant',
  'product unit classifies merchant before the price is typed');
 ok(A.adaptiveDetect('هاتف للبيع 1200 دج')==='merchant'&&
    A.adaptiveDetect('هاتف يطفى والبطارية تخلص')==='support',
  'priced phone is commerce, battery fault stays support');
 const local=A.adaptiveLocalResult(exact,'merchant','تسويقي');
 ok(local.includes('زيت زيتون — قرعة لتر من سطيف')&&local.includes('1200 دج'),
  'merchant local summary keeps product, unit, place and price separated');

 // Real Studio manual-sync code with a browser-like inp input dispatch:
 // madindz detects from a trimmed copy and integrated refresh syncs fields
 // from ocCurrentIdea() (also trimmed); neither may rewrite the quote field.
 const els={};['studioTools','studioQuote','studioPhoto','studioMontage',
  'studioVideo','studioOut','inp','studioPosterPreview','posterPosterPreview',
  'posterCaption','studioCanvas','posterCanvas','studioPreviewFigure',
  'studioPrevCap','studioPreviewGuide','posterPrevCap'].forEach(id=>els[id]=new El(id));
 els.posterCanvas._closest=new El('posterFigure');
 const status=new El('status');
 const toolState={tool:null,plans:{},lastError:''};
 const win={__tone:'تسويقي',__studioPreview:null,__studioBlob:null,
  __studioPreviewFingerprint:null,__mediaUrl:null,
  MADINDZAdaptive:{detect:t=>A.adaptiveDetect(t),
   cleanSubject:(t,m)=>A.adaptiveCleanSubject(t,m),
   localResult:(t,m,tone)=>A.adaptiveLocalResult(t,m,tone)}};
 let context={intent:'general',idea:''},refreshes=0,renders=0;
 const studioCode=extract(integrated,'const STUDIO_STOP','function studioFitFont');
 const S=new Function('window',studioCode+';return{studioCleanSubject};')({});
 let M;
 const refreshLivePrev=()=>{
   refreshes++;
   const idea=els.inp.value.trim(),intent=A.adaptiveDetect(idea);
   if(M)M.syncStudioFields(intent+':'+idea,idea);
 };
 const syncCode=extract(integrated,'function studioManualText',
   'async function ensurePosterForIdea')+
  extract(integrated,'function toolIdea','async function toolPlan');
 M=new Function('$','studioCleanSubject','window','ocFingerprint',
  'toolState','document','renderSheetPosters','refreshLivePrev','Event',
  syncCode+';return{studioManualText,syncStudioFields,syncStudioManualText,toolIdea};')(
  id=>els[id]||null,S.studioCleanSubject,win,
  (idea,intent,tone)=>intent+':'+idea+':'+tone,toolState,
  {querySelector:sel=>sel==='#sheetStudio .toolStatus'?status:null},
  ()=>{renders++;},refreshLivePrev,
  class{constructor(type,opts){this.type=type;this.bubbles=opts?.bubbles;}});
 els.inp.onDispatch=()=>{
   const text=els.inp.value.trim();
   context={intent:text?A.adaptiveDetect(text):'general',idea:text};
   refreshLivePrev();
 };

 // 1) Type the exact example character by character, including every
 // trailing space before the next word (the reported failure).
 els.studioQuote.value='';els.inp.value='';
 for(const ch of exact){
   els.studioQuote.value+=ch;
   const typed=els.studioQuote.value;
   M.syncStudioManualText(typed);
   assert.strictEqual(els.studioQuote.value,typed,
    'quote field preserved while typing: '+JSON.stringify(typed));
   assert.strictEqual(els.inp.value,typed,
    'conversation context preserved while typing: '+JSON.stringify(typed));
 }
 n+=2;
 ok(els.studioQuote.value===exact&&els.inp.value===exact&&
    M.studioManualText()===exact&&M.toolIdea(null)===exact,
  'typed exact text survives field, context, manual state and tool idea');
 ok(context.intent==='merchant'&&context.idea===exact,
  'typed exact text context is merchant with spaces and punctuation');
 ok(els.studioTools.dataset.manualText===exact&&refreshes>0&&renders>0,
  'manual raw text stored and preview refresh ran during typing');

 // Leading space, then words: the first space must not be eaten either.
 els.studioQuote.value='';M.syncStudioManualText('');
 for(const ch of ' '+exact){
   els.studioQuote.value+=ch;
   const typed=els.studioQuote.value;
   M.syncStudioManualText(typed);
   assert.strictEqual(els.studioQuote.value,typed);
   assert.strictEqual(els.inp.value,typed);
 }
 n++;
 ok(M.studioManualText()===' '+exact&&context.intent==='merchant',
  'leading space preserved while typing and classification still merchant');

 // 2) Paste/fill in one input event: edges, repeated internal spaces and
 // punctuation stay exact in field/context/manual/tool state.
 const pasted='  زيت  زيتون، سطيف — قرعة لتر: 1200 دج!  ';
 els.studioQuote.value=pasted;
 M.syncStudioManualText(els.studioQuote.value);
 ok(els.studioQuote.value===pasted&&els.inp.value===pasted&&
    M.studioManualText()===pasted&&M.toolIdea(null)===pasted,
  'pasted/filled text is exact, never space-stripped or edge-rewritten');
 ok(context.intent==='merchant'&&context.idea===pasted.trim(),
  'classification uses trimmed copy while context field keeps raw paste');

 // Whitespace-only edit stays in the field and clears manual context safely.
 els.studioQuote.value='   ';M.syncStudioManualText('   ');
 ok(els.studioQuote.value==='   '&&els.inp.value==='   '&&
    M.studioManualText()===''&&context.intent==='general',
  'whitespace-only typing is preserved in field, general context');
 els.studioQuote.value=exact;M.syncStudioManualText(exact);

 // 3) Summary (sheet brief + carry) shows the exact manual text.
 const sheetCode=extract(integrated,'function sheetPosterHtml','function renderSheetPosters');
 const sheetPosterHtml=new Function('ocCurrentIdea','studioCurrentFingerprint',
  'ocDraft','window','aiLabelHtml','posterManualCaption','posterContext',
  'studioManualText','studioCleanSubject','ocEsc',
  sheetCode+';return sheetPosterHtml;')(
  ()=>els.inp.value.trim(),
  ()=>({fingerprint:'merchant:'+exact,idea:exact,intent:'merchant'}),
  null,win,()=>'',()=>'',()=>({intent:'merchant',commerce:true}),
  M.studioManualText,S.studioCleanSubject,
  s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])));
 const brief=sheetPosterHtml(false);
 ok(brief.includes('موجز Studio: '+exact)&&brief.includes('1200 دج'),
  'Studio summary brief keeps exact manual spaces and punctuation');

 const carryEls={carryStudio:new El('carryStudio'),carryPlatform:new El('carryPlatform')};
 const carryCode=extract(js,'function carry()','function markPlace');
 const carry=new Function('$','document','carryOn','adaptiveMode','inp','adaptiveIdea',
  carryCode+';return carry;')(
  id=>carryEls[id]||null,
  {createElement:()=>new El(),createTextNode:t=>({textContent:String(t)})},
  true,'merchant',els.inp,exact);
 carry();
 ok(textOf(carryEls.carryStudio).includes(exact),
  'carry summary keeps exact manual text with spaces and punctuation');
 ok(js.includes("adaptiveEsc(adaptiveIdea||'ارمِ صورة السلعة"),
  'merchant card summary shows exact idea, not a punctuation-stripped subject');

 // 4) Live preview draws the exact manual text (words/punctuation intact).
 const drawn=[];
 els.studioCanvas=canvasMock(drawn);els.posterCanvas=canvasMock(drawn);
 els.posterCanvas._closest=new El('posterFigure');
 const fp='merchant:'+exact+':تسويقي';
 win.__studioPreview='blob:preview';win.__studioPreviewFingerprint=fp;
 const previewCode=extract(integrated,'function ocWrap','async function ocGeneratePoster')+
  extract(integrated,'function drawLivePrev','document.addEventListener(\'input\'');
 const P=new Function('document','studioCategory','studioCleanSubject',
  'studioFitFont','ocCurrentIdea','window','ocFingerprint','syncStudioFields',
  '$','ocDraft','renderSheetPosters','studioManualText','posterContext',
  'posterManualCaption',
  previewCode+';return{ocWrap,drawLivePrev,refreshLivePrev};')(
  {createElement:()=>canvasMock([])},()=>({icon:'🛍️',cta:'اطلب درك'}),
  S.studioCleanSubject,(x,t)=>34,
  ()=>els.inp.value.trim(),win,(idea,intent,tone)=>intent+':'+idea+':'+tone,
  M.syncStudioFields,id=>els[id]||null,null,()=>{},
  M.studioManualText,()=>({intent:'merchant',commerce:true}),()=>'');
 P.refreshLivePrev();
 const previewText=drawn.map(x=>x.text).join(' ');
 ok(exact.split(' ').every(w=>previewText.includes(w))&&
    previewText.includes('—')&&previewText.includes('1200 دج'),
  'live Studio/Poster preview keeps every word, dash and price separated');
 ok(els.studioQuote.value===exact&&M.studioManualText()===exact,
  'preview refresh does not rewrite manual field or context');

 // A genuinely new external idea still clears manual context (PR50 guard).
 ok(M.syncStudioFields('support:new-phone','هاتف جديد يطفى')===true&&
    M.studioManualText()===''&&!els.studioQuote.value.includes('زيت'),
  'new external idea clears manual Studio context');
 ok(integrated.includes("const raw=String(text??q.value),clean=raw.trim()")&&
    !integrated.includes("if(q.value!==clean)q.value=clean"),
  'manual sync never rewrites field with trimmed copy');

 ok(html.includes('madindz.js?v=2026d27ai')&&
    html.includes('integrated.js?v=2026d27ai')&&
    hybrid.includes('extras.js?v=2026d27ai'),
  'cache bump for PR51 fixes');
 console.log('pr51 regressions OK '+n+' checks');
})();
