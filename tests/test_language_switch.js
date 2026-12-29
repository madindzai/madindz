const fs=require('fs'),assert=require('assert');let n=0;const ok=(c,m)=>{assert(c,m);n++};
const s=fs.readFileSync('integrated.js','utf8'),idx=fs.readFileSync('index.html','utf8');
const d=fs.readFileSync('dict-main.js','utf8'); /* fr/en dict loads on demand */
function extract(name,src){src=src||s;let i=src.indexOf('const '+name+'=');let j=src.indexOf('{',i),d=0,inS=null,esc=false;for(let k=j;k<src.length;k++){let c=src[k];if(inS){if(esc)esc=false;else if(c==='\\')esc=true;else if(c===inS)inS=null;continue}if(c==="'"||c==='"'||c==='`'){inS=c;continue}if(c==='{')d++;if(c==='}'){d--;if(!d)return src.slice(j,k+1)}}}
const REMAIN=eval('('+extract('REMAIN',d)+')');for(const a of ['LANGX','LANGF','LANGE'])global[a]=eval(d.match(new RegExp('const '+a+'=(\\[[^;]*\\]);'))[1]);LANGX.forEach((k,i)=>{REMAIN.fr[k]=LANGF[i];REMAIN.en[k]=LANGE[i]});for(const m of d.matchAll(/Object\.assign\(REMAIN\.(fr|en),(\{[\s\S]*?\})\);/g))Object.assign(REMAIN[m[1]],eval('('+m[2]+')'));EXTRA=eval('('+extract('EXTRA')+')'),T=eval('('+extract('T')+')');
ok(Object.keys(REMAIN.fr).every(k=>k in REMAIN.en),'every fr key has en');
ok(Object.keys(REMAIN.en).every(k=>k in REMAIN.fr),'every en key has fr');
for(const k of ['هاك نتيجة واجدة','بلا حساب','أعمق','سجّل صوتك','لخّص','بالدارجة','قصّر','مثال','الخطوة الجاية','محادثة جديدة','بضغطة وحدة','النشر المباشر غير متاح','متقدم — للمتمرسين برك','سجّل مجاناً','اضغط مرتين للتأكيد','جهّز الخطة','نوافق على هاد الفعل'])
  ok(REMAIN.fr[k]&&REMAIN.en[k],'dict covers '+k);
ok(T.ar.brand==='هاك نتيجة واجدة'&&T.ar.sub==='بلا حساب'&&T.fr.sub&&T.en.sub&&!s.includes('قلب واحد'),'one slogan all langs');
ok(JSON.stringify(EXTRA.ar).includes('اضغط مرتين'),'wipe confirm copy present');
ok(EXTRA.ar.micLabel==='سجّل صوتك','mic label matches UI');
ok(Object.keys(EXTRA.ar).every(k=>k in EXTRA.fr&&k in EXTRA.en),'EXTRA parity');
ok(s.includes("document.documentElement.dir=lang==='ar'?'rtl':'ltr'"),'RTL/LTR switch');
ok(s.includes("localStorage.setItem('madindz-lang',lang)"),'persisted');
ok(s.includes('applyLang(lang)'),'applied on boot from storage');
ok(/integrated\.js\?v=[0-9a-f]{12}/.test(idx),'cache bump');
console.log('language_switch',n+'/'+n);
