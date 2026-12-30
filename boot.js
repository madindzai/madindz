(function(){try{var n=navigator,c=n.connection||{},lite=(n.deviceMemory&&n.deviceMemory<=2)||(n.hardwareConcurrency&&n.hardwareConcurrency<=4)||c.saveData||/2g|3g/.test(c.effectiveType||'')||(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches);window.__madindzLite=!!lite;if(lite)document.documentElement.classList.add('lite')}catch(e){}function clearCaches(done){try {if (!('caches' in window) || !window.caches.keys) { done(); return; }window.caches.keys().then(function (ks) {ks = ks.filter(function (k) { return k.indexOf('madindz-studio-') !== 0 && k.indexOf('madindz-shell-') !== 0; });var left = ks.length;if (!left) { done(); return; }ks.forEach(function (k) {window.caches.delete(k).then(function(){left -= 1; if (!left) done();}, function () { left -= 1; if (!left) done(); });});}, function () { done(); });} catch (e) { done(); }}function unregisterAll(done){try {var sw = navigator.serviceWorker;if (!sw || !sw.getRegistrations) { done(); return; }sw.getRegistrations().then(function (rs) {rs = rs.filter(function (r) { try { if (new URL(r.scope).pathname.indexOf('/studio/') === 0) return false; var w = r.active || r.waiting || r.installing; return !(w && /\/sw\.js$/.test(new URL(w.scriptURL).pathname)); } catch (e) { return true; } });var left = rs.length;if (!left) { done(); return; }rs.forEach(function (r) {r.unregister().then(function(){left -= 1; if (!left) done();}, function () { left -= 1; if (!left) done(); });});}, function () { done(); });} catch (e) { done(); }}function cleanup(done){clearCaches(function(){ unregisterAll(done || function () {}); });}function cleanupStorage(){try{var now=Date.now(),drop=['madindz-oneclick-draft','madindz-capsule-last','madindz-main-old','madindz-loop-last-news'];drop.forEach(function(k){localStorage.removeItem(k)});['madindz-draft-sync-v1','madindz-payload-draft'].forEach(function(k){try{var d=JSON.parse(localStorage.getItem(k)||'null');if(!d||(d.expiresAt&&d.expiresAt<now))localStorage.removeItem(k)}catch(e){localStorage.removeItem(k)}});try{var a=JSON.parse(localStorage.getItem('madindz-proactive-audit')||'[]');if(Array.isArray(a)&&a.length>30)localStorage.setItem('madindz-proactive-audit',JSON.stringify(a.slice(-30)))}catch(e){localStorage.removeItem('madindz-proactive-audit')}for(var i=localStorage.length-1;i>=0;i--){var k=localStorage.key(i);if(k&&k.indexOf('madindz-studio-')===0&&k!=='madindz-studio-handoff'&&k!=='madindz-studio-brand')localStorage.removeItem(k)}}catch(e){}}window.MADINDZBoot={ version:"2026d31c", cleanup,cleanupStorage };cleanupStorage();
/* Escape stale SW; keep ours. */
var staleController=false;
try{var ctl=navigator.serviceWorker&&navigator.serviceWorker.controller;
staleController=!!ctl&&!/\/sw\.js$/.test(new URL(ctl.scriptURL).pathname)&&sessionStorage.getItem('madindz-sw-escape')!=='1'}catch(e){}
function registerSW(){try{
 if(!navigator.serviceWorker||typeof navigator.serviceWorker.register!=='function')return;
 if(location.protocol!=='https:'&&location.hostname!=='localhost')return;
 var go=function(){navigator.serviceWorker.register('/sw.js',{scope:'/',updateViaCache:'none'}).then(function(reg){
  if(document.addEventListener)document.addEventListener('visibilitychange',function(){if(!document.hidden&&reg.update)reg.update().catch(function(){})});
 }).catch(function(){})};
 if(document.readyState==='complete')setTimeout(go,1200);
 else if(window.addEventListener)window.addEventListener('load',function(){setTimeout(go,1200)});
}catch(e){}}
if(staleController){try{sessionStorage.setItem('madindz-sw-escape','1')}catch(e){}cleanup(function(){location.reload()});setTimeout(function(){location.reload()},2500)}else{cleanup(registerSW)}function watchdog(){setTimeout(function(){if (window.__madindzBooted) return;if (!document.getElementById('inp')) return;if (document.getElementById('bootFallback')) return;var box = document.createElement('div');box.id = 'bootFallback';box.className = 'bootFallback';box.setAttribute('role', 'alert');var txt = document.createElement('div');txt.textContent = 'المحادثة ما بداتش في هذا المتصفح. اضغط الزر، نمسحو الكاش القديم ونعاودو التحميل — بياناتك ما تتمسش.';var btn = document.createElement('button');btn.type = 'button';btn.textContent = 'عاود التحميل';btn.onclick = function () {btn.disabled = true;cleanup(function(){ location.reload(); });setTimeout(function(){ location.reload(); }, 2500);};box.appendChild(txt);box.appendChild(btn);document.body.appendChild(box);}, 3000);}watchdog();})();

/* Disclosure: */
(function(){var bridgeNeed=false;try{bridgeNeed=sessionStorage.getItem('madindz-bridge-need')==='1'}catch(e){} function reveal(){/* Advanced stays folded for everyone; nothing auto-reveals after N messages. *//* Bridge locked, honest. */
var b=true;document.querySelectorAll&&document.querySelectorAll('[data-bridge-only]').forEach(function(el){el.hidden=!b});} function needBridge(t){if(!/(الجسر|افتح تطبيق|حرّك ملف|حرك ملف|تحكم في جهازي|نفذ على جهازي|open app|move file|bridge)/i.test(t||''))return;bridgeNeed=true;try{sessionStorage.setItem('madindz-bridge-need','1')}catch(e){}reveal();}
if(document.addEventListener)document.addEventListener('input',function(e){if(e.target.id==='inp')needBridge(e.target.value)}); if(document.addEventListener)document.addEventListener('click',function(e){if(e.target.closest&&e.target.closest('#send:not([disabled])')){var inp=document.getElementById('inp');needBridge(inp&&inp.value);setTimeout(reveal,0);}});
if(document.addEventListener)document.addEventListener('madindz-auth',reveal);setTimeout(reveal,600);setTimeout(reveal,2500);reveal();})();

/* Composer + menu: one compact row, actions organized above it. */
(function(){var b=document.getElementById('plusBtn'),m=document.getElementById('composerMenu');if(!b||!m)return;
function set(open){m.hidden=!open;b.setAttribute('aria-expanded',open?'true':'false')}
b.addEventListener('click',function(){set(m.hidden)});
m.addEventListener('click',function(e){if(e.target.closest('#attach'))set(false)});
document.addEventListener('click',function(e){if(!m.hidden&&!e.target.closest('.composer'))set(false)});
document.addEventListener('keydown',function(e){if(e.key==='Escape'&&!m.hidden){set(false);b.focus()}});})();

/* Non-critical wings load after first paint/idle (or first touch):
   account auth + back-navigation resilience are not needed to read
   or send the first message, so weak phones parse ~14KB less up
   front. Fingerprint+SRI are synced by scripts/sync_assets.py. */
(function(){var done=false;function loadOne(src,sri,next){var s=document.createElement('script');s.src=src;s.integrity=sri;s.crossOrigin='anonymous';s.defer=true;s.onload=next;s.onerror=next;document.head.appendChild(s)}
function go(){if(done)return;done=true;try{if(!document.createElement||!document.head)return;
var s=document.createElement('script');s.src='auth.js?v=79bdd650b734';s.integrity='sha384-P5dZQt9PG8YMxkLrDgCq02iqV68KnCYKHOvCqMdLRaPPrRNitEw2CvBGWSiqSRDe';s.crossOrigin='anonymous';s.defer=true;s.onload=function(){
var s=document.createElement('script');s.src='resilience.js?v=c7d05862cbc6';s.integrity='sha384-aeX86USKuyrZN0ffvBcS+nQ3Z9vX5r/gosFhiPo9xPDPtQCbAr1eP6IHkLA4fVJD';s.crossOrigin='anonymous';s.defer=true;document.head.appendChild(s)};s.onerror=s.onload;document.head.appendChild(s)}catch(e){}}
window.__madindzLazyWings=go;
if(window.requestIdleCallback)requestIdleCallback(go,{timeout:2500});else setTimeout(go,1200);
try{if(document.addEventListener)document.addEventListener('pointerdown',go,{capture:true,passive:true,once:true})}catch(e){}})();
