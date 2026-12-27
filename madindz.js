
const $=id=>document.getElementById(id),msgs=$('msgs'),inp=$('inp'),chat=$('chat');
/* Boot guard: one missing element (mixed old HTML + new JS) must never
   kill every button. on() wires only when the element exists. */
const on=(id,fn)=>{const el=$(id);if(el)el.onclick=fn};
let tech=false,tone='ودي',lastIdea='',autoImprove=true,carryOn=true,memoryOn=false,confirmSave=true,zTop=9;
/* ===== Real chat: POST /api/chat (existing Worker contract) =====
   Body: {skill,persona,messages:[{role,content}],memory,memoryConsent,
   deviceId,workspace,turnstile,image}. Reply: SSE data:{response|choices}
   or JSON {reply}. Memory rule (owner): text only, consent BEFORE saving,
   no images/videos saved — so memory:false until explicit approval. */
const CHAT_KEY='madindz-real-chat-v1',CONSENT_KEY='madindz-memory-consent';
/* No secrets in browser storage: purge any legacy token/key entries. */
try{for(const store of [localStorage,sessionStorage]){
 for(const k of Object.keys(store))
  if(/token|secret|api[-_]?key|password/i.test(k))store.removeItem(k);}}catch(e){}
let conversation=[],busy=false,abortCtl=null,consentAsked=false;const sendQueue=[];
let deviceId='';try{deviceId=localStorage.getItem('madindz-device')||''}catch(e){}
if(!/^[a-zA-Z0-9_-]{16,64}$/.test(deviceId)){
  deviceId=(crypto.randomUUID?crypto.randomUUID().replace(/-/g,''):
    String(Date.now())+Math.random().toString(16).slice(2)+Math.random().toString(16).slice(2));
  try{localStorage.setItem('madindz-device',deviceId)}catch(e){}}
const memoryConsent=()=>{try{return localStorage.getItem(CONSENT_KEY)}catch(e){return null}};
const effectiveMemory=()=>memoryOn&&memoryConsent()==='yes';
function persistChat(){try{localStorage.setItem(CHAT_KEY,JSON.stringify({
  msgs:conversation.slice(-60),lastIdea,savedAt:Date.now()}))}catch(e){}}
/* Safe mini-markdown: escape first, then headings/bold/italic/code/lists.
   Raw ** and ### must never reach the user (screenshot defect). */
function mdHtml(src){
 const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const inline=s=>esc(s)
  .replace(/`([^`]+)`/g,'<code>$1</code>')
  .replace(/\*\*([^*]+)\*\*/g,'<strong>$1</strong>')
  .replace(/(^|[^*])\*([^*\n]+)\*/g,'$1<em>$2</em>')
  .replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g,'<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>');
 const lines=String(src==null?'':src).split('\n');let html='',list=null;
 const close=()=>{if(list){html+='</'+list+'>';list=null}};
 for(const raw of lines){const line=raw.trimEnd();
  const h=line.match(/^\s{0,3}(#{1,6})\s+(.*)$/);
  const ul=line.match(/^\s*[-*•]\s+(.*)$/),ol=line.match(/^\s*\d+[.)]\s+(.*)$/);
  if(h){close();const n=Math.min(4,h[1].length+1);html+='<h'+n+' class="mdH">'+inline(h[2])+'</h'+n+'>';}
  else if(ul){if(list!=='ul'){close();list='ul';html+='<ul class="mdList">'}html+='<li>'+inline(ul[1])+'</li>';}
  else if(ol){if(list!=='ol'){close();list='ol';html+='<ol class="mdList">'}html+='<li>'+inline(ol[1])+'</li>';}
  else if(!line.trim()){close();}
  else{close();html+='<p class="mdP">'+inline(line)+'</p>';}}
 close();return html;}
function setMsgText(el,text,bot){if(bot)el.innerHTML=mdHtml(text);else el.textContent=text;}
window.MADINDZMarkdown={html:mdHtml};
const PROVIDER_LABEL=/groq|qwen|openrouter|gemini|sambanova|workers-ai|llama|whisper/i;
function cleanTag(tag){return !tag||PROVIDER_LABEL.test(tag)?(tag?'MADINDZ':''):tag}
function cleanBotText(text){return String(text||'').replace(/^\s*MADINDZ\s*[·\-]\s*[^\n]*(?:groq|qwen|openrouter|gemini|sambanova|workers-ai|llama|whisper)[^\n]*\n+/i,'')}
function add(cls,tag,text,acts){tag=cleanTag(tag);if(cls.includes('bot'))text=cleanBotText(text);
  const d=document.createElement('div');d.className='msg '+cls;
  if(tag){const t=document.createElement('span');t.className='tag';t.textContent=tag;d.appendChild(t)}
  const body=document.createElement('span');body.className='txt';setMsgText(body,text,cls.includes('bot'));d.appendChild(body);
  d._txt=body;
  if(acts)setActs(d,acts);
  msgs.appendChild(d);chat.scrollTop=chat.scrollHeight;return d;
}
function setActs(d,acts){const old=d.querySelector('.acts');if(old)old.remove();
  if(!acts||!acts.length)return;
  const a=document.createElement('div');a.className='acts';
  acts.forEach(([label,go,fn,icon])=>{const b=document.createElement('button');b.type='button';
    if(icon){b.className='iconAct';b.innerHTML=icon;b.setAttribute('aria-label',label);b.title=label;}
    else b.textContent=label;if(go)b.classList.add('go');b.onclick=fn;a.appendChild(b)});
  d.appendChild(a);chat.scrollTop=chat.scrollHeight;}
function improve(q){ /* honest offline example only, labelled as such */
  const clean=q.trim().replace(/\s+/g,' ');
  if(tech)return 'خطوة بخطوة:\n1) فهمت الطلب: «'+clean+'»\n2) نتحقق من السبب قبل أي تغيير.\n3) نطبق الحل الأبسط ونختبر.\n4) إذا ما مشاش، نرجع للوراء بلا ما نكسرو والو.';
  const open={'رسمي':'يسرّنا أن نقدّم لكم','ودي':'أهلاً بيكم!','تسويقي':'🔥 وصل الجديد!'}[tone];
  return open+' '+clean+' — بصياغة واضحة وجاهزة، ونقدر نبدّل النبرة ولا نكمّلها معاك هنا في المحادثة.';
}
let pendingFiles=[];
/* Turnstile: fresh single-use token per call, lazy script (CSP allows it).
   22 Dec owner failure: one transient widget error / an expired prewarmed
   token (tokens live 5 min, single-use) became a dead 403 with no retry,
   and the widget sat in a hidden box so an interactive check could never
   be shown or tapped. Rules now: acquisition retries 3x (script reload
   included), interactive check surfaces in a visible box with time to tap,
   prewarmed tokens carry their age and are discarded before expiry, any
   direct token call invalidates the prewarm (reset kills the old token),
   and ask() retries ONCE with a fresh token after a 403 turnstile. */
let tsId=null,tsPending=null,tsQueue=Promise.resolve(),tsGen=0,tsSilent=false,tsTimer=null;
const TS_PREWARM_MAX_AGE=120000; /* mint close to send: fresher than the 5-min life */
/* Silent by default (owner, 26 Dec: "ما نزيدش نشوفو"): a normal
   invisible check shows NOTHING — no checking/ok/retry banner, no box.
   The status region appears only when the widget truly needs a tap
   (interactive) and then carries a clear cancel action; final failure
   is reported in the reply bubble with its own retry button. Server
   verification is unchanged: no token, no request. */
function setTurnstileStatus(text,state,actions){const el=$('turnstileStatus');if(!el)return;
  el.hidden=!text;el.dataset.state=state||'';el.textContent='';
  if(!text)return;
  const span=document.createElement('span');span.textContent=text;el.appendChild(span);
  (actions||[]).forEach(([label,fn])=>{const b=document.createElement('button');
    b.type='button';b.className='tsAct';b.textContent=label;b.onclick=fn;el.appendChild(b)});}
window.MADINDZTurnstileStatus=setTurnstileStatus;
function tsArm(ms){clearTimeout(tsTimer);
  tsTimer=setTimeout(()=>{if(tsPending)tsPending('')},ms);}
function cancelTurnstileWait(){tsGen++;if(tsPending)tsPending('');tsBox(false);setTurnstileStatus('');}
function tsBox(show){const b=$('turnstileBox');
  if(b)b.classList.toggle('ts-show',!!show);
  if(show)setTurnstileStatus('🛡️ ضغطة وحدة في صندوق التحقق اللي بان، وطلبك يتبعث وحدو — فكرتك محفوظة.','interactive',
    [['إلغاء',()=>{cancelTurnstileWait();if(abortCtl)abortCtl.abort();}]]);}
function tsLoadScript(){
  return new Promise(resolve=>{
    if(window.turnstile)return resolve(true);
    let done=false;const finish=v=>{if(!done){done=true;resolve(v)}};
    const old=document.querySelector('script[data-ts]');
    if(old){const t0=Date.now();const poll=()=>{
        if(window.turnstile)return finish(true);
        if(Date.now()-t0>6000){old.remove();return finish(false);}
        setTimeout(poll,150);};poll();return;}
    const sc=document.createElement('script');sc.dataset.ts='1';
    sc.src='https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
    sc.async=true;sc.defer=true;
    sc.onload=()=>finish(!!window.turnstile);
    sc.onerror=()=>{sc.remove();finish(false);};
    document.head.appendChild(sc);
    setTimeout(()=>{if(!window.turnstile){sc.remove();finish(false);}},6000);
  });}
function tsExecuteOnce(silent){
  tsSilent=!!silent; /* widget callbacks are bound once at render:
     they must read the CURRENT call's silence, not the first call's */
  return new Promise(resolve=>{
    let done=false;
    const finish=t=>{if(!done){done=true;clearTimeout(tsTimer);
      if(tsPending===finish)tsPending=null;tsBox(false);
      if(!silent)setTurnstileStatus('');resolve(t||'');}};
    try{tsPending=finish;
      if(tsId===null)tsId=turnstile.render('#turnstileBox',{
        sitekey:'0x4AAAAAAGzCIG4gfYKCul8Q',size:'flexible',language:'ar',
        action:'madindz',execution:'execute',appearance:'interaction-only',
        retry:'never','refresh-expired':'manual',
        callback:t=>{if(tsPending)tsPending(t)},
        'error-callback':()=>{if(tsPending)tsPending('')},
        'expired-callback':()=>{if(tsPending)tsPending('')},
        'timeout-callback':()=>{if(tsPending)tsPending('')},
        /* Prewarm (while typing) must never pop a box over the composer:
           if a tap is needed, abandon silently; the send-time call
           re-runs visibly with cancel. */
        'before-interactive-callback':()=>{if(tsSilent){if(tsPending)tsPending('');}else{tsBox(true);tsArm(90000);}},
        'after-interactive-callback':()=>{if(!tsSilent)tsBox(true);},
        'unsupported-callback':()=>{if(tsPending)tsPending('')}});
      else turnstile.reset(tsId);
      tsArm(10000);
      turnstile.execute(tsId);
    }catch(e){finish('');}
  });}
async function tsRawToken(silent,gen){
  for(let attempt=0;attempt<3;attempt++){
    if(gen!==tsGen)return ''; /* cancelled: never resurrect a retry */
    if(attempt)await new Promise(r=>setTimeout(r,250*(2**attempt)+Math.random()*150));
    if(gen!==tsGen)return '';
    if(!await tsLoadScript())continue;
    if(gen!==tsGen)return '';
    const t=await tsExecuteOnce(silent);
    if(t)return t;
    if(silent)return ''; /* prewarm: one quiet try, send-time retries visibly */
  }
  return '';}
function tsQueued(silent){const gen=tsGen; /* capture at enqueue: cancel kills queued calls too */
  const run=tsQueue.then(()=>tsRawToken(silent,gen),()=>tsRawToken(silent,gen));
  tsQueue=run.then(()=>{},()=>{});return run;}
/* Speed: prewarm while the user types so sending does not wait for the
   challenge. Token stays memory-only and age-stamped: discard after
   2 min (life is 5) so the sent token is always fresh, never near-dead. */
let tsPrewarm=null;
function prewarmTurnstile(){
  if(tsPrewarm&&Date.now()-tsPrewarm.at<TS_PREWARM_MAX_AGE)return tsPrewarm.p;
  const rec={at:Date.now(),doneAt:0,p:null};
  rec.p=tsQueued(true).then(t=>{rec.doneAt=Date.now();return t;})
    .catch(()=> '');
  tsPrewarm=rec;return rec.p;}
async function takeTurnstile(){
  const rec=tsPrewarm;tsPrewarm=null;
  if(!rec||Date.now()-rec.at>TS_PREWARM_MAX_AGE)return tsQueued();
  const t=await rec.p;
  if(t&&Date.now()-(rec.doneAt||rec.at)<TS_PREWARM_MAX_AGE)return t;
  return tsQueued();}
function turnstileToken(){tsPrewarm=null;return tsQueued();}
window.turnstileToken=turnstileToken;
/* Retry button: discard any prewarmed/pending token and reset the
   widget BEFORE resending, so ask() must mint a brand-new token.
   Silent: no banner/box unless the new check truly needs a tap;
   server verification is unchanged. */
function resetTurnstile(){tsPrewarm=null;tsGen++;clearTimeout(tsTimer);
  if(tsPending)tsPending('');tsBox(false);setTurnstileStatus('');
  if(window.turnstile&&tsId!==null){try{turnstile.reset(tsId);}catch(e){}}}
window.MADINDZResetTurnstile=resetTurnstile;
window.MADINDZCancelTurnstile=cancelTurnstileWait;
function copyText(t){if(navigator.clipboard&&navigator.clipboard.writeText)
    return navigator.clipboard.writeText(t).then(()=>toast('📋 تنسخ الرد.')).catch(()=>toast('📋 ما قدرناش ننسخو درك.'));
  const ta=document.createElement('textarea');ta.value=t;document.body.appendChild(ta);
  ta.select();try{document.execCommand('copy');toast('📋 تنسخ الرد.')}catch(e){toast('📋 ما قدرناش ننسخو درك.')}
  ta.remove();}
const ICO={
 copy:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h10"/></svg>',
 retry:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a9 9 0 1 1-2.6-6.4M21 3v6h-6"/></svg>',
 studio:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m10 9 5 3-5 3z"/></svg>',
 poster:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 8h15l-1.5 9h-12z"/><path d="M6 8 5 3H2"/><circle cx="9" cy="20" r="1"/><circle cx="18" cy="20" r="1"/></svg>'};
/* Phase 1.4 strict: reply is text only. Small icon actions; wings appear
   only when relevant — chat does the work in background, wings optional. */
function botActs(getText,q){const t=(q+' '+getText());
  const acts=[['انسخ',false,()=>copyText(getText()),ICO.copy],
    ['عاود الرد',false,()=>{if(!busy)ask(q,{addUser:false})},ICO.retry]];
  if(/صورة|فيديو|ريلز|مونتاج|تصميم|بوستر صورة/.test(t))
    acts.push(['كمّل في Studio',false,()=>openSheet('sheetStudio'),ICO.studio]);
  if(/نبيع|سلعة|منشور|ننشر|محل|منتج|poster/i.test(t))
    acts.push(['ابعث لـ Poster',false,()=>openSheet('sheetPlatform'),ICO.poster]);
  return acts;}
function consentPrompt(){
  if(consentAsked||memoryConsent())return;consentAsked=true;
  const d=add('bot consent','',
    'نحفظ نص خدمتك باش نتفكرك؟ نص برك، وتمسحو وقت ما تحب.');
  setActs(d,[['إيه',true,()=>{
      try{localStorage.setItem(CONSENT_KEY,'yes')}catch(e){}
      memoryOn=true;$('swMemory').setAttribute('aria-checked','true');savePrefs();
      setActs(d,[]);setMsgText(d._txt,'تمام، الذاكرة خدامة.',true);}],
    ['لا',false,()=>{
      try{localStorage.setItem(CONSENT_KEY,'no')}catch(e){}
      memoryOn=false;$('swMemory').setAttribute('aria-checked','false');savePrefs();
      setActs(d,[]);setMsgText(d._txt,'تمام، بلا حفظ.',true);}]]);
}
async function readAttachments(files){
  let image=null,extra='';
  for(const f of files){
    if(!image&&f.type.startsWith('image/')&&f.size<=2.2*1024*1024){
      image=await new Promise(res=>{const r=new FileReader();
        r.onload=()=>res(r.result);r.onerror=()=>res(null);r.readAsDataURL(f)});
      extra+='\n[صورة مرفقة: '+f.name+' — للتحليل في هذه الرسالة برك، ما تتحفظش في الذاكرة]';
    }else if(/\.(txt|md|csv)$/i.test(f.name)&&f.size<=512*1024){
      try{extra+='\n\n[ملف: '+f.name+']\n'+(await f.text()).slice(0,6000)}catch(e){}
    }else extra+='\n[مرفق بالاسم برك، محتواه ما تقراش هنا: '+f.name+' — قل ذلك بصراحة وما تخترعش محتواه]';
  }
  return{image,extra};
}

/* Studio image result inside the chat: server marker -> Canvas poster
   card here (honest label), subject from this ask or the prior topic. */
async function renderStudioCard(host,q){
 try{
  const prior=[...conversation].reverse().find(x=>x.role==='user'&&x.content!==q);
  const subject=(typeof window.MADINDZStudioSubject==='function')
   ?window.MADINDZStudioSubject(q,prior?prior.content:'')
   :(q||'خدمتك');
  const blob=await window.MADINDZOneClick.generatePoster(subject,{caption:subject});
  const url=URL.createObjectURL(blob);
  const d=document.createElement('div');d.className='studioCard';
  d.innerHTML='<img class="proImg" alt="صورة توضيحية من Studio" src="'+url+'">'+
   '<p class="proMeta">Studio · تصميم على جهازك — ماشي صورة حقيقية.</p>'+
   '<div class="acts"><a class="proDl" download="madindz-studio.webp" href="'+url+'">نزّل الصورة</a></div>';
  host.appendChild(d);chat.scrollTop=chat.scrollHeight;
 }catch(e){toast('الصورة ما كملتش درك، عاود.');}
}

function renderSiteCard(host,q){
 try{
  const prior=[...conversation].reverse().find(x=>x.role==='user'&&x.content!==q);
  const subject=(typeof window.MADINDZStudioSubject==='function')
   ?window.MADINDZStudioSubject(q.replace(/موقع|صفحة هبوط|نموذج موقع|html/gi,' '),prior?prior.content:'')
   :'خدمتك';
  const esc=t=>t.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const title=esc(subject.slice(0,60));
  const siteCta=esc((typeof window.MADINDZStudioCategory==='function'?window.MADINDZStudioCategory(subject).cta:'اطلب درك').replace(/ 📲$/,''));
  const doc='<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8">'
   +'<meta name="viewport" content="width=device-width,initial-scale=1"><title>'+title+'</title>'
   +'<style>*{box-sizing:border-box;font-family:system-ui,sans-serif}body{margin:0;background:#14112a;color:#ffffff;padding:14px}'
   +'.grid{display:grid;gap:10px}.card{background:#241d52;color:#ffffff;border:1px solid #4a3f8f;border-radius:18px;padding:16px}'
   +'.hero{background:#2a1e5c;border-top:4px solid #e2497f}h1{font-size:22px;margin:0 0 8px;color:#ffffff}p{margin:0;color:#e8e4ff;line-height:1.7}'
   +'.cta{display:inline-block;margin-top:12px;background:#ffffff;color:#14112a;border-radius:12px;padding:10px 16px;font-weight:700}'
   +'.row{display:grid;grid-template-columns:1fr 1fr;gap:10px}b{display:block;margin-bottom:6px;color:#ffffff}</style></head><body><main class="grid">'
   +'<section class="card hero"><h1>'+title+'</h1><p>مرحبا بيك — هذي واجهة أولى لخدمتك، واضحة وسريعة في الهاتف.</p>'
   +'<span class="cta">'+siteCta+'</span></section>'
   +'<section class="row"><div class="card"><b>واش نقدمو</b><p>خدمة مفهومة، بلا تعقيد.</p></div>'
   +'<div class="card"><b>كيفاه تطلب</b><p>رسالة وحدة وتكمل في واتساب.</p></div></section>'
   +'<section class="card"><b>علاه تختارنا</b><p>رد سريع، كلام واضح، ومتابعة حتى تكمل طلبك.</p></section>'
   +'</main></body></html>';
  const d=document.createElement('div');d.className='siteCard';
  const prev=document.createElement('div');prev.className='sitePrev';
  prev.setAttribute('role','img');prev.setAttribute('aria-label','نموذج موقع — مثال');
  prev.innerHTML='<section class="siteHero"><h4>'+title+'</h4>'
   +'<p>مرحبا بيك — هذي واجهة أولى لخدمتك، واضحة وسريعة في الهاتف.</p>'
   +'<span class="siteCta">'+siteCta+'</span></section>'
   +'<div class="siteRow"><div class="siteBox"><b>واش نقدمو</b><p>خدمة مفهومة، بلا تعقيد.</p></div>'
   +'<div class="siteBox"><b>كيفاه تطلب</b><p>رسالة وحدة وتكمل في واتساب.</p></div></div>'
   +'<div class="siteBox"><b>علاه تختارنا</b><p>رد سريع، كلام واضح، ومتابعة حتى تكمل طلبك.</p></div>';
  d.appendChild(prev);
  const meta=document.createElement('p');meta.className='proMeta';
  meta.textContent='نموذج مثال داخل الشات — ماشي موقع منشور، بلا رابط.';d.appendChild(meta);
  const acts=document.createElement('div');acts.className='acts';
  const a=document.createElement('a');a.className='proDl';a.textContent='نزّل النموذج HTML';
  a.download='madindz-site-mockup.html';
  a.href=URL.createObjectURL(new Blob([doc],{type:'text/html'}));
  acts.appendChild(a);d.appendChild(acts);
  host.appendChild(d);chat.scrollTop=chat.scrollHeight;
 }catch(e){toast('النموذج ما كملش درك، عاود.');}
}

/* Video result inside the chat: real 9:16 WebM on-device (browser
   motion over the Studio design), honest label, downloadable. A video
   ask must never be answered with a still image alone. */
async function renderVideoCard(host,q){
 try{
  const prior=[...conversation].reverse().find(x=>x.role==='user'&&x.content!==q);
  const subject=(typeof window.MADINDZStudioSubject==='function')
   ?window.MADINDZStudioSubject(q,prior?prior.content:''):(q||'خدمتك');
  const blob=await window.MADINDZOneClick.generateVideo({idea:subject,caption:subject});
  const url=URL.createObjectURL(blob);
  const d=document.createElement('div');d.className='studioCard';
  d.innerHTML='<video class="proVideo" controls playsinline preload="metadata" src="'+url+'"></video>'
   +'<p class="proMeta">Studio · فيديو 9:16 حركة متصفح على جهازك — ماشي توليد فيديو بالذكاء.</p>'
   +'<div class="acts"><a class="proDl" download="madindz-video-9x16.webm" href="'+url+'">نزّل الفيديو</a></div>';
  host.appendChild(d);chat.scrollTop=chat.scrollHeight;
 }catch(e){toast('الفيديو ما كملش في هذا المتصفح — جرّب Chrome ولا اطلب صورة.');
  renderStudioCard(host,q);}
}

async function ask(q,opts){
  opts=opts||{};q=(q||'').trim();
  const inputMode=opts.inputMode==='voice'?'voice':'text';
  const files=opts.files||[];
  if(!q&&!files.length){toast('✍️ اكتب فكرة في سطر واحد ولا ارفع ملف، ومن بعد ابعث.');inp.focus();return}
  if(busy){toast('⏳ استنى حتى يكمل الرد، ولا وقّفو بزر ⏹.');return}
  if(!q)q='شوف هذا المرفق وقلّي واش فيه';
  lastIdea=q;
  $('hero').style.display='none';$('chips').style.display='none';$('moreIdeas').style.display='none';$('resultCards').style.display='none';
  $('places').classList.add('compact');
  if(opts.addUser!==false){
    add('me','',q+(files.length?'\n📎 '+files.map(f=>f.name).join(' · '):''));
    conversation.push({role:'user',content:q});persistChat();
  }
  busy=true;document.body.classList.add('speaking');
  $('send').hidden=true;$('stop').hidden=false;
  const wait=add('bot','MADINDZ','راني نفكر…');
  let answer='',stopped=false;
  abortCtl=new AbortController();
  const timer=setTimeout(()=>abortCtl.abort(),90000);
  try{
    const [att,tsToken]=await Promise.all([readAttachments(files),
      takeTurnstile()]);
    if(abortCtl&&abortCtl.signal.aborted)throw new DOMException('Aborted','AbortError');
    const history=conversation.slice(-6).map(m=>({role:m.role,content:m.content.slice(0,1200)}));
    const last=history[history.length-1];
    last.content=((autoImprove?'[حسّن الفكرة قبل الرد، النبرة: '+tone+']\n':'[النبرة: '+tone+']\n')
      +q+att.extra).slice(0,8000);
    /* A 403 turnstile means no AI ran (expired/duplicate/transient
       token): retry ONCE with a fresh token before bothering the
       visitor. turnstile-not-configured never retries (server state). */
    let res=null;
    for(let attempt=0;attempt<2;attempt++){
      const tok=attempt===0?tsToken:await turnstileToken();
      if(abortCtl&&abortCtl.signal.aborted)throw new DOMException('Aborted','AbortError');
      if(!tok){if(attempt===0)continue;throw new Error('http 403 turnstile');}
      res=await fetch('/api/chat',{method:'POST',
        headers:{'content-type':'application/json'},signal:abortCtl.signal,
        body:JSON.stringify({skill:'chat',persona:tech?'tech':'general',messages:history,
          memory:effectiveMemory(),memoryConsent:memoryConsent()==='yes',
          deviceId,workspace:'general',localMemory:[],
          turnstile:tok,hp:($('hp')||{}).value||'',image:att.image,inputMode})});
      if(res.ok)break;
      let code='';try{code=(await res.json()).error||''}catch(e){}
      if(!(res.status===403&&code==='turnstile'&&attempt===0))
        throw new Error('http '+res.status+' '+code);
    }
    /* Provider/model stay internal — never shown to the user. */
    if((res.headers.get('content-type')||'').includes('text/event-stream')&&res.body){
      const reader=res.body.getReader(),dec=new TextDecoder();let buf='';
      setMsgText(wait._txt,'',true);
      const feed=line=>{if(!line.startsWith('data:'))return;
        const data=line.slice(5).trim();if(!data||data==='[DONE]')return;
        try{const j=JSON.parse(data);
          const piece=j.response||(j.choices&&j.choices[0]&&
            ((j.choices[0].delta||{}).content||(j.choices[0].message||{}).content))||'';
          if(piece){answer+=piece;
            /* Throttle markdown re-render: every token = heavy on phone. */
            if(!wait._renderPending){wait._renderPending=true;
              requestAnimationFrame(()=>{wait._renderPending=false;
                setMsgText(wait._txt,answer.replace(/\[\[(?:studio-image|studio-video|site-mockup)\]\]/g,'')
                  .replace(/\[(?![\[])[^\]\n]*(?:صورة|صور|image|photo)[^\]\n]*\]/gi,''),true);
                chat.scrollTop=chat.scrollHeight;});}}}catch(e){}};
      for(;;){const{done,value}=await reader.read();if(done)break;
        buf+=dec.decode(value,{stream:true});
        const lines=buf.split('\n');buf=lines.pop();lines.forEach(feed);}
      buf+=dec.decode();if(buf.trim())buf.split('\n').forEach(feed);
      setMsgText(wait._txt,answer,true);chat.scrollTop=chat.scrollHeight;
    }else{const j=await res.json();answer=j.reply||'';setMsgText(wait._txt,answer,true);}
    /* Fake placeholders [صورة …] never stay: they mean the Studio
       card, same as the server marker. */
    const phRe=/\[(?![\[])[^\]\n]*(?:صورة|صور|image|photo|picture|poster)[^\]\n]*\]/gi;
    const phVidRe=/\[(?![\[])[^\]\n]*(?:فيديو|ريلز|video|reels)[^\]\n]*\]/gi;
    const hadVidPlaceholder=phVidRe.test(answer);
    const hadPlaceholder=phRe.test(answer);
    if(hadVidPlaceholder)answer=answer.replace(phVidRe,'');
    if(hadPlaceholder)answer=answer.replace(phRe,'').replace(/\n{3,}/g,'\n\n');
    const wantVideo=answer.includes('[[studio-video]]')||hadVidPlaceholder;
    const wantImage=!wantVideo&&(answer.includes('[[studio-image]]')||hadPlaceholder);
    const wantSite=answer.includes('[[site-mockup]]');
    if(wantImage||wantVideo||wantSite||hadPlaceholder||hadVidPlaceholder){answer=answer.replace('[[studio-image]]','')
      .replace('[[studio-video]]','').replace('[[site-mockup]]','').trim();
      setMsgText(wait._txt,answer,true);}
    if(!answer.trim()&&(wantImage||wantVideo||wantSite)){answer='هذي النتيجة هنا في الشات:';setMsgText(wait._txt,answer,true);}
    if(!answer.trim())throw new Error('empty');
    conversation.push({role:'assistant',content:answer});persistChat();
    setActs(wait,botActs(()=>answer,q));
    if(wantVideo)renderVideoCard(wait,q);
    if(wantImage)renderStudioCard(wait,q);
    if(wantSite)renderSiteCard(wait,q);
    consentPrompt();
  }catch(e){
    stopped=e&&e.name==='AbortError';
    if(stopped){
      setMsgText(wait._txt,(answer?answer+'\n':'')+'⏹ توقف الرد بطلبك.',true);
      if(answer){conversation.push({role:'assistant',content:answer});persistChat();
        setActs(wait,botActs(()=>answer,q));}
      else setActs(wait,[['عاود',true,()=>{wait.remove();ask(q,{addUser:false,files,inputMode})}]]);
    }else{
      const msg=String(e&&e.message||e);
      wait.classList.add('err');
      setMsgText(wait._txt,msg.includes('429')?'وصلنا بزاف طلبات في وقت قصير. فكرتك محفوظة هنا، استنى شوية وعاود.'
        :msg.includes('turnstile-not-configured')?'🛡️ التحقق الأمني مزال ما تفعّلش من جهة الموقع، فالمحادثة الذكية متوقفة درك — ماشي مشكل في جهازك ولا شبكتك، وفكرتك محفوظة هنا. تقدر تكمل بمثال محلي موسوم تحت، وStudio يخدم عادي.'
        :msg.includes('403')?'🛡️ ما كملش التحقق. فكرتك محفوظة هنا، عاود المحاولة.'
        :'ما وصلناش للذكاء درك (اتصال ولا خادم). عاود، ولا جرّب مثال محلي موسوم.',true);
      setActs(wait,[['عاود المحاولة',true,()=>{resetTurnstile();wait.remove();ask(q,{addUser:false,files,inputMode})}],
        ['مثال محلي',false,()=>{wait.classList.remove('err');
          wait.querySelector('.tag').textContent='MADINDZ · مثال محلي';
          setMsgText(wait._txt,improve(q),true);
          setActs(wait,botActs(()=>improve(q),q));}]]);
    }
  }finally{clearTimeout(timer);cancelTurnstileWait();busy=false;abortCtl=null;
    document.body.classList.remove('speaking');
    $('send').hidden=false;$('stop').hidden=true;syncComposer();
    const next=sendQueue.shift();if(next)setTimeout(()=>ask(next.q,{files:next.files,inputMode:next.inputMode}),0);}
}
/* One pipeline, written or spoken: يكتب ولا يهدر، يفهم ويطبق كيفكيف.
   Voice only changes how the reply is shaped (short, speakable). */
function send(q,opts){
  q=(q||inp.value).trim();
  if(!q&&!pendingFiles.length){toast('اكتب حاجة ولا ارفع ملف قبل ما تبعث.');inp.focus();return}
  const files=pendingFiles;pendingFiles=[];renderPending();
  inp.value='';document.body.classList.remove('typing');syncComposer();
  try{localStorage.removeItem('madindz-draft-v1')}catch(e){}
  if(busy){sendQueue.push({q,files,inputMode:opts&&opts.inputMode});
    toast('⏳ رسالتك في قائمة الانتظار ('+sendQueue.length+') — تتبعث وحدها كي يكمل الرد.');return}
  ask(q,{files,inputMode:opts&&opts.inputMode});
}
window.MADINDZSend=send;
on('stop',()=>{cancelTurnstileWait();if(abortCtl)abortCtl.abort()});
on('newChat',()=>{
  if((conversation.length||inp.value.trim()||pendingFiles.length||sendQueue.length)&&
     !confirm('محادثة جديدة؟ القديمة تتمسح من هذا الجهاز وما ترجعش.'))return;
  sendQueue.length=0;
  try{localStorage.removeItem('madindz-draft-v1')}catch(e){}
  if(busy&&abortCtl)abortCtl.abort();
  conversation=[];lastIdea='';msgs.innerHTML='';inp.value='';
  pendingFiles=[];renderPending();persistChat();
  $('hero').style.display='';$('chips').style.display='';$('moreIdeas').style.display='';$('resultCards').style.display='';
  $('places').classList.remove('compact');$('ctx').classList.remove('show');
  carry();syncComposer();toast('✚ محادثة جديدة — القديمة تمسحت من هذا الجهاز.');inp.focus();});
function restoreChat(){
  let s=null;try{s=JSON.parse(localStorage.getItem(CHAT_KEY)||'null')}catch(e){}
  if(!s||!Array.isArray(s.msgs)||!s.msgs.length)return;
  conversation=s.msgs.filter(m=>m&&(m.role==='user'||m.role==='assistant')&&
    typeof m.content==='string').slice(-60);
  lastIdea=s.lastIdea||'';
  if(!conversation.length)return;
  $('hero').style.display='none';$('chips').style.display='none';$('moreIdeas').style.display='none';$('resultCards').style.display='none';
  $('places').classList.add('compact');
  let lastQ='';
  conversation.forEach(m=>{
    if(m.role==='user'){lastQ=m.content;add('me','',m.content);}
    else{const text=m.content,q=lastQ;
      const d=add('bot','MADINDZ',text);setActs(d,botActs(()=>text,q));}});
}
function syncComposer(){const sendBtn=$('send');if(!sendBtn)return;
  const has=!!inp.value.trim()||pendingFiles.length>0;
  sendBtn.disabled=!has;sendBtn.setAttribute('aria-disabled',String(!has));
  document.body.classList.toggle('has-text',!!inp.value.trim());
  inp.style.height='auto';inp.style.height=Math.min(inp.scrollHeight,132)+'px';
  inp.style.overflowY=inp.scrollHeight>132?'auto':'hidden';}
window.MADINDZSyncComposer=syncComposer;
on('send',()=>send());
inp.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();send()}});
inp.addEventListener('focus',()=>{document.body.classList.add('typing');prewarmTurnstile();});
inp.addEventListener('input',()=>{document.body.classList.add('typing');syncComposer();if(inp.value.trim())prewarmTurnstile();});
inp.addEventListener('blur',()=>document.body.classList.remove('typing'));
document.querySelectorAll('#chips button').forEach(b=>b.onclick=()=>send(b.dataset.q));
document.querySelectorAll('.tones button').forEach(b=>b.onclick=()=>{
  document.querySelectorAll('.tones button').forEach(x=>x.setAttribute('aria-pressed','false'));
  b.setAttribute('aria-pressed','true');tone=b.dataset.tone;});
function setMode(t){tech=t;$('mNormal').setAttribute('aria-pressed',String(!t));$('mTech').setAttribute('aria-pressed',String(t));
  inp.placeholder=t?'اكتب المشكل ولا المهمة، نشرح خطوة بخطوة…':'اكتب فكرتك في سطر واحد بالدارجة…'}
on('mNormal',()=>setMode(false));on('mTech',()=>setMode(true));
/* Sheets slide over the chat — the chat never leaves.
   Place cards point to their place; there is no bottom bar. */
const sheets=['sheetStudio','sheetPlatform','sheetSettings','sheetChats'];
function carry(){['carryStudio','carryPlatform'].forEach(id=>{const el=$(id);el.textContent='';
  el.appendChild(document.createTextNode(carryOn?'فكرتك تمر معاك: ':'فكرتك ما تمرش: '));
  const b=document.createElement('b');
  if(!carryOn){b.textContent='التمرير موقوف من الإعدادات — فعّلو باش الفكرة تمشي معاك';}
  else{b.appendChild(document.createTextNode((lastIdea||inp.value.trim()||'اكتب فكرة في المحادثة وتمر معاك هنا')+' '));}
  el.appendChild(b);});}
function markPlace(id){
  $('placeChat').classList.toggle('here',!id);
  $('placeChat').setAttribute('aria-pressed',String(!id));
  $('placeStudio').classList.toggle('here',id==='sheetStudio');
  $('placeStudio').setAttribute('aria-pressed',String(id==='sheetStudio'));
  $('placePoster').classList.toggle('here',id==='sheetPlatform');
  $('placePoster').setAttribute('aria-pressed',String(id==='sheetPlatform'));}
let returnFocus=null,openId=null;
function openSheet(id){if(id==='chat'){closeSheets();chat.scrollTo({top:chat.scrollHeight,behavior:'smooth'});return}carry();
  const ae=document.activeElement;
  if(ae&&ae!==document.body&&!ae.closest('.sheet'))returnFocus=ae;
  openId=id;$(id).style.zIndex=10+(++zTop%8);
  sheets.forEach(s=>{const el=$(s);if(!el)return;const on=s===id;el.classList.toggle('show',on);
    el.setAttribute('role','dialog');el.setAttribute('aria-modal',String(on));
    if(on){el.removeAttribute('inert');el.setAttribute('aria-hidden','false');}
    else{el.setAttribute('inert','');el.setAttribute('aria-hidden','true');}});
  document.querySelectorAll('header,main,.composer').forEach(el=>el.setAttribute('inert',''));
  $('scrim').classList.add('show');markPlace(id);
  if(window.__madindzSheetOpened)try{window.__madindzSheetOpened(id)}catch(e){}
  document.querySelectorAll('[data-pass]').forEach(b=>{if(b.closest('.passbar'))b.setAttribute('aria-pressed',String(b.dataset.pass===id))});
  const first=$(id).querySelector('.passbar button[aria-pressed=true]')||$(id).querySelector('button');
  if(first)setTimeout(()=>first.focus({preventScroll:true}),60);}
function closeSheets(){const was=openId;openId=null;
  sheets.forEach(s=>{const el=$(s);if(!el)return;el.classList.remove('show');el.style.transform='';el.setAttribute('inert','');el.setAttribute('aria-hidden','true');el.setAttribute('aria-modal','false');});
  document.querySelectorAll('header,main,.composer').forEach(el=>el.removeAttribute('inert'));
  $('scrim').classList.remove('show');markPlace(null);
  if(lastIdea)$('ctx').classList.add('show');
  if(was&&returnFocus&&document.contains(returnFocus))returnFocus.focus({preventScroll:true});}
on('placeStudio',()=>openSheet('sheetStudio'));
on('placePoster',()=>openSheet('sheetPlatform'));
on('placeChat',()=>{closeSheets();chat.scrollTo({top:chat.scrollHeight,behavior:'smooth'})});
on('openSettings',()=>openSheet('sheetSettings'));
on('scrim',closeSheets);
document.querySelectorAll('[data-close]').forEach(b=>b.onclick=closeSheets);
on('ctxBtn',()=>{$('ctx').classList.remove('show');inp.focus()});
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeSheets()});
/* ===== Living eye: follows you, wanders when idle, looks down when you type ===== */
const balls=document.querySelectorAll('.lens .ball');let lastMove=0;
function look(x,y){balls.forEach(b=>{const r=b.parentElement.getBoundingClientRect(),m=r.width*.14;
  b.style.transform='translate('+(x*m)+'px,'+(y*m)+'px)'})}
let eyeRaf=0,eyeXY=null;
document.addEventListener('pointermove',e=>{lastMove=Date.now();
  eyeXY=[Math.max(-1,Math.min(1,(e.clientX/innerWidth-.5)*2)),
         Math.max(-1,Math.min(1,(e.clientY/innerHeight-.5)*2))];
  if(!eyeRaf)eyeRaf=requestAnimationFrame(()=>{eyeRaf=0;
    if(eyeXY&&!document.hidden)look(eyeXY[0],eyeXY[1])})},{passive:true});
setInterval(()=>{if(!document.hidden&&Date.now()-lastMove>2600&&!document.body.classList.contains('typing'))
  look((Math.random()*2-1)*.8,(Math.random()*2-1)*.55)},2800);

/* ===== v6: settings apply everywhere + strong mutual pass ===== */
let toastT;function toast(t){const el=$('toast');
  const settingsOpen=!!document.querySelector('#sheetSettings.show');
  if(settingsOpen){const st=$('settingsStatus');if(st){st.hidden=false;st.textContent=t;}}
  el.textContent=t;el.classList.add('show');
  clearTimeout(toastT);toastT=setTimeout(()=>el.classList.remove('show'),3200)}
window.toast=toast;
/* Pass directly between places — chat stays underneath, idea travels */
document.querySelectorAll('[data-pass]').forEach(b=>b.onclick=()=>{
  const to=b.dataset.pass;
  if(to==='chat'){closeSheets();chat.scrollTo({top:chat.scrollHeight,behavior:'smooth'});return}
  openSheet(to);
  toast(to==='sheetStudio'?'🎬 راك في Studio — فكرتك معاك، والمحادثة تستنى تحت.':
        to==='sheetPlatform'?'🛍️ راك في Poster — فكرتك معاك، والنشر بموافقتك.':
        '⚙ الإعدادات — كل تبديل يخدم الأماكن كامل.');});
function bindSwitch(id,fn){const el=$(id);el.onclick=()=>{const on=el.getAttribute('aria-checked')!=='true';
  el.setAttribute('aria-checked',String(on));fn(on)}}
bindSwitch('swTheme',on=>{document.body.classList.toggle('light',on);
  /* Theme switch is silent: no toast/status text covering the buttons. */
  const el=$('toast');clearTimeout(toastT);el.classList.remove('show');el.textContent='';
  const st=$('settingsStatus');if(st){st.hidden=true;st.textContent='';}});
bindSwitch('swFont',on=>{document.body.classList.toggle('large',on);
  toast(on?'🔤 الخط كبر في المحادثة.':'🔤 الخط رجع عادي.')});
bindSwitch('swImprove',on=>{autoImprove=on;
  toast(on?'✨ التحسين التلقائي خدام قبل النتيجة.':'✨ التحسين موقوف — تشوف صياغتك كما هي.')});
bindSwitch('swCarry',on=>{carryOn=on;carry();
  toast(on?'🎒 الفكرة تمر معاك بين الأماكن.':'🎒 التمرير موقوف — كل مكان وحدو.')});
bindSwitch('swMemory',on=>{
  if(on&&memoryConsent()!=='yes'){memoryOn=false;
    $('swMemory').setAttribute('aria-checked','false');
    consentAsked=false;closeSheets();consentPrompt();
    toast('الذاكرة تحتاج موافقتك أولاً — جاوب في المحادثة.');return}
  memoryOn=on;
  toast(on?'الذاكرة خدامة: نص برك، وبموافقتك.':'الذاكرة موقوفة — ما يتحفظ والو.')});
confirmSave=true; /* locked rule, not a switch: approval before saving always */
/* Mode + tone in settings stay in sync with the chat (one setting, everywhere) */
function syncMode(){$('setNormal').setAttribute('aria-pressed',String(!tech));
  $('setTech').setAttribute('aria-pressed',String(tech))}
on('setNormal',()=>{setMode(false);syncMode()});
on('setTech',()=>{setMode(true);syncMode()});
const _setMode=setMode;setMode=function(t){_setMode(t);syncMode()};
function syncTone(){document.querySelectorAll('[data-settone]').forEach(b=>
  b.setAttribute('aria-pressed',String(b.dataset.settone===tone)))}
document.querySelectorAll('[data-settone]').forEach(b=>b.onclick=()=>{
  document.querySelectorAll('.tones button').forEach(x=>
    x.setAttribute('aria-pressed',String(x.dataset.tone===b.dataset.settone)));
  tone=b.dataset.settone;syncTone();carry();
  toast('🎙️ النبرة ولات «'+tone+'» — في المحادثة وتمر مع المسودة لـ Poster.')});
document.querySelectorAll('.tones button').forEach(b=>b.addEventListener('click',syncTone));
/* Export / wipe: real local actions, honest labels */
on('exportBtn',()=>{
  const data={app:'MADINDZ',exported:new Date().toISOString(),
    settings:{tech,tone,autoImprove,carryOn,memoryOn,confirmSave,
      light:document.body.classList.contains('light'),large:document.body.classList.contains('large')},
    lastIdea,messages:conversation,memoryConsent:memoryConsent()};
  const url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));
  const a=document.createElement('a');a.href=url;a.download='madindz-data.json';
  document.body.appendChild(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(url),4000);
  toast('⬇️ بدا تنزيل madindz-data.json — شوف تنزيلات جهازك.')});
let wipeArm=false,wipeT,wipeLeft=0;
function wipeDisarm(){$('wipeBtn').classList.remove('armed');$('wipeCount').hidden=true;
  $('wipeTitle').textContent='امسح الذاكرة';
  $('wipeDesc').textContent='اضغط مرتين للتأكيد';}
on('wipeBtn',async()=>{
  if(!wipeArm){wipeArm=true;wipeLeft=10;
    $('wipeBtn').classList.add('armed');$('wipeCount').hidden=false;
    $('wipeTitle').textContent='اضغط مرة أخرى للتأكيد';
    const tick=()=>{$('wipeDesc').textContent='التأكيد يتلغى وحدو بعد '+wipeLeft+' ثواني';
      $('wipeCount').textContent=wipeLeft+'ث';};
    tick();clearInterval(wipeT);
    wipeT=setInterval(()=>{wipeLeft--;if(wipeLeft<=0){wipeArm=false;clearInterval(wipeT);wipeDisarm();
      toast('تلغى المسح — ما تمسح والو.');}else tick();},1000);
    toast('اضغط مرة أخرى في 10 ثواني للتأكيد.');
    return}
  wipeArm=false;clearInterval(wipeT);wipeDisarm();
  let serverOk=false,serverMsg='';
  try{const r=await fetch('/api/memory',{method:'DELETE'});
    serverOk=r.ok;if(!r.ok)serverMsg='الخادم رد '+r.status;
  }catch(e){serverMsg='ما وصلناش للخادم';}
  msgs.innerHTML='';lastIdea='';inp.value='';memoryOn=false;confirmSave=true;
  conversation=[];consentAsked=false;
  try{for(const k of [CHAT_KEY,CONSENT_KEY,'madindz-service-memory',
    'madindz-memories-local','madindz-proactive-audit','madindz-payload-draft',
    'madindz-oneclick-draft','madindz-conversations-v1','madindz-active-conv','madindz-draft-v1'])
    localStorage.removeItem(k)}catch(e){}
  $('swMemory').setAttribute('aria-checked','false');
  $('hero').style.display='';$('chips').style.display='';$('moreIdeas').style.display='';$('resultCards').style.display='';
  $('places').classList.remove('compact');$('ctx').classList.remove('show');
  $('clearedNote').hidden=false;carry();savePrefs();
  toast(serverOk?'🗑️ تمسحت الذاكرة محليًا وعلى الخادم — والذاكرة ولات موقوفة.':'تمسحت محليًا برك — ذاكرة الخادم ما تأكدش مسحها ('+serverMsg+'). عاود كي يرجع الاتصال.')});

/* ===== v7: eye, tiles, panels, drag, focus trap, persistence ===== */
function eyeGreet(which){document.querySelectorAll('.lens').forEach(l=>{l.classList.remove('blinknow');void l.offsetWidth;l.classList.add('blinknow')});
  look(0,-.25);setTimeout(()=>look(0,0),700);
  if(which==='header'){closeSheets();chat.scrollTo({top:0,behavior:'smooth'});
    toast('👁️ سلام! رجعنا للمحادثة — القلب هنا.');}
  else{toast('👁️ سلام! اكتب فكرتك في سطر واحد، وأنا نكمّل معاك.');
    setTimeout(()=>inp.focus(),350);}}
on('eyeHeader',()=>eyeGreet('header'));
/* hero eye decorative; header eye is the one button */
/* Tiles: select + fill idea + carry it (honest example, nothing publishes) */
document.querySelectorAll('[data-tile]').forEach(t=>t.onclick=()=>{
  const sheet=t.closest('.sheet');
  sheet.querySelectorAll('[data-tile]').forEach(x=>x.setAttribute('aria-pressed',String(x===t)));
  const typed=inp.value.trim();
  if(!typed||typed===lastIdea){lastIdea=t.dataset.idea;inp.value=t.dataset.idea;}
  else lastIdea=typed;
  carry();syncComposer();
  toast('اخترت «'+t.querySelector('b').textContent+'» — '+(typed&&typed!==t.dataset.idea?'فكرتك المكتوبة بقات كما هي، ما تبدلتش.':'الفكرة تمر معاك.')+' وحتى حاجة ما تتنشر بلا موافقتك.');});
/* Settings panels: real in-sheet, one at a time */
function bindPanel(btnId,panelId){const btn=$(btnId),panel=$(panelId);
  btn.onclick=()=>{const open=panel.hidden;
    ['panelLang','panelAccount','panelGuide'].forEach(p=>{if(p!==panelId)$(p).hidden=true});
    ['langBtn','accountBtn','guideBtn'].forEach(b=>{if(b!==btnId)$(b).setAttribute('aria-expanded','false')});
    panel.hidden=!open;btn.setAttribute('aria-expanded',String(open));
    if(open)setTimeout(()=>panel.scrollIntoView({block:'nearest',behavior:'smooth'}),60);};}
bindPanel('langBtn','panelLang');bindPanel('accountBtn','panelAccount');bindPanel('guideBtn','panelGuide');
/* Settings Drawer sections: one tap reaches voice, memory, bridge or account. */
document.querySelectorAll('[data-settings-target]').forEach(b=>b.onclick=()=>{
  document.querySelectorAll('[data-settings-target]').forEach(x=>x.setAttribute('aria-current',String(x===b)));
  const target=$(b.dataset.settingsTarget);
  if(target&&!target.hidden)target.scrollIntoView({block:'start',behavior:'smooth'});});
document.querySelectorAll('[data-lang]').forEach(b=>b.onclick=()=>{
  if(b.dataset.lang==='دارجة'){document.querySelectorAll('[data-lang]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));
    $('langVal').textContent='دارجة';toast('🌍 اللغة: دارجة — خدامة درك.');}
  else toast('🌍 '+b.dataset.lang+' ما تبدلتش في هذي النسخة — نبقاو بالدارجة.');});
/* Drag handle down to close (pointer events, no text selection) */
document.querySelectorAll('[data-grip]').forEach(g=>{
  const sheet=g.closest('.sheet');let startY=null,startX=null,dy=0;
  const drawer=sheet.id==='sheetSettings';
  g.addEventListener('pointerdown',e=>{startY=e.clientY;startX=e.clientX;dy=0;
    sheet.classList.add('dragging');g.setPointerCapture(e.pointerId);e.preventDefault();});
  g.addEventListener('pointermove',e=>{if(startY===null)return;
    if(drawer){const rtl=document.documentElement.dir!=='ltr';
      dy=Math.max(0,rtl?e.clientX-startX:startX-e.clientX);
      sheet.style.transform='translateX('+((rtl?1:-1)*dy)+'px)';}
    else{dy=Math.max(0,e.clientY-startY);sheet.style.transform='translateY('+dy+'px)';}});
  const end=()=>{if(startY===null)return;const close=dy>90;startY=null;startX=null;
    sheet.classList.remove('dragging');sheet.style.transform='';
    if(close)closeSheets();};
  g.addEventListener('pointerup',end);g.addEventListener('pointercancel',end);});
/* Focus trap: Tab stays inside the open sheet */
document.addEventListener('keydown',e=>{
  if(e.key!=='Tab'||!openId)return;const sheet=$(openId);
  const f=[...sheet.querySelectorAll('a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),audio[controls],video[controls],[contenteditable="true"],[tabindex]:not([tabindex="-1"])')]
    .filter(el=>!el.closest('[hidden],[inert]')&&el.getClientRects().length&&getComputedStyle(el).visibility!=='hidden');
  if(!f.length)return;const first=f[0],last=f[f.length-1];
  if(!f.includes(document.activeElement)){e.preventDefault();(e.shiftKey?last:first).focus();}
  else if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}
  else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}});
/* Persistence: light theme + large font (and friends) survive reload */
const PREF_KEY='madindz-v7-prefs';
function savePrefs(){try{localStorage.setItem(PREF_KEY,JSON.stringify({
  light:document.body.classList.contains('light'),large:document.body.classList.contains('large'),
  tech,tone,autoImprove,carryOn,memoryOn,confirmSave}));}catch(e){}}
function restorePrefs(){let p=null;try{p=JSON.parse(localStorage.getItem(PREF_KEY)||'null')}catch(e){}
  if(!p)return;
  document.body.classList.toggle('light',!!p.light);
  document.body.classList.toggle('large',!!p.large);
  $('swTheme').setAttribute('aria-checked',String(!!p.light));
  $('swFont').setAttribute('aria-checked',String(!!p.large));
  $('themeIcon').innerHTML=p.light?'<svg class="icSvg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.5 4.5l1.5 1.5M18 18l1.5 1.5M19.5 4.5L18 6M6 18l-1.5 1.5"/></svg>':'<svg class="icSvg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 13A8 8 0 1 1 11 4a6.5 6.5 0 0 0 9 9z"/></svg>';
  if(typeof p.autoImprove==='boolean'){autoImprove=p.autoImprove;$('swImprove').setAttribute('aria-checked',String(p.autoImprove));}
  if(typeof p.carryOn==='boolean'){carryOn=p.carryOn;$('swCarry').setAttribute('aria-checked',String(p.carryOn));}
  if(typeof p.memoryOn==='boolean'){memoryOn=p.memoryOn&&memoryConsent()==='yes';$('swMemory').setAttribute('aria-checked',String(memoryOn));}
  confirmSave=true; /* old saved false can never unlock the rule */
  if(p.tone){tone=p.tone;document.querySelectorAll('.tones button').forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.tone===tone)));syncTone();}
  if(typeof p.tech==='boolean')setMode(p.tech);
  carry();}
try{restorePrefs()}catch(e){}try{carry()}catch(e){}try{restoreChat()}catch(e){}try{carry()}catch(e){}
/* theme icon follows the switch; every settings click persists */
{const _st=$('swTheme');if(_st)_st.addEventListener('click',()=>{
  $('themeIcon').innerHTML=document.body.classList.contains('light')?'<svg class="icSvg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.5 4.5l1.5 1.5M18 18l1.5 1.5M19.5 4.5L18 6M6 18l-1.5 1.5"/></svg>':'<svg class="icSvg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 13A8 8 0 1 1 11 4a6.5 6.5 0 0 0 9 9z"/></svg>';});}
document.addEventListener('click',()=>setTimeout(savePrefs,0));

/* ===== Mic + upload inside the chat composer (not separate tools) =====
   Memory rule: text only, with approval before saving; images/videos are
   never saved. In this local model files stay on the device and are not
   analysed or uploaded — the chip only carries the name into the chat. */
function renderPending(){
  document.body.classList.toggle('has-files',!!pendingFiles.length);
  if(typeof syncComposer==='function')syncComposer();
  const box=$('pending');box.innerHTML='';box.hidden=!pendingFiles.length;
  pendingFiles.forEach((f,i)=>{
    const chip=document.createElement('span');chip.className='chip';
    const icon=f.type.startsWith('image/')?'🖼️':f.type.startsWith('video/')?'🎞️':f.type.startsWith('audio/')?'🎵':'📄';
    if(f.type.startsWith('image/')){const im=document.createElement('img');
      im.className='thumb';im.alt='معاينة '+f.name;im.src=URL.createObjectURL(f);
      im.onload=()=>setTimeout(()=>URL.revokeObjectURL(im.src),60000);chip.appendChild(im);}
    const b=document.createElement('b');b.textContent=icon+' '+f.name;
    const x=document.createElement('button');x.type='button';x.textContent='✕';
    x.setAttribute('aria-label','نحّي '+f.name);
    x.onclick=()=>{pendingFiles.splice(i,1);renderPending();inp.focus();};
    chip.appendChild(b);chip.appendChild(x);box.appendChild(chip);});
}
on('attach',()=>{const f=$('fileInput');if(f)f.click()});
{const _fi=$('fileInput');if(_fi)_fi.addEventListener('change',e=>{
  for(const f of e.target.files){
    if(pendingFiles.length>=4){toast('📎 4 ملفات في رسالة وحدة يكفي — ابعث هذو أولاً.');break;}
    if(f.size>20*1024*1024){toast('📎 «'+f.name+'» كبير بزاف هنا (الحد 20 ميغا).');continue;}
    pendingFiles.push(f);
  }
  e.target.value='';renderPending();
  if(pendingFiles.length)toast('📎 تزاد في المحادثة — الصورة تتحلل في الرسالة برك، والذاكرة ما تحفظ لا صور لا فيديوهات.');
  inp.focus();
});}
const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
const micBtn=$('mic');
if(!SR){
  micBtn.onclick=()=>toast('🎙️ الكتابة بالصوت ما تخدمش في هذا المتصفح — جرّب Chrome، ولا اكتب بيدك.');
}else{
  const rec=new SR();rec.lang='ar-DZ';rec.interimResults=true;rec.continuous=false;
  let live=false,base='';
  const stopMic=()=>{live=false;micBtn.classList.remove('live');
    micBtn.setAttribute('aria-pressed','false');};
  rec.onresult=e=>{let interim='',final='';
    for(const r of e.results)(r.isFinal?final+=r[0].transcript:interim+=r[0].transcript);
    inp.value=(base+' '+final+interim).trim();syncComposer();
    document.body.classList.add('typing');};
  rec.onend=stopMic;
  rec.onerror=e=>{stopMic();
    toast(e&&(e.error==='not-allowed'||e.error==='service-not-allowed')
      ?'🎙️ الميكروفون يحتاج إذن: اسمح بيه من قفل العنوان في المتصفح وعاود.'
      :'🎙️ ما سمعتكش مليح، قرّب من الميكروفون وعاود جرّب.');};
  micBtn.onclick=()=>{
    if(live){try{rec.stop()}catch(_){stopMic()}return;}
    base=inp.value.trim();live=true;
    micBtn.classList.add('live');micBtn.setAttribute('aria-pressed','true');
    toast('🎙️ راني نسمعك… تكلّم بالدارجة، واضغط مرة أخرى باش توقف.');
    try{rec.start()}catch(_){stopMic();toast('🎙️ ما قدرناش نشغّلو الميكروفون، عاود جرّب.');}
  };
}
/* Boot guard marker: boot.js watchdog heals the phone if this never runs. */
syncComposer();setInterval(()=>{if(document.activeElement!==inp)syncComposer()},700);
window.__madindzBooted=true;

/* poster.madindz.eu.org lands here: Poster stays inside MADINDZ. */
if(location.hash==='#poster')setTimeout(()=>openSheet('sheetPlatform'),0);
