'use strict';
/* MADINDZ usage resilience: common phone mistakes must never lose work. */
(function(){
const $=id=>document.getElementById(id),inp=$('inp');if(!inp)return;
const DRAFT='madindz-draft-v1',safeGet=()=>{try{return localStorage.getItem(DRAFT)||''}catch(e){return ''}},
safeSet=v=>{try{v?localStorage.setItem(DRAFT,v):localStorage.removeItem(DRAFT)}catch(e){}};
const say=t=>{if(typeof window.toast==='function')window.toast(t)};
let banner=$('netBanner');
if(!banner){banner=document.createElement('div');banner.id='netBanner';banner.className='netBanner';
 banner.setAttribute('role','status');banner.hidden=true;document.body.appendChild(banner);}
function showBanner(text,action,label){banner.textContent='';const s=document.createElement('span');s.textContent=text;banner.appendChild(s);
 if(action){const b=document.createElement('button');b.type='button';b.textContent=label||'عاود';b.onclick=action;banner.appendChild(b);}
 banner.hidden=false;}
const hideBanner=()=>{banner.hidden=true;banner.textContent='';};
/* Draft survives reload / accidental back / browser kill. Text only. */
if(!inp.value&&safeGet()){inp.value=safeGet();document.body.classList.add('typing');window.MADINDZSyncComposer?.();}
let draftTimer=0;
const saveDraft=()=>{clearTimeout(draftTimer);draftTimer=setTimeout(()=>safeSet(inp.value.trim()),120);};
inp.addEventListener('input',saveDraft);
document.addEventListener('visibilitychange',()=>{if(document.hidden)safeSet(inp.value.trim());});
window.addEventListener('pagehide',()=>safeSet(inp.value.trim()));
/* A successful send clears the draft; a failed/offline one keeps it. */
const clearDraftSoon=()=>setTimeout(()=>{if(!inp.value.trim())safeSet('');},80);
/* Empty + double tap: one clear message, no duplicate request. */
let lastTap=0,lastTarget=null;
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;
 const isSend=b.id==='send',isChip=!!b.closest('#chips'),isRetry=/عاود|Retry|Réessayer/.test(b.textContent||'');
 if(isSend&&!inp.value.trim()&&!document.querySelector('#pending .chip')){
   inp.classList.add('shake');inp.setAttribute('aria-invalid','true');
   setTimeout(()=>{inp.classList.remove('shake');inp.removeAttribute('aria-invalid');},450);}
 if(isSend||isChip||isRetry){
   const now=Date.now();
   const inFlight=isSend&&$('stop')&&!$('stop').hidden;
   if(lastTarget===b&&now-lastTap<900&&(inFlight||!isSend)){e.preventDefault();e.stopImmediatePropagation();return;}
   lastTap=now;lastTarget=b;
   if(!navigator.onLine&&(isSend||isChip)){
     e.preventDefault();e.stopImmediatePropagation();safeSet(inp.value.trim()||b.dataset.q||'');
     if(isChip&&b.dataset.q)inp.value=b.dataset.q;
     showBanner('📴 ما كاش اتصال — فكرتك محفوظة هنا، ابعثها كي يرجع النت.');
     say('📴 راك بلا اتصال — ما ضاع والو.');return;}
   if(isSend)clearDraftSoon();
 }
 /* Async primary actions: disable briefly so a double tap cannot repeat them. */
 if(b.matches('.primary,.primaryBtn,[data-primary]')&&!b.disabled){
   b.disabled=true;b.setAttribute('aria-busy','true');
   setTimeout(()=>{b.disabled=false;b.removeAttribute('aria-busy');},1200);}
},true);
/* Keyboard: IME composition Enter must not send; offline Enter keeps draft. */
inp.addEventListener('keydown',e=>{
 if(e.key!=='Enter'||e.shiftKey)return;
 if(e.isComposing||e.keyCode===229){e.stopImmediatePropagation();return;}
 if(!navigator.onLine){e.preventDefault();e.stopImmediatePropagation();safeSet(inp.value.trim());
  showBanner('📴 ما كاش اتصال — فكرتك محفوظة هنا، ابعثها كي يرجع النت.');}
 else clearDraftSoon();
},true);
/* Offline / online are visible, never silent. */
const offline=()=>showBanner('📴 راك بلا اتصال — تقدر تكتب، والإرسال يستنى رجوع النت.');
window.addEventListener('offline',offline);
window.addEventListener('online',()=>{hideBanner();say('✅ رجع الاتصال — تقدر تبعث درك.');});
if(!navigator.onLine)offline();
/* Phone back closes the open sheet instead of leaving the app. */
let sheetPushed=false,closingFromPop=false;
const openSheetEl=()=>document.querySelector('.sheet.show');
new MutationObserver(recs=>{
 if(!recs.some(r=>r.target&&r.target.classList&&r.target.classList.contains('sheet')))return;
 const open=!!openSheetEl();
 if(open&&!sheetPushed){sheetPushed=true;try{history.pushState({madindzSheet:1},'')}catch(e){}}
 if(!open&&sheetPushed&&!closingFromPop){sheetPushed=false;
  /* closed by UI: consume our history entry without leaving */
  try{history.back();}catch(e){}}
 closingFromPop=false;
}).observe(document.body,{subtree:true,attributes:true,attributeFilter:['class']});
window.addEventListener('popstate',()=>{
 if(openSheetEl()){closingFromPop=true;sheetPushed=false;
  document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}));}
});
/* Keyboard height: composer stays visible above the phone keyboard. */
const vv=window.visualViewport;
function fitKeyboard(){if(!vv)return;
 const kb=Math.max(0,window.innerHeight-vv.height-vv.offsetTop);
 document.documentElement.style.setProperty('--kb',kb+'px');
 document.body.classList.toggle('keyboard-open',kb>120);
 document.body.style.height=kb>120?vv.height+'px':'';
 const chat=document.getElementById('chat');if(chat&&kb>120)chat.scrollTop=chat.scrollHeight;}
if(vv){vv.addEventListener('resize',fitKeyboard);vv.addEventListener('scroll',fitKeyboard);fitKeyboard();}
/* Upload guard for every file input: wrong type / too large, said plainly. */
const LIMITS={image:20,video:20,audio:20,default:20};
function acceptOk(file,accept){
 if(!accept)return true;
 return accept.split(',').map(s=>s.trim().toLowerCase()).some(a=>{
  if(a.endsWith('/*'))return file.type.startsWith(a.slice(0,-1));
  if(a.startsWith('.'))return file.name.toLowerCase().endsWith(a);
  return file.type===a;});}
document.addEventListener('change',e=>{
 const input=e.target;if(!(input instanceof HTMLInputElement)||input.type!=='file')return;
 const files=[...input.files];if(!files.length)return;
 for(const f of files){
  if(!acceptOk(f,input.getAttribute('accept')||'')){
   e.stopImmediatePropagation();input.value='';
   say('📎 «'+f.name+'» نوعو ما يصلحش هنا — اختر ملف من النوع المطلوب.');return;}
  const kind=f.type.split('/')[0],limit=(LIMITS[kind]||LIMITS.default)*1024*1024;
  if(f.size>limit){e.stopImmediatePropagation();input.value='';
   say('📎 «'+f.name+'» كبير بزاف هنا (الحد 20 ميغا).');return;}
  if(f.size===0){e.stopImmediatePropagation();input.value='';
   say('📎 «'+f.name+'» فارغ — اختر ملف آخر.');return;}
 }
},true);
/* Session / Turnstile / rate-limit failures get a clear next step. */
const innerFetch=window.fetch.bind(window);
window.fetch=async(u,o)=>{
 const url=String(u&&u.url||u);
 try{
  const r=await innerFetch(u,o);
  if(r.status===401&&url.includes('/api/')){
   showBanner('🔐 خلصت الجلسة — سجّل من جديد، أعمالك محفوظة.',()=>{
    hideBanner();const b=$('openSettings');if(b)b.click();},'الإعدادات');}
  else if(r.status===403&&/\/api\/(chat|studio|poster|agent)/.test(url))
   say('🛡️ التحقق الأمني (Turnstile) ما كملش — فكرتك محفوظة، استنى ثواني وعاود المحاولة.');
  else if(r.status===429&&url.includes('/api/'))
   say('⏳ بزاف طلبات درك — استنى شوية وعاود، ما ضاع والو.');
  return r;
 }catch(err){
  if(url.includes('/api/')&&!navigator.onLine)offline();
  throw err;}
};
/* Registration: no double submit, expired session is readable. */
const reg=$('regForm');
if(reg)reg.addEventListener('submit',()=>{
 const b=reg.querySelector('button[type=submit]');
 if(b){if(b.disabled)return;b.disabled=true;setTimeout(()=>b.disabled=false,4000);}},true);
/* Unexpected errors: one calm message, work stays on screen. */
let errShown=0;
const calm=()=>{const now=Date.now();if(now-errShown<8000)return;errShown=now;
 say('⚠️ صرا خلل صغير — خدمتك باقية هنا، عاود المحاولة.');};
window.addEventListener('error',calm);
window.addEventListener('unhandledrejection',calm);
window.MADINDZResilience={saveDraft:()=>safeSet(inp.value.trim()),showBanner,hideBanner};
})();
