/* تقني page: identity + honest handoff only.
   No execution here: the local bridge is not connected (server
   /api/bridge/* fail-closed 501 bridge_not_connected). «نفّذ» saves the
   request as a chat draft the user reviews and sends themselves. */
(function () {
  'use strict';
  try {
    var prefs = JSON.parse(localStorage.getItem('madindz-v7-prefs') || 'null');
    if (prefs && prefs.light) {
      document.body.classList.add('light');
      var meta = document.querySelector('meta[name="theme-color"]');
      if (meta) meta.setAttribute('content', '#F8FAFC');
    }
  } catch (e) { /* dark default stays */ }

  document.querySelectorAll('[data-open-sheet]').forEach(function (a) {
    a.addEventListener('click', function () {
      try { sessionStorage.setItem('madindz-open-sheet', a.dataset.openSheet); } catch (e) {}
    });
  });

  var form = document.getElementById('techForm');
  var text = document.getElementById('techText');
  var mode = document.getElementById('techMode');
  var status = document.getElementById('techStatus');
  if (!form || !text) return;
  try { var g = new URLSearchParams(location.search).get('goal'); if (g && !text.value) text.value = g.slice(0, 600); } catch (e) {}

  /* Microphone (owner 28 Dec 2026: «مكاش ميكروفون»): same browser
     speech-recognition pattern as main chat (madindz.js), ar-DZ.
     Permission only on tap; recognised text lands in the box for
     review before نفّذ — never auto-submits, and no audio is
     uploaded to or stored by us (conversion is the browser's). */
  var mic = document.getElementById('techMic');
  if (mic) {
    var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) {
      mic.addEventListener('click', function () {
        if (status) status.textContent = 'الميكروفون ما هوش متاح هنا، اكتب طلبك.';
        text.focus();
      });
    } else {
      var rec = new SR();
      rec.lang = 'ar-DZ';
      rec.interimResults = true;
      rec.continuous = false;
      var live = false, base = '', heard = false;
      var stopMic = function () {
        live = false;
        mic.classList.remove('live');
        mic.setAttribute('aria-pressed', 'false');
        mic.setAttribute('aria-label', 'اكتب طلبك بصوتك بالدارجة');
      };
      rec.onresult = function (e) {
        var interim = '', final = '';
        for (var i = 0; i < e.results.length; i++) {
          if (e.results[i].isFinal) final += e.results[i][0].transcript;
          else interim += e.results[i][0].transcript;
        }
        heard = true;
        text.value = (base + ' ' + final + interim).trim().slice(0, 1200);
      };
      rec.onend = function () {
        stopMic();
        if (heard && status)
          status.textContent = 'ولّى صوتك نص — راجعو، ومن بعد اضغط «نفّذ».';
      };
      rec.onerror = function (e) {
        stopMic();
        if (status) status.textContent =
          e && (e.error === 'not-allowed' || e.error === 'service-not-allowed')
            ? 'الميكروفون ما هوش متاح هنا: اسمح بيه من قفل العنوان في المتصفح وعاود، ولا اكتب طلبك.'
            : 'ما سمعتكش مليح، قرّب من الميكروفون وعاود جرّب، ولا اكتب طلبك.';
      };
      mic.addEventListener('click', function () {
        if (live) { try { rec.stop(); } catch (e) { stopMic(); } return; }
        base = text.value.trim();
        heard = false;
        live = true;
        mic.classList.add('live');
        mic.setAttribute('aria-pressed', 'true');
        mic.setAttribute('aria-label', 'راني نسمعك — اضغط باش توقف');
        if (status) status.textContent =
          'راني نسمعك… تكلّم بالدارجة، واضغط مرة أخرى باش توقف.';
        try { rec.start(); } catch (e) {
          stopMic();
          if (status) status.textContent = 'الميكروفون ما هوش متاح هنا، اكتب طلبك.';
        }
      });
    }
  }
  var answer=document.getElementById('techAnswer'),answerText=document.getElementById('techAnswerText');
  /* mission room: live status pill + plan steps + task kind.
     Status/steps mirror the real request lifecycle only — no fake
     progress, approval stays locked until a device bridge exists. */
  var stateEl=document.getElementById('techState'),stateTx=document.getElementById('techStateTx');
  var planLis=document.querySelectorAll('#techPlan li');
  function setState(cls,tx){
    if(stateEl)stateEl.className='techState'+(cls?' '+cls:'');
    if(stateTx)stateTx.textContent=tx;
  }
  var stepNames=['اكتب المهمة','الخطة والجواب','موافقتك قبل التنفيذ'];
  var stepAr=['١','٢','٣'];
  function setStep(active){
    planLis.forEach(function(li){
      var n=+li.getAttribute('data-step');
      li.className=n<active?'done':(n===active?'on':'');
      if(n<active)li.setAttribute('aria-label','تمت');
      else li.removeAttribute('aria-label');
    });
    /* real progress only: which of the 3 mission steps we are on,
       never a timed/fake percentage */
    var bar=document.getElementById('techBar'),fill=document.getElementById('techBarFill'),
        tx=document.getElementById('techStepTx');
    if(bar)bar.setAttribute('aria-valuenow',String(active));
    if(fill)fill.style.width=(active/3*100)+'%';
    if(tx)tx.textContent='الخطوة '+stepAr[active-1]+' من ٣ — '+stepNames[active-1];
  }
  /* safety workspace: real event log, stop, explicit approval.
     Approval records the user's decision on the PLAN only, in this
     page session — it calls no API and executes nothing; the device
     bridge stays disconnected and execution stays locked. */
  var logEl=document.getElementById('techLog');
  function techLog(msg){
    if(!logEl)return;
    var li=document.createElement('li');
    var t=document.createElement('time');
    try{t.textContent=new Date().toLocaleTimeString('ar-DZ',{hour:'2-digit',minute:'2-digit'});}
    catch(e){t.textContent='';}
    var span=document.createElement('span');span.textContent=msg;
    li.appendChild(t);li.appendChild(span);
    logEl.insertBefore(li,logEl.firstChild);
    while(logEl.children.length>5)logEl.removeChild(logEl.lastChild);
  }
  var stopBtn=document.getElementById('techStop');
  var currentEl=document.getElementById('techCurrent');
  var agree=document.getElementById('techAgree');
  var approveBtn=document.getElementById('techApprove');
  var rejectBtn=document.getElementById('techReject');
  var confirmBox=document.getElementById('techConfirm');
  var badge=document.getElementById('techAnswerBadge');
  var approvalNote=document.getElementById('techApprovalNote');
  var abortCtl=null,planReady=false;
  function resetApproval(){
    planReady=false;
    if(agree){agree.checked=false;agree.disabled=true;}
    if(approveBtn)approveBtn.disabled=true;
    if(rejectBtn)rejectBtn.disabled=true;
    if(confirmBox)confirmBox.hidden=true;
    if(badge)badge.textContent='للمراجعة';
    if(approvalNote)approvalNote.textContent='الموافقة هنا ما تنفذ والو وحدها؛ التنفيذ يبقى مقفول حتى يرتبط الجهاز بأمان.';
  }
  if(agree)agree.addEventListener('change',function(){
    if(approveBtn)approveBtn.disabled=!(planReady&&agree.checked);
  });
  if(approveBtn)approveBtn.addEventListener('click',function(){
    if(!planReady||!agree||!agree.checked)return;
    if(confirmBox){confirmBox.hidden=false;
      var yes=document.getElementById('techConfirmYes');if(yes)yes.focus();}
  });
  var confirmNo=document.getElementById('techConfirmNo');
  if(confirmNo)confirmNo.addEventListener('click',function(){
    if(confirmBox)confirmBox.hidden=true;
    techLog('تراجعت عن الموافقة قبل تأكيدها.');
    if(approveBtn)approveBtn.focus();
  });
  var confirmYes=document.getElementById('techConfirmYes');
  if(confirmYes)confirmYes.addEventListener('click',function(){
    if(!planReady||!agree||!agree.checked)return;
    if(confirmBox)confirmBox.hidden=true;
    agree.disabled=true;approveBtn.disabled=true;rejectBtn.disabled=true;
    if(badge)badge.textContent='وافقت على الخطة — لا تنفيذ';
    setState('','وافقت على الخطة');
    if(approvalNote)approvalNote.textContent='سجلنا موافقتك على الخطة هنا برك. ما تنفذ والو: التنفيذ يبقى مقفول حتى يرتبط الجهاز بأمان وتوافق على كل فعل وحدو.';
    if(status)status.textContent='وافقت على الخطة. التنفيذ ما زال مقفول.';
    techLog('وافقت صراحة على الخطة (بلا تنفيذ).');
  });
  if(rejectBtn)rejectBtn.addEventListener('click',function(){
    if(!planReady)return;
    resetApproval();setStep(1);setState('','الخطة مرفوضة');
    if(badge)badge.textContent='رفضت الخطة';
    if(status)status.textContent='رفضت الخطة. عدّل المهمة وعاود، ما تنفذ والو.';
    techLog('رفضت الخطة.');
    text.focus();
  });
  if(stopBtn)stopBtn.addEventListener('click',function(){
    if(abortCtl){abortCtl.abort();techLog('ضغطت وقّف.');}
  });
  var techKind='';
  document.querySelectorAll('.techKind').forEach(function(chip){
    chip.addEventListener('click',function(){
      var was=chip.getAttribute('aria-pressed')==='true';
      document.querySelectorAll('.techKind').forEach(function(c){c.setAttribute('aria-pressed','false');});
      techKind=was?'':chip.getAttribute('data-kind');
      if(!was)chip.setAttribute('aria-pressed','true');
      text.focus();
    });
  });
  /* tech stream parser: /api/chat streams OpenAI-style SSE
     (choices[0].delta.content) and some providers use response.
     Protocol bytes are parsed here and are NEVER shown as the answer;
     an unparseable/empty stream is an error the caller retries once. */
  function techPiece(j){
    if(!j||typeof j!=='object')return '';
    var c=(j.choices&&j.choices[0])||{};
    var v=j.response||j.reply||j.answer||j.text||j.content||
      (typeof j.delta==='string'?j.delta:(j.delta&&j.delta.content))||
      (c.delta&&c.delta.content)||(c.message&&c.message.content)||c.text||'';
    if(Array.isArray(v))return v.map(function(x){
      return typeof x==='string'?x:(x&&(x.text||x.content))||'';
    }).join('');
    return typeof v==='string'?v:'';
  }
  function techClean(s){
    s=String(s||'').replace(/<think>[\s\S]*?(?:<\/think>|$)/gi,'');
    try{var j=JSON.parse(s);if(j&&(j.reply||j.response||j.answer))s=techPiece(j);}catch(e){}
    return s.replace(/\[(?:DONE|Refresh)\]/gi,'').trim();
  }
  function techParseSse(raw){
    var out='',data=[];
    function flush(){
      if(!data.length)return;
      var d=data.join('\n').trim();data=[];
      if(!d||d==='[DONE]')return;
      try{out+=techPiece(JSON.parse(d));}catch(e){/* malformed event: skip, never display */}
    }
    String(raw||'').split(/\r?\n/).forEach(function(line){
      if(!line.trim())flush();
      else if(line.indexOf('data:')===0)data.push(line.slice(5).replace(/^ /,''));
    });
    flush();
    return techClean(out);
  }
  async function techRead(r,onText){
    var type=(r.headers&&r.headers.get('content-type'))||'';
    if(type.indexOf('text/event-stream')<0){
      var raw=await r.text();
      try{return techClean(techPiece(JSON.parse(raw)));}
      catch(e){return /(^|\n)data:/.test(raw)?techParseSse(raw):techClean(raw);}
    }
    if(!r.body||!r.body.getReader)return techParseSse(await r.text());
    var reader=r.body.getReader(),dec=new TextDecoder(),rawAll='';
    for(;;){
      var part=await reader.read();
      if(part.done)break;
      rawAll+=dec.decode(part.value,{stream:true});
      var clean=techParseSse(rawAll);
      if(clean&&onText)onText(clean);
    }
    rawAll+=dec.decode();
    return techParseSse(rawAll);
  }
  /* tech stream parser end */
  var tsId=null,tsResolve=null;
  function token(signal){
    return new Promise(function(resolve){
      var done=false;
      function finish(t){if(!done){done=true;resolve(t||'');}}
      if(signal){
        if(signal.aborted){finish('');return;}
        signal.addEventListener('abort',function(){finish('');},{once:true});
      }
      function run(){
        try{
          tsResolve=finish;
          if(tsId!==null){
            window.turnstile.reset(tsId);
            window.turnstile.execute(tsId);
            return;
          }
          tsId=window.turnstile.render('#techTs',{
            sitekey:'0x4AAAAAAGzCIG4gfYKCul8Q',size:'flexible',language:'ar',
            action:'madindz',execution:'execute',appearance:'interaction-only',
            callback:function(t){if(tsResolve)tsResolve(t||'');},
            'error-callback':function(){if(tsResolve)tsResolve('');},
            'expired-callback':function(){if(tsResolve)tsResolve('');}
          });
          window.turnstile.execute(tsId);
        }catch(e){finish('');}
      }
      if(window.turnstile)run();
      else{
        var s=document.createElement('script');
        s.src='https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
        s.async=true;s.onload=run;s.onerror=function(){finish('');};
        document.head.appendChild(s);
      }
      setTimeout(function(){finish('');},8000);
    });
  }
  async function techAsk(clean,onText,signal){
    var lastError=null;
    for(var attempt=0;attempt<2;attempt++){
      try{
        var tok=await token(signal);
        if(signal&&signal.aborted)throw new DOMException('stopped','AbortError');
        var r=await fetch('/api/chat',{method:'POST',signal:signal,headers:{'content-type':'application/json'},body:JSON.stringify({skill:'chat',persona:'tech',messages:[{role:'user',content:'طلب تقني'+(techKind?' ('+techKind+')':'')+': '+clean}],deviceId:localStorage.getItem('madindz-device')||'tech',turnstile:tok,hp:''})});
        if(!r.ok){try{await r.text();}catch(e){}throw new Error('http '+r.status);}
        var out=await techRead(r,onText);
        if(out)return out;
        throw new Error('empty-answer');
      }catch(e){
        lastError=e;
        if(e&&e.name==='AbortError')throw e; /* user stop: never retry */
        if(attempt===0&&status)status.textContent='ما وصلش الجواب نظيف، نعاودو المحاولة مرة وحدة…';
      }
    }
    throw lastError||new Error('empty-answer');
  }
  form.addEventListener('submit',async function(ev){
    ev.preventDefault();
    var clean=String(text.value||'').trim().slice(0,1200)
      .replace(/(\+213|00213|0)(5|6|7)(?:[ .-]?\d){8}/g,'[رقم محذوف]')
      .replace(/(token|secret|password|api[-_ ]?key)\s*[:=]\s*\S+/gi,'$1: [محذوف]');
    if(!clean){status.textContent='اكتب طلبك التقني أولاً.';text.focus();return;}
    var submit=form.querySelector('button[type="submit"]');
    if(submit)submit.disabled=true;
    resetApproval();
    abortCtl=('AbortController' in window)?new AbortController():null;
    if(stopBtn)stopBtn.disabled=!abortCtl;
    if(currentEl)currentEl.textContent=(techKind?techKind+' · ':'')+clean.slice(0,80);
    techLog('بدأت المهمة'+(techKind?' ('+techKind+')':'')+'.');
    setStep(2);setState('busy','نجهّز الخطة…');
    status.textContent='نجهّز الجواب…';
    if(answer)answer.hidden=false;
    if(answerText)answerText.textContent='…';
    try{
      var out=await techAsk(clean,function(partial){
        if(answerText)answerText.textContent=partial;
      },abortCtl?abortCtl.signal:undefined);
      if(answerText)answerText.textContent=out;
      planReady=true;
      if(agree)agree.disabled=false;
      if(rejectBtn)rejectBtn.disabled=false;
      setStep(3);setState('','الخطة واجدة');
      status.textContent='راجع الخطة، وعلّم على الفهم قبل الموافقة. ما تنفذ والو على جهازك.';
      techLog('وصلت الخطة، تستنى مراجعتك وموافقتك الصريحة.');
    }catch(e){
      if(e&&e.name==='AbortError'){
        setStep(1);setState('err','توقفت بطلبك');
        if(answerText)answerText.textContent='وقّفت الطلب. ما تبعث والو من بعد الوقف، وطلبك بقى هنا.';
        status.textContent='توقفت المهمة بطلبك. تقدر تعدّل وتعاود.';
        techLog('توقف طلب الجواب بطلبك، بلا إعادة محاولة.');
      }else{
        setStep(2);setState('err','ما وصلش الجواب');
        if(answerText)answerText.textContent='ما قدرناش نجيبو الجواب درك. طلبك بقى هنا، عاود جرّب.';
        status.textContent='التنفيذ على جهازك ما زال ما وجدش، بصح نشرحلك خطوة بخطوة.';
        techLog('ما وصلش الجواب، طلبك بقى محفوظ هنا.');
      }
    }finally{
      abortCtl=null;
      if(stopBtn)stopBtn.disabled=true;
      if(submit)submit.disabled=false;
    }
  });
})();
