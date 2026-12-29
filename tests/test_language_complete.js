/* Language complete (owner 29 Dec 2026): fr/en must not show half Arabic.
   Every visible Arabic UI string must translate with zero Arabic left. */
const fs=require('fs'),assert=require('assert');let n=0;const ok=(c,m)=>{assert(c,m);n++};
const i18n=fs.readFileSync('i18n.js','utf8');
const m=i18n.match(/var DICT=(\{[\s\S]*?\});\nvar lang=/);ok(m,'i18n dict present');
const DICT=JSON.parse(m[1]);
ok(Object.keys(DICT.fr).length>1000,'dict large '+Object.keys(DICT.fr).length);
ok(Object.keys(DICT.fr).every(k=>k in DICT.en),'fr/en parity');
ok(Object.keys(DICT.en).every(k=>k in DICT.fr),'en/fr parity');
for(const l of ['fr','en'])for(const [k,v] of Object.entries(DICT[l]))
  ok(!/[\u0600-\u06FF]/.test(v),l+' value has no Arabic: '+k);
function tr(v,l){const dict=DICT[l];const key=String(v).trim();if(!key||!/[\u0600-\u06FF]/.test(key))return v;
 const bare=key.replace(/^[^\p{L}]+/u,'');if(dict[key])return String(v).replace(key,dict[key]);
 const hit=dict[bare];if(hit)return String(v).replace(key,bare?key.slice(0,key.length-bare.length)+hit:hit);
 let out=String(v);const ks=Object.keys(dict).sort((a,b)=>b.length-a.length);
 for(const k of ks){if((k.length<3&&k!=='،')||!out.includes(k))continue;let res='',idx=0;
  while(true){const at=out.indexOf(k,idx);if(at<0){res+=out.slice(idx);break}
   const before=at>0?out[at-1]:'',after=out[at+k.length]||'';
   if(/[\u0600-\u06FF]/.test(before)||/[\u0600-\u06FF]/.test(after)){res+=out.slice(idx,at+k.length);idx=at+k.length;continue}
   res+=out.slice(idx,at)+dict[k];idx=at+k.length}out=res}return out}
const files=['index.html','madindz.js','hybrid.js','auth.js','resilience.js','boot.js','extras.js','proactive.js','dynamic-voice.js','tech.html','tech.js','today.html','today.js','studio/index.html','privacy.html','terms.html','data-deletion.html','404.html'];
const seen=new Map();
for(const f of files){const src=fs.readFileSync(f,'utf8');
 const re=/'((?:\\.|[^'\\\n])*)'|"((?:\\.|[^"\\\n])*)"|`((?:\\.|[^`\\])*)`/g;let mm;
 while(mm=re.exec(src)){const v=(mm[1]||mm[2]||mm[3]||'').trim();
  if(/[\u0600-\u06FF]/.test(v)&&v.length>=2&&v.length<=160&&!v.includes('${')&&!seen.has(v))seen.set(v,f)}
 if(f.endsWith('.html')){
  for(const t of src.replace(/<script[\s\S]*?<\/script>/g,'').replace(/<style[\s\S]*?<\/style>/g,'').split(/<[^>]+>/)){
   const v=t.trim();if(/[\u0600-\u06FF]/.test(v)&&v.length<=200&&!seen.has(v))seen.set(v,f)}
  for(const a of src.matchAll(/(?:placeholder|title|aria-label|alt|content)="([^"]*[\u0600-\u06FF][^"]*)"/g)){
   const v=a[1].trim();if(v.length<=200&&!seen.has(v))seen.set(v,f)}}}
for(const [v,f] of seen)for(const l of ['fr','en'])
  ok(!/[\u0600-\u06FF]/.test(tr(v,l)),l+' complete '+f+': '+v+' => '+tr(v,l));
// No substring mangling inside Arabic words
ok(tr('امسح','fr')==='Effacer','exact word, no mangling');
ok(!/[\u0600-\u06FF]/.test(tr('واش حاب تدير؟','fr')),'hero fr complete');
ok(!/[\u0600-\u06FF]/.test(tr('قائمة','en')),'menu en complete');
// Pages without language layer now have it; studio sets dir; settings open in LTR
for(const f of ['tech.html','today.html','privacy.html','terms.html','data-deletion.html','404.html'])
  ok(fs.readFileSync(f,'utf8').includes('/i18n.js?v='),f+' loads i18n');
ok(i18n.includes("document.documentElement.dir=lang==='ar'?'rtl':'ltr'"),'i18n dir switch');
const studio=fs.readFileSync('studio/studio.js','utf8');
ok(studio.includes("documentElement.dir = MDZ_LANG"),'studio dir switch');
ok(studio.includes('Object.assign(MDZ_UI_TEXT'),'studio full dict');
const css=fs.readFileSync('madindz.css','utf8');
ok(css.includes('html[dir=ltr] #sheetSettings.show{transform:none}'),'settings visible in LTR');
const integrated=fs.readFileSync('integrated.js','utf8');
ok(fs.readFileSync('dict-main.js','utf8').includes('Object.assign(REMAIN.fr'),'main full dict');
ok(integrated.includes('ensureDict')&&integrated.includes('dict-main.js?v='),'dict loads on demand');
ok(!integrated.includes('Object.assign(REMAIN.fr,{"'),'dict not in first load');
console.log('language_complete',n+'/'+n,'strings',seen.size);
