/* MADINDZ i18n loader — the fr/en dictionary (i18n-dict.js, ~350KB)
   loads only when the interface language is fr/en, so Arabic pages
   (tech, today, poster, legal) stay light. Same MADINDZI18N API. */
(function(){'use strict';
var lang='ar';try{var q=new URLSearchParams(location.search).get('lang');var s=q||localStorage.getItem('madindz-lang')||'ar';lang=['ar','fr','en'].indexOf(s)>=0?s:'ar';if(q&&lang===q)localStorage.setItem('madindz-lang',lang)}catch(e){}
function boot(){try{var g=new URLSearchParams(location.search).get('goal');if(g&&location.hostname==='poster.madindz.eu.org'){sessionStorage.setItem('madindz-poster-goal',g.slice(0,600));document.querySelectorAll('a[href*="#poster"]').forEach(function(a){a.href='https://madindz.eu.org/#poster'})}}catch(e){}}
if(lang==='ar'){
 document.documentElement.lang='ar';document.documentElement.dir='rtl';
 window.MADINDZI18N={apply:function(){},setLang:function(l){try{localStorage.setItem('madindz-lang',l)}catch(e){}location.search='?lang='+l},tr:function(v){return v},get lang(){return 'ar'},dict:{fr:{},en:{}}};
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
 return;
}
var s=document.createElement('script');s.src='/i18n-dict.js?v=27b687134ee8';s.integrity='sha384-ETC2J1X444/v/aitfpe5xIHte6CigE7iSF/RnTKQxmt9QGwPPT/aD3WLKQ/bdDuu';s.crossOrigin='anonymous';document.head.appendChild(s);
})();
