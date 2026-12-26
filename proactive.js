/* MADINDZ proactive chat-first (owner 21 Dec): everything inside chat.
   Welcome choices -> plan card (skippable, first step runs immediately,
   no gate) -> inline execution stream copy/design-or-code/publish ->
   next-step suggestion -> shareable artifact link (#a= encoded, no server
   storage; user shares explicitly). Merchant path is the MVP first.
   Reuses /api/agent/orchestrate, /api/poster/* tool plans,
   /api/poster/dispatch and MADINDZOneClick poster generation.
   Publishing ALWAYS needs explicit approval; free models only via
   existing Worker chain, labelled local fallback. */
(()=>{const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ICO={check:'M5 12l4 4L19 6',copy:'M9 9h11v11H9zM5 15V4h11',share:'M12 3v13M7 8l5-5 5 5M5 15v6h14v-6',down:'M12 4v11M7 11l5 5 5-5M5 20h14',pause:'M9 5v14M15 5v14',undo:'M9 14L4 9l5-5M4 9h9a7 7 0 017 7v1',edit:'M4 20h4L19 9l-4-4L4 16z',chev:'M6 9l6 6 6-6',send:'M4 12L20 4l-4 16-4-6z'};
const ico=n=>'<svg class="proIco" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+ICO[n]+'"/></svg>';
const msgs=$('msgs'),inp=$('inp'),chat=$('chat');if(!msgs||!inp)return;
const PATHS={
 sell:{label:'عندي سلعة حاب نبيعها',idea:'عندي سلعة حاب نبيعها',
  plan:['نكتب إعلان بالدارجة يضرب في الصميم','نصمم بطاقة عرض احترافية هنا في الشات','نربطها بواتساب وننشر بموافقتك'],
  next:['زيد نسخة فيديو 9:16','بدّل النبرة لتسويقية','اصنع صفحة طلبية']},
 video:{label:'حاب نصنع فيديو / ريلز',idea:'حاب نصنع فيديو قصير لمنتجي',
  plan:['نكتب سيناريو قصير بالدارجة','نجهز المشاهد والتصميم 9:16 هنا','ننشر بموافقتك ولا تنزلو'],
  next:['زيد ترجمة على الفيديو','اصنع غلاف للريلز','انشرها كمنشور ثاني']},
 code:{label:'حاب نبني موقع / أداة / كود',idea:'حاب نبني صفحة هبوط لمحلي',
  plan:['نفهم الهدف في سطر واحد','نبني معاينة حية هنا في الشات','نشاركها برابط ولا نكملوها'],
  next:['زيد زر واتساب','بدّل الألوان','اصنع نسخة فرنسية']},
 docs:{label:'عندي مشروع / مقاولة وحاب عروض ووثائق',idea:'عندي مشروع مقاولة وحاب عرض ووثائق',
  plan:['نرتب المشروع في نقاط واضحة','نكتب عرض جاهز هنا في الشات','نشاركو برابط ولا نصدروه'],
  next:['زيد جدول أسعار فارغ تعمرو','اصنع نسخة رسمية','لخّصها في صفحة وحدة']}};
function scroll(){requestAnimationFrame(()=>{chat.scrollTop=chat.scrollHeight})}
function bubble(cls,html){const d=document.createElement('div');d.className='msg '+cls;d.innerHTML=html;msgs.appendChild(d);scroll();return d}
function userSay(t){bubble('me',esc(t))}
function hideHero(){$('hero').style.display='none';$('chips').style.display='none';$('places').classList.add('compact')}
async function copy(t,btn){try{await navigator.clipboard.writeText(t);if(btn)btn.innerHTML=ico('check')+' تنسخ'}catch(e){if(btn)btn.innerHTML=ico('copy')+' عاود النسخ'}}
/* ---- shareable artifact, SHORT link (owner 22 Dec: old #a= link
   was ~330 chars). On the share tap only (explicit consent) the
   result is stored 30 days in KV -> /#s=<8 chars>. If that fails,
   fallback is a compressed compact #a= link storing nothing
   server-side. Old long #a= links keep working. ---- */
const b64url=bytes=>{let s='';for(let i=0;i<bytes.length;i+=8192)
  s+=String.fromCharCode(...bytes.subarray(i,i+8192));
 return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')};
const unb64url=s=>{const b=atob(s.replace(/-/g,'+').replace(/_/g,'/'));
 const u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u};
async function pipeBytes(bytes,stream){const r=new Response(
  new Blob([bytes]).stream().pipeThrough(stream));
 return new Uint8Array(await r.arrayBuffer())}
function compactArtifact(a){let body=String(a.body||'').slice(0,600).trim();
 const title=String(a.title||'').slice(0,80).trim(),tags=String(a.tags||'').slice(0,160).trim();
 if(title&&body.startsWith(title))body=body.slice(title.length).replace(/^[\s—–-]+/,'');
 if(tags&&body.includes(tags))body=body.replace(tags,'').trim();
 const o={t:title,b:body};if(tags)o.g=tags;return o}
async function artifactLink(a){const raw=new TextEncoder().encode(
  JSON.stringify(compactArtifact(a)));
 let payload='1'+b64url(raw);
 try{if(typeof CompressionStream!=='undefined'){
  const z=await pipeBytes(raw,new CompressionStream('deflate-raw'));
  const cand='2'+b64url(z);if(cand.length<payload.length)payload=cand}}catch(e){}
 return location.origin+location.pathname+'#a='+payload}
async function shortShareLink(a){try{const ctl=new AbortController();
  const t=setTimeout(()=>ctl.abort(),6000);
  const r=await fetch('/api/share',{method:'POST',signal:ctl.signal,
   headers:{'content-type':'application/json'},
   body:JSON.stringify({title:a.title,body:a.body,tags:a.tags,
    turnstile:typeof window.turnstileToken==='function'?await window.turnstileToken():''})});
  clearTimeout(t);if(!r.ok)return null;const d=await r.json();
  return d.ok&&d.id?location.origin+location.pathname+'#s='+d.id:null}catch(e){return null}}
async function readArtifact(){const sm=location.hash.match(/#s=([A-Za-z0-9]{8})\b/);
 if(sm){try{const r=await fetch('/api/share/'+sm[1]);
   if(!r.ok)return{missing:true};const d=await r.json();
   return d.ok?{title:d.title,body:d.body,tags:d.tags}:{missing:true}}
  catch(e){return{missing:true}}}
 const m=location.hash.match(/#a=([A-Za-z0-9_-]+)/);if(!m)return null;
 try{const v=m[1];
  if(v[0]==='2'){const raw=await pipeBytes(unb64url(v.slice(1)),
    new DecompressionStream('deflate-raw'));
   const o=JSON.parse(new TextDecoder().decode(raw));
   return{title:o.t,body:o.b,tags:o.g}}
  if(v[0]==='1'){const o=JSON.parse(new TextDecoder().decode(unb64url(v.slice(1))));
   return{title:o.t,body:o.b,tags:o.g}}
  const b=v.replace(/-/g,'+').replace(/_/g,'/');
  return JSON.parse(decodeURIComponent(escape(atob(b))))}catch(e){return null}}
function showShared(a){if(!a)return;hideHero();
 const d=bubble('bot proShared','<span class="tag">MADINDZ · نتيجة مشتركة</span>'+
  (a.missing?'<p>الرابط هذا خلص ولا ما لقيناهش — اصنع نتيجتك هنا في ثواني.</p>'
   :'<div class="proBanner">نتيجة من MADINDZ — جرّب اصنع مشروعك</div>'+
    '<b>'+esc(a.title||'')+'</b><p>'+esc(a.body||'')+'</p>'+
    (a.tags?'<p class="proTags">'+esc(a.tags)+'</p>':''))+
  '<div class="acts"><button type="button" class="go" data-pro-try> جرّب تصنع تاعك</button></div>');
 d.querySelector('[data-pro-try]').onclick=()=>{history.replaceState(null,'',location.pathname);
  d.remove();welcome(true);inp.focus()};scroll()}
/* ---- welcome: MADINDZ speaks first ---- */
let welcomed=false;
const SERVICE_KEY='madindz-service-memory',CONSENT_KEY='madindz-memory-consent';
/* Memory rule (owner): consent once, text only, NEVER phone/email/
   secret/price (wholesale above all) or media — stripped before any
   save, local or server. Corrupted storage heals to null, never a
   freeze/crash (observer lesson: no whole-DOM scans here either). */
function cleanServiceText(t){return String(t??'')
 .replace(/data:(?:image|video|audio)\/[^\s]+/gi,' ')
 .replace(/[\w.+-]+@[\w-]+\.[\w.]+/g,' ')
 .replace(/\b(?:sk-[A-Za-z0-9_-]{10,}|ghp_[A-Za-z0-9]{10,}|github_pat_[A-Za-z0-9_]{10,}|Bearer\s+\S+|(?:api[_-]?key|password|passwd|secret|token)\s*[:=]\s*\S+)/gi,' ')
 .replace(/(?:\+213|00213|0)[\s.-]?(?:5|6|7)(?:[\s.-]?\d){8}/g,' ')
 .replace(/(?:سعر\s+الجملة|بالجملة|wholesale)[^\n،,.]*/gi,' ')
 .replace(/\d[\d\s.,]*\s*(?:دج|دينار(?:اً|ا)?|DA|DZD|ألف|الف)(?![\u0600-\u06FF])/gi,' ')
 .replace(/\s+/g,' ').trim()}
const memoryConsent=()=>{try{return localStorage.getItem(CONSENT_KEY)}catch(e){return null}};
function serviceMemory(){try{const v=JSON.parse(localStorage.getItem(SERVICE_KEY)||'null');
  if(!v||typeof v!=='object'||Array.isArray(v)||typeof v.idea!=='string')return null;
  const idea=cleanServiceText(v.idea).slice(0,180);
  if(idea.length<2||!PATHS[v.path]){try{localStorage.removeItem(SERVICE_KEY)}catch(e){}return null}
  return{path:v.path,idea,wilaya:typeof v.wilaya==='string'?cleanServiceText(v.wilaya).slice(0,20):'',at:typeof v.at==='string'?v.at:''}}
 catch(e){return null}}
function rememberService(path,idea){const clean=cleanServiceText(idea).slice(0,180);
 const wilaya=(clean.match(/(?:في|ولاية)\s+([\u0600-\u06FF]{2,20})/)||[])[1]||'';
 return{path:PATHS[path]?path:'sell',idea:clean,wilaya,at:new Date().toISOString()}}
async function saveServiceMemory(mem){try{localStorage.setItem(SERVICE_KEY,JSON.stringify(mem))}catch(e){return'none'}
 try{const r=await fetch('/api/memory/save',{method:'POST',headers:{'content-type':'application/json'},
   body:JSON.stringify({text:'خدمة: '+mem.idea+(mem.wilaya?' الولاية: '+mem.wilaya:''),kind:'note',consent:true})});
  return r.ok?'server':'local'}catch(e){return'local'}}
async function forgetServiceMemory(){const m=serviceMemory();
 try{localStorage.removeItem(SERVICE_KEY)}catch(e){}
 if(m)try{await fetch('/api/memory',{method:'DELETE',headers:{'content-type':'application/json'},
   body:JSON.stringify({text:'خدمة: '+m.idea+(m.wilaya?' الولاية: '+m.wilaya:'')})})}catch(e){}}
function welcome(force){if(welcomed&&!force)return;
 if(!force&&msgs.children.length)return;welcomed=true;$('chips').style.display='none';
 const d=bubble('bot proWelcome','<span class="tag">MADINDZ · فريقك الذكي بالدارجة</span>'+
  '<p>خيّر وحدة ولا اكتب بكلامك — النتيجة تجيك هنا، بلا تسجيل:</p>'+
  (serviceMemory()?'<div class="proResume"><b> نكملو من وين حبست؟</b><p>'+esc(serviceMemory().idea)+'</p><div class="acts"><button type="button" class="go" data-pro-resume>كمّل خدمتي</button><button type="button" data-pro-forget>انساها</button></div></div>':'')+
  '<div class="proChoices">'+Object.entries(PATHS).map(([k,p])=>
   '<button type="button" data-pro-path="'+k+'"'+(k==='sell'?' class="go"':'')+'>'+esc(p.label)+'</button>').join('')+'</div>');
 const rs=d.querySelector('[data-pro-resume]');if(rs)rs.onclick=()=>{const m=serviceMemory();if(m){userSay('كمّل: '+m.idea);startPlan(m.path||'sell',m.idea)}};
 const fg=d.querySelector('[data-pro-forget]');if(fg)fg.onclick=async()=>{await forgetServiceMemory();const r=d.querySelector('.proResume');if(r)r.remove();if(window.toast)toast('تنسات ذاكرة خدمتك — من هذا الجهاز ومن الخادم.')};
 d.querySelectorAll('[data-pro-path]').forEach(b=>b.onclick=()=>{
  const p=PATHS[b.dataset.proPath];userSay(p.label);
  startPlan(b.dataset.proPath,(inp.value||'').trim()||p.idea)});scroll()}
/* ---- plan card: skippable, first step executes immediately ---- */
function detect(q){if(/^(شحال|واش|كيفاه|كيفاش|علاه|علاش|وقتاش|وين|من هو|ما هو)/.test(q.trim()))return null;if(/فيديو|ريلز|reels|مونتاج|ستوديو|studio|صورة.*(نصنع|اصنع|ولد|عدل)|اصنع صورة/i.test(q))return'video';if(/انشر|نشر|بوستر|poster/i.test(q))return'sell';
 if(/موقع|صفحة هبوط|كود|أداة|تطبيق|landing/i.test(q))return'code';
 if(/مقاول|عرض سعر|وثيقة|وثائق|مشروع.*عرض/i.test(q))return'docs';
 if(/نبيع|للبيع|سلعة|منتج|محل|إعلان|منشور/i.test(q))return'sell';return null}
async function orchestrate(idea){try{const ctl=new AbortController();
  const t=setTimeout(()=>ctl.abort(),9000);
  const r=await fetch('/api/agent/orchestrate',{method:'POST',signal:ctl.signal,
   headers:{'content-type':'application/json'},
   body:JSON.stringify({text:idea,purpose:'one-click',language:localStorage.getItem('madindz-lang')||'ar',tone:'friendly',turnstile:typeof window.turnstileToken==='function'?await window.turnstileToken():''})});
  clearTimeout(t);if(!r.ok)throw new Error(r.status);const d=await r.json();
  if(!d.ok||!d.copywriter)throw new Error('orchestrate');return d}catch(e){return null}}
function localCopy(idea){const clean=idea.replace(/\s+/g,' ').trim().slice(0,90);
 return{caption:clean+' \nواش رايكم؟ الطلبيات في واتساب المحل، والتوصيل حسب الولاية.',
  hashtags:['#الجزائر','#محل','#جديد'],source:'local'}}
function landingHtml(idea,copy){const subj=(window.MADINDZStudioSubject?window.MADINDZStudioSubject(idea,''):idea).slice(0,60);
 return '<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8">'+
 '<style>body{font-family:system-ui;margin:0;background:#14112a;color:#ffffff;padding:28px;text-align:center}'+
 'h1{font-size:30px;color:#ffffff}p{color:#e8e4ff;line-height:1.8}.b{display:inline-block;background:#ffffff;color:#14112a;'+
 'padding:14px 26px;border-radius:14px;font-weight:800}</style></head><body>'+
 '<h1>'+esc(subj)+'</h1><p>'+esc(copy.caption.replace(idea.slice(0,90),'').trim())+'</p>'+
 '<span class="b">اطلب في واتساب</span>'+
 '<p>صفحة تجريبية من MADINDZ — عدّلها قبل النشر</p></body></html>'}
let planRunning=false;
async function startPlan(path,idea){if(planRunning)return null;planRunning=true;try{return await runPlan(path,idea)}finally{planRunning=false}}
async function runPlan(path,idea){
 hideHero();const p=PATHS[path]||PATHS.sell;
 const card=bubble('bot proPlan proResult','<span class="tag">MADINDZ</span>'+
  '<div class="proStream" aria-live="polite"></div>'+
  '<div class="proPrimary" data-pro-primary></div>'+
  '<details class="proMore"><summary>'+ico('chev')+'تفاصيل</summary>'+
  '<ol class="proSteps">'+p.plan.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ol>'+
  '<label class="proLbl">عدّل الفكرة<textarea data-pro-idea rows="2" placeholder="اكتب التعديل هنا"></textarea></label>'+
  '<div class="acts"><button type="button" data-pro-edit>'+ico('edit')+'عدّل وعاود</button>'+
  '<button type="button" data-pro-pause aria-pressed="false">'+ico('pause')+'وقّف مؤقتاً</button>'+
  '<button type="button" data-pro-undo>'+ico('undo')+'تراجع</button></div>'+
  '<div data-pro-secondary></div><div data-pro-memory></div>'+
  '<div class="proChoices" data-pro-nextbox></div></details>');
 const stream=card.querySelector('.proStream');
 const state={paused:false,cancelled:false,jobId:null};
 const auditLog=[];const audit=(ev)=>{const row={at:new Date().toISOString(),path,ev};
  auditLog.push(row);try{const k='madindz-proactive-audit';
   const old=JSON.parse(localStorage.getItem(k)||'[]');old.push(row);
   localStorage.setItem(k,JSON.stringify(old.slice(-50)))}catch(e){}
  /* audit stays in local storage only — no technical log for visitors */};
 audit('plan-shown-first-step-started');
 const gate=async()=>{while(state.paused&&!state.cancelled)
   await new Promise(r=>setTimeout(r,250));return!state.cancelled};
 const step=()=>{const s=document.createElement('div');s.className='proStep';
  s.innerHTML='<div class="proStepBody"><span class="proMeta">يخدم…</span></div>';
  stream.appendChild(s);scroll();return s.querySelector('.proStepBody')};
 let cancelled=false;Object.defineProperty(state,'cancelled',{get:()=>cancelled,set:v=>{cancelled=v}});
 card.querySelector('[data-pro-edit]').onclick=()=>{cancelled=true;audit('steer-edit-rerun');
  const v=card.querySelector('[data-pro-idea]').value.trim()||idea;userSay(v);planRunning=false;startPlan(path,v)};
 const pauseBtn=card.querySelector('[data-pro-pause]');
 pauseBtn.onclick=()=>{state.paused=!state.paused;
  pauseBtn.setAttribute('aria-pressed',String(state.paused));
  pauseBtn.innerHTML=ico(state.paused?'send':'pause')+(state.paused?'كمّل':'وقّف مؤقتاً');
  audit(state.paused?'paused-by-user':'resumed-by-user')};
 card.querySelector('[data-pro-undo]').onclick=async()=>{
  if(state.jobId){try{const r=await fetch('/api/jobs/'+encodeURIComponent(state.jobId),{method:'DELETE'});
    audit(r.ok?'queued-job-cancelled':'cancel-failed');
    if(r.ok){(card.querySelector('.proStatus')||{}).textContent='تلغى الطلب قبل ما يتبعث — ما تنشر والو.';return}}catch(e){audit('cancel-failed')}}
  cancelled=true;audit('draft-discarded');card.remove();
  if(window.toast)toast('تراجعت — ما تنشر والو.')};
 /* STEP 1 immediately: copy (orchestrate, labelled local fallback) */
 const b1=step();
 /* result-first: instant local draft + design in parallel while AI
    copy runs in background — visitor sees a result in <1s, no signup,
    AI upgrades the caption in place when it answers (9s cap). */
 const copy=localCopy(idea);let tags=(copy.hashtags||[]).join(' ');
 const renderCopy=(note)=>{b1.innerHTML='<p>'+esc(copy.caption)+'</p>'+(tags?'<p class="proTags">'+esc(tags)+'</p>':'')+(note?'<p class="proMeta">'+note+'</p>':'')};
 renderCopy('مسودة سريعة على جهازك — الذكاء يكمل في الخلفية…');
 const orchPromise=(async()=>await orchestrate(idea)||await new Promise(r=>setTimeout(r,800)).then(()=>orchestrate(idea)))();
 const sec=card.querySelector('[data-pro-secondary]');
 sec.innerHTML='<div class="acts"><button type="button" data-pro-copy>'+ico('copy')+'انسخ النص</button></div>';
 sec.querySelector('[data-pro-copy]').onclick=e=>copy(copy.caption+'\n'+tags,e.currentTarget);scroll();
 if(!(await gate()))return;audit('design-started');
 /* STEP 2: design / code / doc inline artifact */
 const b2=step();
 let artifact={title:(window.MADINDZStudioSubject?window.MADINDZStudioSubject(idea,''):idea).slice(0,60),body:copy.caption,tags};
 try{
  if(path==='code'){const html=landingHtml(idea,copy);artifact.body=copy.caption;
   const subj=(window.MADINDZStudioSubject?window.MADINDZStudioSubject(idea,''):idea).slice(0,60);
   b2.innerHTML='<div class="sitePrev"><section class="siteHero"><h4>'+esc(subj)+'</h4><p>'+
    esc(copy.caption.replace(idea.slice(0,90),'').trim())+'</p><span class="siteCta">اطلب في واتساب</span></section></div>'+
    '<p class="proMeta">معاينة مثال هنا في الشات — ماشي صفحة منشورة.</p>';
   sec.querySelector('.acts').insertAdjacentHTML('beforeend','<button type="button" data-pro-code>'+ico('copy')+'انسخ الكود</button>');
   sec.querySelector('[data-pro-code]').onclick=e=>copy(html,e.currentTarget);}
  else if(path==='docs'){const doc='عرض مشروع\n'+idea+'\n\n'+copy.caption.replace(idea.slice(0,90),'').trim()+'\n\nالنقاط:\n- الهدف\n- المراحل\n- المدة والتكلفة (تعمّرها انت، بلا أرقام مخترعة)';
   artifact.body=doc;
   b2.innerHTML='<pre class="proDoc">'+esc(doc)+'</pre>';
   sec.querySelector('.acts').insertAdjacentHTML('beforeend','<button type="button" data-pro-doc>'+ico('copy')+'انسخ العرض</button>');
   sec.querySelector('[data-pro-doc]').onclick=e=>copy(doc,e.currentTarget);}
  else if(path==='video'){const subj=window.MADINDZStudioSubject?window.MADINDZStudioSubject(idea,''):idea;
   const blob=await window.MADINDZOneClick.generateVideo({idea:subj,caption:copy.caption});
   const url=URL.createObjectURL(blob);
   b2.innerHTML='<video class="proVideo" controls playsinline preload="metadata" src="'+url+'"></video>'+
    '<p class="proMeta">فيديو 9:16 حركة متصفح على جهازك — ماشي توليد فيديو بالذكاء.</p>';
   sec.querySelector('.acts').insertAdjacentHTML('beforeend','<a class="proDl" download="madindz-video-9x16.webm" href="'+url+'">'+ico('down')+'نزّل الفيديو</a>');}
  else{const blob=await window.MADINDZOneClick.generatePoster(idea,copy);
   const url=URL.createObjectURL(blob);
   b2.innerHTML='<img class="proImg" alt="بطاقة العرض المصممة على جهازك" src="'+url+'">'+
    '<p class="proMeta" data-feature-note="chat.image-card">تصميم على جهازك — ماشي صورة حقيقية.</p>';
   sec.querySelector('.acts').insertAdjacentHTML('beforeend','<a class="proDl" download="madindz-poster.webp" href="'+url+'">'+ico('down')+'نزّل الصورة</a>');}
 }catch(e){audit('design-failed-recovery-offered');
  b2.innerHTML='<p>التصميم ما كملش — النص واجد. عاود التصميم ولا كمّل بلا بيه.</p>'+
   '<div class="acts"><button type="button" data-pro-retry>عاود التصميم</button></div>';
  b2.querySelector('[data-pro-retry]').onclick=()=>{audit('steer-edit-rerun');planRunning=false;startPlan(path,idea)};}
 scroll();
 const orch=await orchPromise;audit(orch?'copy-orchestrated':'copy-local-fallback');
 if(orch&&orch.copywriter.source!=='local-fallback-labelled'){copy.caption=orch.copywriter.caption;copy.hashtags=orch.copywriter.hashtags||[];copy.source='ai';copy.bestTime=orch.copywriter.best_time;tags=(copy.hashtags||[]).join(' ');artifact.body=copy.caption;artifact.tags=tags;renderCopy('')}
 else renderCopy('مسودة محلية واجدة — الذكاء ما ردش درك، تقدر تعدلها ولا تعاود.');
 if(!(await gate()))return;audit('publish-gate-shown-awaiting-approval');
 /* STEP 3: publish / share — explicit approval only */
 const b3=card.querySelector('[data-pro-primary]');
 let linkPromise=null;
 const getLink=()=>linkPromise??=(async()=>
  await shortShareLink(artifact)||await artifactLink(artifact))();
 b3.innerHTML='<div class="acts">'+(path==='sell'||path==='video'
   ?'<button type="button" class="go" data-pro-publish>'+ico('check')+'وافق وانشر / جدول</button>'
   :'<button type="button" class="go" data-pro-share>'+ico('share')+'شارك النتيجة برابط</button>')+
  '</div><div class="proStatus" role="status"></div>';
 if(path==='sell'||path==='video')sec.querySelector('.acts').insertAdjacentHTML('beforeend',
  '<button type="button" data-pro-share>'+ico('share')+'شارك برابط</button><button type="button" data-pro-wa>'+ico('send')+'واتساب</button>');
 else sec.querySelector('.acts').insertAdjacentHTML('beforeend','<button type="button" data-pro-wa>'+ico('send')+'واتساب</button>');
 const status=b3.querySelector('.proStatus');
 card.querySelector('[data-pro-share]').onclick=async e=>{
  const link=await getLink();
  const note=link.includes('#s=')?'رابط قصير — يخدم 30 يوم.':'';
  if(navigator.share){try{await navigator.share({title:artifact.title,text:artifact.body,url:link});
    status.textContent='تشاركت النتيجة. '+note;return}catch(err){if(err.name==='AbortError')return}}
  await copy(link,e.currentTarget);status.textContent='تنسخ رابط النتيجة — ابعثو لمن حبيت. '+note};
 card.querySelector('[data-pro-wa]').onclick=()=>{let wa='';
  try{wa=(localStorage.getItem('madindz-poster-wa')||'').replace(/\D/g,'')}catch(e){}
  const text=encodeURIComponent(copy.caption+'\n'+tags);
  window.open(wa?'https://wa.me/'+wa+'?text='+text:'https://wa.me/?text='+text,'_blank','noopener')};
 const pub=b3.querySelector('[data-pro-publish]');
 if(pub)pub.onclick=async()=>{pub.disabled=true;status.textContent='نجدول بموافقتك…';
  try{const when=copy.bestTime?new Date(copy.bestTime):window.MADINDZOneClick.bestTime();
   const draft={caption:copy.caption+'\n'+tags,scheduleAt:when.toISOString(),
     language:localStorage.getItem('madindz-lang')||'ar',source:'madindz-proactive'};
   draft.approvalToken=await window.madindzApprovalToken(draft);
   const r=await fetch('/api/poster/dispatch',{method:'POST',headers:{'content-type':'application/json'},
    body:JSON.stringify(draft)});
   const d=await r.json().catch(()=>({}));
   if(!r.ok)throw new Error(d.error||('poster-'+r.status));
   state.jobId=d.jobId||d.id||null;audit('publish-approved-'+(d.status||'scheduled'));
   status.textContent=d.sandbox?'وضع اختبار: تجربة ناجحة، ما تنشر والو وما تجدول والو. فعّل النشر الحقيقي من Poster.'
    :d.status==='queued'?'تحفظ الطلب في الطابور — يتبعث وحدو، وتقدر تتراجع من Poster.':'تجدولت بموافقتك.';
   pub.innerHTML=ico('check')+(d.sandbox?'تجربة برك':'تجدولت');
   if(d.sandbox)pub.disabled=false;}
  catch(e){pub.disabled=false;audit('publish-failed-retry-available');
   /* never show raw error codes (approval-not-configured…) */
   status.textContent=/not-configured/.test(e.message)
    ?'النشر مزال ما تربطش من جهة الموقع — ما تنشر والو، والنتيجة بقات عندك هنا. شاركها بالرابط ولا واتساب.'
    :'ما تجدولش درك — ما تنشر والو، والنتيجة بقات عندك. عاود بعد شوية.'}};
 /* service memory: consent ONCE (shared key with chat), text only,
    stripped of phone/email/secret/price; refusal is remembered too */
 const mem=rememberService(path,idea);
 const mc=card.querySelector('[data-pro-memory]');
 const consent=memoryConsent();
 if(mem.idea.length<2){mc.innerHTML='<p class="proLbl">ذاكرة خدمتك</p><p class="proMeta">النص فيه غير معلومات ما تتحفظش (هاتف/سعر/سر) — ما تحفظ والو.</p>';audit('service-memory-refused-sensitive-only')}
 else if(consent==='no'){mc.innerHTML='<p class="proLbl">ذاكرة خدمتك</p><p class="proMeta">الذاكرة موقوفة باختيارك — ما يتحفظ والو.</p>';audit('service-memory-off-by-consent')}
 else if(consent==='yes'){mc.innerHTML='<p class="proLbl">ذاكرة خدمتك</p><div class="proStatus" role="status">نحفظ بموافقتك…</div>';
  const where=await saveServiceMemory(mem);audit('service-memory-saved-'+where);
  mc.querySelector('.proStatus').textContent=where==='server'
   ?'تحفظت بموافقتك — المرة الجاية نكملو من هنا.'
   :where==='local'?'تحفظت على جهازك بموافقتك — الخادم ما جاوبش درك.'
   :'ما قدرناش نحفظو على هذا الجهاز — ما تحفظ والو.'}
 else{mc.innerHTML='<p class="proLbl">ذاكرة خدمتك</p><p class="proMeta">نحفظ نص خدمتك باش نتفكرك؟ نص برك، بلا هاتف لا سعر لا صور، وتمسحو وقت ما تحب.</p>'+
  '<div class="acts"><button type="button" data-pro-remember>'+ico('check')+'إيه، احفظ</button><button type="button" data-pro-no-remember>لا، ما تحفظش</button></div><div class="proStatus" role="status"></div>';
  mc.querySelector('[data-pro-remember]').onclick=async()=>{try{localStorage.setItem(CONSENT_KEY,'yes')}catch(e){}
   const where=await saveServiceMemory(mem);audit('service-memory-consented-'+where);
   mc.querySelector('.proStatus').textContent=where==='server'
    ?'تحفظت بموافقتك — المرة الجاية نكملو من هنا.'
    :where==='local'?'تحفظت على جهازك بموافقتك — الخادم ما جاوبش درك.'
    :'ما قدرناش نحفظو على هذا الجهاز — ما تحفظ والو.'};
  mc.querySelector('[data-pro-no-remember]').onclick=()=>{try{localStorage.setItem(CONSENT_KEY,'no')}catch(e){}
   audit('service-memory-refused');mc.querySelector('.proStatus').textContent='تمام — ما تحفظ والو، وما نعاودوش نسقسيوك.'}}
 audit('next-step-suggested');
 const nx=card.querySelector('[data-pro-nextbox]');
 nx.innerHTML='<p class="proLbl">الخطوة الجاية؟</p>'+p.next.map(n=>'<button type="button" data-pro-next="'+esc(n)+'">'+esc(n)+'</button>').join('');
 nx.querySelectorAll('[data-pro-next]').forEach(b=>b.onclick=()=>{
  inp.value=b.dataset.proNext+' — '+idea;window.MADINDZSyncComposer?.();inp.focus();
  if(window.toast)toast('راجعة في الشات — ابعثها ولا عدّلها.')});
 scroll();return card}
/* actionable typed idea -> plan in chat instead of plain reply */
/* capture on document: fires before the send button / input handlers */
document.addEventListener('click',e=>{if(e.target.id!=='send')return;
 if(document.querySelector('#pending .chip'))return;
 const q=(inp.value||'').trim();const path=detect(q);if(!path)return;
 e.stopPropagation();e.preventDefault();inp.value='';userSay(q);startPlan(path,q)},true);
document.addEventListener('keydown',e=>{if(e.key!=='Enter'||e.shiftKey||e.target!==inp)return;
 if(document.querySelector('#pending .chip'))return;
 const q=(inp.value||'').trim();const path=detect(q);if(!path)return;
 e.stopPropagation();e.preventDefault();inp.value='';userSay(q);startPlan(path,q)},true);
if(/#[as]=/.test(location.hash))readArtifact().then(a=>{
 if(a)showShared(a);else welcome()});else welcome();
window.addEventListener('hashchange',async()=>{const a=await readArtifact();
 if(a&&!document.querySelector('.proShared'))showShared(a)});
window.MADINDZProactive={welcome,startPlan,detect,artifactLink,shortShareLink,readArtifact,compactArtifact,PATHS,serviceMemory,rememberService,cleanServiceText,forgetServiceMemory};
})();
