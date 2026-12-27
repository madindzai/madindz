/* MADINDZ extras (local slices): account/sync honest mock, conversation
   list/search/pin/archive, saved memories list/edit/delete (mock D1 via
   /api/memory, local fallback labelled), TTS read-aloud + voice settings,
   PWA registration. No deploy, no fake sync: account is local until the
   Preview account backend exists; export/import is the real transfer today. */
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
btn.setAttribute('aria-label','محادثاتي');btn.title='محادثاتي';btn.innerHTML='<span aria-hidden="true">📚</span><span class="btnLbl">محادثاتي</span>';btn.classList.add('labeled');
$('newChat').before(btn);
const sheet=document.createElement('section');sheet.className='sheet';sheet.id='sheetChats';
sheet.setAttribute('inert','');sheet.setAttribute('aria-hidden','true');sheet.setAttribute('role','dialog');sheet.setAttribute('aria-modal','false');sheet.setAttribute('aria-labelledby','chatsTitle');
sheet.innerHTML=`<div class="gripwrap" data-grip><div class="grip"></div></div>
<h3 id="chatsTitle">📚 محادثاتي</h3>
<p class="lead">محفوظة على هذا الجهاز. الحساب والمزامنة بين الأجهزة قريباً — اليوم انقل بالتصدير والاستيراد من الإعدادات.</p>
<label class="srch">🔍 <input id="convSearch" type="search" placeholder="ابحث في محادثاتك…" aria-label="ابحث في محادثاتك"></label>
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
    <button type="button" class="convOpen" data-open="${esc(c.id)}"><b>${c.pinned?'📌 ':''}${esc(c.title||'محادثة')}</b>
    <span>${c.msgs.length} رسالة${c.archived?' · مؤرشفة':''}</span></button>
    <button type="button" data-pin="${esc(c.id)}" aria-label="ثبّت ولا نحّي التثبيت">${c.pinned?'📌':'📍'}</button>
    <button type="button" data-arch="${esc(c.id)}" aria-label="أرشف ولا رجّع">${c.archived?'↩️':'🗄️'}</button>
    <button type="button" data-del="${esc(c.id)}" aria-label="امسح المحادثة">🗑️</button></div>`).join('')
    :'<p class="lead">ما عندكش محادثات هنا درك — ابدأ وحدة وترجع تلقاها.</p>';
  list.querySelectorAll('[data-open]').forEach(b=>b.onclick=()=>openConv(b.dataset.open));
  list.querySelectorAll('[data-pin]').forEach(b=>b.onclick=()=>{const c=convs.find(x=>x.id===b.dataset.pin);
    if(c){c.pinned=!c.pinned;save(CONV_KEY,convs);renderConvs();}});
  list.querySelectorAll('[data-arch]').forEach(b=>b.onclick=()=>{const c=convs.find(x=>x.id===b.dataset.arch);
    if(c){c.archived=!c.archived;save(CONV_KEY,convs);renderConvs();
      toast(c.archived?'🗄️ تأرشفت — ترجعها من «بيّن المؤرشفة».':'↩️ رجعت للقائمة.');}});
  list.querySelectorAll('[data-del]').forEach(b=>b.onclick=()=>{convs=convs.filter(x=>x.id!==b.dataset.del);
    save(CONV_KEY,convs);renderConvs();toast('🗑️ تمسحت المحادثة من هذا الجهاز.');});}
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

/* ---------- fixed MADINDZ voice only ----------
   Generic browser reading is removed: no pitch, no generic voice picker,
   and no reply read-aloud until the fixed-voice clone is proven. The
   approved sample in index.html is the only voice identity shown. */
const VOICE_KEY='madindz-voice-prefs';
let vp={auto:false};
save(VOICE_KEY,vp);
let speaking=false;
function stopSpeak(){speaking=false;}
window.MADINDZSpeak=()=>false;
window.MADINDZVoice={stopSpeak,get speaking(){return speaking},get ttsConfigured(){return false}};

/* ---------- settings injections: voice, memories, account ---------- */
const settings=$('sheetSettings');
const sec=document.createElement('div');sec.id='extrasSettings';
sec.innerHTML=`
<p class="setsec settingsExtraTitle" data-settings-extra="memory"><svg class="icSvg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="8"/><path d="M12 4v16M8 7c2 1 2 3 0 4M16 7c-2 1-2 3 0 4M8 14c2 1 2 2 0 3M16 14c-2 1-2 2 0 3"/></svg> ذكرياتي المحفوظة</p>
<div class="setcard settingsGroup settingsMemoryCard" data-settings-extra="memory">
 <p class="panel noBorder">نص برك، بموافقتك قبل الحفظ — لا صور لا فيديوهات. تقدر تعدّل ولا تمسح أي ذكرى.</p>
 <div id="memList"><p class="lead padInline">اضغط «جيب ذكرياتي» باش تشوف واش تحفظ.</p></div>
 <button type="button" class="srow" id="memLoad" data-feature="memory"><span class="ic"><svg class="icSvg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="8"/><path d="M12 4v16M8 7c2 1 2 3 0 4M16 7c-2 1-2 3 0 4M8 14c2 1 2 2 0 3M16 14c-2 1-2 2 0 3"/></svg></span><span class="tx"><b>جيب ذكرياتي</b><span id="memSource">من ذاكرتك المحفوظة إذا واجدة</span></span><span class="chev" aria-hidden="true">‹</span></button>
 <label class="srow col"><span class="tx"><b>زيد ذكرى بيدك</b><span>نص قصير برك</span></span>
  <input id="memNew" maxlength="300" placeholder="مثال: محلي يبيع عسل طبيعي" aria-label="ذكرى جديدة"></label>
 <label class="chk padInline"><input type="checkbox" id="memConsent"> نوافق على حفظ هذا النص في الذاكرة</label>
 <button type="button" class="srow" id="memAdd" data-feature="memory"><span class="ic"><svg class="icSvg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg></span><span class="tx"><b>احفظ الذكرى</b><span>بلا موافقة ما يتحفظ والو</span></span><span class="chev" aria-hidden="true">‹</span></button>
</div>
<p class="setsec settingsExtraTitle" data-settings-extra="account"><svg class="icSvg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/></svg> لوحة أعمالي</p>
<div class="setcard settingsGroup settingsAccountCard" data-settings-extra="account">
 <p class="panel noBorder" id="dashState">كل واحد يشوف أعمالو برك: مهام، وسائط، ذاكرة، محادثات.</p>
 <div id="dashList"></div>
 <button type="button" class="srow" id="dashLoad" data-feature="dashboard"><span class="ic"><svg class="icSvg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/></svg></span><span class="tx"><b>جيب أعمالي</b><span>أعمالك من الخادم إذا واجدة — المزامنة بين الأجهزة قريباً</span></span><span class="chev" aria-hidden="true">‹</span></button>
</div>
<p class="setsec settingsExtraTitle" data-settings-extra="account"><svg class="icSvg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/></svg> حسابي والنقل بين الأجهزة</p>
<div class="setcard settingsGroup settingsAccountCard" data-settings-extra="account">
 <p class="panel noBorder" id="accountState"></p>
 <label class="srow col"><span class="tx"><b>اسم الحساب المحلي</b><span>بلا كلمة سر وبلا إيميل — المزامنة بين الأجهزة قريباً</span></span>
  <input id="accountName" maxlength="40" placeholder="اسمك ولا اسم محلك" aria-label="اسم الحساب المحلي"></label>
 <button type="button" class="srow" id="accountCreate" data-feature="account.local"><span class="ic"><svg class="icSvg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/></svg></span><span class="tx"><b>أنشئ حسابي المحلي</b><span>يبدّل «ضيف» باسمك على هذا الجهاز</span></span><span class="chev" aria-hidden="true">‹</span></button>
 <button type="button" class="srow" id="syncExport" data-feature="transfer"><span class="ic"><svg class="icSvg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v11M7 11l5 5 5-5M4 20h16"/></svg></span><span class="tx"><b>صدّر كلش للنقل</b><span>محادثات + ذكريات + إعدادات، بلا صور لا فيديوهات</span></span><span class="chev" aria-hidden="true">‹</span></button>
 <label class="srow"><span class="ic"><svg class="icSvg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20V9M7 14l5-5 5 5M4 4h16"/></svg></span><span class="tx"><b>استورد من جهاز آخر</b><span>ملف صدّرتو من MADINDZ</span></span>
  <input type="file" id="syncImport" accept="application/json" aria-label="استورد ملف MADINDZ"></label>
 <button type="button" class="srow" id="linkGen" data-feature="sync.devices" disabled><span class="ic"><svg class="icSvg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 14a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-1.5 1.5M14 10a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7L12.5 18.5"/></svg></span><span class="tx"><b>رمز ربط جهاز</b><span>رمز قصير يخلص في 10 دقائق — تجربة محلية حتى تخدم المزامنة</span></span><span class="chev" aria-hidden="true">‹</span></button>
 <div class="panel" id="linkOut" hidden></div>
 <label class="srow col"><span class="tx"><b>عندي رمز ربط</b><span>اكتبو هنا قبل ما يخلص</span></span>
  <input id="linkCode" maxlength="6" placeholder="ABC123" aria-label="رمز الربط" autocomplete="off"></label>
 <button type="button" class="srow" id="linkUse" data-feature="sync.devices" disabled><span class="ic"><svg class="icSvg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></span><span class="tx"><b>اربط هذا الجهاز</b><span>الرمز الغالط ولا المنتهي يترفض</span></span><span class="chev" aria-hidden="true">‹</span></button>
</div>`;
/* Settings Drawer order: saved memories live with Memory; work and
   account transfer live with Account, never as a scattered tail. */
const memorySlot=$('extrasMemorySlot'),accountSlot=$('extrasAccountSlot');
if(memorySlot&&accountSlot){
  sec.querySelectorAll('[data-settings-extra="memory"]').forEach(el=>memorySlot.appendChild(el));
  sec.querySelectorAll('[data-settings-extra="account"]').forEach(el=>accountSlot.appendChild(el));
}else settings.appendChild(sec);
/* memories: mock D1 via /api/memory, honest local fallback */
const MEM_LOCAL='madindz-memories-local';let memItems=[],memFrom='local';
/* Same memory rule as proactive/worker: strip phone/email/secret/price/media */
const cleanMemText=t=>String(t??'')
 .replace(/data:(?:image|video|audio)\/[^\s]+/gi,' ')
 .replace(/[\w.+-]+@[\w-]+\.[\w.]+/g,' ')
 .replace(/\b(?:sk-[A-Za-z0-9_-]{10,}|ghp_[A-Za-z0-9]{10,}|github_pat_[A-Za-z0-9_]{10,}|Bearer\s+\S+|(?:api[_-]?key|password|passwd|secret|token)\s*[:=]\s*\S+)/gi,' ')
 .replace(/(?:\+213|00213|0)[\s.-]?(?:5|6|7)(?:[\s.-]?\d){8}/g,' ')
 .replace(/(?:سعر\s+الجملة|بالجملة|wholesale)[^\n،,.]*/gi,' ')
 .replace(/\d[\d\s.,]*\s*(?:دج|دينار(?:اً|ا)?|DA|DZD|ألف|الف)(?![\u0600-\u06FF])/gi,' ')
 .replace(/\s+/g,' ').trim().slice(0,300);
const validMems=v=>Array.isArray(v)?v.filter(m=>m&&typeof m==='object'&&typeof m.text==='string'&&m.id!=null)
 .map(m=>({id:String(m.id),kind:typeof m.kind==='string'?m.kind:'note',text:cleanMemText(m.text)}))
 .filter(m=>m.text.length>=2):[];
async function memFetch(u,o){const r=await fetch(u,o);if(!r.ok)throw new Error(r.status);return r.json();}
async function loadMems(){try{const d=await memFetch('/api/memory');
    memItems=validMems(Array.isArray(d)?d:d.items);memFrom='server';}
  catch(e){memItems=validMems(load(MEM_LOCAL,[]));memFrom='local';}
  $('memSource').textContent=memFrom==='server'?'من ذاكرتك المحفوظة':'الخادم ما جاوبش — هذي نسخة هذا الجهاز برك';
  renderMems();}
function renderMems(){const box=$('memList');
  box.innerHTML=memItems.length?memItems.map(m=>`<div class="convRow" data-mem="${esc(m.id)}">
    <span class="convOpen"><b>${esc(m.text)}</b><span>${esc(m.kind||'note')}</span></span>
    <button type="button" data-medit="${esc(m.id)}" aria-label="عدّل الذكرى"><svg class="icSvg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20l1-4L16.5 4.5a2.1 2.1 0 0 1 3 3L8 19z"/></svg></button>
    <button type="button" data-mdel="${esc(m.id)}" aria-label="امسح الذكرى"><svg class="icSvg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6"/></svg></button></div>`).join('')
    :'<p class="lead padInline">ما عندكش ذكريات محفوظة درك.</p>';
  box.querySelectorAll('[data-mdel]').forEach(b=>b.onclick=async()=>{
    try{await memFetch('/api/memory/'+encodeURIComponent(b.dataset.mdel),{method:'DELETE'});}
    catch(e){save(MEM_LOCAL,validMems(load(MEM_LOCAL,[])).filter(x=>x.id!==b.dataset.mdel));}
    toast('🗑️ تمسحت الذكرى.');loadMems();});
  box.querySelectorAll('[data-medit]').forEach(b=>b.onclick=()=>{
    const row=b.closest('[data-mem]'),m=memItems.find(x=>x.id===b.dataset.medit);if(!m)return;
    row.innerHTML=`<input class="memEdit" maxlength="300" value="${esc(m.text)}" aria-label="نص الذكرى">
      <button type="button" class="memSave">احفظ</button><button type="button" class="memCancel">لا</button>`;
    row.querySelector('.memCancel').onclick=renderMems;
    row.querySelector('.memSave').onclick=async()=>{const text=cleanMemText(row.querySelector('.memEdit').value);
      if(text.length<2){toast('النص فيه غير معلومات ما تتحفظش — ما تبدّل والو.');return}
      try{await memFetch('/api/memory/'+encodeURIComponent(m.id),{method:'PATCH',
        headers:{'content-type':'application/json'},body:JSON.stringify({text,consent:true})});}
      catch(e){const all=validMems(load(MEM_LOCAL,[]));const it=all.find(x=>x.id===m.id);
        if(it)it.text=text;save(MEM_LOCAL,all);}
      toast('✅ تبدّلت الذكرى.');loadMems();};});}
$('memLoad').onclick=loadMems;
$('memAdd').onclick=async()=>{const text=cleanMemText($('memNew').value);
  if(text.length<2){toast('اكتب ذكرى بلا هاتف لا سعر لا سر — ما تحفظ والو.');return}
  if(!$('memConsent').checked){toast('وافق على الحفظ أولاً — بلا موافقة ما يتحفظ والو.');return}
  try{const p=await memFetch('/api/memory/propose',{method:'POST',
      headers:{'content-type':'application/json'},body:JSON.stringify({kind:'note',text})});
    if(!p.ok)throw new Error(p.reason||'propose');
    await memFetch('/api/memory/save',{method:'POST',headers:{'content-type':'application/json'},
      body:JSON.stringify({pending:p.pending,consent:true})});}
  catch(e){const all=validMems(load(MEM_LOCAL,[]));all.push({id:uid(),kind:'note',text});save(MEM_LOCAL,all);}
  $('memNew').value='';$('memConsent').checked=false;toast('تحفظت الذكرى — نص برك.');loadMems();};

/* per-user dashboard: own jobs/media/memory/chats only (server-enforced) */
async function loadDashboard(){const st=$('dashState'),box=$('dashList');
 st.textContent='نجيبو أعمالك…';
 try{syncActive();
  await fetch('/api/chats/sync',{method:'POST',headers:{'content-type':'application/json'},
   body:JSON.stringify({conversations:convs})}).catch(()=>{});
  const r=await fetch('/api/dashboard');const d=await r.json().catch(()=>({}));
  if(!r.ok)throw new Error(d.error||r.status);
  st.textContent=(d.scope.owner?'راك المالك — تشوف الكل مقنّع. ':'أعمالك برك ('+d.scope.label+'). ')+
   'مهام '+d.counts.jobs+' · وسائط '+d.counts.media+' · ذاكرة '+d.counts.memory+' · محادثات '+d.counts.chats;
  const row=(icon,title,sub)=>`<div class="convRow"><span class="convOpen"><b>${icon} ${esc(title)}</b><span>${esc(sub)}</span></span></div>`;
  box.innerHTML=
   d.jobs.slice(0,10).map(j=>row('<svg class="icSvg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 8h14l-1 13H6zM9 8V6a3 3 0 0 1 6 0v2"/></svg>',j.caption||j.kind,j.status+' · '+j.ownerLabel)).join('')+
   d.media.slice(0,10).map(m=>row('<svg class="icSvg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="10" r="2"/><path d="M3 17l5-4 4 3 3-2 6 4"/></svg>',m.kind+' · '+m.provider,m.status+' · '+m.ownerLabel)).join('')+
   d.memory.slice(0,10).map(m=>row('<svg class="icSvg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="8"/><path d="M12 4v16M8 7c2 1 2 3 0 4M16 7c-2 1-2 3 0 4M8 14c2 1 2 2 0 3M16 14c-2 1-2 2 0 3"/></svg>',m.text||m.kind,m.kind)).join('')+
   d.chats.slice(0,10).map(c=>row('<svg class="icSvg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a8 8 0 0 1-8 8H4l2-3a8 8 0 1 1 15-5z"/></svg>',c.title||('محادثة · '+c.messages+' رسالة'),'محادثة')).join('')||
   '<p class="lead padInline">ما عندكش أعمال هنا درك.</p>';
 }catch(e){st.textContent='ما قدرناش نجيبو أعمالك درك — عاود بعد شوية.';}}
$('dashLoad').onclick=loadDashboard;

/* account / sync honest mock + export/import + link code expiry */
const ACC_KEY='madindz-account-v1';
let account=load(ACC_KEY,{mode:'guest',name:''});delete account.linked;
function renderAccount(){$('accountState').innerHTML=account.mode==='local'
  ?`<b>${esc(account.name)}</b> — حساب محلي على هذا الجهاز. المزامنة الحقيقية بين الأجهزة قريباً؛ اليوم انقل بالتصدير/الاستيراد.`
  :`<b>راك ضيف.</b> كلش خدام بلا حساب. الحساب المحلي يحفظ اسمك هنا برك — المزامنة بين الأجهزة قريباً.`;
  const v=document.querySelector('#accountBtn .val');if(v)v.textContent=account.mode==='local'?account.name:'ضيف';}
renderAccount();
$('accountCreate').onclick=()=>{const name=$('accountName').value.trim();
  if(!name){toast('✍️ اكتب اسم الحساب أولاً.');return}
  account={...account,mode:'local',name};save(ACC_KEY,account);renderAccount();
  toast('👤 ولى عندك حساب محلي: '+name);};
$('syncExport').onclick=()=>{syncActive();
  const data={app:'MADINDZ',version:1,exported:new Date().toISOString(),account,
    conversations:convs,memories:load(MEM_LOCAL,[]),voice:vp,
    language:localStorage.getItem('madindz-lang')||'ar'};
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));
  a.download='madindz-sync.json';document.body.appendChild(a);a.click();a.remove();
  toast('⬇️ تصدّر كلش — بلا صور لا فيديوهات.');};
$('syncImport').onchange=async e=>{const f=e.target.files[0];if(!f)return;
  try{const d=JSON.parse(await f.text());
    if(d.app!=='MADINDZ'||!Array.isArray(d.conversations))throw new Error('bad');
    const known=new Set(convs.map(c=>c.id));
    d.conversations.forEach(c=>{if(c&&c.id&&!known.has(c.id)&&Array.isArray(c.msgs))convs.push(c);});
    save(CONV_KEY,convs);
    if(Array.isArray(d.memories)){const all=load(MEM_LOCAL,[]);const ids=new Set(all.map(x=>x.id));
      d.memories.forEach(m=>{if(m&&m.id&&!ids.has(m.id))all.push(m);});save(MEM_LOCAL,all);}
    if(d.account&&d.account.mode==='local'){account=d.account;save(ACC_KEY,account);renderAccount();}
    renderConvs();toast('⬆️ استوردنا بياناتك — المحادثات في 📚.');}
  catch(err){toast('الملف ماشي تاع MADINDZ — ما استوردنا والو.');}
  e.target.value='';};
let linkTimer=null;
$('linkGen').onclick=()=>{const code=Array.from({length:6},
    ()=>'ABCDEFGHJKMNPQRSTUVWXYZ23456789'[Math.floor(Math.random()*31)]).join('');
  const expires=Date.now()+10*60*1000;
  save('madindz-link-code',{code,expires});const out=$('linkOut');out.hidden=false;
  clearInterval(linkTimer);
  const tick=()=>{const left=Math.max(0,Math.round((expires-Date.now())/1000));
    out.innerHTML=`🔗 رمز الربط: <b class="linkCode">${esc(code)}</b> — يخلص في ${Math.floor(left/60)}:${String(left%60).padStart(2,'0')}. تجربة محلية: الربط بين الأجهزة قريباً.`;
    if(!left){clearInterval(linkTimer);out.innerHTML='⏰ خلص الرمز — أنشئ واحد جديد.';}};
  tick();linkTimer=setInterval(tick,1000);};
$('linkUse').onclick=()=>{const saved=load('madindz-link-code',null);
  const code=$('linkCode').value.trim().toUpperCase();
  if(!saved||Date.now()>saved.expires){toast('⏰ الرمز خلص ولا ما لقيناهش — أنشئ واحد جديد.');return}
  if(code!==saved.code){toast('الرمز غالط — ما تربط والو.');return}
  localStorage.removeItem('madindz-link-code');clearInterval(linkTimer);
  toast('المزامنة بين الأجهزة قريباً — اليوم انقل بالتصدير/الاستيراد.');};

/* No service worker (22 Dec owner phone: dead-image trap). boot.js
   unregisters any old SW + clears its caches; nothing re-registers. */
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
  caption:clean(d.caption||d.resultText,2200),resultText:clean(d.resultText||d.caption,2200),hashtags:clean(d.hashtags,240),price:clean(d.price,40),tone:clean(d.tone,24),surface:clean(d.surface,24),intent:clean(d.intent,24),fingerprint:clean(d.fingerprint,80),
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
window.MADINDZExtras={renderConvs,loadMems,speak,get convs(){return convs}};
})();
