/* MADINDZ i18n loader: fr/en dict loads only for fr/en. */
(function(){'use strict';
var lang='ar',offer=null,V=['ar','fr','en'];try{var saved=localStorage.getItem('madindz-lang');var q=new URLSearchParams(location.search).get('lang');lang=V.indexOf(saved)>=0?saved:(V.indexOf(q)>=0?q:'ar');if(V.indexOf(saved)<0&&lang===q){try{localStorage.setItem('madindz-lang',lang)}catch(e){}}offer=(V.indexOf(saved)>=0&&V.indexOf(q)>=0&&q!==saved)?q:null;if(q){var u=new URL(location.href);u.searchParams.delete('lang');history.replaceState(null,'',u.pathname+u.search+u.hash)}}catch(e){}
document.addEventListener('click',function(e){var a=e.target&&e.target.closest?e.target.closest('a[href*="lang="]'):null;if(!a)return;try{var u=new URL(a.href,location.href);var l=u.searchParams.get('lang');if(V.indexOf(l)<0)return;try{localStorage.setItem('madindz-lang',l)}catch(err){}u.searchParams.delete('lang');a.href=u.toString()}catch(err){}},true);
(()=>{try{const o=offer;if(!o||o===lang||sessionStorage.getItem('mdz-lo-'+o))return;
const show=()=>{try{if(!document.body)return;const N={ar:'العربية',fr:'Français',en:'English'},b=document.createElement('div');
b.style.cssText='display:flex;gap:8px;margin:10px;padding:10px;border:1px solid #888;border-radius:14px';
b.innerHTML='<span>'+(lang==='fr'?'Lien en '+N[o]+' — changer ?':lang==='en'?'Link in '+N[o]+' — switch?':'رابط بلغة أخرى — تبدّل؟')+'</span><button type="button">'+N[o]+'</button><button type="button">'+(lang==='fr'?'Garder':lang==='en'?'Keep mine':'ابْقَ على لغتي')+'</button>';
const[yes,no]=b.querySelectorAll('button');
yes.onclick=()=>{try{localStorage.setItem('madindz-lang',o)}catch(e){}location.reload()};
no.onclick=()=>{try{sessionStorage.setItem('mdz-lo-'+o,'1')}catch(e){}b.remove()};
document.body.prepend(b)}catch(e){}};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',show);else show()}catch(e){}})();
function boot(){try{var g=new URLSearchParams(location.search).get('goal');if(g&&location.hostname==='poster.madindz.eu.org'){sessionStorage.setItem('madindz-poster-goal',g.slice(0,600));document.querySelectorAll('a[href*="#poster"]').forEach(function(a){a.href='https://madindz.eu.org/#poster'})}}catch(e){}}
if(lang==='ar'){
 document.documentElement.lang='ar';document.documentElement.dir='rtl';
 window.MADINDZI18N={apply:function(){},setLang:function(l){try{localStorage.setItem('madindz-lang',l)}catch(e){}try{var u=new URL(location.href);u.searchParams.delete('lang');location.href=u.toString()}catch(e){location.reload()}},tr:function(v){return v},get lang(){return 'ar'},dict:{fr:{},en:{}}};
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
 return;
}
var s=document.createElement('script');s.src='/i18n-dict.js?v=1c2412192d14';s.integrity='sha384-6bXfQC+Pk6L9MwIYeTRk8Q/MJfaKWr1hBJpFZJ7vayldGkMtlmgzC7J6LF6J6ya8';s.crossOrigin='anonymous';document.head.appendChild(s);
})();
