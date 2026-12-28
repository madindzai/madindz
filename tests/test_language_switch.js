const fs=require('fs'),assert=require('assert');let n=0;const ok=(c,m)=>{assert(c,m);n++};
const s=fs.readFileSync('integrated.js','utf8'),idx=fs.readFileSync('index.html','utf8');
function extract(name){let i=s.indexOf('const '+name+'=');let j=s.indexOf('{',i),d=0,inS=null,esc=false;for(let k=j;k<s.length;k++){let c=s[k];if(inS){if(esc)esc=false;else if(c==='\\')esc=true;else if(c===inS)inS=null;continue}if(c==="'"||c==='"'||c==='`'){inS=c;continue}if(c==='{')d++;if(c==='}'){d--;if(!d)return s.slice(j,k+1)}}}
const REMAIN=eval('('+extract('REMAIN')+')');for(const a of ['LANGX','LANGF','LANGE'])global[a]=eval(s.match(new RegExp('const '+a+'=(\\[[^;]*\\]);'))[1]);LANGX.forEach((k,i)=>{REMAIN.fr[k]=LANGF[i];REMAIN.en[k]=LANGE[i]}),EXTRA=eval('('+extract('EXTRA')+')'),T=eval('('+extract('T')+')');
ok(Object.keys(REMAIN.fr).every(k=>k in REMAIN.en),'every fr key has en');
ok(Object.keys(REMAIN.en).every(k=>k in REMAIN.fr),'every en key has fr');
for(const k of ['هاك نتيجة واجدة','بلا حساب','أعمق','سجّل صوتك','لخّص','بالدارجة','قصّر','مثال','الخطوة الجاية','محادثة جديدة','بضغطة وحدة','نشر فيسبوك/إنستغرام — قريباً','متقدم — للمتمرسين برك','سجّل مجاناً','مسح صامت — بلا تأكيد','جهّز الخطة','نوافق على هاد الفعل'])
  ok(REMAIN.fr[k]&&REMAIN.en[k],'dict covers '+k);
ok(T.ar.brand==='هاك نتيجة واجدة'&&T.ar.sub==='بلا حساب'&&T.fr.sub&&T.en.sub&&!s.includes('قلب واحد'),'one slogan all langs');
ok(!JSON.stringify(EXTRA.ar).includes('اضغط مرتين'),'no stale double-tap wipe copy');
ok(EXTRA.ar.micLabel==='سجّل صوتك','mic label matches UI');
ok(Object.keys(EXTRA.ar).every(k=>k in EXTRA.fr&&k in EXTRA.en),'EXTRA parity');
ok(s.includes("document.documentElement.dir=lang==='ar'?'rtl':'ltr'"),'RTL/LTR switch');
ok(s.includes("localStorage.setItem('madindz-lang',lang)"),'persisted');
ok(s.includes('applyLang(lang)'),'applied on boot from storage');
ok(idx.includes('integrated.js?v=2026d29u'),'cache bump');
console.log('language_switch',n+'/'+n);
