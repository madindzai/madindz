'use strict';
(function(){const $=id=>document.getElementById(id);if(!$('regForm'))return;
 const setF=(id,st)=>{if(window.MADINDZFeatureSet)window.MADINDZFeatureSet(id,st)};
 const gmailState=t=>{const el=$('gmailState');if(el)el.textContent=t};
 const authParam=new URLSearchParams(location.search).get('auth');
 if(authParam==='google')gmailState('دخلت بـ Gmail.');
 else if(authParam==='denied')gmailState('ما كملش الدخول — كمّل كضيف.');
 if(authParam)history.replaceState(null,'',location.pathname+location.hash);
 (window.MADINDZState?window.MADINDZState.refreshTruth().then(st=>{
   if(st.truth.status!=='known')throw new Error('truth-unknown');
   return{google:st.features.oauth==='live',email:st.truth.config.email,
    phoneOtp:st.truth.config.phoneOtp,chat:st.features.chat==='live'}})
  :fetch('/api/auth/config').then(r=>r.json())).then(c=>{
  setF('auth.google',c.google?'live':'soon');
  if(c.google){document.querySelectorAll('.gmailLabel').forEach(el=>{el.textContent='الدخول بـ Gmail'});
   gmailState('كمّل الدخول عند Google.')}
  else gmailState('قريبًا — بلا كلمة سر هنا.');
  setF('auth.phone-otp',c.phoneOtp?'live':'soon');
  const reg=$('regForm'),otpF=$('otpForm');
  if(reg){reg.hidden=!c.email;reg.setAttribute('aria-hidden',String(!c.email));reg.querySelectorAll('input,button').forEach(el=>{el.disabled=!c.email;
    if(el.required!==undefined)el.required=!!c.email&&(el.id==='regEmail'||el.id==='regConsent')});}
  if(otpF){otpF.hidden=!c.phoneOtp;otpF.setAttribute('aria-hidden',String(!c.phoneOtp));otpF.querySelectorAll('input,button').forEach(el=>{el.disabled=!c.phoneOtp});}
  if(!c.phoneOtp)$('otpMsg').textContent=window.MADINDZ_FEATURES?.['auth.phone-otp']?.label||'دخول الهاتف قريباً.';
  if(!c.email)$('regNote').textContent='إرسال رابط الدخول ما هوش مهيّأ درك — ما نقولوش تبعث وهو ما تبعثش. كمّل كضيف، كلش خدام.';
 }).catch(()=>{setF('auth.google','soon');setF('auth.phone-otp','soon');
  ['regForm','otpForm'].forEach(id=>{const f=$(id);if(f){f.hidden=true;f.setAttribute('aria-hidden','true');
   f.querySelectorAll('input,button').forEach(el=>{el.disabled=true;if(el.required!==undefined)el.required=false})}});
  gmailState('قريبًا — كمّل كضيف.');
  $('otpMsg').textContent='ما قدرناش نتحققو من تهيئة الدخول — الهاتف وGoogle معطّلين درك، كمّل كضيف.';});
 $('regForm').addEventListener('submit',async e=>{e.preventDefault();
  const msg=$('regMsg');msg.textContent='نرسلو…';
  try{const r=await fetch('/api/auth/register',{method:'POST',
   headers:{'content-type':'application/json'},
   body:JSON.stringify({email:$('regEmail').value,name:$('regName').value,
    consent:$('regConsent').checked})});
   const d=await r.json().catch(()=>({}));
   msg.textContent=d.hint||(r.ok?'تسجل طلبك.':'تعذر التسجيل، عاود.')}
  catch{msg.textContent='تعذر الاتصال، عاود بعد شوية.'}});
const otp=async(path,body)=>{const r=await fetch(path,{method:'POST',
   headers:{'content-type':'application/json'},body:JSON.stringify(body)});
   return{r,d:await r.json().catch(()=>({}))}};
 if($('otpForm')){$('otpForm').addEventListener('submit',async e=>{e.preventDefault();
   $('otpMsg').textContent='نرسلو…';
   try{const{d}=await otp('/api/auth/phone/start',{phone:$('otpPhone').value,
    consent:$('otpConsent').checked});$('otpMsg').textContent=d.hint||'تعذر الإرسال.'}
   catch{$('otpMsg').textContent='تعذر الاتصال، عاود.'}});
  $('otpVerify').onclick=async()=>{try{const{r,d}=await otp('/api/auth/phone/verify',
    {phone:$('otpPhone').value,code:$('otpCode').value});
    $('otpMsg').textContent=d.hint||(r.ok?'دخلت ✅':'الرمز غالط.');
    if(r.ok)setTimeout(()=>location.reload(),600)}
   catch{$('otpMsg').textContent='تعذر الاتصال، عاود.'}};}
 fetch('/api/auth/me').then(r=>r.json()).then(d=>{
  const val=$('accountVal');
  if(d.user){if(val)val.textContent=d.user.name||d.user.email||'مسجّل';
   const panel=$('panelAccount');
   if(panel&&!$('logoutBtn')){const b=document.createElement('button');
    b.type='button';b.id='logoutBtn';b.className='ghost';b.textContent='اخرج';
    b.onclick=async()=>{b.disabled=true;
     await fetch('/api/auth/logout',{method:'POST'}).catch(()=>{});
     location.reload();};panel.appendChild(b);}
   if(['owner','manager','staff'].includes(d.user.role))
    document.querySelectorAll('[data-owner-only]').forEach(el=>{el.hidden=false});
  }else if(val)val.textContent='ضيف';
 }).catch(()=>{const val=$('accountVal');if(val)val.textContent='ضيف — ما تأكدش';});
})();
