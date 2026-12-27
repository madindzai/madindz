/* PR36 coherence: shipped intent/fingerprint/caption/simulation logic,
   exercised in the exact sequence that previously mixed stale results. */
const fs=require('fs'),path=require('path'),assert=require('assert');
const root=path.join(__dirname,'..');
const read=f=>fs.readFileSync(path.join(root,f),'utf8');
const js=read('madindz.js'),integrated=read('integrated.js'),
 html=read('index.html'),css=read('madindz.css'),extras=read('extras.js');
let n=0;const ok=(c,m)=>{assert(c,m);n++};
function extract(src,start,end){
 const a=src.indexOf(start),b=src.indexOf(end,a);
 assert(a>=0&&b>a,'extract '+start);return src.slice(a,b);
}
const adaptiveCode=extract(js,'const ADAPTIVE_INTENTS=','function adaptiveEsc')+
 extract(js,'let adaptiveResult=null;','function setContextTone');
const adaptive=new Function('tone','document','MADINDZState','CustomEvent',
 adaptiveCode+';return{adaptiveDetect,adaptiveIsPipeline,adaptiveToneFor,'+
 'adaptiveFingerprint,adaptiveResultMatches,adaptiveIntentLabel};')(
 'ودي',{body:{dataset:{}},querySelectorAll:()=>[]},{set:()=>{}},class{});
const helperCode=extract(integrated,'const ocValidWhatsApp=','function ocClearResultState');
const captionCode=extract(integrated,'function ocLocalCaption','async function ocOrchestrate');
const categoryCode=extract(integrated,'const STUDIO_CATS=','window.MADINDZStudioSubject');
const simCode=extract(integrated,'function ocSimulationHtml','async function ocWhatsAppOpen');
const ocEsc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const posterFileName=b=>'madindz-poster.'+(b?.type==='image/jpeg'?'jpg':b?.type==='image/png'?'png':'webp');
const tools=new Function('window','$','MADINDZStore','ocDraft','lang','ocEsc','posterFileName',
 helperCode+captionCode+categoryCode+simCode+
 ';return{ocValidWhatsApp,ocNormalizeWhatsApp,ocExplicitWhatsApp,ocLocalCaption,ocCaptionParts,ocUniqueHashtags,studioCategory,ocSimulationHtml};')(
 {__tone:'ودي'},()=>null,{state:{idea:''}},null,'ar',ocEsc,posterFileName);

const olive='عندي زيت زيتون للبيع في سطيف، قرعة لتر بـ 1200 دج، التوصيل داخل الولاية، اكتب لي إعلان بيع محلي واجد للنشر';
ok(adaptive.adaptiveDetect(olive)==='merchant','sequence olive merchant');
ok(adaptive.adaptiveIsPipeline(olive,[]),'sequence olive pipeline');
const cap=tools.ocLocalCaption(olive,'ودي');
ok(cap.product==='زيت زيتون'&&cap.unit==='قرعة لتر'&&cap.price==='1200 دج',
 'olive product unit price');
ok(cap.caption.includes('السعر: 1200 دج')&&cap.caption.includes('التوصيل داخل الولاية')&&
 !cap.caption.includes('لكل الولايات')&&!cap.caption.includes('اكتب لي')&&
 !cap.caption.includes('واتساب'),'olive sentence coherent, no invented WhatsApp');
ok(tools.studioCategory(olive+' '+cap.caption).cta.includes('داخل الولاية')&&
 !tools.studioCategory(olive).cta.includes('لكل الولايات'),'poster delivery exact');
const result={idea:olive,intent:'merchant',tone:'ودي',
 fingerprint:adaptive.adaptiveFingerprint(olive,'merchant','ودي')};
ok(adaptive.adaptiveResultMatches(result,olive,'merchant','ودي'),'result fingerprint matches');
ok(adaptive.adaptiveResultMatches(result,olive,'general','ودي'),'return general keeps same result');
ok(!adaptive.adaptiveResultMatches(result,olive.replace('1200','1300'),'merchant','ودي'),
 'draft change invalidates result');
ok(!adaptive.adaptiveResultMatches(result,olive,'merchant','تسويقي'),
 'tone change invalidates unless regenerated');

const phone='هاتفي يطفى وحدو والبطارية تخلص بعد التحديث، كيفاه نصلحو؟';
ok(adaptive.adaptiveDetect(phone)==='support','sequence phone user support');
ok(!adaptive.adaptiveIsPipeline(phone,[]),'phone never generates sale ad');
ok(!adaptive.adaptiveResultMatches(result,phone,'support','ودي'),
 'olive result cannot mix into phone context');
ok(adaptive.adaptiveIntentLabel('support')==='دعم تقني'&&adaptive.adaptiveIntentLabel('developer')==='Command Center','support and owner labels separate');

const day='عاونني في تنظيم النهار';
ok(adaptive.adaptiveDetect(day)==='organize','sequence day organize/general');
ok(!adaptive.adaptiveIsPipeline(day,[]),'day no commerce pipeline');
ok(!adaptive.adaptiveResultMatches(result,day,'organize','ودي'),'day invalidates olive');

const media='حاب صورة منتج وفيديو إعلان للسلعة';
ok(adaptive.adaptiveDetect(media)==='media','sequence product visual media');
ok(adaptive.adaptiveIsPipeline(media,[]),'media commerce pipeline');
ok(adaptive.adaptiveIntentLabel('media')==='إبداع','chip media label');

const letter='اكتب لي رسالة رسمية للإدارة';
ok(adaptive.adaptiveDetect(letter)==='writing','sequence letter writing');
ok(adaptive.adaptiveToneFor(letter)==='رسمي','letter formal tone');
ok(!adaptive.adaptiveIsPipeline(letter,[]),'letter no sale pipeline');

ok(adaptive.adaptiveFingerprint(olive,'merchant','ودي')===result.fingerprint,
 'reload fingerprint deterministic');
ok(extras.includes('intent:clean(d.intent,24)')&&extras.includes('fingerprint:clean(d.fingerprint,80)'),
 'draft stores intent+fingerprint');
ok(integrated.includes("rec.fingerprint!==fingerprint")&&
 integrated.includes("intent!=='merchant'&&intent!=='media'"),
 'reload restores only coherent commerce/media result');

ok(!tools.ocValidWhatsApp('')&&!tools.ocValidWhatsApp('123')&&
 tools.ocValidWhatsApp('0550123456'),'WhatsApp validation');
ok(tools.ocExplicitWhatsApp(olive)===''&&
 tools.ocExplicitWhatsApp(olive+' 0550 12 34 56')==='213550123456',
 'WhatsApp only explicit in current draft');
const simNo=tools.ocSimulationHtml({when:new Date(Date.now()+86400000),whatsapp:''});
ok(simNo.includes('id="ocWhatsApp" disabled')&&simNo.includes('id="ocShare"')&&
 simNo.includes('id="ocSharePanel" hidden')&&simNo.includes('id="ocSaveLocal"')&&
 !simNo.includes('id="ocApprove" disabled'),'simulation local/share path, WhatsApp disabled without number');
const simYes=tools.ocSimulationHtml({when:new Date(Date.now()+86400000),whatsapp:'0550123456'});
ok(!simYes.includes('id="ocWhatsApp" disabled'),'simulation WhatsApp enabled with valid number');

ok(html.includes('id="contextChip"')&&html.includes('data-context-chip')&&
 js.includes('syncContextChip')&&
 integrated.includes('data-result-intent'),'context chip syncs actual intent');
ok(js.includes("invalidateAdaptiveResult(nextMode!==adaptiveResult.intent?'intent-changed':'draft-changed')")&&
 integrated.includes("document.addEventListener('madindz:invalidate-result'"),
 'draft/intent change clears result state');
ok(integrated.includes('const idea=ocCurrentIdea()')&&
 integrated.includes("const typed=($('inp')?.value||'').trim()")&&
 !integrated.includes('toolState.typedIdea||')&&
 !js.includes('typed===lastIdea'),'Studio/tool use current idea, never old message');
ok(!integrated.includes("wa.value=localStorage.getItem('madindz-poster-wa')")&&
 integrated.includes('ocExplicitWhatsApp(idea)'),'no stale WhatsApp carry');
ok(css.includes('#sheetSettings{left:auto;right:0')&&
 css.includes('width:min(440px,100dvw)')&&css.includes('max-width:100dvw')&&
 css.includes('#sheetSettings .settingsNav button{flex:1 1 0;min-width:0'),
 'settings drawer bounds wide RTL and narrow');
ok(css.includes('.passbar .navLbl{max-width:100%')&&
 css.includes('overflow-wrap:anywhere'),'bottom nav labels not clipped');
ok(!js.includes("toast(to==='sheetStudio'")&&!js.includes("toast('اخترت «'")&&
 css.includes('.toast{top:calc(8px + env(safe-area-inset-top))!important;bottom:auto!important'),
 'navigation toast does not cover Studio/Poster titles or repeat');

const dup=tools.ocCaptionParts(cap.caption+'\n#زيت_زيتون #سطيف #زيت_زيتون','#سطيف #الجزائر #سطيف');
ok((dup.text.match(/#زيت_زيتون/g)||[]).length===1&&(dup.text.match(/#سطيف/g)||[]).length===1,
 'hashtags never duplicate across caption and field');
ok(integrated.includes('window.__studioPreviewFingerprint===current.fingerprint')&&
 integrated.includes('ما نستعملوش فكرة قديمة')&&
 !integrated.includes("return typed||tile?.dataset.idea"),'Studio/tool current fingerprint only');
ok(js.includes("adaptiveDetect('هاتف")||js.includes("return'support'"),'support split shipped');

console.log('coherence OK',n,'checks');
