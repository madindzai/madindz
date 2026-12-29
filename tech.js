/* تقني page: programming workshop for MADINDZ / Poster / Studio.
   «ابنِ الكود» asks the tech programmer persona with the chosen wing
   context; returned code blocks get copy / download / sandboxed
   preview tools here. No device execution: approval records the
   decision in-page and executes nothing. */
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
     review before ابنِ الكود — never auto-submits, and no audio is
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
        text.value = (base + ' ' + final + interim).trim().slice(0, 6000);
      };
      rec.onend = function () {
        stopMic();
        if (heard && status)
          status.textContent = 'ولّى صوتك نص — راجعو، ومن بعد اضغط «ابنِ الكود».';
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
  var pvKind=document.getElementById('techPreviewKind'),pvText=document.getElementById('techPreviewText');
  function setState(cls,tx){if(stateEl)stateEl.className='techState'+(cls?' '+cls:'');if(stateTx)stateTx.textContent=tx;
    var dots=document.querySelectorAll('.techDots span');var phase=(tx==='الكود واجد'||tx==='وافقت')?2:(cls==='busy'?1:0);
    dots.forEach(function(d,i){d.className=i<=phase?'on':'';});}
  function syncPreview(){if(pvText)pvText.textContent=(text.value||'').trim().slice(0,140)||'اكتب، ومهمتك تبان هنا.';}
  if(text)text.addEventListener('input',syncPreview);
  /* simple: one approval only, real stop, no log/checkbox/confirm.
     Approval records the decision on the PLAN only, in this page
     session — no API call, nothing executed, bridge disconnected. */
  var stopBtn=document.getElementById('techStop');
  var approveBtn=document.getElementById('techApprove');
  var rejectBtn=document.getElementById('techReject');
  var badge=document.getElementById('techAnswerBadge');
  var approvalNote=document.getElementById('techApprovalNote');
  var abortCtl=null,planReady=false;
  function resetApproval(){
    planReady=false;
    if(approveBtn)approveBtn.disabled=true;
    if(rejectBtn)rejectBtn.disabled=true;
    if(badge)badge.textContent='للمراجعة';
    if(approvalNote)approvalNote.textContent='الموافقة على النتيجة برك — التنفيذ على الجهاز ما زال مقفول.';
  }
  if(approveBtn)approveBtn.addEventListener('click',function(){
    if(!planReady)return;
    approveBtn.disabled=true;rejectBtn.disabled=true;
    if(badge)badge.textContent='وافقت';
    setState('','وافقت');
    if(status)status.textContent='سجلنا موافقتك على النتيجة.';
  });
  if(rejectBtn)rejectBtn.addEventListener('click',function(){
    if(!planReady)return;
    resetApproval();setState('','رفضت النتيجة');
    if(badge)badge.textContent='رفضت النتيجة';
    if(status)status.textContent='عدّل المهمة وعاود.';
    text.focus();
  });
  if(stopBtn)stopBtn.addEventListener('click',function(){
    if(abortCtl){abortCtl.abort();}
  });
  var techKind='برمجة';
  if(pvKind)pvKind.textContent='مهمة · برمجة';
  var WING_CTX={
    madindz:'جناح MADINDZ الرئيسي: Cloudflare Pages، جافاسكربت عادية بلا إطار، _worker.js خادم و/api/chat، madindz.js وmadindz.css واجهة، دخول موحد، جواب المساعد فصحى بسيطة وواجهة دارجة، سرعة أولاً وهاتف 360px.',
    poster:'جناح Poster: مسودات منشورات للمحلات بالدارجة، معاينة قبل أي نشر، موافقة صاحب الحساب شرط، أسعار الجملة لا تظهر للزوار، لا نشر تلقائي.',
    studio:'جناح Studio: صورة وفيديو قصير على جهاز المستخدم، الصورة لا تغادر الجهاز، معاينة تساوي التصدير، هاتف أولاً.',
    'عام':'برمجة عامة بلا سياق جناح: اسأل عن اللغة والبيئة إن نقصت وكانت تغيّر النتيجة.'
  };
  var techWing='madindz';
  document.querySelectorAll('.techWing').forEach(function(chip){
    chip.addEventListener('click',function(){
      document.querySelectorAll('.techWing').forEach(function(c){c.setAttribute('aria-pressed','false');});
      techWing=chip.getAttribute('data-wing');
      chip.setAttribute('aria-pressed','true');
      text.focus();
    });
  });
  document.querySelectorAll('.techKind:not(.techWing)').forEach(function(chip){
    chip.addEventListener('click',function(){
      document.querySelectorAll('.techKind:not(.techWing)').forEach(function(c){c.setAttribute('aria-pressed','false');});
      techKind=chip.getAttribute('data-kind');
      chip.setAttribute('aria-pressed','true');
      if(pvKind)pvKind.textContent=techKind?('مهمة · '+techKind):'مهمة حرة';
      text.focus();
    });
  });

  /* tech code tools: extract fenced blocks, name files, build a
     sandboxed preview document. Pure helpers first (tested). */
  function techExtractCode(text){
    var parts=[],re=/```([A-Za-z0-9+#.-]*)\s*\n([\s\S]*?)(?:```|$)/g,last=0,m;
    text=String(text||'');
    while((m=re.exec(text))){
      if(m.index>last)parts.push({type:'text',text:text.slice(last,m.index)});
      parts.push({type:'code',lang:(m[1]||'text').toLowerCase(),code:m[2].replace(/\n$/,'')});
      last=re.lastIndex;
    }
    if(last<text.length)parts.push({type:'text',text:text.slice(last)});
    return parts.filter(function(x){return x.type==='code'?x.code.trim():x.text.trim();});
  }
  function techFileName(lang,i){
    var ext={html:'html',htm:'html',css:'css',js:'js',javascript:'js',ts:'ts',json:'json',py:'py',python:'py',md:'md',txt:'txt',text:'txt',sh:'sh',sql:'sql'}[lang]||'txt';
    return 'madindz-tech-'+(i+1)+'.'+ext;
  }
  function techPreviewDoc(block){
    if(!block||!block.code)return '';
    if(block.lang==='html'||block.lang==='htm')return block.code;
    if(block.lang==='css')return '<!DOCTYPE html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><style>'+block.code.replace(/<\/style/gi,'<\\/style')+'</style></head><body><h1>معاينة</h1><p>نص مثال لمعاينة التنسيق.</p><button>زر</button></body></html>';
    if(block.lang==='js'||block.lang==='javascript')
      return '<!DOCTYPE html><html lang="ar" dir="rtl"><head><meta charset="utf-8"></head><body><pre id="out"></pre><script>var o=document.getElementById("out");console.log=function(){o.textContent+=[].join.call(arguments," ")+"\\n";};try{'+block.code.replace(/<\/script/gi,'<\\/script')+'}catch(e){o.textContent+="خطأ: "+e.message;}<\/script></body></html>';
    return '';
  }
  /* tech code tools end */
  function techCopy(code,btn){
    function done(){if(btn){var t=btn.textContent;btn.textContent='تنسخ ✓';setTimeout(function(){btn.textContent=t;},1600);}}
    if(navigator.clipboard&&navigator.clipboard.writeText)
      navigator.clipboard.writeText(code).then(done,function(){fallback();});
    else fallback();
    function fallback(){
      var ta=document.createElement('textarea');ta.value=code;
      ta.style.position='fixed';ta.style.opacity='0';
      document.body.appendChild(ta);ta.select();
      try{document.execCommand('copy');done();}catch(e){}
      ta.remove();
    }
  }
  function techDownload(block,i,btn){
    var blob=new Blob([block.code],{type:'text/plain;charset=utf-8'});
    var url=URL.createObjectURL(blob),a=document.createElement('a');
    a.href=url;a.download=techFileName(block.lang,i);a.rel='noopener';
    a.style.display='none';document.body.appendChild(a);a.click();
    if(btn){var t=btn.textContent;btn.textContent='بدا التنزيل ✓';
      setTimeout(function(){btn.textContent=t;},2000);}
    setTimeout(function(){a.remove();URL.revokeObjectURL(url);},30000);
  }
  function techRenderAnswer(out){
    if(!answerText)return;
    answerText.textContent='';
    var codeIndex=0;
    techExtractCode(out).forEach(function(part){
      if(part.type==='text'){
        part.text.split(/\n{2,}/).forEach(function(para){
          if(!para.trim())return;
          var el=document.createElement('div');
          el.className='techProse';el.textContent=para.trim();
          answerText.appendChild(el);
        });
        return;
      }
      var i=codeIndex++;
      var card=document.createElement('div');card.className='techCode';
      var head=document.createElement('div');head.className='techCodeHead';
      var name=document.createElement('span');
      name.dir='ltr';name.textContent=techFileName(part.lang,i);
      head.appendChild(name);
      var tools=document.createElement('div');tools.className='techCodeTools';
      var copyBtn=document.createElement('button');copyBtn.type='button';
      copyBtn.textContent='انسخ';
      copyBtn.addEventListener('click',function(){techCopy(part.code,copyBtn);});
      tools.appendChild(copyBtn);
      var dlBtn=document.createElement('button');dlBtn.type='button';
      dlBtn.textContent='نزّل';
      dlBtn.addEventListener('click',function(){techDownload(part,i,dlBtn);});
      tools.appendChild(dlBtn);
      var frame=null;
      if(techPreviewDoc(part)){
        var pvBtn=document.createElement('button');pvBtn.type='button';
        pvBtn.textContent='عاين';pvBtn.setAttribute('aria-expanded','false');
        pvBtn.addEventListener('click',function(){
          if(frame){frame.remove();frame=null;
            pvBtn.setAttribute('aria-expanded','false');return;}
          frame=document.createElement('iframe');
          frame.className='techPreviewFrame';
          frame.setAttribute('sandbox','allow-scripts');
          frame.setAttribute('referrerpolicy','no-referrer');
          frame.title='معاينة آمنة للكود';
          frame.srcdoc=techPreviewDoc(part);
          card.appendChild(frame);
          pvBtn.setAttribute('aria-expanded','true');
        });
        tools.appendChild(pvBtn);
      }
      head.appendChild(tools);card.appendChild(head);
      var pre=document.createElement('pre');pre.dir='ltr';
      var codeEl=document.createElement('code');codeEl.textContent=part.code;
      pre.appendChild(codeEl);card.appendChild(pre);
      answerText.appendChild(card);
    });
    if(!answerText.children.length)answerText.textContent=out;
  }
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
  var tsId=null,tsResolve=null,tsScript=null;
  function tsPrewarm(){
    if(window.turnstile||tsScript)return;
    tsScript=document.createElement('script');
    tsScript.src='https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
    tsScript.async=true;tsScript.onerror=function(){tsScript=null;};
    document.head.appendChild(tsScript);
  }
  text.addEventListener('focus',tsPrewarm);
  text.addEventListener('input',function(){if(text.value.trim())tsPrewarm();});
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
  function techQuality(out){
    var s=String(out||'').trim();
    if(s.length<20)return 'قصير';
    if((s.match(/```/g)||[]).length%2)return 'كتلة كود غير مغلقة';
    var blocks=techExtractCode(s).filter(function(x){return x.type==='code';});
    for(var i=0;i<blocks.length;i++){
      try{
        if(blocks[i].lang==='json')JSON.parse(blocks[i].code);
        if(blocks[i].lang==='js'||blocks[i].lang==='javascript')new Function(blocks[i].code);
      }catch(e){return 'خطأ صياغة في الكود';}
    }
    return '';
  }
  async function techAsk(clean,onText,signal){
    var lastError=null;
    for(var attempt=0;attempt<2;attempt++){
      try{
        var tok=await token(signal);
        if(signal&&signal.aborted)throw new DOMException('stopped','AbortError');
        var r=await fetch('/api/chat',{method:'POST',signal:signal,headers:{'content-type':'application/json'},body:JSON.stringify({skill:'chat',persona:'tech',messages:[{role:'user',content:'[سياق الجناح: '+(WING_CTX[techWing]||WING_CTX['عام'])+']\nمهمة تقني ('+techKind+' · '+techWing+'): '+clean}],deviceId:localStorage.getItem('madindz-device')||'tech',turnstile:tok,hp:''})});
        if(!r.ok){try{await r.text();}catch(e){}throw new Error('http '+r.status);}
        var out=await techRead(r,onText);
        var defect=techQuality(out);
        if(out&&!defect)return out;
        if(out&&attempt===0&&status)status.textContent='راجعنا النتيجة ولقينا نقصاً، نطلب إصلاحها مرة واحدة…';
        if(out)clean=clean+'\n\nأصلح النتيجة السابقة كاملة: '+defect+'. أعد التسليم كاملاً بكتل كود مغلقة وكيف يُجرّب وحدود ما لم يُختبر.';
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
    var clean=String(text.value||'').trim().slice(0,6000)
      .replace(/(\+213|00213|0)(5|6|7)(?:[ .-]?\d){8}/g,'[رقم محذوف]')
      .replace(/(token|secret|password|api[-_ ]?key)\s*[:=]\s*\S+/gi,'$1: [محذوف]');
    if(!clean){status.textContent='اكتب مهمة البرمجة أولاً.';text.focus();return;}
    var submit=form.querySelector('button[type="submit"]');
    if(submit)submit.disabled=true;
    resetApproval();
    abortCtl=('AbortController' in window)?new AbortController():null;
    if(stopBtn)stopBtn.disabled=!abortCtl;
    setState('busy','نبرمجو…');
    status.textContent='نبنيو الكود…';
    if(answer)answer.hidden=false;
    if(answerText)answerText.textContent='…';
    try{
      var out=await techAsk(clean,function(partial){
        if(answerText)answerText.textContent=partial;
      },abortCtl?abortCtl.signal:undefined);
      techRenderAnswer(out);
      planReady=true;
      if(approveBtn)approveBtn.disabled=false;
      if(rejectBtn)rejectBtn.disabled=false;
      setState('','الكود واجد');
      status.textContent='تحققنا من إغلاق الكود وصياغة JavaScript وJSON إن وجدت. انسخ ولا نزّل ولا عاين، ومن بعد وافق ولا ارفض.';
    }catch(e){
      if(e&&e.name==='AbortError'){
        setState('err','توقفت بطلبك');
        if(answerText)answerText.textContent='وقّفت الطلب. ما تبعث والو من بعد الوقف، وطلبك بقى هنا.';
        status.textContent='توقفت المهمة بطلبك. تقدر تعدّل وتعاود.';
      }else{
        setState('err','ما وصلش الجواب');
        if(answerText)answerText.textContent='ما قدرناش نجيبو الجواب درك. طلبك بقى هنا، عاود جرّب.';
        status.textContent='عاود جرّب بعد شوية.';
      }
    }finally{
      abortCtl=null;
      if(stopBtn)stopBtn.disabled=true;
      if(submit)submit.disabled=false;
    }
  });
})();
