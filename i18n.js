/* MADINDZ i18n loader — the fr/en dictionary (i18n-dict.js, ~350KB)
   loads only when the interface language is fr/en, so Arabic pages
   (tech, today, poster, legal) stay light. Same MADINDZI18N API. */
(function(){'use strict';
var lang='ar';try{var saved=localStorage.getItem('madindz-lang');var q=new URLSearchParams(location.search).get('lang');var s=['ar','fr','en'].indexOf(saved)>=0?saved:(['ar','fr','en'].indexOf(q)>=0?q:'ar');lang=s;if(['ar','fr','en'].indexOf(saved)<0&&lang===q){try{localStorage.setItem('madindz-lang',lang)}catch(e){}}if(q){var u=new URL(location.href);u.searchParams.delete('lang');history.replaceState(null,'',u.pathname+u.search+u.hash)}}catch(e){}
document.addEventListener('click',function(e){var a=e.target&&e.target.closest?e.target.closest('a[href*="lang="]'):null;if(!a)return;try{var u=new URL(a.href,location.href);var l=u.searchParams.get('lang');if(['ar','fr','en'].indexOf(l)<0)return;try{localStorage.setItem('madindz-lang',l)}catch(err){}u.searchParams.delete('lang');a.href=u.toString()}catch(err){}},true);
function boot(){try{var g=new URLSearchParams(location.search).get('goal');if(g&&location.hostname==='poster.madindz.eu.org'){sessionStorage.setItem('madindz-poster-goal',g.slice(0,600));document.querySelectorAll('a[href*="#poster"]').forEach(function(a){a.href='https://madindz.eu.org/#poster'})}}catch(e){}}
if(lang==='ar'){
 document.documentElement.lang='ar';document.documentElement.dir='rtl';
 window.MADINDZI18N={apply:function(){},setLang:function(l){try{localStorage.setItem('madindz-lang',l)}catch(e){}try{var u=new URL(location.href);u.searchParams.delete('lang');location.href=u.toString()}catch(e){location.reload()}},tr:function(v){return v},get lang(){return 'ar'},dict:{fr:{},en:{}}};
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
 return;
}
var s=document.createElement('script');s.src='/i18n-dict.js?v=740073d4d116';s.integrity='sha384-1ZCJ8A5Np/4SUYlIO8vOUGV8GjSiMMV393+Bz7+JcOGGdeuf7lQtTErAAk0Bfluz';s.crossOrigin='anonymous';document.head.appendChild(s);
})();
