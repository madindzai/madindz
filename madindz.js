const $=id=>document.getElementById(id),msgs=$('msgs'),inp=$('inp'),chat=$('chat');
const on=(id,fn)=>{const el=$(id);if(el)el.onclick=fn};
const MADINDZState=(()=>{try{document.documentElement.dataset.madindzSync='pending'}catch(e){}const subs=new Set();const state={idea:'',orchestration:null,studio:null,poster:null,job:null,payload:null,ui:{surface:'general'},result:null,truth:{status:'unknown',checkedAt:0,config:null},features:{chat:'unknown',turnstile:'unknown',oauth:'unknown',poster:'unknown',webhook:'unknown',memory:'unknown'},draft:{status:'empty',updatedAt:0,expiresAt:0,hasImage:false}};const emit=(name)=>{subs.forEach(f=>{try{f(state,name)}catch(e){}});try{document.dispatchEvent(new CustomEvent('madindz:state',{detail:{name}}))}catch(e){}};
const set=(patch,name='state')=>{Object.assign(state,patch||{});emit(name);return state};const subscribe=f=>{subs.add(f);return()=>subs.delete(f)};const bool=v=>v===true?'live':'off';let inflight=null;const fetchJson=async url=>{const ctl=('AbortController' in window)?new AbortController():null;
const t=ctl?setTimeout(()=>ctl.abort(),4000):0;try{const r=await fetch(url,{credentials:'same-origin',cache:'no-store',signal:ctl?ctl.signal:undefined});if(!r.ok)throw new Error(url+'-'+r.status);return await r.json()}finally{if(t)clearTimeout(t)}};function applyTruthDom(){try{document.documentElement.dataset.truth=state.truth.status;for(const k of ['chat','oauth','poster'])document.body.dataset['feature'+k[0].toUpperCase()+k.slice(1)]=state.features[k];
const ts=$('turnstileStatus');if(ts&&state.truth.status==='known'){ts.hidden=!(window.__madindzSendTried&&state.features.chat==='off');if(state.features.chat==='off')ts.textContent='التحقق ما تفعّلش درك. فكرتك محفوظة.'}}catch(e){}}async function refreshTruth(force=false){const age=Date.now()-state.truth.checkedAt;if(!force&&state.truth.status==='known'&&age<30000)return state;
if(inflight)return inflight;inflight=(async()=>{try{const [h,c]=await Promise.all([fetchJson('/api/health'),fetchJson('/api/auth/config')]);const s=(h&&h.services)||{};state.features={chat:bool(c.chat??s.chat),turnstile:bool(c.turnstile??s.turnstile),oauth:bool(c.google),poster:bool(c.poster??s.poster),webhook:bool(s.webhook),memory:bool(s.memory)};state.truth={status:'known',checkedAt:Date.now(),config:{google:c.google===true,email:c.email===true,phoneOtp:c.phoneOtp===true,role:c.role||'guest'}};}catch(e){state.features={chat:'unknown',turnstile:'unknown',oauth:'unknown',poster:'unknown',webhook:'unknown',memory:'unknown'};state.truth={status:'unknown',checkedAt:Date.now(),config:null}}applyTruthDom();emit('truth');return state})();try{return await inflight}finally{inflight=null}}async function requireTruth(kind){
if(state.truth.status!=='known'||Date.now()-state.truth.checkedAt>5000)
await refreshTruth(true);return state.features[kind]==='live'}let draftMod=null,pendingDraft=null,saveTimer=0,lastResultDraft=null;const draftWaiters=[];function registerDraft(m){draftMod=m;if(pendingDraft){const p=pendingDraft;pendingDraft=null;m.save(p).catch(()=>{})}
draftWaiters.splice(0).forEach(r=>r(m))}const cleanMirror=(v,max)=>String(v||'').slice(0,max)
.replace(/(\+213|00213|0)(5|6|7)(?:[ .-]?\d){8}/g,'[رقم محذوف]')
.replace(/(token|secret|password|api[-_ ]?key)\s*[:=]\s*\S+/gi,'$1: [محذوف]');
function draftMirror(d){try{const text=cleanMirror(d?.text||d?.idea,1200);
if(!text){localStorage.removeItem('madindz-draft-sync-v1');return}
localStorage.setItem('madindz-draft-sync-v1',JSON.stringify({text,idea:text,surface:d.surface||d.intent||'general',intent:d.intent||d.surface||'general',tone:d.tone||'',fingerprint:d.fingerprint||'',caption:cleanMirror(d.caption||d.resultText,2200),resultText:cleanMirror(d.resultText||d.caption,2200),hashtags:cleanMirror(d.hashtags,240),price:cleanMirror(d.price,40),expiresAt:Date.now()+86400000}))}catch(e){}}
function readDraftMirror(){try{const d=JSON.parse(localStorage.getItem('madindz-draft-sync-v1')||'null');
if(!d||!d.text||d.expiresAt<Date.now()){localStorage.removeItem('madindz-draft-sync-v1');return null}return d}catch(e){return null}}
function draftHasContent(d){return !!(d&&(String(d.text||d.idea||d.caption||d.resultText||'').trim()||d.imageBlob||d.image))}
function saveDraft(d){const incoming={...(d||{})};
if(incoming.caption||incoming.resultText)lastResultDraft={caption:incoming.caption||incoming.resultText,resultText:incoming.resultText||incoming.caption,hashtags:incoming.hashtags||'',price:incoming.price||'',fingerprint:incoming.fingerprint||'',intent:incoming.intent||incoming.surface||'',tone:incoming.tone||''};
else if(lastResultDraft&&incoming.fingerprint&&incoming.fingerprint!==lastResultDraft.fingerprint)lastResultDraft=null;
if(lastResultDraft&&(!incoming.fingerprint||incoming.fingerprint===lastResultDraft.fingerprint))
Object.assign(incoming,{caption:lastResultDraft.caption,resultText:lastResultDraft.resultText,hashtags:lastResultDraft.hashtags,price:lastResultDraft.price});
pendingDraft={...(pendingDraft||{}),...incoming};
if(!draftHasContent(pendingDraft)){clearTimeout(saveTimer);pendingDraft=null;lastResultDraft=null;
try{localStorage.removeItem('madindz-draft-sync-v1')}catch(e){}
state.draft={status:'empty',updatedAt:0,expiresAt:0,hasImage:false};showDraftBar();emit('draft');
if(draftMod)draftMod.clear().catch(()=>{});return}
draftMirror(pendingDraft);clearTimeout(saveTimer);saveTimer=setTimeout(()=>{const p=pendingDraft;if(draftMod){pendingDraft=null;draftMod.save(p).catch(()=>{})}
else{state.draft={status:'memory',updatedAt:Date.now(),expiresAt:Date.now()+86400000,hasImage:!!p.imageBlob};showDraftBar();emit('draft')}},600);showDraftBar()}async function loadDraft(){if(draftMod)return draftMod.load();const m=await Promise.race([new Promise(r=>draftWaiters.push(r)),new Promise(r=>setTimeout(()=>r(null),3500))]);return m?m.load():null}async function clearDraft(){clearTimeout(saveTimer);pendingDraft=null;lastResultDraft=null;try{document.dispatchEvent(new CustomEvent('madindz:draft-cleared'))}catch(e){}try{localStorage.removeItem('madindz-draft-v1');localStorage.removeItem('madindz-draft-sync-v1')}catch(e){}if(draftMod)await draftMod.clear().catch(()=>{});state.draft={status:'empty',updatedAt:0,expiresAt:0,hasImage:false};
showDraftBar();emit('draft')}function showDraftBar(){const bar=$('draftBar');const visible=!!document.querySelector?.('#ocCard,[data-local-result]');const cardDel=document.querySelector?.('#ocCard [data-draft-delete]');const cardVisible=!!cardDel&&!cardDel.closest?.('[hidden]');
const has=(state.draft.status==='saved'||state.draft.status==='memory'||draftHasContent(pendingDraft))&&(visible||draftHasContent(pendingDraft)||state.draft.status==='saved'||state.draft.status==='memory');
document.querySelectorAll?.('[data-draft-delete],#draftDelete,#ocDraftDelete').forEach(b=>{b.hidden=!has;b.disabled=!has;b.setAttribute?.('aria-hidden',String(!has))});
if(!bar)return;bar.hidden=!has||cardVisible;const t=$('draftBarText');if(t&&has)t.textContent=state.draft.status==='saved'
?'مسودة محفوظة على جهازك برك · تتمسح وحدها بعد 24 ساعة'
:'المسودة في ذاكرة الصفحة برك درك · ما ترفعتش';}const api={state,set,subscribe,refreshTruth,requireTruth,applyTruthDom,saveDraft,loadDraft,clearDraft,showDraftBar,registerDraft,get features(){return state.features},get truth(){return state.truth}};window.MADINDZState=api;const boot=()=>{refreshTruth().catch(()=>{});const del=$('draftDelete');if(del)del.onclick=()=>window.MADINDZDeleteDraft?window.MADINDZDeleteDraft():clearDraft();const reveal=()=>{try{document.documentElement.dataset.madindzSync='ready'}catch(e){}};
const applyDraft=(rec,force=false)=>{if(!rec)return false;const recText=rec.text||rec.idea||'';
const current=inp?.value.trim()||'';if(current&&current!==recText&&!force)return false;
const detected=window.MADINDZAdaptive?.detect(recText);
const savedMode=rec.intent||rec.surface;
const mode=savedMode&&savedMode!=='general'&&window.MADINDZAdaptive?.intents?.[savedMode]?savedMode:detected||savedMode||'general';
if(inp&&recText){inp.value=recText;inp.dataset.fromDraft='1';window.MADINDZSyncComposer&&window.MADINDZSyncComposer()}
if(window.MADINDZAdaptive?.restoreResult?.(rec))return true;
if(rec.tone&&window.MADINDZAdaptive?.setTone)window.MADINDZAdaptive.setTone(rec.tone);
if(mode)window.MADINDZAdaptive?.set(mode,recText);return true};
applyDraft(readDraftMirror(),true);reveal();
loadDraft().then(rec=>{if(rec)applyDraft(rec)}).catch(()=>{}).finally(reveal);
setTimeout(reveal,1200)};if('requestIdleCallback' in window)requestIdleCallback(boot,{timeout:1500});else setTimeout(boot,0);return api})();
let tech=false,tone='ودي',lastIdea='',autoImprove=true,carryOn=true,memoryOn=false,confirmSave=true,zTop=9;
const CHAT_KEY='madindz-real-chat-v1',CONSENT_KEY='madindz-memory-consent';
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
msgs:conversation.slice(-60),lastIdea,surface:typeof adaptiveMode!=='undefined'?adaptiveMode:'general',savedAt:Date.now()}))}catch(e){}}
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
function improve(q){
const clean=q.trim().replace(/\s+/g,' ');
if(tech)return 'خطوة بخطوة:\n1) فهمت الطلب: «'+clean+'»\n2) نتحقق من السبب قبل أي تغيير.\n3) نطبق الحل الأبسط ونختبر.\n4) إذا ما مشاش، نرجع للوراء بلا ما نكسرو والو.';
const open={'رسمي':'يسرّنا أن نقدّم لكم','ودي':'أهلاً بيكم!','تسويقي':'🔥 وصل الجديد!'}[tone];
return open+' '+clean+' — بصياغة واضحة وجاهزة، ونقدر نبدّل النبرة ولا نكمّلها معاك هنا في المحادثة.';
}
let pendingFiles=[];
let tsId=null,tsPending=null,tsQueue=Promise.resolve(),tsGen=0,tsSilent=false,tsTimer=null,tsScriptPromise=null;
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
if(show)setTurnstileStatus('🛡️ ضغطة وحدة في صندوق التحقق اللي بان، وطلبك يتبعث وحدو — فكرتك محفوظة.','interactive',[['إلغاء',()=>{cancelTurnstileWait();if(abortCtl)abortCtl.abort();}]]);}
function tsLoadScript(){
if(window.turnstile)return Promise.resolve(true);
if(tsScriptPromise)return tsScriptPromise;
tsScriptPromise=new Promise(resolve=>{
let done=false;const finish=v=>{if(!done){done=true;
if(!v)tsScriptPromise=null;
resolve(v)}};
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
});
return tsScriptPromise;}
function tsExecuteOnce(silent){
tsSilent=!!silent;
return new Promise(resolve=>{
let done=false;
const finish=t=>{if(!done){done=true;clearTimeout(tsTimer);
if(tsPending===finish)tsPending=null;tsBox(false);
if(!silent)setTurnstileStatus('');resolve(t||'');}};
try{tsPending=finish;
if(tsId===null)tsId=turnstile.render('#turnstileBox',{
sitekey:'0x4AAAAAAGzCIG4gfYKCul8Q',size:'flexible',language:'ar',action:'madindz',execution:'execute',appearance:'interaction-only',retry:'never','refresh-expired':'manual',callback:t=>{if(tsPending)tsPending(t)},'error-callback':()=>{if(tsPending)tsPending('')},'expired-callback':()=>{if(tsPending)tsPending('')},'timeout-callback':()=>{if(tsPending)tsPending('')},'before-interactive-callback':()=>{if(tsSilent){if(tsPending)tsPending('');}else{tsBox(true);tsArm(90000);}},'after-interactive-callback':()=>{if(!tsSilent)tsBox(true);},'unsupported-callback':()=>{if(tsPending)tsPending('')}});
else turnstile.reset(tsId);
tsArm(10000);
turnstile.execute(tsId);
}catch(e){finish('');}
});}
async function tsRawToken(silent,gen){
for(let attempt=0;attempt<3;attempt++){
if(gen!==tsGen)return '';
if(attempt)await new Promise(r=>setTimeout(r,250*(2**attempt)+Math.random()*150));
if(gen!==tsGen)return '';
if(!await tsLoadScript())continue;
if(gen!==tsGen)return '';
const t=await tsExecuteOnce(silent);
if(t)return t;
if(silent)return '';
}
return '';}
function tsQueued(silent){const gen=tsGen;
const run=tsQueue.then(()=>tsRawToken(silent,gen),()=>tsRawToken(silent,gen));
tsQueue=run.then(()=>{},()=>{});return run;}
function prewarmTurnstile(){return tsLoadScript().then(()=>'');}
function takeTurnstile(){return tsQueued();}
function turnstileToken(){return tsQueued();}
window.turnstileToken=turnstileToken;
function resetTurnstile(){tsGen++;clearTimeout(tsTimer);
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
copy:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h10"/></svg>',retry:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a9 9 0 1 1-2.6-6.4M21 3v6h-6"/></svg>',studio:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m10 9 5 3-5 3z"/></svg>',poster:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 8h15l-1.5 9h-12z"/><path d="M6 8 5 3H2"/><circle cx="9" cy="20" r="1"/><circle cx="18" cy="20" r="1"/></svg>'};
function botActs(getText,q){const t=(q+' '+getText());
const acts=[['انسخ',false,()=>copyText(getText()),ICO.copy],['عاود الرد',false,()=>{if(!busy)ask(q,{addUser:false})},ICO.retry]];
if(adaptiveIsPipeline(q,[]))
acts.push(['جهّز النتيجة',true,()=>startAdaptivePipeline(null,q)]);
if(adaptiveMode==='developer')
acts.push(['Command Center',false,()=>setAdaptive('developer',q)]);
return acts;}
let adaptiveMode='general',adaptiveIdea='',adaptiveLog=[];
const ADAPTIVE_INTENTS={
merchant:{title:'تجارة حية',hero:'واش تبيع؟',sub:'صورة ولا كلمة، والنتيجة واجدة هنا.',ph:'اكتب السلعة ولا ارفع صورتها…',truth:'معالجة على جهازك · النشر بموافقتك',re:/سلعة|للبيع|نبيع|محل|منتج|طلبيات|طلبية|زبائن|زبون|تجارة|كتالوج|توصيل/i},study:{title:'دراسة',hero:'واش تقرا؟',sub:'اشرح، لخّص، ولا حضّر روحك خطوة بخطوة.',ph:'اكتب الدرس ولا السؤال…',truth:'مساعدة دراسة · راجع مع أستاذك',re:/دراسة|نقرا|درس|امتحان|بكالوريا|تمرين|واجب|مدرسة|جامعة|نحفظ|شرح الدرس/i},writing:{title:'كتابة',hero:'واش نكتبو؟',sub:'نص واجد بنبرتك، تراجعو قبل ما يخرج.',ph:'اكتب الفكرة ولا النص…',truth:'نص هنا · ما يتبعث والو بلا موافقتك',re:/اكتبلي|نكتب|نص|رسالة|منشور|مقال|سيرة ذاتية|cv|خطاب|قصة/i},media:{title:'صورة وفيديو',hero:'واش نصنعو؟',sub:'تصميم على جهازك، بصدق وبلا ادعاء.',ph:'اوصف الصورة ولا الفيديو…',truth:'Studio على جهازك · ماشي توليد ذكاء',re:/صورة|فيديو|ريلز|مونتاج|تصميم|بوستر|شعار|لوغو/i},admin:{title:'إدارة ووثائق',hero:'واش ننظمو؟',sub:'وثيقة، جدول، ولا خطوات واضحة.',ph:'اكتب الوثيقة ولا المهمة…',truth:'تحضير هنا · الإرسال بموافقتك',re:/وثيقة|وثائق|جدول|فاتورة|وظيفة|ملف إداري|موعد عمل|حسابات|طلب إداري/i},support:{title:'دعم تقني',hero:'واش المشكل؟',sub:'خطوات فحص عامة هنا، بلا تنفيذ وبلا جسر.',ph:'اوصف المشكل في هاتفك ولا جهازك…',truth:'إرشاد عام على جهازك · بلا أوامر تنفيذ',re:/هاتف|بطارية|يطفى|يطفي|تحديث|شاشة|تطبيق يعلق|انترنت|wifi|واي فاي|شاحن|يسخن|ما يشعلش|يتجمد/i},developer:{title:'Command Center',hero:'واش نبنيو؟',sub:'خطة آمنة، بلا تنفيذ بلا موافقة.',ph:'اكتب المهمة التقنية…',truth:'الجسر للمالك فقط · كل فعل بموافقة',re:/كود|برمج|مطور|جسر|bridge|api|github|worker|debug|javascript|python|deploy|أوامر|command/i},health:{title:'صحة',hero:'واش حاس؟',sub:'معلومة عامة بحذر، ماشي تشخيص.',ph:'اوصف واش حاس…',truth:'معلومة عامة · ماشي تشخيص ولا علاج',re:/صحة|طبيب|دواء|ألم|وجع|يوجع|حمى|سخونية|دوخة|دوار|صداع|كحة|سعال|قيء|إسهال|غثيان|حلق|بطن|ظهر|تنفس|مرض|تحليل|ضغط|سكر|حساسية|راسي|رأس/i},legal:{title:'قانون وإدارة',hero:'واش حاب تفهم؟',sub:'توضيح عام، ماشي استشارة ملزمة.',ph:'اكتب سؤالك…',truth:'توضيح عام · ماشي استشارة ملزمة',re:/قانون|محامي|عقد|محكمة|بلدية|إدارة|رخصة|ضريبة|شكوى/i},organize:{title:'تنظيم',hero:'نظّم نهارك',sub:'خطة نهار خفيفة، خطوة خطوة.',ph:'اكتب واش عندك اليوم…',truth:'تحضير محلي · بلا إرسال',re:/تنظيم النهار|نظّم.*نهار|نظم.*نهار|نهاري|روتيني|روتين اليوم/i},home:{title:'بيت وعائلة',hero:'واش يحتاج البيت؟',sub:'قائمة، وصفة، ولا تنظيم بسيط.',ph:'اكتب حاجة البيت…',truth:'تحضير محلي · بلا إرسال',re:/بيت|دار|عائلة|وصفة|طبخ|مقادير|تنظيف|أولاد|قائمة قضيان/i},travel:{title:'سفر وخرائط',hero:'لوين رايح؟',sub:'طريق وخطة بلا ادعاء حجز.',ph:'اكتب الوجهة…',truth:'خطة هنا · الحجز ما هوش مربوط',re:/سفر|رحلة|خريطة|طريق|فندق|طائرة|نروح|وجهة/i},farm:{title:'فلاحة وحرف',hero:'واش تخدم؟',sub:'موسم، أدوات، وخطوات عملية.',ph:'اكتب المحصول ولا الحرفة…',truth:'إرشاد عام · راجع مختص محلي',re:/فلاحة|زراعة|محصول|قمح|زيتون|سقي|حرفة|نجارة|حدادة|بناء/i}};
const ADAPTIVE_EXAMPLES={general:'اشرح لي ببساطة',merchant:'عندي سلعة للبيع، عاونّي نبيعها',study:'عندي درس وامتحان، عاونّي نراجع',writing:'عاونّي نكتب حاجة',media:'حاب نصنع صورة ولا فيديو',admin:'ننظم وثائق وفاتورة',support:'هاتفي يطفى وحدو والبطارية تخلص',developer:'راجع الكود والجسر',health:'راسي يوجع وعندي حمى',legal:'عندي عقد وحاب نفهمو',organize:'نظّم لي نهاري',home:'نظّم قضيان البيت والعائلة',travel:'حاب رحلة لوهران',farm:'سقي القمح في الفلاحة'};
const ADAPTIVE_ACTION=/عندي|حاب|نحب|جهّز|جهز|حضّر|حضر|اصنع|دير|اكتب|انشر|نبيع|منشور|بوستر|طلبيات|صورة/i;
function adaptiveDetect(text,files){
const t=String(text||'');
if(/وجع|يوجع|حمى|سخونية|دوخة|دوار|صداع|كحة|سعال|قيء|إسهال|غثيان|ألم/i.test(t))return'health';
if(/هاتف|بطارية|يطفى|يطفي|تحديث|شاشة|تطبيق يعلق|انترنت|wifi|واي فاي|شاحن|يسخن|ما يشعلش|يتجمد/i.test(t)&&
!/للبيع|نبيع|سعر|طلبيات|كود|جسر|bridge|api|github|worker|debug|javascript|python|deploy|أوامر/i.test(t))return'support';
if(/تنظيم النهار|نظّم.*نهار|نظم.*نهار|نهاري|روتيني|روتين اليوم/i.test(t))return/بيت|دار|عائلة|أولاد|قضيان/i.test(t)?'home':'organize';
if(/رسالة رسمية|خطاب رسمي|طلب رسمي/i.test(t))return'writing';
if(/كسور|رياضيات|معادلات|نفهم الدرس|اشرح.*درس/i.test(t))return'study';
if(/صورة|فيديو|ريلز|مونتاج|تصميم|بوستر/i.test(t)&&
/منتج|سلعة|إعلان|اعلان|للبيع|نبيع|محل/i.test(t))return'media';
for(const k of['developer','support','health','legal','study','media','merchant','admin','travel','farm','organize','home','writing'])
if(ADAPTIVE_INTENTS[k].re.test(t))return k;
if((files||[]).some(f=>f.type&&f.type.startsWith('image/'))&&(!t.trim()||/صورة|سلعة|منتج/i.test(t)))return'merchant';
return'general';}
function adaptiveToneFor(text,mode){
const t=String(text||''),m=mode||adaptiveDetect(t);
if(/رسالة رسمية|خطاب رسمي|طلب رسمي/i.test(t))return'رسمي';
if(['health','legal','support','organize','home','study','general'].includes(m))return'ودي';
return null;}
function adaptiveIsPipeline(text,files){
const mode=adaptiveDetect(text,files),t=String(text||'');
return (mode==='merchant'||(mode==='media'&&/منتج|سلعة|إعلان|اعلان|للبيع|نبيع|محل/i.test(t)))&&
(ADAPTIVE_ACTION.test(t)||(files||[]).some(f=>f.type&&f.type.startsWith('image/')));}
function adaptiveEsc(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function adaptiveLogAdd(text){
adaptiveLog=[String(text),...adaptiveLog].slice(0,6);
const log=$('adaptiveLog');if(log)log.innerHTML=adaptiveLog.map(x=>'<li>'+adaptiveEsc(x)+'</li>').join('');}
let adaptiveResult=null;
let adaptiveResume=null,adaptiveResumeNotice='',adaptiveResumeNoticeKey='';
function adaptiveNormalizeIdea(idea){return String(idea||'').replace(/\s+/g,' ').trim().toLowerCase();}
function adaptiveFingerprint(idea,mode,toneName,files){
const fileSig=(files||[]).map(f=>[f.name||'',f.size||0,f.type||''].join(':')).join('|');
const raw=[adaptiveNormalizeIdea(idea),mode||'general',toneName||tone,fileSig].join('\n');
let h=2166136261;for(let i=0;i<raw.length;i++){h^=raw.charCodeAt(i);h=Math.imul(h,16777619)}
return (mode||'general')+':'+(toneName||tone)+':'+(h>>>0).toString(36)+':'+raw.length;}
function adaptiveResultMatches(result,idea,mode,toneName,files){
if(!result||!result.fingerprint)return false;
const intent=mode==='general'?result.intent:mode;
return result.fingerprint===adaptiveFingerprint(idea,intent,toneName||result.tone,files);}
function adaptiveIntentLabel(mode){
return mode==='general'?'عام':mode==='media'?'إبداع':(ADAPTIVE_INTENTS[mode]?.title||'عام');}
function syncContextChip(){
document.body.dataset.context=adaptiveMode;
document.querySelectorAll('[data-context-chip]').forEach(chip=>{
const mode=chip.dataset.resultIntent||adaptiveMode;
chip.dataset.intent=mode;chip.textContent=adaptiveIntentLabel(mode);
chip.hidden=false;});}
function adaptiveResumeValid(c=adaptiveResume){return !!c&&!!ADAPTIVE_INTENTS[c.intent]&&!!String(c.idea||'').trim()&&(!c.result||(adaptiveResult?.fingerprint===c.result.fingerprint&&adaptiveResultMatches(c.result,c.idea,c.intent,c.result.tone||c.tone)))}
function syncResumeShortcut(){const b=$('ctx'),btn=$('ctxBtn'),t=$('ctxText'),show=adaptiveMode==='general'&&adaptiveResumeValid();if(b){b.hidden=!show;b.classList.toggle('show',show)}if(btn)btn.disabled=!show;if(show&&t)t.textContent='سياق '+adaptiveIntentLabel(adaptiveResume.intent)+' محفوظ: '+(adaptiveResume.result?'الفكرة والنتيجة محفوظين وما يبانوش.':'الفكرة واجدة للاستئناف.');return show}
function clearAdaptiveResume(){adaptiveResume=null;adaptiveResumeNotice='';adaptiveResumeNoticeKey='';syncResumeShortcut()}
function captureAdaptiveResume(idea){const text=String(idea||inp?.value.trim()||adaptiveIdea||'').trim();if(adaptiveMode==='general'&&adaptiveResumeValid()&&(!text||text===adaptiveResume.idea))return adaptiveResume;const intent=adaptiveMode!=='general'?adaptiveMode:adaptiveResult?.intent;if(!text||!ADAPTIVE_INTENTS[intent]){clearAdaptiveResume();return null}const result=adaptiveResult&&adaptiveResultMatches(adaptiveResult,text,intent,adaptiveResult.tone)?{...adaptiveResult}:null;adaptiveResume={idea:text,intent,tone:result?.tone||tone,result};adaptiveResumeNotice='';adaptiveResumeNoticeKey='';return adaptiveResume}
function resumeAdaptiveContext(){if(adaptiveMode!=='general'||!adaptiveResumeValid()){syncResumeShortcut();return false}const c={...adaptiveResume,result:adaptiveResume.result?{...adaptiveResume.result}:null};adaptiveResume=null;syncResumeShortcut();if(inp){inp.value=c.idea;delete inp.dataset.exampleMode;delete inp.dataset.exampleText}adaptiveResumeNotice='رجعت لسياق '+adaptiveIntentLabel(c.intent)+': الفكرة'+(c.result?' والنتيجة':'')+' كيما خلّيتهم.';adaptiveResumeNoticeKey=c.intent+'\n'+adaptiveNormalizeIdea(c.idea);setAdaptive(c.intent,c.idea);tone=c.tone||tone;window.__tone=tone;syncContextControls();if(c.result)setAdaptiveResult(c.result);renderAdaptiveSurface();document.dispatchEvent(new CustomEvent('madindz:resume-context',{detail:{...c,notice:adaptiveResumeNotice}}));const h=$('adaptiveSurface');if(h&&!h.hidden)h.scrollIntoView({behavior:'smooth',block:'nearest'});if(typeof syncComposer==='function')syncComposer();toast(adaptiveResumeNotice);inp?.focus({preventScroll:true});return true}
function invalidateAdaptiveResult(reason){
const host=$('adaptiveSurface'),had=!!adaptiveResult||host?.dataset.resultReady==='1';
adaptiveResult=null;MADINDZState.set({result:null},'result');
if(host)delete host.dataset.resultReady;
if(had)document.dispatchEvent(new CustomEvent('madindz:invalidate-result',{detail:{reason:reason||'draft-changed'}}));
return had;}
function setAdaptiveResult(result){
adaptiveResult=result?{...result}:null;
MADINDZState.set({result:adaptiveResult},'result');syncContextChip();return adaptiveResult;}
let fixedVoiceAudio=null,voiceRate=1.25
const VOICE_RATES=[.75,1,1.25,1.5];
function normVoiceRate(v){v=+v;return VOICE_RATES.includes(v)?v:1.25}
function voiceDurationLabel(){const s=Math.round(18.257/voiceRate);return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')}
function voiceDurationNote(){return voiceRate===1?'المدة الأصلية 0:18':'المدة الأصلية 0:18، عند '+voiceRate+'× حوالي '+voiceDurationLabel()}
function applyVoiceRate(a){if(!a)return;a.defaultPlaybackRate=voiceRate;a.playbackRate=voiceRate;['preservesPitch','mozPreservesPitch','webkitPreservesPitch'].forEach(k=>{if(k in a)a[k]=true})}
function syncVoiceRate(){document.querySelectorAll('[data-voice-rate]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.voiceRate===voiceRate)));document.querySelectorAll('[data-voice-duration-note]').forEach(e=>e.textContent=voiceDurationNote());const a=$('fixedVoiceSettings');if(a)a.setAttribute('aria-label','عينة صوت مصطفى المعتمدة، '+Math.round(18.257/voiceRate)+' ثانية بسرعة '+voiceRate);applyVoiceRate(a);applyVoiceRate(fixedVoiceAudio);syncContextControls()}
function setVoiceRate(v,save=true){voiceRate=normVoiceRate(v);syncVoiceRate();if(save)savePrefs()}
function bindVoiceRate(a){if(!a||a.dataset.voiceRateBound)return;a.dataset.voiceRateBound='1';['loadedmetadata','play'].forEach(ev=>a.addEventListener(ev,()=>applyVoiceRate(a)));a.addEventListener('ratechange',()=>{if(a.playbackRate!==voiceRate){if(VOICE_RATES.includes(a.playbackRate))setVoiceRate(a.playbackRate);else applyVoiceRate(a)}})}
function syncContextControls(){
document.querySelectorAll('[data-context-tone]').forEach(b=>
b.setAttribute('aria-pressed',String(b.dataset.contextTone===tone)));
document.querySelectorAll('[data-context-memory]').forEach(b=>{
b.setAttribute('aria-pressed',String(effectiveMemory()));
b.textContent=effectiveMemory()?'الذاكرة خدامة':'الذاكرة موقوفة';});
const playing=!!(fixedVoiceAudio&&!fixedVoiceAudio.paused);
document.querySelectorAll('[data-context-voice]').forEach(b=>{
b.setAttribute('aria-pressed',String(playing));
b.textContent=playing?'وقّف صوت مصطفى':'صوت مصطفى · '+voiceDurationLabel()+' · '+voiceRate+'×';});}
function setContextTone(next){
if(!['ودي','تسويقي','رسمي'].includes(next))return;
if((adaptiveMode==='health'||adaptiveMode==='legal')&&next==='تسويقي')next='ودي';
const prevTone=tone;tone=next;window.__tone=next;
document.querySelectorAll('.tones button').forEach(x=>
x.setAttribute('aria-pressed',String(x.dataset.tone===tone)));
if(typeof syncTone==='function')syncTone();
syncContextControls();savePrefs();
window.__madindzToneRegenerated=false;
document.dispatchEvent(new CustomEvent('madindz:tone',{detail:{tone,prevTone}}));
if(adaptiveResult&&prevTone!==tone&&!window.__madindzToneRegenerated){
invalidateAdaptiveResult('tone-changed');renderAdaptiveSurface();}}
function toggleFixedVoice(){
if(!fixedVoiceAudio){fixedVoiceAudio=new Audio('voice-madindz.mp3');
fixedVoiceAudio.preload='none';
fixedVoiceAudio.addEventListener('ended',syncContextControls);
fixedVoiceAudio.addEventListener('pause',syncContextControls);
fixedVoiceAudio.addEventListener('play',syncContextControls);bindVoiceRate(fixedVoiceAudio);}
applyVoiceRate(fixedVoiceAudio);
if(fixedVoiceAudio.paused)fixedVoiceAudio.play().catch(()=>toast('الصوت ما بداش درك — عاود.'));
else fixedVoiceAudio.pause();
setTimeout(syncContextControls,0);}
function toggleContextMemory(){
if(memoryConsent()==null){consentAsked=false;consentPrompt();return}
if(memoryConsent()!=='yes'){toast('الذاكرة موقوفة باختيارك — بدّلها من الإعدادات إذا حبيت.');return}
memoryOn=!memoryOn;$('swMemory').setAttribute('aria-checked',String(memoryOn));
savePrefs();syncContextControls();
toast(memoryOn?'الذاكرة خدامة: نص برك، وبموافقتك.':'الذاكرة موقوفة — ما يتحفظ والو.');}
function contextBarHtml(){
return '<div class="contextBar" aria-label="تحكم في بلاصتو">'+
'<span class="contextGroup" role="group" aria-label="نبرة الرد">'+
['ودي','تسويقي','رسمي'].map(x=>'<button type="button" data-context-tone="'+x+'" aria-pressed="'+String(x===tone)+'">'+x+'</button>').join('')+'</span>'+
'<button type="button" data-context-voice aria-pressed="false" title="عينة مصطفى الثابتة، ما تقراش النص">صوت مصطفى · '+voiceDurationLabel()+' · '+voiceRate+'×</button>'+
'<button type="button" data-context-memory aria-pressed="'+String(effectiveMemory())+'">'+(effectiveMemory()?'الذاكرة خدامة':'الذاكرة موقوفة')+'</button></div>';}
function bindContextControls(root=document){
root.querySelectorAll('[data-context-tone]').forEach(b=>{if(!b.dataset.bound){b.dataset.bound='1';b.onclick=()=>setContextTone(b.dataset.contextTone)}});
root.querySelectorAll('[data-context-voice]').forEach(b=>{if(!b.dataset.bound){b.dataset.bound='1';b.onclick=toggleFixedVoice}});
root.querySelectorAll('[data-context-memory]').forEach(b=>{if(!b.dataset.bound){b.dataset.bound='1';b.onclick=toggleContextMemory}});
syncContextControls();}
function renderContextBar(host){
if(!host||host.querySelector('.contextBar'))return;
const d=document.createElement('div');d.innerHTML=contextBarHtml();
host.appendChild(d.firstElementChild);bindContextControls(host);}
function adaptiveCleanSubject(idea,mode){
let s=String(idea||'').replace(/\s+/g,' ').trim()
.replace(/^(?:نحب نكتب|حاب نكتب|نحب نفهم|حاب نفهم|نفهم|أفهم|افهم|نحب|حاب|عاونني|ساعدني|اكتبلي|اكتب لي|اكتب|جهّزلي|جهزلي|جهّز|جهز|حضّرلي|حضرلي|حضّر|حضر|ديرلي|اعمللي|اصنعلي|اشرحلي|اشرح لي)\s*/i,'')
.replace(/^(?:في|على|عن)\s+/,'').replace(/[؟?]+$/,'').trim();
if(mode==='writing'){const purpose=s.match(/(?:الموضوع|بموضوع|موضوعها|موضوعه|موضوع|بخصوص|لأجل|من أجل|حول|قصد|بغرض)\s*[:：]?\s*(.+)$/)||
s.match(/(?:لطلب|بطلب|لاستخراج|لتجديد)\s+(.+)$/)||
s.match(/(?:رسالة رسمية|خطاب رسمي)\s+(?:على|عن|لـ)\s*(.+)$/)||
s.match(/\sل(?=شهادة|تصريح|رخصة|وثيقة)(.+)$/)||
s.match(/(?:رسالة رسمية|خطاب رسمي|طلب رسمي)\s+(شهادة\s+.+|طلب\s+.+|تصريح\s+.+|رخصة\s+.+)$/);
const clean=purpose?purpose[1].replace(/^(?:للإدارة|لإدارة|للبلدية)\s+/,'').replace(/\s+(?:(?:إلى|الى|لدى)\s+(?:الإدارة|البلدية|المديرية|الجامعة|المدرسة|المسؤول)|للإدارة|لإدارة|للبلدية|للمديرية|للجامعة|للمدرسة)$/,'').replace(/[،,؛.]+$/,'').trim():'';
s=clean&&!/^(?:الإدارة|البلدية|المسؤول)$/.test(clean)?clean:'طلبك';}
return s.slice(0,90)||'طلبك';}
function adaptiveLocalResult(idea,mode,toneName){
const raw=String(idea||'').trim(),subject=adaptiveCleanSubject(raw,mode);
const head='نتيجة محلية واجدة — ما تبعث والو.\n\n';
if(mode==='support')return head+'فحص آمن خطوة بخطوة:\n1) اشحن الهاتف بشاحن وكابل معروفين 20 دقيقة، وشوف إذا السخونية ولا الانتفاخ باينين؛ إذا كاين انتفاخ ولا ريحة، وقّف الشحن وراجع مختص.\n2) عاود تشغيل الهاتف مرة وحدة، ولاحظ إذا المشكل يرجع مع تطبيق معين.\n3) شوف مساحة التخزين وصحّة البطارية من الإعدادات، واحذف غير الملفات اللي تعرفها.\n4) إذا بدا المشكل بعد تحديث، حدّث التطبيقات، وخلي تحديث النظام الرسمي يكمل وهو في الشحن والواي فاي.\n5) ما تديرش إعادة ضبط المصنع قبل نسخة احتياطية؛ إذا يطفى وهو في الشحن ولا ما يشعلش، راجع صيانة موثوقة.';
if(mode==='health')return head+'معلومة عامة برك، ماشي تشخيص ولا علاج.\n• ارتاح، اشرب الماء بانتظام، وراقب الحرارة والأعراض بلا ما تخلط أدوية.\n• ما تاخذش دواء جديد ولا جرعة من عندك، خاصة مع الحمل، الأمراض المزمنة، ولا أدوية أخرى.\n• راجع طبيب إذا الألم قوي، الحمى تبقى ولا ترجع، ولا الأعراض تزيد بعد 24–48 ساعة.\n• طوارئ فورًا مع صعوبة تنفس، ألم صدر، إغماء، ضعف مفاجئ، نزيف، ولا ألم شديد ما يتحملش.';
if(mode==='organize')return head+'خطة نهار بسيطة:\n• الصباح: أهم مهمة وحدة، ماء وفطور، و25 دقيقة تركيز.\n• الظهر: مهمة ثانية، راحة قصيرة، ومراجعة واش بقى.\n• العشية: قضيان ولا دار ولا عائلة، بلا ما تعمر كل دقيقة.\n• الليل: حضّر غدوة في 10 دقائق، نقص الشاشة، ونوم في وقت ثابت.\nخلي بين كل كتلة وكتلة فراغ صغير؛ الخطة اللي تتنفس هي اللي تكمل.';
if(mode==='home')return head+'خطة بيت وعائلة بسيطة:\n• اكتب القضيان والحاجات في قائمة وحدة، ورتبها حسب الأهمية.\n• قسم خدمة الدار على دفعات قصيرة، وخلي وقت راحة بيناتهم.\n• حضّر واش يخص العائلة من قبل، بلا ما تعمر النهار كامل.\n• في الليل راجع القائمة وخلّي غير واش بقى لغدوة.';
if(mode==='writing'){const topic=subject&&subject!=='طلبك'?subject:'[اكتب موضوع الطلب هنا]';const goal=topic.startsWith('[')?'[اكتب الهدف في جملة واضحة]':/^(?:شهادة|تصريح|رخصة|وثيقة)/.test(topic)?'الحصول على الوثيقة المذكورة أعلاه':'النظر في الموضوع المذكور أعلاه';
return head+'[المدينة]، في [التاريخ]\n\nإلى السيد/ة [الجهة أو المسؤول]\nالموضوع: '+topic+'\n\nتحية طيبة وبعد،\nأتقدم إليكم بهذا الطلب قصد '+goal+'. أرجو منكم دراسة طلبي وإفادتي بالإجراء المناسب، وأبقى رهن إشارتكم لتقديم أي وثيقة أو معلومة إضافية.\n\nوتفضلوا بقبول فائق الاحترام والتقدير.\nالاسم: [اسمك]\nالهاتف: [رقمك]\nالإمضاء:';}
if(mode==='merchant'){const price=(raw.match(/(\d[\d\s.,]*)\s*(دج|دينار)/i)||[])[0]||'';
const place=['الجزائر العاصمة','وهران','قسنطينة','سطيف','عنابة','البليدة','تلمسان','ورقلة','بجاية','مستغانم'].find(x=>raw.includes(x))||'';
const delivery=/توصيل[^،,.]*داخل الولاية/.test(raw)?'التوصيل داخل الولاية.':/توصيل/.test(raw)?'التوصيل حسب الاتفاق.':'';
const product=subject.replace(/^(?:عندي|للبيع|نبيع)\s*/,'').replace(price,'').replace(place,'').replace(/قرعة\s+لتر/,'').replace(/التوصيل.*$/,'').replace(/[،,:؛.-]+/g,' ').replace(/\s+/g,' ').trim()||'منتجنا الجديد';
const unit=/قرعة\s+لتر/.test(raw)?' — قرعة لتر':'';
return head+'أهلاً بيكم: '+product+unit+(place?' من '+place:'')+'.'+(price?'\nالسعر: '+price.replace(/\s+/g,' ')+'.':'')+(delivery?'\n'+delivery:'')+'\nراجع النص والثمن قبل النشر؛ ما خرج والو.';}
if(mode==='study')return head+'خطة دراسة لـ«'+subject+'»:\n1) اكتب واش فهمت في 3 سطور بلا ما تشوف الدرس.\n2) قسم الدرس لأجزاء صغيرة، وكل جزء مثال واحد.\n3) حل تمرين قصير، وصحح الغلطة بسببها ماشي بالجواب برك.\n4) عاود بعد ساعة، ومن بعد غدوة، في 10 دقائق.\nإذا بقات نقطة غامضة، اكتبها وحدها ونفككوها هنا.';
if(mode==='media')return head+'موجز تصميم محلي لـ«'+subject+'»:\n• المقاس: 4:5 للبوست ولا 9:16 للريلز.\n• العنوان: جملة قصيرة وحدة، بلا نسخ الطلب كامل.\n• المشاهد: افتتاح واضح، تفاصيل، وخاتمة فيها فعل واحد.\n• الصوت: صامت ولا صوت مصطفى الثابت، بلا ادعاء فيديو مولّد.\nاختار صورك في Studio؛ ما تولد حتى صورة ولا فيديو بعد، هذي خطة برك.';
if(mode==='admin')return head+'ملف منظم لـ«'+subject+'»:\n1) الهدف في جملة.\n2) الوثائق: الهوية، الطلب، وأي إثبات مطلوب.\n3) نسخة أصلية ونسخة احتياطية.\n4) تاريخ الإيداع، رقم الملف، واسم الجهة.\n5) متابعة بعد أجل واضح، بلا إرسال حتى تراجع كلش.';
if(mode==='legal')return head+'توضيح عام برك، ماشي استشارة ملزمة:\n1) اجمع العقد ولا القرار والتواريخ في ملف واحد.\n2) اكتب الوقائع بترتيب زمني، بلا استنتاجات.\n3) شوف الآجال المكتوبة في الوثيقة، خاطر فوات الأجل يقدر يبدل الخيارات.\n4) قبل الإمضاء ولا الإرسال، راجع محامي ولا جهة مختصة بالوثائق الأصلية.';
if(mode==='travel')return head+'خطة سفر خفيفة لـ«'+subject+'»:\n• الطريق والوقت التقريبي، مع بديل إذا تعطلت وسيلة.\n• وثائق، شحن، ماء، ومبلغ احتياطي.\n• 3 محطات برك في النهار باش ما توليش الرحلة سباق.\n• ما كان حتى حجز مربوط هنا؛ أكد الأسعار والمواعيد من المصدر الرسمي قبل ما تروح.';
if(mode==='farm')return head+'خطوات عملية لـ«'+subject+'»:\n1) شوف التربة والرطوبة قبل السقي ولا التسميد.\n2) بدا بمساحة صغيرة وقارن النتيجة.\n3) سجل التاريخ، الكمية، والطقس.\n4) راجع مختص محلي قبل مبيد ولا علاج، والتزم بتعليمات الملصق والسلامة.';
return head+'نتيجة أولى لـ«'+subject+'»:\n1) الهدف في جملة وحدة.\n2) أصغر خطوة تقدر تديرها درك.\n3) واش تحتاج، وواش تقدر تأجلو.\n4) مراجعة قصيرة قبل أي إرسال ولا نشر.';}
async function startAdaptivePipeline(btn,ideaOverride){
const idea=String(ideaOverride||inp.value.trim()||adaptiveIdea||'').trim();
const host=$('adaptiveSurface');
if(!idea){inp.focus();toast('اكتب السلعة أولاً، ومن بعد جهّز النتيجة.');return null}
if(btn){btn.disabled=true;btn.setAttribute('aria-busy','true');btn.textContent='نجهّز النتيجة…';}
if(host){host.hidden=false;host.setAttribute('aria-busy','true');
const status=host.querySelector('[data-pipeline-status]');
if(status)status.textContent='نجهّز النتيجة على جهازك…';}
try{
const out=window.MADINDZPipeline?.start
?await window.MADINDZPipeline.start({idea,files:pendingFiles,force:true}):null;
if(out||host?.dataset.resultReady==='1')return out;
throw new Error('pipeline-unavailable');
}catch(e){
const mode=adaptiveDetect(idea,pendingFiles)==='media'?'media':'merchant';
setAdaptive(mode,idea);
const text=adaptiveLocalResult(idea,mode==='media'?'merchant':mode,tone);
const fingerprint=adaptiveFingerprint(idea,mode,tone,pendingFiles);
setAdaptiveResult({idea,intent:mode,tone,fingerprint,localText:text});
MADINDZState.saveDraft({idea,text:idea,surface:mode,intent:mode,tone,fingerprint,caption:text,resultText:text,hashtags:'',price:''});
if(host){host.hidden=false;host.dataset.resultReady='1';
host.innerHTML='<article class="adaptiveCard adaptiveResult" data-result-intent="'+mode+'" data-fingerprint="'+fingerprint+'">'+
'<div class="adaptiveTop"><b>تجارة حية — النتيجة واجدة</b><span class="contextChip" data-context-chip data-result-intent="'+mode+'">تجارة</span><span class="localBadge">معالجة محلية على جهازك</span></div>'+
'<p class="adaptiveIdea" data-pipeline-status>النتيجة واجدة هنا — ما خرج والو.</p>'+
'<label class="adaptiveLocalLabel">النتيجة المحلية<textarea class="adaptiveLocalResult" data-local-result rows="8">'+adaptiveEsc(text)+'</textarea></label>'+
'<div class="adaptiveActions"><button type="button" class="adaptivePrimary" data-local-copy>انسخ النتيجة</button>'+
'<button type="button" data-adaptive-pipeline>عاود التجهيز</button></div>'+contextBarHtml()+'</article>';
bindContextControls(host);syncContextChip();
const copy=host.querySelector('[data-local-copy]');
if(copy)copy.onclick=()=>copyText(host.querySelector('[data-local-result]').value);
host.scrollIntoView({behavior:'smooth',block:'nearest'});}
return{idea,intent:mode,tone,fingerprint,localText:text,fallback:true};
}finally{if(host)host.removeAttribute('aria-busy');
if(btn&&document.contains(btn)){btn.disabled=false;btn.removeAttribute('aria-busy');btn.textContent='جهّز النتيجة';}}}
function syncGeneralShortcuts(){if(adaptiveMode!=='general')return;['hero','chips','moreIdeas'].forEach(id=>{const e=$(id);if(e)e.style.display=''});const c=$('chips');if(c){c.hidden=false;c.removeAttribute('inert');c.querySelectorAll('button').forEach(b=>{b.disabled=false;b.hidden=false;b.removeAttribute('aria-hidden')})}}
function renderAdaptiveSurface(){
const host=$('adaptiveSurface');if(!host)return;
if(adaptiveMode==='general'){host.hidden=true;host.innerHTML='';delete host.dataset.resultReady;delete host.dataset.fingerprint;syncGeneralShortcuts();syncContextChip();syncResumeShortcut();MADINDZState.showDraftBar?.();return}
const noticeHtml=adaptiveResumeNotice&&adaptiveResumeNoticeKey===adaptiveMode+'\n'+adaptiveNormalizeIdea(adaptiveIdea)?'<p class="adaptiveIdea" data-resume-notice>'+adaptiveEsc(adaptiveResumeNotice)+'</p>':'';
if(adaptiveResult?.localText&&adaptiveResultMatches(adaptiveResult,adaptiveIdea,adaptiveMode,tone)){
if(!noticeHtml&&host.dataset.resultReady==='1'&&host.dataset.fingerprint===adaptiveResult.fingerprint&&host.querySelector('[data-local-result]')){host.hidden=false;syncContextChip();syncResumeShortcut();return}
const mode=adaptiveResult.intent,title=(ADAPTIVE_INTENTS[mode]?.title||'عام')+' — النتيجة واجدة';
host.hidden=false;host.dataset.resultReady='1';host.dataset.fingerprint=adaptiveResult.fingerprint;
host.innerHTML='<article class="adaptiveCard adaptiveResult" data-result-intent="'+mode+'" data-fingerprint="'+adaptiveResult.fingerprint+'">'+
'<div class="adaptiveTop"><b>'+title+'</b><span class="contextChip" data-context-chip data-result-intent="'+mode+'">'+adaptiveIntentLabel(mode)+'</span><span class="localBadge">معالجة محلية على جهازك</span><button type="button" class="adaptiveReset" data-adaptive-reset>رجوع عام</button></div>'+
noticeHtml+'<label class="adaptiveLocalLabel">النتيجة المحلية<textarea class="adaptiveLocalResult" data-local-result rows="9">'+adaptiveEsc(adaptiveResult.localText)+'</textarea></label>'+
'<div class="adaptiveActions"><button type="button" class="adaptivePrimary" data-local-copy>انسخ النتيجة</button></div>'+contextBarHtml()+'</article>';
bindContextControls(host);syncContextChip();
host.querySelector('[data-adaptive-reset]').onclick=()=>returnGeneral();
const out=host.querySelector('[data-local-result]');
out.addEventListener('input',()=>{adaptiveResult.localText=out.value;
MADINDZState.saveDraft({idea:adaptiveResult.idea,text:adaptiveResult.idea,surface:mode,intent:mode,tone:adaptiveResult.tone,fingerprint:adaptiveResult.fingerprint,caption:out.value,resultText:out.value});});
host.querySelector('[data-local-copy]').onclick=()=>copyText(out.value);return}
if(host.dataset.resultReady==='1'){
if(adaptiveResultMatches(adaptiveResult,adaptiveIdea,adaptiveMode,tone)){host.hidden=false;syncContextChip();syncResumeShortcut();return}
invalidateAdaptiveResult('result-mismatch');delete host.dataset.fingerprint;}
if(adaptiveMode==='general'){host.hidden=true;host.innerHTML='';return}
host.hidden=false;
const intent=ADAPTIVE_INTENTS[adaptiveMode];
if(adaptiveMode==='merchant'){
host.innerHTML='<article class="adaptiveCard merchantCard"><div class="adaptiveTop"><b>تجارة حية</b><span class="contextChip" data-context-chip data-intent="merchant">تجارة حية</span><button type="button" class="adaptiveReset" data-adaptive-reset>رجوع عام</button></div>'+
noticeHtml+'<p class="adaptiveIdea">'+adaptiveEsc(adaptiveIdea?adaptiveCleanSubject(adaptiveIdea,'merchant'):'ارمِ صورة السلعة ولا اكتبها، والنتيجة تتجهز هنا.')+'</p><p class="adaptiveIdea" data-pipeline-status role="status"></p>'+
'<div class="adaptiveActions"><button type="button" class="adaptivePrimary" data-adaptive-pipeline>جهّز النتيجة</button></div>'+contextBarHtml()+'</article>';
}else if(adaptiveMode==='developer'){
const owner=!!($('bridgeCard')&&!$('bridgeCard').hidden);
const state=owner?($('bridgeState')?.textContent||'غير مربوط'):'للمالك فقط · غير مربوط';
host.innerHTML='<article class="adaptiveCard developerCard"><div class="adaptiveTop"><b>Command Center</b><span class="contextChip" data-context-chip data-intent="developer">Command Center</span><button type="button" class="adaptiveReset" data-adaptive-reset>رجوع عام</button></div>'+
noticeHtml+'<p class="adaptiveIdea">'+adaptiveEsc(adaptiveIdea||'اكتب المهمة التقنية، ونمشيو بخطة آمنة.')+'</p>'+
'<div class="commandGrid"><span>الجسر<b>'+adaptiveEsc(state)+'</b></span><span>الصلاحية<b>'+(owner?'مالك':'بلا صلاحية تنفيذ')+'</b></span><span>التنفيذ<b>بموافقة كل فعل</b></span></div>'+
'<ol class="adaptiveLog" id="adaptiveLog">'+adaptiveLog.map(x=>'<li>'+adaptiveEsc(x)+'</li>').join('')+'</ol>'+
'<div class="adaptiveActions"><button type="button" class="adaptivePrimary" data-adaptive-plan>راجع الخطة</button></div>'+contextBarHtml()+'</article>';
}else if(intent){
host.innerHTML='<article class="adaptiveCard intentCard" data-intent="'+adaptiveMode+'"><div class="adaptiveTop"><b>'+intent.title+'</b><span class="contextChip" data-context-chip data-intent="'+adaptiveMode+'">'+adaptiveIntentLabel(adaptiveMode)+'</span><span class="localBadge">'+intent.truth+'</span><button type="button" class="adaptiveReset" data-adaptive-reset>رجوع عام</button></div>'+
noticeHtml+'<p class="adaptiveIdea">'+adaptiveEsc(adaptiveIdea?adaptiveCleanSubject(adaptiveIdea,adaptiveMode):intent.sub)+'</p>'+
'<label class="adaptiveLocalLabel">النتيجة المحلية<textarea class="adaptiveLocalResult" data-local-result rows="9" hidden readonly></textarea></label>'+
'<div class="adaptiveActions"><button type="button" class="adaptivePrimary" data-adaptive-continue>أكمل هنا</button><button type="button" data-local-copy hidden>انسخ النتيجة</button></div>'+contextBarHtml()+'</article>';
}
bindContextControls(host);
host.querySelector('[data-adaptive-reset]').onclick=()=>returnGeneral();
const cont=host.querySelector('[data-adaptive-continue]');
if(cont)cont.onclick=()=>{const idea=(inp.value.trim()||adaptiveIdea||'').trim();
if(!idea){inp.focus();return}const mode=adaptiveDetect(idea,pendingFiles);
if(mode!==adaptiveMode){setAdaptive(mode,idea);host.querySelector('[data-adaptive-continue]')?.click();return}
const out=host.querySelector('[data-local-result]'),copy=host.querySelector('[data-local-copy]');
if(out){out.value=adaptiveLocalResult(idea,adaptiveMode,tone);out.hidden=false;out.removeAttribute('readonly');
out.dataset.fingerprint=adaptiveFingerprint(idea,adaptiveMode,tone,pendingFiles);
setAdaptiveResult({idea,intent:adaptiveMode,tone,fingerprint:out.dataset.fingerprint,localText:out.value});
MADINDZState.saveDraft({idea,text:idea,surface:adaptiveMode,intent:adaptiveMode,tone,fingerprint:out.dataset.fingerprint,caption:out.value,resultText:out.value});
out.oninput=()=>{if(adaptiveResult)adaptiveResult.localText=out.value;
MADINDZState.saveDraft({idea,text:idea,surface:adaptiveMode,intent:adaptiveMode,tone,fingerprint:out.dataset.fingerprint,caption:out.value,resultText:out.value});};
out.scrollIntoView({behavior:'smooth',block:'nearest'});}
if(copy){copy.hidden=false;copy.onclick=()=>copyText(out.value)}};
syncContextChip();
const plan=host.querySelector('[data-adaptive-plan]');
if(plan)plan.onclick=()=>{
const owner=!!($('bridgeCard')&&!$('bridgeCard').hidden);
if(!owner){adaptiveLogAdd('مرفوض: الجسر للمالك فقط، ما تنفذ والو.');return}
if($('bridgeText'))$('bridgeText').value=adaptiveIdea||inp.value.trim();
openSheet('sheetSettings');selectSettingsTab('settingsBridge');
adaptiveLogAdd('الخطة تتراجع في الجسر، والتنفيذ يبقى بموافقة كل فعل.');};}
function restoreAdaptiveResult(rec){
const idea=String(rec?.text||rec?.idea||'').trim(),mode=rec?.intent||rec?.surface||'general';
const toneName=rec?.tone||tone,text=rec?.resultText||rec?.caption||'';
if(!idea||!text||!(mode==='general'||ADAPTIVE_INTENTS[mode]))return false;
const fingerprint=adaptiveFingerprint(idea,mode,toneName);
if(!rec.fingerprint||rec.fingerprint!==fingerprint)return false;
tone=toneName;window.__tone=tone;
if(inp&&(!inp.value.trim()||inp.value.trim()===idea)){inp.value=idea;inp.dataset.fromDraft='1';window.MADINDZSyncComposer&&window.MADINDZSyncComposer()}
setAdaptive(mode,idea);tone=toneName;window.__tone=tone;syncContextControls();
setAdaptiveResult({idea,intent:mode,tone:toneName,fingerprint,localText:text});
renderAdaptiveSurface();return true}
function setAdaptive(mode,idea){
const prevMode=adaptiveMode;
const nextMode=ADAPTIVE_INTENTS[mode]?mode:'general';
const nextIdea=idea!==undefined?String(idea||'').trim():adaptiveIdea;
if(nextMode!==prevMode){const forced=adaptiveToneFor(nextIdea,nextMode);
const nextTone=forced||(nextMode==='admin'?'رسمي':null);
if(nextTone&&nextTone!==tone){tone=nextTone;window.__tone=tone;syncContextControls();}}
if(adaptiveResumeNoticeKey&&adaptiveResumeNoticeKey!==nextMode+'\n'+adaptiveNormalizeIdea(nextIdea)){adaptiveResumeNotice='';adaptiveResumeNoticeKey='';}
if(adaptiveResume&&!((nextMode==='general'&&(!nextIdea||nextIdea===adaptiveResume.idea))||(nextMode===adaptiveResume.intent&&nextIdea===adaptiveResume.idea)))clearAdaptiveResume();
const keepResume=nextMode==='general'&&!!adaptiveResume?.result&&adaptiveResume.result.fingerprint===adaptiveResult?.fingerprint&&(!nextIdea||nextIdea===adaptiveResume.idea);
if(adaptiveResult&&!keepResume&&!adaptiveResultMatches(adaptiveResult,nextIdea,nextMode,tone))
invalidateAdaptiveResult(nextMode!==adaptiveResult.intent?'intent-changed':'draft-changed');
adaptiveMode=nextMode;adaptiveIdea=nextIdea;
MADINDZState.set({ui:{surface:adaptiveMode},idea:adaptiveIdea},'ui');
document.body.dataset.adaptive=adaptiveMode;
tech=adaptiveMode==='developer';
const normal=$('mNormal'),techBtn=$('mTech');
if(normal)normal.setAttribute('aria-pressed',String(!tech));
if(techBtn)techBtn.setAttribute('aria-pressed',String(tech));
const title=$('heroTitle'),sub=$('heroSub'),trust=$('heroTrust');
const intent=ADAPTIVE_INTENTS[adaptiveMode];
if(title)title.textContent=intent?intent.hero:'واش حاب تدير؟';
if(sub)sub.textContent=intent?intent.sub:'اكتب بكلامك، النتيجة هنا.';
if(trust)trust.textContent=intent?intent.truth:'النتيجة هنا · النشر بموافقتك';
inp.placeholder=intent?intent.ph:'اكتب طلبك هنا…';
document.querySelectorAll('[data-category]').forEach(b=>b.setAttribute('aria-pressed',String(adaptiveMode!=='general'&&b.dataset.category===adaptiveMode)));
syncContextChip();renderAdaptiveSurface();syncGeneralShortcuts();syncResumeShortcut();
const host=$('adaptiveSurface');
if(host&&!host.hidden&&mode!==prevMode)requestAnimationFrame(()=>host.scrollIntoView({behavior:'smooth',block:'nearest'}));}
function returnGeneral(){
const idea=(inp?.value.trim()||adaptiveIdea||'').trim();
const exampleMode=inp?.dataset.exampleMode;
const isExample=!!idea&&(inp?.dataset.exampleText===idea||
ADAPTIVE_EXAMPLES[adaptiveMode]===idea||ADAPTIVE_EXAMPLES[exampleMode]===idea);
if(isExample){clearAdaptiveResume();invalidateAdaptiveResult('example-general');MADINDZState.clearDraft();}
else captureAdaptiveResume(idea);
if(inp){inp.value='';['fromDraft','exampleMode','exampleText'].forEach(k=>delete inp.dataset[k]);}
setAdaptive('general','');syncResumeShortcut();
syncComposer?.();inp?.focus();return isExample}
window.MADINDZAdaptive={detect:adaptiveDetect,isPipeline:adaptiveIsPipeline,toneFor:adaptiveToneFor,localResult:adaptiveLocalResult,cleanSubject:adaptiveCleanSubject,set:setAdaptive,intents:ADAPTIVE_INTENTS,fingerprint:adaptiveFingerprint,resultMatches:adaptiveResultMatches,intentLabel:adaptiveIntentLabel,setResult:setAdaptiveResult,restoreResult:restoreAdaptiveResult,returnGeneral,examples:ADAPTIVE_EXAMPLES,invalidateResult:invalidateAdaptiveResult,syncContextChip,get mode(){return adaptiveMode},get idea(){return adaptiveIdea},get result(){return adaptiveResult},get resume(){return adaptiveResume},resumeContext:resumeAdaptiveContext,syncResumeShortcut,clearResume:clearAdaptiveResume,log:adaptiveLogAdd,contextBarHtml,bindContextControls,setTone:setContextTone,toggleVoice:toggleFixedVoice,toggleMemory:toggleContextMemory,syncContextControls};
document.addEventListener('click',e=>{
const btn=e.target.closest?.('[data-adaptive-pipeline]');
if(btn&&!btn.disabled)startAdaptivePipeline(btn);});
document.addEventListener('madindz:draft-cleared',()=>{clearAdaptiveResume();
if(adaptiveResult)invalidateAdaptiveResult('draft-cleared');renderAdaptiveSurface();});
async function deleteDraftEverywhere(){
if(!window.confirm('تمسح المسودة والنتيجة وحقل الإدخال معًا؟'))return false;
await MADINDZState.clearDraft();clearAdaptiveResume();
invalidateAdaptiveResult('draft-cleared');
if(inp){inp.value='';delete inp.dataset.fromDraft;delete inp.dataset.exampleMode;delete inp.dataset.exampleText;}
setAdaptive('general','');
const host=$('adaptiveSurface');if(host){host.hidden=true;host.innerHTML='';delete host.dataset.resultReady;delete host.dataset.fingerprint;}
if(typeof syncComposer==='function')syncComposer();
toast('تمسحت المسودة والنتيجة — ما بقى حتى نص سلعة.');
inp?.focus();return true}
window.MADINDZDeleteDraft=deleteDraftEverywhere;
inp.addEventListener('input',()=>{
const text=inp.value.trim();
if(inp.dataset.exampleText&&text!==inp.dataset.exampleText){delete inp.dataset.exampleMode;delete inp.dataset.exampleText;}
const mode=text?adaptiveDetect(text,pendingFiles):'general';
const forcedTone=text?adaptiveToneFor(text,mode):null;
if(forcedTone&&forcedTone!==tone)setContextTone(forcedTone);
setAdaptive(mode,text);});
function consentPrompt(){
if(consentAsked||memoryConsent())return;consentAsked=true;
const d=add('bot consent','','نحفظ نص خدمتك باش نتفكرك؟ نص برك، وتمسحو وقت ما تحب.');
setActs(d,[['إيه',true,()=>{
try{localStorage.setItem(CONSENT_KEY,'yes')}catch(e){}
memoryOn=true;$('swMemory').setAttribute('aria-checked','true');savePrefs();
setActs(d,[]);setMsgText(d._txt,'تمام، الذاكرة خدامة.',true);}],['لا',false,()=>{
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
async function renderStudioCard(host,q){
try{
const subject=(typeof window.MADINDZStudioSubject==='function')
?window.MADINDZStudioSubject(q,''):(adaptiveCleanSubject(q,'media')||'خدمتك');
const blob=await window.MADINDZOneClick.generatePoster(subject,{caption:subject,product:subject});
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
const subject=(typeof window.MADINDZStudioSubject==='function')
?window.MADINDZStudioSubject(q.replace(/موقع|صفحة هبوط|نموذج موقع|html/gi,' '),'')
:adaptiveCleanSubject(q,'media');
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
lastIdea=q;setAdaptive(adaptiveDetect(q,files),q);
$('hero').style.display='none';$('chips').style.display='none';$('moreIdeas').style.display='none';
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
const [att,tsToken]=await Promise.all([readAttachments(files),takeTurnstile()]);
if(abortCtl&&abortCtl.signal.aborted)throw new DOMException('Aborted','AbortError');
const history=conversation.slice(-6).map(m=>({role:m.role,content:m.content.slice(0,1200)}));
const last=history[history.length-1];
last.content=((autoImprove?'[حسّن الفكرة قبل الرد، النبرة: '+tone+']\n':'[النبرة: '+tone+']\n')
+q+att.extra).slice(0,8000);
let res=null;
for(let attempt=0;attempt<2;attempt++){
const tok=attempt===0?tsToken:await turnstileToken();
if(abortCtl&&abortCtl.signal.aborted)throw new DOMException('Aborted','AbortError');
if(!tok){if(attempt===0)continue;throw new Error('http 403 turnstile');}
res=await fetch('/api/chat',{method:'POST',headers:{'content-type':'application/json'},signal:abortCtl.signal,body:JSON.stringify({skill:'chat',persona:tech?'tech':'general',messages:history,memory:effectiveMemory(),memoryConsent:memoryConsent()==='yes',deviceId,workspace:'general',localMemory:[],turnstile:tok,hp:($('hp')||{}).value||'',image:att.image,inputMode})});
if(res.ok)break;
let code='';try{code=(await res.json()).error||''}catch(e){}
if(!(res.status===403&&code==='turnstile'&&attempt===0))
throw new Error('http '+res.status+' '+code);
}
if((res.headers.get('content-type')||'').includes('text/event-stream')&&res.body){
const reader=res.body.getReader(),dec=new TextDecoder();let buf='';
setMsgText(wait._txt,'',true);
const feed=line=>{if(!line.startsWith('data:'))return;
const data=line.slice(5).trim();if(!data||data==='[DONE]')return;
try{const j=JSON.parse(data);
const piece=j.response||(j.choices&&j.choices[0]&&
((j.choices[0].delta||{}).content||(j.choices[0].message||{}).content))||'';
if(piece){answer+=piece;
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
setActs(wait,botActs(()=>answer,q));renderContextBar(wait);
if(wantVideo)renderVideoCard(wait,q);
if(wantImage)renderStudioCard(wait,q);
if(wantSite)renderSiteCard(wait,q);
consentPrompt();
}catch(e){
stopped=e&&e.name==='AbortError';
if(stopped){
setMsgText(wait._txt,(answer?answer+'\n':'')+'⏹ توقف الرد بطلبك.',true);
if(answer){conversation.push({role:'assistant',content:answer});persistChat();
setActs(wait,botActs(()=>answer,q));renderContextBar(wait);}
else setActs(wait,[['عاود',true,()=>{wait.remove();ask(q,{addUser:false,files,inputMode})}]]);
}else{
const msg=String(e&&e.message||e);
wait.classList.add('err');
setMsgText(wait._txt,msg.includes('429')?'وصلنا بزاف طلبات في وقت قصير. فكرتك محفوظة هنا، استنى شوية وعاود.'
:msg.includes('turnstile-not-configured')?'التحقق ما تفعّلش درك. فكرتك محفوظة.'
:msg.includes('403')?'ما كملش التحقق. فكرتك محفوظة.'
:'ما وصلناش للذكاء درك (اتصال ولا خادم). عاود، ولا جرّب مثال محلي موسوم.',true);
setActs(wait,[['عاود المحاولة',true,()=>{resetTurnstile();wait.remove();ask(q,{addUser:false,files,inputMode})}],['مثال محلي',false,()=>{wait.classList.remove('err');
wait.querySelector('.tag').textContent='MADINDZ · مثال محلي';
setMsgText(wait._txt,improve(q),true);
setActs(wait,botActs(()=>improve(q),q));renderContextBar(wait);}]]);
}
}finally{clearTimeout(timer);cancelTurnstileWait();busy=false;abortCtl=null;
document.body.classList.remove('speaking');
$('send').hidden=false;$('stop').hidden=true;syncComposer();
const next=sendQueue.shift();if(next)setTimeout(()=>ask(next.q,{files:next.files,inputMode:next.inputMode}),0);}
}
function send(q,opts){
window.__madindzSendTried=true;MADINDZState.applyTruthDom();
q=(q||inp.value).trim();
if(!q&&!pendingFiles.length){toast('اكتب حاجة ولا ارفع ملف قبل ما تبعث.');inp.focus();return}
const files=pendingFiles;pendingFiles=[];renderPending();
inp.value='';document.body.classList.remove('typing');syncComposer();
MADINDZState.clearDraft();
if(busy){sendQueue.push({q,files,inputMode:opts&&opts.inputMode});
toast('⏳ رسالتك في قائمة الانتظار ('+sendQueue.length+') — تتبعث وحدها كي يكمل الرد.');return}
if(adaptiveIsPipeline(q,files)&&window.MADINDZPipeline){
lastIdea=q||'سلعة من صورة';setAdaptive(adaptiveDetect(q,files),lastIdea);
$('hero').style.display='none';$('chips').style.display='none';$('moreIdeas').style.display='none';
add('me','',(q||'صورة سلعة')+(files.length?'\n📎 '+files.map(f=>f.name).join(' · '):''));
conversation.push({role:'user',content:lastIdea});persistChat();
window.MADINDZPipeline.start({idea:lastIdea,files});return}
ask(q,{files,inputMode:opts&&opts.inputMode});
}
window.MADINDZSend=send;
on('stop',()=>{cancelTurnstileWait();if(abortCtl)abortCtl.abort()});
on('newChat',()=>{
if((conversation.length||inp.value.trim()||pendingFiles.length||sendQueue.length)&&
!confirm('محادثة جديدة؟ القديمة تتمسح من هذا الجهاز وما ترجعش.'))return;
sendQueue.length=0;
MADINDZState.clearDraft();
if(busy&&abortCtl)abortCtl.abort();
conversation=[];lastIdea='';msgs.innerHTML='';inp.value='';
pendingFiles=[];renderPending();persistChat();
$('hero').style.display='';$('chips').style.display='';$('moreIdeas').style.display='';setAdaptive('general','');
clearAdaptiveResume();
carry();syncComposer();toast('✚ محادثة جديدة — القديمة تمسحت من هذا الجهاز.');inp.focus();});
function restoreChat(){
let s=null;try{s=JSON.parse(localStorage.getItem(CHAT_KEY)||'null')}catch(e){}
if(!s||!Array.isArray(s.msgs)||!s.msgs.length)return;
conversation=s.msgs.filter(m=>m&&(m.role==='user'||m.role==='assistant')&&
typeof m.content==='string').slice(-60);
lastIdea=s.lastIdea||'';
if(!conversation.length)return;
let lastQ='';const detected=adaptiveDetect(lastIdea);setAdaptive(detected!=='general'?detected:(s.surface||detected),lastIdea);
conversation.forEach(m=>{
if(m.role==='user'){lastQ=m.content;add('me','',m.content);}
else{const text=m.content,q=lastQ;
const d=add('bot','MADINDZ',text);setActs(d,botActs(()=>text,q));renderContextBar(d);}});
$('hero').style.display='';$('chips').style.display='';$('moreIdeas').style.display='';
syncResumeShortcut();chat.scrollTop=0;
requestAnimationFrame(()=>{chat.scrollTop=0});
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
inp.addEventListener('input',()=>{document.body.classList.add('typing');syncComposer();if(inp.value.trim())prewarmTurnstile();delete inp.dataset.fromDraft;MADINDZState.saveDraft({text:inp.value,idea:inp.value,surface:adaptiveMode,intent:adaptiveMode,tone,fingerprint:adaptiveFingerprint(inp.value,adaptiveMode,tone,pendingFiles)});});
inp.addEventListener('blur',()=>document.body.classList.remove('typing'));
const CATEGORY_EXAMPLES=ADAPTIVE_EXAMPLES;
function activateCategory(mode,example){
let next=mode==='general'||ADAPTIVE_INTENTS[mode]?mode:'general';
let sample=example||CATEGORY_EXAMPLES[next]||'';const explain=(next==='general'||next==='study')&&/اشرح/.test(example||'');
if(explain){next='study';sample='اشرح لي درس الكسور ببساطة';}
const current=inp.value.trim();
const currentIsExample=!!current&&(inp.dataset.exampleText===current||Object.values(CATEGORY_EXAMPLES).includes(current));
if(current&&current!==sample&&!(next==='general'&&currentIsExample)&&!window.confirm('عندك فكرة مكتوبة. نبدلها بمثال '+adaptiveIntentLabel(next)+'؟')){
document.querySelectorAll('[data-category]').forEach(b=>b.setAttribute('aria-pressed',String(adaptiveMode!=='general'&&b.dataset.category===adaptiveMode)));
syncContextChip();inp.focus();return false}
inp.value=sample;delete inp.dataset.fromDraft;inp.dataset.exampleMode=next;inp.dataset.exampleText=sample;
syncComposer();if(next==='general')returnGeneral();else{setAdaptive(next,sample);if(explain)$('adaptiveSurface')?.querySelector('[data-adaptive-continue]')?.click?.();}
$('adaptiveSurface')?.scrollIntoView({behavior:'smooth',block:'nearest'});inp.focus();return true}
document.querySelectorAll('#chips button').forEach(b=>b.onclick=()=>activateCategory(b.dataset.intent,b.dataset.q));
(()=>{const rail=$('categoryRail');if(!rail)return;
rail.innerHTML=Object.keys(CATEGORY_EXAMPLES).map(m=>'<button type="button" data-category="'+m+'" aria-pressed="false">'+adaptiveIntentLabel(m)+'</button>').join('');
rail.querySelectorAll('[data-category]').forEach(b=>b.onclick=()=>activateCategory(b.dataset.category));})();
$('moreIdeas')?.addEventListener('toggle',ev=>{const box=ev.currentTarget;if(box.open)requestAnimationFrame(()=>box.scrollIntoView({behavior:'smooth',block:'nearest'}))});
document.querySelectorAll('.tones button').forEach(b=>b.onclick=()=>{
document.querySelectorAll('.tones button').forEach(x=>x.setAttribute('aria-pressed','false'));
b.setAttribute('aria-pressed','true');tone=b.dataset.tone;});
function setMode(t){setAdaptive(t?'developer':'general',inp.value.trim()||adaptiveIdea);}
on('mNormal',()=>setMode(false));on('mTech',()=>setMode(true));
const sheets=['sheetStudio','sheetPlatform','sheetSettings','sheetChats'];
function carry(){['carryStudio','carryPlatform'].forEach(id=>{const el=$(id);if(!el)return;el.textContent='';
const b=document.createElement('b');
if(id==='carryPlatform'&&!['merchant','media'].includes(adaptiveMode)){
const manual=($('posterCaption')?.value||'').trim();
b.textContent=manual?'محتواك المكتوب في Poster برك':'اكتب محتوى تجاري ولا منشور بنفسك في Poster';
el.appendChild(document.createTextNode('سياق المحادثة ما يمرش هنا: '));el.appendChild(b);return}
el.appendChild(document.createTextNode(carryOn?'فكرتك تمر معاك: ':'فكرتك ما تمرش: '));
if(!carryOn){b.textContent='التمرير موقوف من الإعدادات — فعّلو باش الفكرة تمشي معاك';}
else{b.appendChild(document.createTextNode((inp.value.trim()||adaptiveIdea||'اكتب فكرة في المحادثة وتمر معاك هنا')+' '));}
el.appendChild(b);});}
function markPlace(id){
const active=!id?'chat':id;
document.querySelectorAll('.passbar [data-pass]').forEach(b=>{
const on=b.dataset.pass===active;
b.classList.toggle('here',on);
b.setAttribute('aria-pressed',String(on));});}
const SETTINGS_TABS=['settingsInterface','settingsVoice','settingsMemory','settingsBridge','settingsAccount'];let settingsTabId=(()=>{try{const v=sessionStorage.getItem('madindz-settings-tab');return SETTINGS_TABS.includes(v)?v:'settingsInterface'}catch(e){return 'settingsInterface'}})();
function selectSettingsTab(targetId,focusTab=false){
const tabs=[...document.querySelectorAll('[data-settings-target]')];
const panels=[...document.querySelectorAll('[data-settings-panel]')];
let tab=tabs.find(b=>b.dataset.settingsTarget===targetId&&!b.hidden);
if(!tab)tab=tabs.find(b=>b.dataset.settingsTarget==='settingsInterface');
if(!tab)return;
settingsTabId=tab.dataset.settingsTarget;try{sessionStorage.setItem('madindz-settings-tab',settingsTabId)}catch(e){}
const active=document.activeElement;
tabs.forEach(b=>{const on=b===tab;
b.setAttribute('aria-selected',String(on));
b.setAttribute('aria-current',String(on));
b.tabIndex=on?0:-1;});
panels.forEach(panel=>{const on=panel.id===settingsTabId;
panel.hidden=!on;
panel.setAttribute('aria-hidden',String(!on));
if(on)panel.removeAttribute('inert');else panel.setAttribute('inert','');});
const drawer=$('sheetSettings');
if(drawer)drawer.scrollTop=0;
if(focusTab||(active&&active.closest&&active.closest('[data-settings-panel][hidden]')))
tab.focus({preventScroll:true});}
function focusablesIn(root){
return [...root.querySelectorAll('a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),audio[controls],video[controls],[contenteditable="true"],[tabindex]:not([tabindex="-1"])')]
.filter(el=>!el.closest('[hidden],[inert]')&&el.getClientRects().length&&getComputedStyle(el).visibility!=='hidden');}
let returnFocus=null,openId=null,returnSheet=null,returnSheetFocus=null;
const validReturn=id=>sheets.includes(id)&&id!=='sheetSettings';
function rememberSheet(){try{sessionStorage[openId?'setItem':'removeItem']('madindz-open-sheet',openId+(returnSheet?'>'+returnSheet:''))}catch(e){}}
function readSheetSession(){try{const[open,back]=String(sessionStorage.getItem('madindz-open-sheet')||'').split('>');
return sheets.includes(open)?{open,returnTo:open==='sheetSettings'&&validReturn(back)?back:null}:null}catch(e){return null}}
function renderSheets(){sheets.forEach(id=>{const el=$(id);if(!el)return;
const vis=id===openId||(openId==='sheetSettings'&&id===returnSheet),act=id===openId;
el.classList.toggle('show',vis);if(!vis)el.style.transform='';
el.setAttribute('role','dialog');el.setAttribute('aria-modal','false');
el.setAttribute('aria-hidden',String(!act));act?el.removeAttribute('inert'):el.setAttribute('inert','')});
document.querySelectorAll('header,main,.composer').forEach(el=>openId?el.setAttribute('inert',''):el.removeAttribute('inert'));
$('scrim').classList.toggle('show',!!openId);markPlace(openId)}
function focusSheet(id){const el=$(id);if(!el)return;
const first=id==='sheetSettings'?document.querySelector('[data-settings-target][aria-selected="true"]'):focusablesIn(el)[0];
if(first)setTimeout(()=>first.focus({preventScroll:true}),60)}
function ensureSheet(id){if($(id))return Promise.resolve(true);
if(id!=='sheetChats'||!window.MDZHybrid?.loadExtras)return Promise.resolve(false);
return window.MDZHybrid.loadExtras().then(()=>!!$(id)).catch(()=>false)}
function openSheet(id,opts={}){if(id==='chat'){closeSheets(true);chat.scrollTo({top:chat.scrollHeight,behavior:'smooth'});return true}
if(!sheets.includes(id))return false;
if(!$(id)){ensureSheet(id).then(ok=>{if(ok)openSheet(id,opts);
else if(openId==='sheetSettings'&&returnSheet===id){returnSheet=returnSheetFocus=null;renderSheets();rememberSheet()}});return false}
if(openId===id){renderSheets();focusSheet(id);return true}
carry();const prev=openId,ae=document.activeElement;
if(ae&&ae!==document.body&&(!ae.closest||!ae.closest('.sheet')))returnFocus=ae;
if(id==='sheetSettings'){if(prev!=='sheetSettings')returnSheet=validReturn(prev)?prev:(validReturn(opts.returnTo)?opts.returnTo:null);
returnSheetFocus=prev&&ae&&ae.closest&&ae.closest('#'+prev)?ae:null}
else returnSheet=returnSheetFocus=null;
openId=id;$(id).style.zIndex=id==='sheetSettings'?30:10+(++zTop%8);
if(id==='sheetSettings')selectSettingsTab(settingsTabId);
renderSheets();rememberSheet();
if(id==='sheetSettings'&&returnSheet&&!$(returnSheet)){const back=returnSheet;
ensureSheet(back).then(ok=>{if(openId!=='sheetSettings'||returnSheet!==back)return;
if(!ok)returnSheet=returnSheetFocus=null;renderSheets();rememberSheet()})}
if(window.__madindzSheetOpened)try{window.__madindzSheetOpened(id)}catch(e){}
focusSheet(id);return true}
function forgetReturn(){if(openId!=='sheetSettings')return;
returnSheet=returnSheetFocus=null;renderSheets();rememberSheet()}
function closeSheets(force=false){const was=openId;
if(!was){returnSheet=returnSheetFocus=null;rememberSheet();renderSheets();syncResumeShortcut();return}
if(was==='sheetSettings'&&force!==true&&validReturn(returnSheet)){const back=returnSheet;
if(!$(back)){ensureSheet(back).then(ok=>{if(openId!=='sheetSettings'||returnSheet!==back)return;
if(ok)closeSheets();else{returnSheet=returnSheetFocus=null;closeSheets(true)}});return}
returnSheet=null;openId=back;carry();renderSheets();rememberSheet();syncResumeShortcut();
const target=returnSheetFocus&&document.contains(returnSheetFocus)&&!returnSheetFocus.closest('[hidden],[inert]')?returnSheetFocus:(focusablesIn($(back))[0]||document.querySelector('.passbar [data-pass="'+back+'"]'));
returnSheetFocus=null;if(target)setTimeout(()=>target.focus({preventScroll:true}),0);return}
openId=returnSheet=returnSheetFocus=null;rememberSheet();renderSheets();syncResumeShortcut();
const target=returnFocus&&document.contains(returnFocus)&&!returnFocus.closest('[hidden],[inert],.sheet')?returnFocus:document.querySelector('.passbar [data-pass="chat"]');
if(target)target.focus({preventScroll:true})}
function restoreSheets(){const saved=location.hash==='#poster'?{open:'sheetPlatform',returnTo:null}:readSheetSession();
if(saved)setTimeout(()=>openSheet(saved.open,{returnTo:saved.returnTo}),0)}
on('scrim',()=>closeSheets());on('settingsClose',()=>closeSheets());
on('ctxBtn',()=>resumeAdaptiveContext());
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeSheets()});
const balls=document.querySelectorAll('.lens .ball');let lastMove=0;
function look(x,y){balls.forEach(b=>{const r=b.parentElement.getBoundingClientRect(),m=r.width*.14;
b.style.transform='translate('+(x*m)+'px,'+(y*m)+'px)'})}
let eyeRaf=0,eyeXY=null;
document.addEventListener('pointermove',e=>{lastMove=Date.now();
eyeXY=[Math.max(-1,Math.min(1,(e.clientX/innerWidth-.5)*2)),Math.max(-1,Math.min(1,(e.clientY/innerHeight-.5)*2))];
if(!eyeRaf)eyeRaf=requestAnimationFrame(()=>{eyeRaf=0;
if(eyeXY&&!document.hidden)look(eyeXY[0],eyeXY[1])})},{passive:true});
setInterval(()=>{if(!document.hidden&&Date.now()-lastMove>2600&&!document.body.classList.contains('typing'))
look((Math.random()*2-1)*.8,(Math.random()*2-1)*.55)},2800);
let toastT,lastToast='',lastToastAt=0;function toast(t){const el=$('toast');
const now=Date.now();if(t===lastToast&&now-lastToastAt<10000)return;
lastToast=t;lastToastAt=now;
const settingsOpen=!!document.querySelector('#sheetSettings.show');
if(settingsOpen){const st=$('settingsStatus');
if(st){st.hidden=false;st.textContent=t;
clearTimeout(toastT);toastT=setTimeout(()=>{st.hidden=true;st.textContent=''},2400);return}}
el.textContent='';const span=document.createElement('span');span.textContent=t;
const close=document.createElement('button');close.type='button';close.className='toastClose';
close.textContent='×';close.setAttribute('aria-label','أغلق التنبيه');
close.onclick=()=>{clearTimeout(toastT);el.classList.remove('show');el.textContent=''};
el.append(span,close);el.classList.add('show');
clearTimeout(toastT);toastT=setTimeout(()=>{el.classList.remove('show');el.textContent=''},2400)}
window.toast=toast;
document.querySelectorAll('[data-pass]').forEach(b=>b.onclick=()=>{
const to=b.dataset.pass;
if(to==='chat'){
if(b.closest('.passbar'))returnFocus=b;
closeSheets(true);chat.scrollTo({top:chat.scrollHeight,behavior:'smooth'});return}
if(openId===to){openSheet(to);return}
const el=$('toast');clearTimeout(toastT);el.classList.remove('show');el.textContent='';
openSheet(to);});
function bindSwitch(id,fn){const el=$(id);el.onclick=()=>{const on=el.getAttribute('aria-checked')!=='true';
el.setAttribute('aria-checked',String(on));fn(on)}}
const THEME_ICONS={
light:'<svg class="icSvg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.5 4.5l1.5 1.5M18 18l1.5 1.5M19.5 4.5L18 6M6 18l-1.5 1.5"/></svg>',dark:'<svg class="icSvg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 13A8 8 0 1 1 11 4a6.5 6.5 0 0 0 9 9z"/></svg>'};
function syncTheme(){
const light=document.body.classList.contains('light');
document.querySelectorAll('[data-theme-choice]').forEach(b=>
b.setAttribute('aria-pressed',String((b.dataset.themeChoice==='light')===light)));
const icon=$('themeIcon');if(icon)icon.innerHTML=light?THEME_ICONS.light:THEME_ICONS.dark;
const meta=document.querySelector('meta[name="theme-color"]');
if(meta)meta.setAttribute('content',light?'#F8FAFC':'#14112a');}
function setTheme(light){
document.body.classList.toggle('light',!!light);syncTheme();
const el=$('toast');clearTimeout(toastT);el.classList.remove('show');el.textContent='';
const st=$('settingsStatus');if(st){st.hidden=true;st.textContent='';}}
document.querySelectorAll('[data-theme-choice]').forEach(b=>b.onclick=()=>{
setTheme(b.dataset.themeChoice==='light');savePrefs();});
bindSwitch('swFont',on=>{document.body.classList.toggle('large',on);
toast(on?'🔤 الخط كبر في المحادثة.':'🔤 الخط رجع عادي.')});
bindSwitch('swImprove',on=>{autoImprove=on;
toast(on?'✨ التحسين التلقائي خدام قبل النتيجة.':'✨ التحسين موقوف — تشوف صياغتك كما هي.')});
bindSwitch('swCarry',on=>{carryOn=on;carry();
toast(on?'🎒 الفكرة تمر معاك بين الأماكن.':'🎒 التمرير موقوف — كل مكان وحدو.')});
bindSwitch('swMemory',on=>{
if(on&&memoryConsent()!=='yes'){memoryOn=false;
$('swMemory').setAttribute('aria-checked','false');
consentAsked=false;closeSheets(true);consentPrompt();
toast('الذاكرة تحتاج موافقتك أولاً — جاوب في المحادثة.');return}
memoryOn=on;
toast(on?'الذاكرة خدامة: نص برك، وبموافقتك.':'الذاكرة موقوفة — ما يتحفظ والو.')});
confirmSave=true;
function syncMode(){$('setNormal').setAttribute('aria-pressed',String(!tech));
$('setTech').setAttribute('aria-pressed',String(tech))}
on('setNormal',()=>{setMode(false);syncMode()});
on('setTech',()=>{setMode(true);syncMode()});
const _setMode=setMode;setMode=function(t){_setMode(t);syncMode()};
function syncTone(){document.querySelectorAll('[data-settone]').forEach(b=>
b.setAttribute('aria-pressed',String(b.dataset.settone===tone)));syncContextControls()}
document.querySelectorAll('[data-voice-rate]').forEach(b=>b.onclick=()=>setVoiceRate(b.dataset.voiceRate));
bindVoiceRate($('fixedVoiceSettings'));syncVoiceRate();
document.querySelectorAll('[data-settone]').forEach(b=>b.onclick=()=>{
document.querySelectorAll('.tones button').forEach(x=>
x.setAttribute('aria-pressed',String(x.dataset.tone===b.dataset.settone)));
tone=b.dataset.settone;syncTone();carry();
toast('🎙️ النبرة ولات «'+tone+'» — في المحادثة وتمر مع المسودة لـ Poster.')});
document.querySelectorAll('.tones button').forEach(b=>b.addEventListener('click',syncTone));
on('exportBtn',()=>{
const data={app:'MADINDZ',exported:new Date().toISOString(),settings:{tech,tone,voiceRate,autoImprove,carryOn,memoryOn,confirmSave,light:document.body.classList.contains('light'),large:document.body.classList.contains('large')},lastIdea,messages:conversation,memoryConsent:memoryConsent()};
const url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));
const a=document.createElement('a');a.href=url;a.download='madindz-data.json';
document.body.appendChild(a);a.click();a.remove();
setTimeout(()=>URL.revokeObjectURL(url),4000);
toast('⬇️ بدا تنزيل madindz-data.json — شوف تنزيلات جهازك.')});
let wipeArm=false,wipeT,wipeLeft=0,wipeBusy=false,wipeDoneUntil=0;
function wipeDisarm(doneLabel){const btn=$('wipeBtn');btn.classList.remove('armed');$('wipeCount').hidden=true;
btn.disabled=!!doneLabel;btn.setAttribute('aria-disabled',String(!!doneLabel));
$('wipeTitle').textContent=doneLabel||'امسح الذاكرة';
$('wipeDesc').textContent=doneLabel?'الذاكرة موقوفة — ما كان حتى إعادة تسليح درك':'اضغط مرتين للتأكيد';}
on('wipeBtn',async()=>{
if(wipeBusy||Date.now()<wipeDoneUntil)return;
if(!wipeArm){wipeArm=true;wipeLeft=10;
$('wipeBtn').classList.add('armed');$('wipeCount').hidden=false;
$('wipeTitle').textContent='اضغط مرة أخرى للتأكيد';
const tick=()=>{$('wipeDesc').textContent='التأكيد يتلغى وحدو بعد '+wipeLeft+' ثواني';
$('wipeCount').textContent=wipeLeft+'ث';};
tick();clearInterval(wipeT);
wipeT=setInterval(()=>{if(wipeBusy||Date.now()<wipeDoneUntil){clearInterval(wipeT);return}wipeLeft--;if(wipeLeft<=0&&wipeArm){wipeArm=false;clearInterval(wipeT);wipeDisarm();
toast('تلغى المسح — ما تمسح والو.');}else if(wipeArm)tick();},1000);
toast('اضغط مرة أخرى في 10 ثواني للتأكيد.');
return}
wipeArm=false;wipeBusy=true;clearInterval(wipeT);$('wipeBtn').disabled=true;forgetReturn();
let serverOk=false,serverMsg='';
try{const r=await fetch('/api/memory',{method:'DELETE',headers:{'content-type':'application/json'},body:JSON.stringify({deviceId,workspace:'*',confirm:true})});
serverOk=r.ok;if(!r.ok)serverMsg='الخادم رد '+r.status;
}catch(e){serverMsg='ما وصلناش للخادم';}
MADINDZState.clearDraft();
msgs.innerHTML='';lastIdea='';inp.value='';memoryOn=false;confirmSave=true;
conversation=[];consentAsked=false;
try{for(const k of [CHAT_KEY,CONSENT_KEY,'madindz-service-memory','madindz-memories-local','madindz-proactive-audit','madindz-payload-draft','madindz-oneclick-draft','madindz-conversations-v1','madindz-active-conv','madindz-draft-v1'])
localStorage.removeItem(k)}catch(e){}
$('swMemory').setAttribute('aria-checked','false');
$('hero').style.display='';$('chips').style.display='';$('moreIdeas').style.display='';setAdaptive('general','');
clearAdaptiveResume();
$('clearedNote').hidden=false;carry();savePrefs();
wipeBusy=false;wipeDoneUntil=Date.now()+10000;wipeDisarm(serverOk?'تم مسح الذاكرة':'تم المسح محليًا');
setTimeout(()=>{if(Date.now()>=wipeDoneUntil&&!wipeBusy)wipeDisarm()},10050);
toast(serverOk?'🗑️ تمسحت الذاكرة محليًا وعلى الخادم — والذاكرة ولات موقوفة.':'تمسحت محليًا برك — ذاكرة الخادم ما تأكدش مسحها ('+serverMsg+'). عاود كي يرجع الاتصال.')});
function eyeGreet(which){document.querySelectorAll('.lens').forEach(l=>{l.classList.remove('blinknow');void l.offsetWidth;l.classList.add('blinknow')});
look(0,-.25);setTimeout(()=>look(0,0),700);
if(which==='header'){closeSheets(true);chat.scrollTo({top:0,behavior:'smooth'});
toast('👁️ سلام! رجعنا للمحادثة — القلب هنا.');}
else{toast('👁️ سلام! اكتب فكرتك في سطر واحد، وأنا نكمّل معاك.');
setTimeout(()=>inp.focus(),350);}}
on('eyeHeader',()=>eyeGreet('header'));
document.querySelectorAll('[data-tile]').forEach(t=>t.onclick=()=>{
const sheet=t.closest('.sheet');
sheet.querySelectorAll('[data-tile]').forEach(x=>x.setAttribute('aria-pressed',String(x===t)));
const typed=inp.value.trim();
if(typed){lastIdea=typed;setAdaptive(adaptiveDetect(typed),typed);}
else{lastIdea='';setAdaptive('general','');}
carry();syncComposer();});
function bindPanel(btnId,panelId){const btn=$(btnId),panel=$(panelId);
btn.onclick=()=>{const open=panel.hidden;
['panelLang','panelAccount','panelGuide'].forEach(p=>{if(p!==panelId)$(p).hidden=true});
['langBtn','accountBtn','guideBtn'].forEach(b=>{if(b!==btnId)$(b).setAttribute('aria-expanded','false')});
panel.hidden=!open;btn.setAttribute('aria-expanded',String(open));
if(open)setTimeout(()=>panel.scrollIntoView({block:'nearest',behavior:'smooth'}),60);};}
bindPanel('langBtn','panelLang');bindPanel('accountBtn','panelAccount');bindPanel('guideBtn','panelGuide');
document.querySelectorAll('[data-settings-target]').forEach(b=>{
b.onclick=()=>selectSettingsTab(b.dataset.settingsTarget);
b.addEventListener('keydown',e=>{
const tabs=[...document.querySelectorAll('[data-settings-target]')].filter(x=>!x.hidden);
const i=tabs.indexOf(b);if(i<0)return;
const rtl=document.documentElement.dir!=='ltr';
let next=null;
if(e.key==='Home')next=tabs[0];
else if(e.key==='End')next=tabs[tabs.length-1];
else if(e.key==='ArrowLeft')next=tabs[(i+(rtl?1:-1)+tabs.length)%tabs.length];
else if(e.key==='ArrowRight')next=tabs[(i+(rtl?-1:1)+tabs.length)%tabs.length];
if(!next)return;
e.preventDefault();selectSettingsTab(next.dataset.settingsTarget,true);});});
selectSettingsTab(settingsTabId);
document.querySelectorAll('[data-lang]').forEach(b=>b.onclick=()=>{
if(b.dataset.lang==='دارجة'){document.querySelectorAll('[data-lang]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));
$('langVal').textContent='دارجة';toast('🌍 اللغة: دارجة — خدامة درك.');}
else toast('🌍 '+b.dataset.lang+' ما تبدلتش في هذي النسخة — نبقاو بالدارجة.');});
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
document.addEventListener('keydown',e=>{
if(e.key!=='Tab'||!openId)return;const sheet=$(openId);
const nav=document.querySelector('.passbar');
const f=[...focusablesIn(sheet),...(nav?focusablesIn(nav):[])];
if(!f.length)return;const first=f[0],last=f[f.length-1];
if(!f.includes(document.activeElement)){e.preventDefault();(e.shiftKey?last:first).focus();}
else if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}
else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}});
const PREF_KEY='madindz-v7-prefs';
function savePrefs(){try{localStorage.setItem(PREF_KEY,JSON.stringify({
light:document.body.classList.contains('light'),large:document.body.classList.contains('large'),tech,tone,voiceRate,autoImprove,carryOn,memoryOn,confirmSave}));}catch(e){}}
function restorePrefs(){let p=null;try{p=JSON.parse(localStorage.getItem(PREF_KEY)||'null')}catch(e){}
if(!p){syncTheme();syncVoiceRate();return}
document.body.classList.toggle('light',!!p.light);
document.body.classList.toggle('large',!!p.large);
syncTheme();
$('swFont').setAttribute('aria-checked',String(!!p.large));
if(typeof p.autoImprove==='boolean'){autoImprove=p.autoImprove;$('swImprove').setAttribute('aria-checked',String(p.autoImprove));}
if(typeof p.carryOn==='boolean'){carryOn=p.carryOn;$('swCarry').setAttribute('aria-checked',String(p.carryOn));}
if(typeof p.memoryOn==='boolean'){memoryOn=p.memoryOn&&memoryConsent()==='yes';$('swMemory').setAttribute('aria-checked',String(memoryOn));}
confirmSave=true;
if(p.tone){tone=p.tone;document.querySelectorAll('.tones button').forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.tone===tone)));syncTone();}
if(typeof p.tech==='boolean')setMode(p.tech);
voiceRate=normVoiceRate(p.voiceRate);syncVoiceRate();
carry();}
try{restorePrefs()}catch(e){}try{carry()}catch(e){}try{restoreChat()}catch(e){}try{carry()}catch(e){}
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
function syncAfterReturn(){const text=inp.value.trim();const mode=text?adaptiveDetect(text,pendingFiles):'general';
const forced=text?adaptiveToneFor(text,mode):'ودي';if(forced&&forced!==tone)setContextTone(forced);
setAdaptive(mode,text);carry();syncComposer();
document.dispatchEvent(new CustomEvent('madindz:return-sync',{detail:{idea:text,intent:mode}}));}
window.addEventListener('pageshow',syncAfterReturn);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)syncAfterReturn()});
syncComposer();setInterval(()=>{if(document.activeElement!==inp)syncComposer()},700);
window.__madindzBooted=true;
restoreSheets();
