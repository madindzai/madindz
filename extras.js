/* MADINDZ extras (local slices): account auto-sync (registered only), conversation
   list/search/pin/archive, saved memories list/edit/delete (mock D1 via
   local memories labelled), TTS read-aloud + voice settings,
   PWA registration. Sync is automatic for Gmail-registered only (/api/sync);
   guest stays local with no sync promise; export/import is backup. */
(()=>{const $=id=>document.getElementById(id);
const load=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k)||'null');return v??d}catch(e){return d}};
const save=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid=()=>crypto.randomUUID?crypto.randomUUID():'id-'+Date.now()+'-'+Math.random().toString(16).slice(2);

/* ---------- conversations list/search/pin/archive ---------- */
const CONV_KEY='madindz-conversations-v1',ACTIVE_KEY='madindz-active-conv';
let convs=load(CONV_KEY,[]);if(!Array.isArray(convs))convs=[];
let activeId=localStorage.getItem(ACTIVE_KEY)||'';
const currentMsgs=()=>{const s=load('madindz-real-chat-v1',null);
  return s&&Array.isArray(s.msgs)?s.msgs.filter(m=>m&&(m.role==='user'||m.role==='assistant')):[]};
let lastRawChat='';
function syncActive(){if(document.hidden)return;
 let raw='';try{raw=localStorage.getItem('madindz-real-chat-v1')||''}catch(e){}
 if(raw===lastRawChat)return;lastRawChat=raw;
 const msgs=currentMsgs();if(!msgs.length)return;
  let c=convs.find(x=>x.id===activeId);
  if(!c){c={id:uid(),pinned:false,archived:false,msgs:[],updated:Date.now()};convs.unshift(c);activeId=c.id;
    localStorage.setItem(ACTIVE_KEY,activeId);}
  const sig=JSON.stringify(msgs);
  if(JSON.stringify(c.msgs)!==sig){c.msgs=msgs;c.updated=Date.now();
    c.title=(msgs.find(m=>m.role==='user')?.content||'محادثة').slice(0,60);save(CONV_KEY,convs);renderConvs();}}
setInterval(syncActive,2500);
const btn=document.createElement('button');btn.type='button';btn.className='iconbtn';btn.id='openChats';
btn.setAttribute('aria-label','محادثاتي');btn.title='محادثاتي';btn.innerHTML='<span aria-hidden="true"></span>';
$('newChat').before(btn);
const sheet=document.createElement('section');sheet.className='sheet';sheet.id='sheetChats';sheet.hidden=true;sheet.setAttribute('inert','');sheet.setAttribute('aria-hidden','true');
sheet.setAttribute('inert','');sheet.setAttribute('aria-hidden','true');sheet.setAttribute('role','dialog');sheet.setAttribute('aria-modal','false');sheet.setAttribute('aria-labelledby','chatsTitle');
sheet.innerHTML=`<div class="gripwrap" data-grip><div class="grip"></div></div>
<h2 id="chatsTitle">محادثاتي</h2>
<p class="lead">المسجل بـ Gmail تتزامن محادثاتو وحدها بين أجهزتو. الضيف محلي على هذا الجهاز برك.</p>
<label class="srch"><input id="convSearch" type="search" placeholder="ابحث في محادثاتك…" aria-label="ابحث في محادثاتك"></label>
<label class="chk"><input type="checkbox" id="showArchived"> بيّن المؤرشفة</label>
<div id="convList"></div>
`;
document.body.appendChild(sheet);
function renderConvs(){const list=$('convList');if(!list)return;
  const q=($('convSearch')?.value||'').trim().toLowerCase(),showA=$('showArchived')?.checked;
  const items=convs.filter(c=>(showA||!c.archived)&&(!q||
    (c.title||'').toLowerCase().includes(q)||
    c.msgs.some(m=>String(m.content).toLowerCase().includes(q))))
    .sort((a,b)=>(b.pinned-a.pinned)||(b.updated-a.updated));
  list.innerHTML=items.length?items.map(c=>`<div class="convRow${c.id===activeId?' active':''}" data-id="${esc(c.id)}">
    <button type="button" class="convOpen" data-open="${esc(c.id)}"><b>${c.pinned?'':''}${esc(c.title||'محادثة')}</b>
    <span>${c.msgs.length} رسالة${c.archived?' · مؤرشفة':''}</span></button>
    <button type="button" data-pin="${esc(c.id)}" aria-label="ثبّت ولا نحّي التثبيت">${c.pinned?'':''}</button>
    <button type="button" data-arch="${esc(c.id)}" aria-label="أرشف ولا رجّع">${c.archived?'↩️':''}</button>
    <button type="button" data-del="${esc(c.id)}" aria-label="امسح المحادثة"></button></div>`).join('')
    :'<p class="lead">ما عندكش محادثات هنا درك — ابدأ وحدة وترجع تلقاها.</p>';
  list.querySelectorAll('[data-open]').forEach(b=>b.onclick=()=>openConv(b.dataset.open));
  list.querySelectorAll('[data-pin]').forEach(b=>b.onclick=()=>{const c=convs.find(x=>x.id===b.dataset.pin);
    if(c){c.pinned=!c.pinned;save(CONV_KEY,convs);renderConvs();}});
  list.querySelectorAll('[data-arch]').forEach(b=>b.onclick=()=>{const c=convs.find(x=>x.id===b.dataset.arch);
    if(c){c.archived=!c.archived;save(CONV_KEY,convs);renderConvs();
      toast(c.archived?'تأرشفت — ترجعها من «بيّن المؤرشفة».':'↩️ رجعت للقائمة.');}});
  list.querySelectorAll('[data-del]').forEach(b=>b.onclick=()=>{
    const wasActive=b.dataset.del===activeId;
    convs=convs.filter(x=>x.id!==b.dataset.del);
    save(CONV_KEY,convs);
    /* Deleting the ACTIVE conversation must also clear the current
       chat copy, or syncActive resurrects it into the list in 2.5s. */
    if(wasActive){activeId='';lastRawChat='';
      try{localStorage.removeItem(ACTIVE_KEY);
        localStorage.removeItem('madindz-real-chat-v1')}catch(e){}
      toast('تمسحت المحادثة من هذا الجهاز.');
      setTimeout(()=>location.reload(),350);return}
    renderConvs();toast('تمسحت المحادثة من هذا الجهاز.');});}
function openConv(id){const c=convs.find(x=>x.id===id);if(!c)return;syncActive();
  activeId=id;localStorage.setItem(ACTIVE_KEY,id);
  save('madindz-real-chat-v1',{msgs:c.msgs,lastIdea:c.title||'',savedAt:Date.now()});
  location.reload();}
$('convSearch').addEventListener('input',renderConvs);
$('showArchived').addEventListener('change',renderConvs);
btn.onclick=()=>{syncActive();renderConvs();openSheet('sheetChats');};
/* new chat: keep the old one in the list instead of wiping it */
$('newChat').addEventListener('click',()=>{syncActive();
  activeId='';localStorage.removeItem(ACTIVE_KEY);},true);
renderConvs();

/* Reply read-aloud uses the device Arabic voice so the result is
   heard now; the approved sample stays a sample, never a fake clone. */
const VOICE_KEY='madindz-voice-prefs';
let vp={auto:false};
save(VOICE_KEY,vp);
let speaking=false;
function stopSpeak(){speaking=false;if('speechSynthesis' in window)speechSynthesis.cancel();}
window.MADINDZSpeak=(text)=>{
 if(!('speechSynthesis' in window))return false;
 const clean=String(text||'').replace(/```[\s\S]*?```/g,' ').replace(/[#>*_`\[\]()]/g,' ').replace(/https?:\/\/\S+/g,' ').replace(/\s+/g,' ').trim().slice(0,1200);
 if(!clean)return false;
 const u=new SpeechSynthesisUtterance(clean);
 u.lang=/[\u0600-\u06FF]/.test(clean)?'ar-DZ':'fr-FR';
 const vs=speechSynthesis.getVoices().filter(v=>v.lang&&v.lang.toLowerCase().startsWith(u.lang.slice(0,2)));
 if(vs.length)u.voice=vs.find(v=>/dz|ma|tn/i.test(v.lang))||vs[0];
 u.onend=u.onerror=()=>{speaking=false};
 speaking=true;speechSynthesis.cancel();speechSynthesis.speak(u);return true;};
window.MADINDZVoice={stopSpeak,get speaking(){return speaking},get ttsConfigured(){return 'speechSynthesis' in window}};

/* ---------- settings injections: voice, memories, account ---------- */
const settings=$('sheetSettings');
const sec=document.createElement('div');sec.id='extrasSettings';
sec.innerHTML=`
<details class="settingsFold" data-settings-extra="memory"><summary><svg class="icSvg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="8"/><path d="M12 4v16M8 7c2 1 2 3 0 4M16 7c-2 1-2 3 0 4M8 14c2 1 2 2 0 3M16 14c-2 1-2 2 0 3"/></svg> يتذكر عني</summary>
<div class="setcard settingsGroup settingsMemoryCard">
 <div class="srow"><span class="tx"><b>محادثة بلا ذاكرة</b><span>هذه المحادثة لا تُحفظ ولا تستعمل الذاكرة</span></span><button type="button" class="switch" id="swNoMemory" role="switch" aria-checked="false" aria-label="محادثة بلا ذاكرة"></button></div>
 <p class="panel noBorder">نص برك، بموافقتك قبل الحفظ — لا صور لا فيديوهات. تقدر تعدّل ولا تمسح أي ذكرى.</p>
 <div id="memList"><p class="lead padInline">اضغط «جيب ذكرياتي» باش تشوف واش تحفظ.</p></div>
 <button type="button" class="srow" id="memLoad" data-feature="memory" hidden><span class="ic"><svg class="icSvg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="8"/><path d="M12 4v16M8 7c2 1 2 3 0 4M16 7c-2 1-2 3 0 4M8 14c2 1 2 2 0 3M16 14c-2 1-2 2 0 3"/></svg></span><span class="tx"><b>جيب ذكرياتي</b><span id="memSource">من ذاكرتك المحفوظة إذا واجدة</span></span><span class="chev" aria-hidden="true">‹</span></button>
 <label class="srow col"><span class="tx"><b>زيد ذكرى بيدك</b><span>نص قصير برك</span></span>
  <input id="memNew" maxlength="300" placeholder="مثال: محلي يبيع عسل طبيعي" aria-label="ذكرى جديدة"></label>
 <label class="chk padInline"><input type="checkbox" id="memConsent"> نوافق على حفظ هذا النص في الذاكرة</label>
 <button type="button" class="srow" id="memAdd" data-feature="memory"><span class="ic"><svg class="icSvg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg></span><span class="tx"><b>احفظ الذكرى</b><span>بلا موافقة ما يتحفظ والو</span></span><span class="chev" aria-hidden="true">‹</span></button>
</div></details>
<details class="settingsFold" data-settings-extra="account"><summary><svg class="icSvg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/></svg> لوحة أعمالي</summary>
<div class="setcard settingsGroup settingsAccountCard">
 <p class="panel noBorder" id="dashState">كل واحد يشوف أعمالو برك: مهام، وسائط، ذاكرة، محادثات.</p>
 <div id="dashList"></div>
 <button type="button" class="srow" id="dashLoad" data-feature="dashboard"><span class="ic"><svg class="icSvg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/></svg></span><span class="tx"><b>جيب أعمالي</b><span>أعمالك من الخادم إذا واجدة</span></span><span class="chev" aria-hidden="true">‹</span></button>
</div></details>
<details class="settingsFold" data-settings-extra="account"><summary><svg class="icSvg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/></svg> حسابي والنقل بين الأجهزة</summary>
<div class="setcard settingsGroup settingsAccountCard">
 <p class="panel noBorder" id="accountState"></p>
 <button type="button" class="srow" id="syncExport" data-feature="transfer"><span class="ic"><svg class="icSvg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v11M7 11l5 5 5-5M4 20h16"/></svg></span><span class="tx"><b>صدّر كلش للنقل</b><span>محادثات + ذكريات + إعدادات، بلا صور لا فيديوهات</span></span><span class="chev" aria-hidden="true">‹</span></button>
 <label class="srow"><span class="ic"><svg class="icSvg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20V9M7 14l5-5 5 5M4 4h16"/></svg></span><span class="tx"><b>استورد من جهاز آخر</b><span>ملف صدّرتو من MADINDZ</span></span>
  <input type="file" id="syncImport" accept="application/json" aria-label="استورد ملف MADINDZ"></label>
<p class="setsec settingsExtraTitle">بياناتك على جهازك</p>
<div class="setcard settingsGroup"><p class="panel noBorder" id="usageState">بياناتك تبقى على جهازك، وتقدر تمسحها وقت ما تحب من الإعدادات.</p></div></div></details>`;
/* Settings Drawer order: saved memories live with Memory; work and
   account transfer live with Account, never as a scattered tail. */
const memorySlot=$('extrasMemorySlot'),accountSlot=$('extrasAccountSlot');
if(memorySlot&&accountSlot){
  sec.querySelectorAll('[data-settings-extra="memory"]').forEach(el=>memorySlot.appendChild(el));
  sec.querySelectorAll('[data-settings-extra="account"]').forEach(el=>accountSlot.appendChild(el));
}else settings.appendChild(sec);
const usageBtn=$('usageLoad');if(usageBtn)usageBtn.onclick=()=>{const el=$('usageState');if(el)el.textContent='بياناتك على جهازك خفيفة، وتقدر تمسحها وقت ما تحب من الإعدادات.'};
/* Memories are local on this device by design; /api/sync carries them
   for signed-in users. The old memory subroutes never existed
   server-side (405/404) and the fallback hid that behind a success
   toast, so no dead call is made here anymore. */
const MEM_LOCAL='madindz-memories-local';let memItems=[],memFrom='local',serverMems=[];
/* Same memory rule as proactive/worker: strip phone/email/secret/price/media */
const cleanMemText=t=>String(t??'')
 .replace(/data:(?:image|video|audio)\/[^\s]+/gi,' ')
 .replace(/[\w.+-]+@[\w-]+\.[\w.]+/g,' ')
 .replace(/\b(?:sk-[A-Za-z0-9_-]{10,}|ghp_[A-Za-z0-9]{10,}|github_pat_[A-Za-z0-9_]{10,}|Bearer\s+\S+|(?:api[_-]?key|password|passwd|secret|token)\s*[:=]\s*\S+)/gi,' ')
 .replace(/(?:\+213|00213|0)[\s.-]?(?:5|6|7)(?:[\s.-]?\d){8}/g,' ')
 .replace(/(?:سعر\s+الجملة|بالجملة|wholesale)[^\n،,.]*/gi,' ')
 .replace(/\d[\d\s.,]*\s*(?:دج|دينار(?:اً|ا)?|DA|DZD|ألف|الف)(?![\u0600-\u06FF])/gi,' ')
 .replace(/\s+/g,' ').trim().slice(0,300);
/* Local memory rotation: essential facts stay, ordinary notes expire
   after 90 days, total capped at 30 newest. Runs on every load/save. */
const memKind=t=>/(اسمي|اسم|مدينه|مدينة|ولايه|ولاية|مهنه|مهنة|لغه|لغة|هدف|نفضل|احب|أحب)/.test(t)?'essential':'note';
const validMems=v=>{const now=Date.now();return (Array.isArray(v)?v:[])
 .filter(m=>m&&typeof m==='object'&&typeof m.text==='string'&&m.id!=null)
 .map(m=>{const text=cleanMemText(m.text);return{id:String(m.id),
   kind:m.kind==='essential'||memKind(text)==='essential'?'essential':'note',
   text,ts:Number(m.ts)||now}})
 .filter(m=>m.text.length>=2&&(m.kind==='essential'||now-m.ts<90*864e5))
 .sort((a,b)=>b.ts-a.ts).slice(0,30)};
async function loadMems(){memItems=validMems(load(MEM_LOCAL,[]));save(MEM_LOCAL,memItems);memFrom='local';
  $('memSource').textContent='ذكريات هذا الجهاز والخادم — كل واحدة تُمسح وحدها';
  renderMems();
  try{const deviceId=localStorage.getItem('madindz-device')||'';
    if(deviceId){const r=await fetch('/api/memory',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({deviceId,workspace:'*',action:'list'})});
      const d=await r.json().catch(()=>({}));
      if(r.ok&&Array.isArray(d.memories)){serverMems=d.memories.filter(m=>m&&m.id&&m.text).map(m=>({id:String(m.id),text:cleanMemText(m.text)}));renderMems();}}
  }catch(e){}}
function renderMems(){const box=$('memList');
  box.innerHTML=memItems.length?memItems.map(m=>`<div class="convRow" data-mem="${esc(m.id)}">
    <span class="convOpen"><b>${esc(m.text)}</b><span>${esc(m.kind||'note')}</span></span>
    <button type="button" data-medit="${esc(m.id)}" aria-label="عدّل الذكرى"><svg class="icSvg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20l1-4L16.5 4.5a2.1 2.1 0 0 1 3 3L8 19z"/></svg></button>
    <button type="button" data-mdel="${esc(m.id)}" aria-label="امسح الذكرى"><svg class="icSvg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6"/></svg></button></div>`).join('')
    :'<p class="lead padInline">ما عندكش ذكريات محفوظة درك.</p>';
  if(serverMems.length)box.innerHTML+=serverMems.map(m=>`<div class="convRow" data-smem="${esc(m.id)}">
    <span class="convOpen"><b>${esc(m.text)}</b><span>على الخادم</span></span>
    <button type="button" data-smdel="${esc(m.id)}" aria-label="امسح هذه الذكرى من الخادم"><svg class="icSvg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6"/></svg></button></div>`).join('');
  box.querySelectorAll('[data-smdel]').forEach(b=>b.onclick=async()=>{
    b.disabled=true;
    try{const deviceId=localStorage.getItem('madindz-device')||'';
      const r=await fetch('/api/memory',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({deviceId,workspace:'*',action:'delete_one',id:b.dataset.smdel})});
      if(!r.ok)throw new Error('del');
      serverMems=serverMems.filter(x=>x.id!==b.dataset.smdel);
      toast('تمسحت الذكرى من الخادم.');renderMems();
    }catch(e){b.disabled=false;toast('ما تمسحتش الذكرى من الخادم. عاود بعد قليل.');}});
  box.querySelectorAll('[data-mdel]').forEach(b=>b.onclick=async()=>{
    save(MEM_LOCAL,validMems(load(MEM_LOCAL,[])).filter(x=>x.id!==b.dataset.mdel));
    toast('تمسحت الذكرى من هذا الجهاز.');loadMems();});
  box.querySelectorAll('[data-medit]').forEach(b=>b.onclick=()=>{
    const row=b.closest('[data-mem]'),m=memItems.find(x=>x.id===b.dataset.medit);if(!m)return;
    row.innerHTML=`<input class="memEdit" maxlength="300" value="${esc(m.text)}" aria-label="نص الذكرى">
      <button type="button" class="memSave">احفظ</button><button type="button" class="memCancel">لا</button>`;
    row.querySelector('.memCancel').onclick=renderMems;
    row.querySelector('.memSave').onclick=async()=>{const text=cleanMemText(row.querySelector('.memEdit').value);
      if(text.length<2){toast('النص فيه غير معلومات ما تتحفظش — ما تبدّل والو.');return}
      const all=validMems(load(MEM_LOCAL,[]));const it=all.find(x=>x.id===m.id);
      if(it)it.text=text;save(MEM_LOCAL,all);
      toast('تبدّلت الذكرى على هذا الجهاز.');loadMems();};});}
$('memLoad').onclick=loadMems;loadMems();
/* No-memory chat: session-only, honest and reversible. madindz.js
   gates memory use + chat persistence on this flag. */
(()=>{const sw=$('swNoMemory');if(!sw)return;
const sync=()=>{let on=false;try{on=sessionStorage.getItem('madindz-no-memory')==='1'}catch(e){}
 sw.setAttribute('aria-checked',String(on))};
sync();
sw.onclick=()=>{let on=false;try{on=sessionStorage.getItem('madindz-no-memory')==='1';
 if(on)sessionStorage.removeItem('madindz-no-memory');else sessionStorage.setItem('madindz-no-memory','1')}catch(e){}
 sync();toast(on?'رجعت الذاكرة كما كانت.':'محادثة بلا ذاكرة — هذه المحادثة لا تُحفظ.');};})();
$('memAdd').onclick=async()=>{const text=cleanMemText($('memNew').value);
  if(text.length<2){toast('اكتب ذكرى بلا هاتف لا سعر لا سر — ما تحفظ والو.');return}
  if(!$('memConsent').checked){toast('وافق على الحفظ أولاً — بلا موافقة ما يتحفظ والو.');return}
  const all=validMems(load(MEM_LOCAL,[]));all.unshift({id:uid(),kind:memKind(text),text,ts:Date.now()});save(MEM_LOCAL,validMems(all));
  $('memNew').value='';$('memConsent').checked=false;toast('تحفظت الذكرى على هذا الجهاز — نص برك.');loadMems();};

/* per-user dashboard: own jobs/media/memory/chats only (server-enforced) */
async function loadDashboard(){const st=$('dashState'),box=$('dashList');
 st.textContent='نجيبو أعمالك…';
 try{syncActive();
  if(syncSignedIn)await syncPush();
  const r=await fetch('/api/dashboard');const d=await r.json().catch(()=>({}));
  if(!r.ok)throw new Error(d.error||r.status);
  const scope=d.scope||{},counts=d.counts||{};
  st.textContent=scope.owner?'راك المالك — تشوف الكل مقنّع. ':
   ('أعمالك برك'+(scope.label?' ('+scope.label+')':'')+
    (d.role?' · الدور: '+d.role:'')+'. ');
  if(d.counts)st.textContent+='مهام '+(counts.jobs||0)+' · وسائط '+(counts.media||0)+
   ' · ذاكرة '+(counts.memory||0)+' · محادثات '+(counts.chats||0);
  const row=(icon,title,sub)=>`<div class="convRow"><span class="convOpen"><b>${icon} ${esc(title)}</b><span>${esc(sub)}</span></span></div>`;
  box.innerHTML=
   (d.jobs||[]).slice(0,10).map(j=>row('<svg class="icSvg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 8h14l-1 13H6zM9 8V6a3 3 0 0 1 6 0v2"/></svg>',j.caption||j.kind,j.status+' · '+j.ownerLabel)).join('')+
   (d.media||[]).slice(0,10).map(m=>row('<svg class="icSvg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="10" r="2"/><path d="M3 17l5-4 4 3 3-2 6 4"/></svg>',m.kind+' · '+m.provider,m.status+' · '+m.ownerLabel)).join('')+
   (d.memory||[]).slice(0,10).map(m=>row('<svg class="icSvg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="8"/><path d="M12 4v16M8 7c2 1 2 3 0 4M16 7c-2 1-2 3 0 4M8 14c2 1 2 2 0 3M16 14c-2 1-2 2 0 3"/></svg>',m.text||m.kind,m.kind)).join('')+
   (d.chats||[]).slice(0,10).map(c=>row('<svg class="icSvg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a8 8 0 0 1-8 8H4l2-3a8 8 0 1 1 15-5z"/></svg>',c.title||('محادثة · '+c.messages+' رسالة'),'محادثة')).join('')||
   '<p class="lead padInline">ما عندكش أعمال هنا درك.</p>';
 }catch(e){st.textContent='ما قدرناش نجيبو أعمالك درك — عاود بعد شوية.';}}
$('dashLoad').onclick=loadDashboard;

/* account: automatic sync for Gmail-registered only; guest local.
   Export/import stays as backup. No local-account duplication. */
let syncSignedIn=false,syncBase=0,syncTimer=null,syncBusy=false,lastSyncSig='';
const syncStatus=msg=>{const el=$('accountState');if(el)el.innerHTML=msg;};
const syncPayload=()=>{syncActive();return{conversations:convs,
  memories:validMems(load(MEM_LOCAL,[])),
  settings:{lang:localStorage.getItem('madindz-lang')||'ar'}};};
function syncMerge(remote){if(!remote)return;
  const byId=new Map(convs.map(c=>[c.id,c]));
  (remote.conversations||[]).forEach(c=>{const cur=byId.get(c.id);
    if(!cur||(c.updated||0)>(cur.updated||0))byId.set(c.id,c);});
  convs=[...byId.values()].sort((a,b)=>(b.updated||0)-(a.updated||0)).slice(0,50);
  save(CONV_KEY,convs);renderConvs();
  const mems=validMems(load(MEM_LOCAL,[]));const ids=new Set(mems.map(m=>m.id));
  (remote.memories||[]).forEach(m=>{if(m&&m.id&&!ids.has(m.id))mems.push(m);});
  save(MEM_LOCAL,validMems(mems));}
async function syncPush(){if(!syncSignedIn||syncBusy)return;syncBusy=true;
  try{const data=syncPayload();const sig=JSON.stringify(data);
    if(sig===lastSyncSig)return;
    const r=await fetch('/api/sync',{method:'PUT',
      headers:{'content-type':'application/json'},
      body:JSON.stringify({data,updatedAt:Date.now(),baseUpdatedAt:syncBase})});
    const d=await r.json().catch(()=>({}));
    if(r.status===409&&d.data){syncMerge(d.data);syncBase=d.updatedAt||0;
      lastSyncSig='';syncBusy=false;return syncPush();}
    if(!r.ok)throw new Error(d.error||r.status);
    syncBase=d.updatedAt||Date.now();lastSyncSig=sig;
    syncStatus('<b>تزامن</b> — محادثاتك وذكرياتك وإعداداتك تتزامن وحدها بين أجهزتك.');
  }catch(e){syncStatus('<b>محلي درك</b> — المزامنة ما كملتش، بياناتك على جهازك ونعاودو وحدنا.');}
  finally{syncBusy=false;}}
const syncSoon=()=>{if(!syncSignedIn)return;clearTimeout(syncTimer);
  syncTimer=setTimeout(syncPush,1500);};
async function syncInit(){try{const r=await fetch('/api/auth/me');
    const d=await r.json().catch(()=>({}));syncSignedIn=Boolean(d.user);
  }catch(e){syncSignedIn=false;}
  if(!syncSignedIn){syncStatus('<b>ضيف — محلي</b> على هذا الجهاز برك. الدخول بـ Gmail يفعّل المزامنة التلقائية بين أجهزتك.');
    return;}
  try{const r=await fetch('/api/sync');const d=await r.json().catch(()=>({}));
    if(r.ok){syncBase=d.updatedAt||0;if(d.data)syncMerge(d.data);}
  }catch(e){}
  lastSyncSig='';await syncPush();
  setInterval(()=>{if(document.hidden)return;const sig=JSON.stringify(syncPayload());
    if(sig!==lastSyncSig)syncSoon();},15000);}
syncInit();
$('syncExport').onclick=()=>{syncActive();
  const data={app:'MADINDZ',version:1,exported:new Date().toISOString(),
    conversations:convs,memories:load(MEM_LOCAL,[]),voice:vp,
    language:localStorage.getItem('madindz-lang')||'ar'};
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));
  a.download='madindz-sync.json';document.body.appendChild(a);a.click();a.remove();
  toast('تصدّر كلش — بلا صور لا فيديوهات.');};
$('syncImport').onchange=async e=>{const f=e.target.files[0];if(!f)return;
  try{const d=JSON.parse(await f.text());
    if(d.app!=='MADINDZ'||(!Array.isArray(d.conversations)&&!Array.isArray(d.conversation)))throw new Error('bad');const convs=Array.isArray(d.conversations)?d.conversations:(d.conversation.length?[{id:'import-'+Date.now(),title:'محادثة مستوردة',messages:d.conversation,updatedAt:Date.now()}]:[]);
    syncMerge({conversations:convs,memories:d.memories||[]});
    syncSoon();toast('استوردنا بياناتك: '+convs.length+' محادثة و'+(d.memories||[]).length+' ذكرى. افتح محادثاتي لتراها.');}
  catch(err){toast('هذا الملف ليس من MADINDZ، فلم نستورد شيئاً.');}
  e.target.value='';};

/* Main service worker (/sw.js, registered in boot.js) is network-
   first for the shell: fresh online, cached only offline. Foreign
   or stale workers are still unregistered by boot.js. */
/* Safe local draft engine (lazy): IndexedDB only, never uploaded.
   Text/idea/price/caption + thumbnail <=350KB, 24h expiry, sanitized. */
(()=>{const S=window.MADINDZState;if(!S)return;
const TTL=24*60*60*1000,MAX=350*1024;let mem=null;
const clean=(v,max)=>String(v||'').slice(0,max)
 .replace(/(\+213|00213|0)(5|6|7)(?:[ .-]?\d){8}/g,'[رقم محذوف]')
 .replace(/\b\d{9,}\b/g,'[رقم محذوف]')
 .replace(/(token|secret|password|api[-_ ]?key)\s*[:=]\s*\S+/gi,'$1: [محذوف]');
const idb=()=>new Promise((res,rej)=>{if(!('indexedDB' in window))return rej(new Error('no-idb'));
 const rq=indexedDB.open('madindz-draft-v1',1);
 rq.onupgradeneeded=()=>rq.result.createObjectStore('draft');
 rq.onsuccess=()=>res(rq.result);rq.onerror=()=>rej(rq.error);
 rq.onblocked=()=>rej(new Error('idb-blocked'))});
const op=async(mode,fn)=>{const db=await idb();return new Promise((res,rej)=>{
 const tx=db.transaction('draft',mode),rq=fn(tx.objectStore('draft'));
 tx.oncomplete=()=>{db.close();res(rq&&rq.result)};
 tx.onerror=()=>{db.close();rej(tx.error)};
 tx.onabort=()=>{db.close();rej(tx.error||new Error('idb-abort'))}})};
async function thumb(blob){if(!blob||!String(blob.type||'').startsWith('image/'))return null;
 if(blob.size<=MAX)return blob;
 try{const bmp=await createImageBitmap(blob);
  const sc=Math.min(1,720/Math.max(bmp.width,bmp.height)),cv=document.createElement('canvas');
  cv.width=Math.max(1,Math.round(bmp.width*sc));cv.height=Math.max(1,Math.round(bmp.height*sc));
  cv.getContext('2d').drawImage(bmp,0,0,cv.width,cv.height);if(bmp.close)bmp.close();
  const out=await new Promise(r=>cv.toBlob(r,'image/webp',0.72));
  return out&&out.size<=MAX?out:null}catch(e){return null}}
const setState=(status,rec)=>{S.state.draft={status,updatedAt:rec?rec.updatedAt:0,
 expiresAt:rec?rec.expiresAt:0,hasImage:!!(rec&&rec.image)};S.showDraftBar();S.set({},'draft')};
async function save(d){const rec={idea:clean(d.idea,500),text:clean(d.text,4000),
  caption:clean(d.caption||d.resultText,2200),resultText:clean(d.resultText||d.caption,2200),hashtags:clean(d.hashtags,240),price:clean(d.price,40),tone:clean(d.tone,24),surface:clean(d.surface,24),intent:clean(d.intent,24),intentSource:clean(d.intentSource,24),exampleMode:clean(d.exampleMode,24),exampleText:clean(d.exampleText,1200),fingerprint:clean(d.fingerprint,80),
  image:await thumb(d.imageBlob||d.image||null),
  updatedAt:Date.now(),expiresAt:Date.now()+TTL};
 if(!rec.idea&&!rec.text&&!rec.caption&&!rec.image)return clear();
 mem=rec;
 try{await op('readwrite',s=>s.put(rec,'current'));setState('saved',rec)}
 catch(e){setState('memory',rec)}
 return rec}
async function load(){let rec=mem,fromIdb=false;
 try{const got=await op('readonly',s=>s.get('current'));if(got){rec=got;fromIdb=true}}catch(e){}
 if(!rec||!rec.expiresAt||rec.expiresAt<Date.now()){if(rec)await clear();return null}
 mem=rec;setState(fromIdb?'saved':'memory',rec);return rec}
async function clear(){mem=null;
 try{await op('readwrite',s=>s.delete('current'))}catch(e){}
 try{localStorage.removeItem('madindz-oneclick-draft');
  localStorage.removeItem('madindz-draft-v1')}catch(e){}
 setState('empty',null)}
S.registerDraft({save,load,clear});})();
const TOASTS={
fr:{'تنسخ الرد.':'Réponse copiée.','ما قدرناش ننسخو درك.':'Copie impossible pour l’instant.','اكتب فكرة في سطر واحد ولا ارفع ملف، ومن بعد ابعث.':'Écris une idée en une ligne ou envoie un fichier, puis envoie.','استنى حتى يكمل الرد، ولا وقّفو بزر ⏹.':'Attends la fin de la réponse, ou arrête-la avec ⏹.','اكتب حاجة ولا ارفع ملف قبل ما تبعث.':'Écris quelque chose ou envoie un fichier avant d’envoyer.','محادثة جديدة — القديمة تمسحت من هذا الجهاز.':'Nouvelle discussion — l’ancienne est effacée de cet appareil.','راك في Studio — فكرتك معاك، والمحادثة تستنى تحت.':'Tu es dans Studio — ton idée te suit, le chat attend dessous.','راك في Poster — فكرتك معاك، والنشر بموافقتك.':'Tu es dans Poster — ton idée te suit, publication avec ton accord.','الإعدادات — كل تبديل يخدم الأماكن كامل.':'Réglages — chaque changement sert tous les lieux.','الخط كبر في المحادثة.':'Texte agrandi dans le chat.','الخط رجع عادي.':'Texte revenu à la normale.','التحسين التلقائي خدام قبل النتيجة.':'Amélioration automatique active avant le résultat.','التحسين موقوف — تشوف صياغتك كما هي.':'Amélioration arrêtée — ta formulation telle quelle.','الفكرة تمر معاك بين الأماكن.':'Ton idée te suit entre les lieux.','التمرير موقوف — كل مكان وحدو.':'Passage arrêté — chaque lieu séparé.','الذاكرة تحتاج موافقتك أولاً — جاوب في المحادثة.':'La mémoire a besoin de ton accord — réponds dans le chat.','الذاكرة خدامة: نص برك، وبموافقتك.':'Mémoire active : texte uniquement, avec ton accord.','الذاكرة موقوفة — ما يتحفظ والو.':'Mémoire arrêtée — rien n’est gardé.','الموافقة قبل الحفظ قاعدة ثابتة — ما تتنحاش.':'Accord avant sauvegarde : règle fixe.','بدا تنزيل madindz-data.json — شوف تنزيلات جهازك.':'Téléchargement de madindz-data.json commencé.','تلغى المسح — ما تمسح والو.':'Effacement annulé — rien n’a été effacé.','اضغط مرة أخرى في 10 ثواني للتأكيد.':'Appuie encore dans 10 secondes pour effacer définitivement.','تمسحت الذاكرة والمحادثة — والذاكرة ولات موقوفة.':'Mémoire et chat effacés — mémoire arrêtée.','سلام! رجعنا للمحادثة — القلب هنا.':'Bonjour ! Retour au chat — le cœur est ici.','سلام! اكتب فكرتك في سطر واحد، وأنا نكمّل معاك.':'Bonjour ! Écris ton idée en une ligne, je continue avec toi.','4 ملفات في رسالة وحدة يكفي — ابعث هذو أولاً.':'4 fichiers par message suffisent — envoie ceux-ci d’abord.','تزاد في المحادثة — الصورة تتحلل في الرسالة برك، والذاكرة ما تحفظ لا صور لا فيديوهات.':'Ajouté au chat — image analysée dans ce message seulement, mémoire sans images ni vidéos.','الكتابة بالصوت ما تخدمش في هذا المتصفح — جرّب Chrome، ولا اكتب بيدك.':'Voix indisponible dans ce navigateur — essaie Chrome ou écris.','الميكروفون يحتاج إذن: اسمح بيه من قفل العنوان في المتصفح وعاود.':'Micro : autorise-le depuis le cadenas du navigateur.','الميكروفون يحتاج إذن: اسمح بيه من قفل العنوان وعاود.':'Micro : autorise-le depuis le cadenas.','ما سمعتكش مليح، قرّب من الميكروفون وعاود جرّب.':'Je t’ai mal entendu, rapproche-toi du micro.','ما سمعتكش مليح، قرّب وعاود.':'Je t’ai mal entendu, rapproche-toi.','راني نسمعك… تكلّم بالدارجة، واضغط مرة أخرى باش توقف.':'Je t’écoute… parle, appuie encore pour arrêter.','راني نسمعك… تكلّم.':'Je t’écoute… parle.','راني نسمعك… اضغط مرة أخرى باش توقف.':'Je t’écoute… appuie encore pour arrêter.','ما قدرناش نشغّلو الميكروفون، عاود جرّب.':'Micro impossible à démarrer, réessaie.','ما قدرناش نشغّلو الميكروفون.':'Micro impossible à démarrer.','الصوت ما يخدمش في هذا المتصفح — اكتب بيدك.':'Voix indisponible ici — écris à la main.','نحوّل صوتك لنص…':'Je transforme ta voix en texte…','ولّى صوتك نص — راجع وابعت.':'Ta voix est en texte — relis et envoie.','ما ترفع والو.':'Rien n’a été envoyé.','الصورة واجدة مؤقتاً، بلا حفظ في الذاكرة.':'Image prête temporairement, sans mémoire.','الرفع ما كملش.':'Envoi incomplet.','تصدّرت بياناتك (محلي + ذاكرة الخادم).':'Données exportées (local + serveur).','النتيجة تمرّت لـ Poster — النشر بموافقتك.':'Résultat passé à Poster — publication avec ton accord.','وافق أولاً — بلا موافقة ما يتنشر والو.':'Approuve d’abord — rien sans ton accord.','Poster كمل — والصورة المؤقتة تحذفت فوراً.':'Poster terminé — image temporaire effacée aussitôt.','تأرشفت — ترجعها من «بيّن المؤرشفة».':'Archivée — retrouve-la via « Afficher les archivées ».','رجعت للقائمة.':'Retour dans la liste.','تمسحت المحادثة من هذا الجهاز.':'Discussion effacée de cet appareil.','القراءة ما تخدمش في هذا المتصفح.':'Lecture indisponible dans ce navigateur.','الردود تتقرا وحدها.':'Réponses lues automatiquement.','القراءة التلقائية توقفت.':'Lecture automatique arrêtée.','تمسحت الذكرى.':'Mémoire effacée.','النص فارغ — ما تبدّل والو.':'Texte vide — rien n’a changé.','تبدّلت الذكرى.':'Mémoire modifiée.','اكتب الذكرى أولاً.':'Écris d’abord la mémoire.','وافق على الحفظ أولاً — بلا موافقة ما يتحفظ والو.':'Approuve la sauvegarde — rien sans accord.','تحفظت الذكرى — نص برك.':'Mémoire gardée — texte uniquement.','تصدّر كلش — بلا صور لا فيديوهات.':'Tout exporté — sans images ni vidéos.','استوردنا بياناتك — المحادثات في.':'Données importées — discussions dans.','الملف ماشي تاع MADINDZ — ما استوردنا والو.':'Fichier non MADINDZ — rien importé.',},
en:{'تنسخ الرد.':'Reply copied.','ما قدرناش ننسخو درك.':'Could not copy right now.','اكتب فكرة في سطر واحد ولا ارفع ملف، ومن بعد ابعث.':'Write an idea in one line or upload a file, then send.','استنى حتى يكمل الرد، ولا وقّفو بزر ⏹.':'Wait for the reply to finish, or stop it with ⏹.','اكتب حاجة ولا ارفع ملف قبل ما تبعث.':'Write something or upload a file before sending.','محادثة جديدة — القديمة تمسحت من هذا الجهاز.':'New chat — the old one was deleted from this device.','راك في Studio — فكرتك معاك، والمحادثة تستنى تحت.':'You are in Studio — your idea travels, chat waits below.','راك في Poster — فكرتك معاك، والنشر بموافقتك.':'You are in Poster — your idea travels, publishing with your approval.','الإعدادات — كل تبديل يخدم الأماكن كامل.':'Settings — every change serves all places.','الخط كبر في المحادثة.':'Chat text enlarged.','الخط رجع عادي.':'Text back to normal.','التحسين التلقائي خدام قبل النتيجة.':'Automatic improvement on before the result.','التحسين موقوف — تشوف صياغتك كما هي.':'Improvement off — your wording as-is.','الفكرة تمر معاك بين الأماكن.':'Your idea travels between places.','التمرير موقوف — كل مكان وحدو.':'Passing off — each place separate.','الذاكرة تحتاج موافقتك أولاً — جاوب في المحادثة.':'Memory needs your approval first — answer in chat.','الذاكرة خدامة: نص برك، وبموافقتك.':'Memory on: text only, with your approval.','الذاكرة موقوفة — ما يتحفظ والو.':'Memory off — nothing is saved.','الموافقة قبل الحفظ قاعدة ثابتة — ما تتنحاش.':'Approval before saving is a fixed rule.','بدا تنزيل madindz-data.json — شوف تنزيلات جهازك.':'madindz-data.json download started.','تلغى المسح — ما تمسح والو.':'Deletion cancelled — nothing deleted.','اضغط مرة أخرى في 10 ثواني للتأكيد.':'Press again within 10 seconds to delete permanently.','تمسحت الذاكرة والمحادثة — والذاكرة ولات موقوفة.':'Memory and chat deleted — memory off.','سلام! رجعنا للمحادثة — القلب هنا.':'Hello! Back to chat — the heart is here.','سلام! اكتب فكرتك في سطر واحد، وأنا نكمّل معاك.':'Hello! Write your idea in one line and I continue.','4 ملفات في رسالة وحدة يكفي — ابعث هذو أولاً.':'4 files per message is enough — send these first.','تزاد في المحادثة — الصورة تتحلل في الرسالة برك، والذاكرة ما تحفظ لا صور لا فيديوهات.':'Added to chat — image analysed in this message only, memory saves no images or videos.','الكتابة بالصوت ما تخدمش في هذا المتصفح — جرّب Chrome، ولا اكتب بيدك.':'Voice typing unavailable here — try Chrome or type.','الميكروفون يحتاج إذن: اسمح بيه من قفل العنوان في المتصفح وعاود.':'Microphone: allow it from the browser lock.','الميكروفون يحتاج إذن: اسمح بيه من قفل العنوان وعاود.':'Microphone: allow it from the lock.','ما سمعتكش مليح، قرّب من الميكروفون وعاود جرّب.':'I did not hear you well, move closer to the mic.','ما سمعتكش مليح، قرّب وعاود.':'I did not hear you well, move closer.','راني نسمعك… تكلّم بالدارجة، واضغط مرة أخرى باش توقف.':'Listening… speak, press again to stop.','راني نسمعك… تكلّم.':'Listening… speak.','راني نسمعك… اضغط مرة أخرى باش توقف.':'Listening… press again to stop.','ما قدرناش نشغّلو الميكروفون، عاود جرّب.':'Could not start the microphone, try again.','ما قدرناش نشغّلو الميكروفون.':'Could not start the microphone.','الصوت ما يخدمش في هذا المتصفح — اكتب بيدك.':'Voice unavailable here — type instead.','نحوّل صوتك لنص…':'Turning your voice into text…','ولّى صوتك نص — راجع وابعت.':'Your voice is text — review and send.','ما ترفع والو.':'Nothing was uploaded.','الصورة واجدة مؤقتاً، بلا حفظ في الذاكرة.':'Image ready temporarily, not saved to memory.','الرفع ما كملش.':'Upload did not finish.','تصدّرت بياناتك (محلي + ذاكرة الخادم).':'Your data exported (local + server memory).','النتيجة تمرّت لـ Poster — النشر بموافقتك.':'Result passed to Poster — publishing with your approval.','وافق أولاً — بلا موافقة ما يتنشر والو.':'Approve first — nothing publishes without approval.','Poster كمل — والصورة المؤقتة تحذفت فوراً.':'Poster done — temporary image deleted instantly.','تأرشفت — ترجعها من «بيّن المؤرشفة».':'Archived — restore it from “Show archived”.','رجعت للقائمة.':'Back in the list.','تمسحت المحادثة من هذا الجهاز.':'Chat deleted from this device.','القراءة ما تخدمش في هذا المتصفح.':'Reading unavailable in this browser.','الردود تتقرا وحدها.':'Replies read automatically.','القراءة التلقائية توقفت.':'Automatic reading stopped.','تمسحت الذكرى.':'Memory deleted.','النص فارغ — ما تبدّل والو.':'Empty text — nothing changed.','تبدّلت الذكرى.':'Memory updated.','اكتب الذكرى أولاً.':'Write the memory first.','وافق على الحفظ أولاً — بلا موافقة ما يتحفظ والو.':'Approve saving first — nothing without approval.','تحفظت الذكرى — نص برك.':'Memory saved — text only.','تصدّر كلش — بلا صور لا فيديوهات.':'Everything exported — no images or videos.','استوردنا بياناتك — المحادثات في.':'Your data imported — chats in.','الملف ماشي تاع MADINDZ — ما استوردنا والو.':'Not a MADINDZ file — nothing imported.',}};
function trToast(t){const lang=window.__madindzLang||localStorage.getItem('madindz-lang')||'ar';
 if(lang==='ar')return t;const d=TOASTS[lang]||{};let out=String(t);
 for(const k of Object.keys(d).sort((x,y)=>y.length-x.length))if(out.includes(k)){out=out.replace(k,d[k]);break}
 const toneMap={fr:{'رسمي':'formel','ودي':'amical','تسويقي':'marketing'},en:{'رسمي':'formal','ودي':'friendly','تسويقي':'marketing'}}[lang];
 out=out.replace(/النبرة ولات «(.+?)» — في المحادثة وتمر مع المسودة لـ Poster\./,(m,x)=>
  lang==='fr'?`Ton : ${toneMap[x]||x} — dans le chat et transmis à Poster.`:`Tone: ${toneMap[x]||x} — in chat and carried to Poster.`);
 out=out.replace(/اخترت «(.+?)» — الفكرة تمر معاك، وحتى حاجة ما تتنشر بلا موافقتك\./,(m,x)=>
  lang==='fr'?`Choisi : « ${x} » — l’idée te suit, rien sans ton accord.`:`Chosen: “${x}” — the idea travels, nothing without your approval.`);
 out=out.replace(/«(.+?)» كبير بزاف هنا \(الحد 20 ميغا\)\./,(m,x)=>
  lang==='fr'?`« ${x} » est trop grand ici (limite 20 Mo).`:`“${x}” is too large here (20 MB limit).`);
 out=out.replace(/النشر ما كملش: (.+?) — ما تنشر والو\./,(m,x)=>
  lang==='fr'?`Publication incomplète : ${x} — rien n’a été publié.`:`Publishing did not finish: ${x} — nothing was published.`);
 return out;}
const rawToast=window.toast;
if(typeof rawToast==='function'){window.toast=t=>rawToast(trToast(t));}


/* Smart touches (lazy): attachment plan, ?lang= offer, Escape folds.
   Kept out of the first load; triggers live in madindz/integrated. */
window.MADINDZAttachPlanRender=function(){
 const p=$('pending'),files=window.MADINDZPendingFiles?MADINDZPendingFiles():[];
 const old=document.getElementById('attachPlan');if(old)old.remove();
 if(!p||!files.length)return;
 const kinds=files.map(f=>/^image\//.test(f.type||'')||/\.(png|jpe?g|gif|webp|bmp|avif)$/i.test(f.name||'')?'image':/\.csv$/i.test(f.name||'')?'csv':'text');
 const kind=kinds.includes('image')?'image':kinds.includes('csv')?'csv':'text';
 const kb=files.reduce((a,f)=>a+(f.size||0),0);
 const size=kb>=1048576?(kb/1048576).toFixed(1)+' Mo':Math.max(1,Math.round(kb/1024))+' Ko';
 const label=files.length>1?files.length+' ملفات · '+size:(files[0].name||'').slice(0,40)+' · '+size;
 const plans={image:['صورة جاهزة — واش ندير بيها؟',[['اشرح الصورة','اشرح هذه الصورة ببساطة'],['حوّلها لإعلان','حوّل هذه الصورة إلى إعلان جاهز'],['استخرج النص','استخرج النص من هذه الصورة']]],
 csv:['جدول جاهز — واش ندير بيه؟',[['لخّص الجدول','لخّص هذا الجدول'],['نظّم الجدول','نظّم هذا الجدول في نقاط واضحة'],['الأرقام المهمة','استخرج الأرقام المهمة من هذا الجدول']]],
 text:['ملف جاهز — واش ندير بيه؟',[['لخّص الملف','لخّص هذا الملف'],['صحّح النص','صحّح هذا النص'],['حوّله لنقاط','حوّل هذا الملف إلى نقاط واضحة']]]};
 const plan=plans[kind];
 const box=document.createElement('div');box.className='acts';box.id='attachPlan';
 box.setAttribute('data-attach-plan','');
 const head=document.createElement('span');head.textContent=label+' — '+plan[0];
 if(head.style)head.style.alignSelf='center';box.appendChild(head);
 plan[1].forEach(([lbl,prompt])=>{const b=document.createElement('button');
  b.type='button';b.className='shortcutAct';b.textContent=lbl;
  b.onclick=()=>{const inp=$('inp');if(inp){inp.value=prompt;
   delete inp.dataset.exampleMode;delete inp.dataset.exampleText;
   if(window.MADINDZSyncComposer)MADINDZSyncComposer();inp.focus()}};
  box.appendChild(b)});
 if(p.parentNode)p.parentNode.insertBefore(box,p.nextSibling);};
if(window.MADINDZPendingFiles&&MADINDZPendingFiles().length)MADINDZAttachPlanRender();

/* ?lang= offer: saved choice stays; one clear tap accepts. */
(()=>{try{const offer=window.__madindzLangOffer;if(!offer)return;
 if(sessionStorage.getItem('mdz-lo-'+offer)==='1')return;
 if(document.getElementById('langOffer'))return;
 const names={ar:'العربية',fr:'Français',en:'English'};
 const bar=document.createElement('div');bar.className='ctx show';bar.id='langOffer';
 bar.setAttribute('role','status');
 const txt=document.createElement('span');txt.textContent='رابط بلغة أخرى — تبدّل؟';
 const yes=document.createElement('button');yes.type='button';yes.textContent=names[offer];
 yes.onclick=()=>{bar.remove();
  if(window.MADINDZIntegrated)MADINDZIntegrated.applyLang(offer)};
 const no=document.createElement('button');no.type='button';no.textContent='ابْقَ على لغتي';
 no.onclick=()=>{try{sessionStorage.setItem('mdz-lo-'+offer,'1')}catch(e){}bar.remove()};
 bar.appendChild(txt);bar.appendChild(yes);bar.appendChild(no);
 const host=$('chips')||$('hero');
 if(host&&host.parentNode)host.parentNode.insertBefore(bar,host);
 else document.body.prepend(bar);}catch(e){}})();

/* Escape closes every panel, innermost first: an open fold inside
   settings, then the sheet itself (madindz.js closeSheets). */
document.addEventListener('keydown',e=>{
 if(e.key!=='Escape')return;
 const menu=$('composerMenu');
 if(menu&&!menu.hidden)return;
 const open=document.querySelectorAll('details[open]');
 for(let i=open.length-1;i>=0;i--){const d=open[i];
  if(d.closest&&d.closest('[hidden],[inert]'))continue;
  d.removeAttribute('open');e.stopPropagation();e.preventDefault();return;}
},true);

/* One resume card for the latest unfinished work; never two. */
function latestUnfinished(){const cands=[];const read=k=>{try{return JSON.parse(localStorage.getItem(k)||'null')}catch(e){return null}};
const d=read('madindz-draft-sync-v1');if(d&&(d.idea||d.text)&&(!d.expiresAt||d.expiresAt>Date.now()))cands.push({kind:'draft',text:String(d.idea||d.text).slice(0,120),at:d.updatedAt||(d.expiresAt?d.expiresAt-86400000:0)});
const m=read('madindz-service-memory');if(m&&m.idea)cands.push({kind:'service',text:String(m.idea).slice(0,120),at:Date.parse(m.at||'')||0});
const c=read('madindz-real-chat-v1'),msgs=c&&Array.isArray(c.msgs)?c.msgs:[],last=msgs[msgs.length-1];
if(last&&last.role==='user'&&last.content)cands.push({kind:'chat',text:String(last.content).slice(0,120),at:c.savedAt||0});
cands.sort((a,b)=>b.at-a.at);return cands[0]||null}
window.MADINDZLatestUnfinished=latestUnfinished;
function showResumeCard(){try{
if(sessionStorage.getItem('madindz-resume-dismissed')==='1')return;
if(document.getElementById('resumeCard')||document.querySelector('.proResume'))return;
const ctx=$('ctx');if(ctx&&!ctx.hidden&&ctx.classList.contains('show'))return;
const item=latestUnfinished();if(!item)return;
const host=$('chips')||$('hero');if(!host||!host.parentNode)return;
const card=document.createElement('div');card.className='ctx show';card.id='resumeCard';
const txt=document.createElement('span');txt.textContent='أكمل من حيث وقفت'+': '+item.text;
const go=document.createElement('button');go.type='button';go.textContent='كمّل من هنا';
go.onclick=()=>{card.remove();const inp=$('inp');if(inp){inp.value=item.text;delete inp.dataset.exampleMode;delete inp.dataset.exampleText;if(window.MADINDZSyncComposer)MADINDZSyncComposer();inp.focus();const chat=$('chat');if(chat)chat.scrollTo({top:0,behavior:'smooth'})}};
const no=document.createElement('button');no.type='button';no.textContent='لا';no.setAttribute('aria-label','تجاهل');
no.onclick=()=>{try{sessionStorage.setItem('madindz-resume-dismissed','1')}catch(e){}card.remove()};
card.appendChild(txt);card.appendChild(go);card.appendChild(no);
host.parentNode.insertBefore(card,host);}catch(e){}}
window.MADINDZShowResumeCard=showResumeCard;setTimeout(showResumeCard,300);

window.MADINDZExtras={renderConvs,loadMems,stopSpeak,get convs(){return convs}};
})();

const toast=window.toast||(()=>{}),L3=window.MADINDZL3||((a)=>a);
(function(){const b=$('reportBtn'),r=$('reportInput');if(!b||!r)return;b.onclick=()=>r.click();if(window.__reportPending){__reportPending=0;r.click();}
r.onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f||!/^image\//.test(f.type))return;
const fail=()=>toast(L3('ما وصلش البلاغ — عاود.','Signalement non reçu — réessaie.','Report not received — try again.'));
try{const bmp=await createImageBitmap(f),sc=Math.min(1,1280/Math.max(bmp.width,bmp.height)),
c=document.createElement('canvas');c.width=bmp.width*sc;c.height=bmp.height*sc;
c.getContext('2d').drawImage(bmp,0,0,c.width,c.height);
const last=t=>{const m=[...document.querySelectorAll('.msg.'+t)].pop();return m?m.innerText.slice(0,900):'';};
const res=await fetch('/api/report',{method:'POST',headers:{'content-type':'application/json'},
body:JSON.stringify({image:c.toDataURL('image/jpeg',.82),ask:last('me'),answer:last('bot'),
lang:document.documentElement.lang||'ar'})});
res.ok?toast(L3('وصل بلاغك — يتصلح.','Signalement reçu — il sera corrigé.','Report received — it will be fixed.')):fail();
}catch{fail();}};})();

/* Feedback loop (Google PAIR lesson): one tap, vote only — no content
   leaves the device; down gives a way forward (regenerate/report). */
window.__mdzVote=(v,ev)=>{const btn=(ev&&ev.currentTarget)||ev;const row=btn&&btn.closest?btn.closest('.acts'):null;
if(!row||row.dataset.voted)return;row.dataset.voted='1';
row.querySelectorAll('[data-vote]').forEach(b=>{b.disabled=true;
b.setAttribute('aria-pressed',String(b.dataset.vote===v))});
fetch('/api/feedback',{method:'POST',headers:{'content-type':'application/json'},
body:JSON.stringify({vote:v})}).catch(()=>{});
toast(v==='up'?L3('صحيت، وصلنا.','Merci, reçu.','Thanks, noted.')
:L3('وصلنا. عاود الرد، ولا بلّغ بصورة من + باش يتصلح.',
'Reçu. Régénère, ou signale via + avec une image.',
'Noted. Regenerate, or report via + with a screenshot.'));};
