const fs=require('fs'),assert=require('assert');let n=0;const ok=(c,m)=>{assert(c,m);n++};
const s=fs.readFileSync('integrated.js','utf8'),idx=fs.readFileSync('index.html','utf8');
const d=fs.readFileSync('dict-main.js','utf8'); /* fr/en dict loads on demand */
function extract(name,src){src=src||s;let i=src.indexOf('const '+name+'=');let j=src.indexOf('{',i),d=0,inS=null,esc=false;for(let k=j;k<src.length;k++){let c=src[k];if(inS){if(esc)esc=false;else if(c==='\\')esc=true;else if(c===inS)inS=null;continue}if(c==="'"||c==='"'||c==='`'){inS=c;continue}if(c==='{')d++;if(c==='}'){d--;if(!d)return src.slice(j,k+1)}}}
const REMAIN=JSON.parse(d.match(/const REMAIN=(\{[\s\S]*\});\nwindow\.__MDZ_DICT/)[1]);EXTRA=eval('('+extract('EXTRA')+')'),T=eval('('+extract('T')+')');
ok(Object.keys(REMAIN.fr).every(k=>k in REMAIN.en),'every fr key has en');
ok(Object.keys(REMAIN.en).every(k=>k in REMAIN.fr),'every en key has fr');
for(const k of ['إليك نتيجة جاهزة','بلا حساب','أعمق','سجّل صوتك','لخّص','بالدارجة','قصّر','مثال','الخطوة الجاية','محادثة جديدة','بضغطة وحدة','النشر المباشر غير متاح','متقدم — للمتمرسين برك','سجّل مجاناً','نقرة واحدة، وتقدر تتراجع','جهّز الخطة','نوافق على هاد الفعل'])
  ok(REMAIN.fr[k]&&REMAIN.en[k],'dict covers '+k);
ok(T.ar.hero==='واش حاب تدير؟'&&T.ar.herop==='هنا نتيجة'&&T.fr.herop&&T.en.herop&&!T.ar.brand&&!s.includes('قلب واحد'),'hero two lines all langs, no brand writing');
ok(JSON.stringify(EXTRA.ar).includes('اضغط مرتين'),'wipe confirm copy present');
ok(EXTRA.ar.micLabel==='سجّل صوتك','mic label matches UI');
ok(Object.keys(EXTRA.ar).every(k=>k in EXTRA.fr&&k in EXTRA.en),'EXTRA parity');
ok(s.includes("document.documentElement.dir=lang==='ar'?'rtl':'ltr'"),'RTL/LTR switch');
ok(s.includes("localStorage.setItem('madindz-lang',lang)"),'persisted');
ok(s.includes('applyLang(lang)'),'applied on boot from storage');
ok(/integrated\.js\?v=[0-9a-f]{12}/.test(idx),'cache bump');
console.log('language_switch',n+'/'+n);
