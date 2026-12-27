/* MADINDZ hybrid Edge+Client: heavy extras lazy, public GET coalescing,
   debounce. Chat core loads first; Studio/Poster panels already in core,
   extras (chats/memories/TTS/account) load on idle or first need. */
(()=>{const inflight=new Map(),cache=new Map();
const debounce=(fn,ms=250)=>{let t;return(...a)=>{clearTimeout(t);t=setTimeout(()=>fn(...a),ms)}};
/* Coalesce identical public GETs; never cache private/api/poster. */
async function publicGet(url,ttl=60000){const u=new URL(url,location.href);
 if(u.origin!==location.origin||u.pathname.startsWith('/api/')||u.pathname.startsWith('/poster'))return fetch(url);
 const hit=cache.get(u.href);if(hit&&Date.now()-hit.at<ttl)return hit.res.clone();
 if(inflight.has(u.href))return (await inflight.get(u.href)).clone();
 const p=fetch(u.href).then(r=>{if(r.ok&&!/private|no-store/i.test(r.headers.get('cache-control')||''))
   cache.set(u.href,{at:Date.now(),res:r.clone()});return r}).finally(()=>inflight.delete(u.href));
 inflight.set(u.href,p);return (await p).clone()}
let extrasP=null,dynamicP=null;
const loadScript=src=>new Promise((res,rej)=>{const s=document.createElement('script');
 s.src=src;s.defer=true;s.onload=res;s.onerror=rej;document.head.appendChild(s)});
function loadExtras(){if(!extrasP)extrasP=loadScript('extras.js?v=2026d27b');return extrasP}
function loadDynamic(){if(!dynamicP)dynamicP=loadScript('dynamic-voice.js?v=2026d27i');return dynamicP}
window.MDZHybrid={debounce,publicGet,loadExtras,loadDynamic};
/* Debounce live search/filter inputs instead of firing per keystroke. */
document.addEventListener('input',e=>{const t=e.target;
 if(t.matches&&t.matches('input[type=search],[data-debounce]')&&!t.dataset.debounced){
  t.dataset.debounced='1';const fire=debounce(()=>t.dispatchEvent(new Event('debounced-input',{bubbles:true})),250);
  t.addEventListener('input',fire)}},true);
/* Lazy extras: idle time, or immediately when user opens settings/chats. */
const idle=window.requestIdleCallback?cb=>requestIdleCallback(cb,{timeout:3000}):cb=>setTimeout(cb,1500);
const extrasFail=()=>{if(window.__extrasFailed)return;window.__extrasFailed=true;if(typeof window.toast==='function')window.toast('⚠️ بعض الإضافات (محادثات/ذاكرة/قراءة الردود) ما تحملتش — الأساسي خدام، عاود التحميل.');};
idle(async()=>{try{await loadDynamic()}catch(e){}
 loadExtras().catch(extrasFail)});
document.addEventListener('pointerdown',e=>{if(e.target.closest&&e.target.closest('#mic,#inp'))loadDynamic().catch(()=>{})},{capture:true,passive:true,once:true});
document.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('[data-open-settings],[data-open-chats],#settingsBtn,#chatsBtn'))loadExtras().catch(extrasFail)},true);
})();
