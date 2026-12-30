/* Language complete (owner 29 Dec 2026): fr/en must not show half Arabic.
   Every visible Arabic UI string must translate with zero Arabic left. */
const fs=require('fs'),assert=require('assert');let n=0;const ok=(c,m)=>{assert(c,m);n++};
const i18n=fs.readFileSync('i18n-dict.js','utf8');
const m=i18n.match(/var DICT=(\{[\s\S]*?\});\nvar lang=/);ok(m,'i18n dict present');
const DICT=JSON.parse(m[1]);
ok(Object.keys(DICT.fr).length>1000,'dict large '+Object.keys(DICT.fr).length);
ok(Object.keys(DICT.fr).every(k=>k in DICT.en),'fr/en parity');
ok(Object.keys(DICT.en).every(k=>k in DICT.fr),'en/fr parity');
for(const l of ['fr','en'])for(const [k,v] of Object.entries(DICT[l]))
  ok(k==='العربية'||!/[\u0600-\u06FF]/.test(v),l+' value has no Arabic: '+k);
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
  ok(v==='العربية'||!/[\u0600-\u06FF]/.test(tr(v,l)),l+' complete '+f+': '+v+' => '+tr(v,l));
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
ok(fs.readFileSync('studio/dict-studio.js','utf8').includes('Object.assign(window.MDZ_UI_TEXT_DATA'),'studio full dict');
ok(studio.includes('mdzEnsureDict')&&studio.includes('dict-studio.js?v='),'studio dict loads on demand');
ok(!studio.includes('const MDZ_UI_TEXT = {"'),'studio dict not in first load');
const css=fs.readFileSync('madindz.css','utf8');
ok(css.includes('html[dir=ltr] #sheetSettings.show{transform:none}'),'settings visible in LTR');
const integrated=fs.readFileSync('integrated.js','utf8');
ok(fs.readFileSync('dict-main.js','utf8').includes('window.__MDZ_DICT=REMAIN'),'main full dict');
ok(integrated.includes('ensureDict')&&integrated.includes('dict-main.js?v='),'dict loads on demand');
ok(!integrated.includes('const REMAIN={fr:{"'),'dict not in first load');
console.log('language_complete',n+'/'+n,'strings',seen.size);
// Regression 2026-12-29 (owner device): dictionary split deleted the
// origText WeakMaps, so translateRemaining crashed on every load and
// fr/en stayed half Arabic; studio had the same undefined-map crash.
ok(integrated.includes('const origText=new WeakMap()'),'integrated origText defined');
ok(studio.includes('const mdzOrigText=new WeakMap()'),'studio mdzOrigText defined');
// One dictionary source across main lazy dict, i18n pages and studio.
const dm=fs.readFileSync('dict-main.js','utf8');
const REMAIN=JSON.parse(dm.match(/const REMAIN=(\{[\s\S]*\});\nwindow\.__MDZ_DICT/)[1]);
ok(Object.keys(REMAIN.fr).length===Object.keys(DICT.fr).length,'dict-main/i18n same size');
ok(Object.keys(REMAIN.fr).every(k=>REMAIN.fr[k]===DICT.fr[k]&&REMAIN.en[k]===DICT.en[k]),'dict-main == i18n values');
const studioDict=fs.readFileSync('studio/dict-studio.js','utf8');
const studioPairs=JSON.parse(studioDict.match(/Object\.assign\(window\.MDZ_UI_TEXT_DATA,(\{[\s\S]*?\})\);\nObject\.assign\(window\.MDZ_UI_TEXT_DATA,\{"،"/)[1]);
ok(Object.keys(REMAIN.fr).every(k=>studioPairs[k]&&studioPairs[k][0]===REMAIN.fr[k]&&studioPairs[k][1]===REMAIN.en[k]),'studio dict == main dict');
// French must not be English in disguise; dangerous mistranslation fixed.
const sameOk=new Set(['Studio','WhatsApp','Normal','Mode','Darija','Code','TikTok','Oran','Blida','Mostaganem','Service','Facebook','Constantine','Tlemcen','Source','WhatsApp</button>','Navigation','Auto','MC Alger','JS Kabylie','Image','Instagram','Ouargla','USM Alger','USM El Harrach','YouTube','Marketing','Interface','Darija','Annaba','MADINDZ — Tech','Menu · Tech','Chabab Belouizdad','Menu','العربية','CR Belouizdad','ES Sétif','s',',']);
for(const k of Object.keys(REMAIN.fr))
  ok(REMAIN.fr[k]!==REMAIN.en[k]||sameOk.has(REMAIN.fr[k]),'fr not english: '+k+' => '+REMAIN.fr[k]);
ok(REMAIN.fr['اضغط مرتين للتأكيد']==='Appuie deux fois pour confirmer','wipe confirm fr honest');
ok(REMAIN.en['اضغط مرتين للتأكيد']==='Press twice to confirm','wipe confirm en honest');
for(const k of ['تجارة حية','قريباً','تجربة','معاينة حية','اصنع الفيديو','حضّر مسودة داخل MADINDZ'])
  ok(REMAIN.fr[k]&&REMAIN.en[k],'runtime key covered: '+k);
// First screen quick actions visible; dead soon tiles hidden in sheets.
const cssMain=fs.readFileSync('madindz.css','utf8');
ok(!cssMain.includes('.proChoices,.chips{display:none}'),'quick chips visible');
ok(cssMain.includes('.sheet .tile[data-feature-state="soon"]{display:none}'),'soon tiles hidden');
console.log('language_regression',n+'/'+n);
