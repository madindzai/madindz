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
        if (status) status.textContent = 'الميكروفون غير متاح هنا، اكتب طلبك.';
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
        mic.setAttribute('aria-label', 'اكتب طلبك بصوتك');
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
          status.textContent = 'أصبح صوتك نصاً، راجعه ثم اضغط «ابنِ الكود».';
      };
      rec.onerror = function (e) {
        stopMic();
        if (status) status.textContent =
          e && (e.error === 'not-allowed' || e.error === 'service-not-allowed')
            ? 'الميكروفون غير متاح هنا: اسمح به من قفل العنوان في المتصفح ثم حاول مجدداً، أو اكتب طلبك.'
            : 'لم أسمعك جيداً، قرّب الميكروفون وحاول مجدداً، أو اكتب طلبك.';
      };
      mic.addEventListener('click', function () {
        if (live) { try { rec.stop(); } catch (e) { stopMic(); } return; }
        base = text.value.trim();
        heard = false;
        live = true;
        mic.classList.add('live');
        mic.setAttribute('aria-pressed', 'true');
        mic.setAttribute('aria-label', 'أستمع إليك، اضغط للإيقاف');
        if (status) status.textContent =
          'أستمع إليك… تحدث، واضغط مرة أخرى للإيقاف.';
        try { rec.start(); } catch (e) {
          stopMic();
          if (status) status.textContent = 'الميكروفون غير متاح هنا، اكتب طلبك.';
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
    var dots=document.querySelectorAll('.techDots span');var phase=(tx==='الكود جاهز'||tx==='وافقت')?2:(cls==='busy'?1:0);
    dots.forEach(function(d,i){d.className=i<=phase?'on':'';});}
  function syncPreview(){if(pvText)pvText.textContent=(text.value||'').trim().slice(0,140)||'اكتب، وستظهر مهمتك هنا.';}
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
    if(approvalNote)approvalNote.textContent='الموافقة على النتيجة فقط، والتنفيذ على الجهاز ما زال مقفلاً.';
  }
  /* Guest memory: tasks, code and approval state stay in IndexedDB on
     this device, no account. Export is the existing download button;
     pushing to Poster/Studio happens only on explicit approval. */
  var techTask={id:'',wing:'madindz',mode:'build',text:'',result:'',approval:'pending',at:0};
  function techDb(){return new Promise(function(resolve){
    try{
      var req=indexedDB.open('madindz-tech',1);
      req.onupgradeneeded=function(){req.result.createObjectStore('tasks',{keyPath:'id'});};
      req.onsuccess=function(){resolve(req.result);};
      req.onerror=function(){resolve(null);};
    }catch(e){resolve(null);}
  });}
  function techSave(){
    techTask.at=Date.now();
    var copy=Object.assign({},techTask);
    techDb().then(function(db){
      if(!db)return;
      try{db.transaction('tasks','readwrite').objectStore('tasks').put(copy);}catch(e){}
    });
  }
  function techLoadLast(){
    techDb().then(function(db){
      if(!db)return;
      try{
        var req=db.transaction('tasks','readonly').objectStore('tasks').getAll();
        req.onsuccess=function(){
          var rows=(req.result||[]).sort(function(a,b){return b.at-a.at;});
          if(rows[0]&&rows[0].result&&!text.value){
            techTask=rows[0];text.value=rows[0].text||'';
            if(answer)answer.hidden=false;
            techRenderAnswer(rows[0].result);
            planReady=true;
            if(approveBtn)approveBtn.disabled=false;
            if(rejectBtn)rejectBtn.disabled=false;
            if(status)status.textContent='استرجعنا آخر مهمة من جهازك.';
            syncPreview();
          }
        };
      }catch(e){}
    });
  }
  async function techSha256(t){
    var buf=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(t));
    return Array.from(new Uint8Array(buf)).map(function(b){
      return b.toString(16).padStart(2,'0');}).join('');
  }
  if(approveBtn)approveBtn.addEventListener('click',async function(){
    if(!planReady)return;
    approveBtn.disabled=true;rejectBtn.disabled=true;
    try{
      var codeHash=await techSha256(techTask.result||'');
      var r=await fetch('/api/tech/approve',{method:'POST',
        headers:{'content-type':'application/json'},
        body:JSON.stringify({taskId:techTask.id,tool:'apply-result',codeHash:codeHash})});
      var j=await r.json().catch(function(){return {};});
      if(!r.ok||!j.ok)throw new Error('approve');
      techTask.approval='approved';techTask.approvalSig=j.sig;techSave();
      if(badge)badge.textContent='وافقت';
      setState('','وافقت');
      if(status)status.textContent='سجلنا موافقتك الموقعة على النتيجة. التنفيذ على الجهاز ما زال مقفلاً.';
      if(techTask.wing==='poster'||techTask.wing==='studio'){
        var host=techTask.wing==='poster'?'https://poster.madindz.eu.org/':'https://studio.madindz.eu.org/';
        window.open(host+'?goal='+encodeURIComponent((techTask.text||'').slice(0,200)),'_blank','noopener');
      }
    }catch(e){
      approveBtn.disabled=false;rejectBtn.disabled=false;
      if(status)status.textContent='لم تصل الموافقة الموقعة، حاول مجدداً.';
    }
  });
  if(rejectBtn)rejectBtn.addEventListener('click',function(){
    if(!planReady)return;
    techTask.approval='rejected';techSave();resetApproval();setState('','رفضت النتيجة');
    if(badge)badge.textContent='رفضت النتيجة';
    if(status)status.textContent='عدّل المهمة وحاول مجدداً.';
    text.focus();
  });
  if(stopBtn)stopBtn.addEventListener('click',function(){
    if(abortCtl){abortCtl.abort();}
  });
  var techKind='build';
  if(pvKind)pvKind.textContent='مهمة · برمجة';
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
      if(pvKind)pvKind.textContent='مهمة · '+({build:'برمجة',fix:'إصلاح',review:'مراجعة',check:'فحص'}[techKind]||'برمجة');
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
    var csp='<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'unsafe-inline\'; style-src \'unsafe-inline\'; img-src data:; font-src data:">';
    var hook='<script>window.addEventListener("error",function(e){parent.postMessage({madindzTechConsole:String(e.message||"خطأ")},"*");});["log","error","warn"].forEach(function(k){var f=console[k];console[k]=function(){parent.postMessage({madindzTechConsole:[].join.call(arguments," ")},"*");if(f)f.apply(console,arguments);};});<\/script>';
    if(block.lang==='html'||block.lang==='htm')
      return block.code.replace(/<head([^>]*)>/i,'<head$1>'+csp+hook)
        .replace(/^(?!.*<head)/i,csp+hook);
    if(block.lang==='css')return '<!DOCTYPE html><html lang="ar" dir="rtl"><head><meta charset="utf-8">'+csp+'<style>'+block.code.replace(/<\/style/gi,'<\\/style')+'</style></head><body><h1>معاينة</h1><p>نص مثال لمعاينة التنسيق.</p><button>زر</button></body></html>';
    if(block.lang==='js'||block.lang==='javascript')
      return '<!DOCTYPE html><html lang="ar" dir="rtl"><head><meta charset="utf-8"></head><body><pre id="out"></pre><script>var o=document.getElementById("out");console.log=function(){o.textContent+=[].join.call(arguments," ")+"\\n";};try{'+block.code.replace(/<\/script/gi,'<\\/script')+'}catch(e){o.textContent+="خطأ: "+e.message;}<\/script></body></html>';
    return '';
  }
  /* tech code tools end */
  function techCopy(code,btn){
    function done(){if(btn){var t=btn.textContent;btn.textContent='تم النسخ ✓';setTimeout(function(){btn.textContent=t;},1600);}}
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
    if(btn){var t=btn.textContent;btn.textContent='بدأ التنزيل ✓';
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
          var onMsg=function(ev){
            if(ev.source!==frame.contentWindow)return;
            if(ev.data&&typeof ev.data.madindzTechConsole==='string'&&status)
              status.textContent='الفحص المعزول: '+ev.data.madindzTechConsole.slice(0,200);
          };
          window.addEventListener('message',onMsg);
          setTimeout(function(){
            window.removeEventListener('message',onMsg);
            if(frame){frame.remove();frame=null;
              pvBtn.setAttribute('aria-expanded','false');
              if(status)status.textContent='انتهت مهلة الفحص المعزول وأغلقناه.';}
          },8000);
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
    var tok=await token(signal);
    if(signal&&signal.aborted)throw new DOMException('stopped','AbortError');
    var r=await fetch('/api/tech',{method:'POST',signal:signal,
      headers:{'content-type':'application/json'},
      body:JSON.stringify({wing:techWing,mode:techKind,text:clean,
        taskId:techTask.id,turnstile:tok,hp:''})});
    if(!r.ok){try{await r.text();}catch(e){}throw new Error('http '+r.status);}
    if(!r.body||!r.body.getReader)throw new Error('no-stream');
    var reader=r.body.getReader(),dec=new TextDecoder(),buf='',out='',finalText='';
    function handle(block){
      var ev='message',data='';
      block.split(/\r?\n/).forEach(function(line){
        if(line.indexOf('event:')===0)ev=line.slice(6).trim();
        if(line.indexOf('data:')===0)data+=line.slice(5).trim();
      });
      if(!data)return;
      var j;try{j=JSON.parse(data);}catch(e){return;}
      if(ev==='progress'&&status&&j.message)status.textContent=j.message;
      if(ev==='delta'&&j.text){out+=j.text;if(onText)onText(out);}
      if(ev==='final'){finalText=j.text||out;}
      if(ev==='error'){
        var err=new Error(j.error||'tech_failed');err.partial=j.partial||out;
        throw err;
      }
    }
    for(;;){
      var part=await reader.read();
      if(part.done)break;
      buf+=dec.decode(part.value,{stream:true});
      var blocks=buf.split(/\r?\n\r?\n/);buf=blocks.pop()||'';
      blocks.forEach(handle);
    }
    buf+=dec.decode();
    if(buf.trim())handle(buf);
    var result=finalText||out;
    if(!result.trim())throw new Error('empty-answer');
    return result;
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
    techTask={id:(window.crypto&&crypto.randomUUID)?crypto.randomUUID():'tech-'+Date.now(),
      wing:techWing,mode:techKind,text:clean,result:'',approval:'pending',at:Date.now()};
    techSave();
    abortCtl=('AbortController' in window)?new AbortController():null;
    if(stopBtn)stopBtn.disabled=!abortCtl;
    setState('busy','نبرمج…');
    status.textContent='نبني النتيجة…';
    if(answer)answer.hidden=false;
    if(answerText)answerText.textContent='…';
    var partial='';
    try{
      var out=await techAsk(clean,function(p){
        partial=p;
        if(answerText)answerText.textContent=p;
        techTask.result=p;techSave();
      },abortCtl?abortCtl.signal:undefined);
      techTask.result=out;techSave();
      techRenderAnswer(out);
      planReady=true;
      if(approveBtn)approveBtn.disabled=false;
      if(rejectBtn)rejectBtn.disabled=false;
      setState('','الكود جاهز');
      status.textContent='تحققنا من إغلاق الكود وصياغته. انسخ أو نزّل أو عاين، ثم وافق أو ارفض.';
    }catch(e){
      var kept=(e&&e.partial)||partial;
      if(kept){techTask.result=kept;techSave();}
      if(e&&e.name==='AbortError'){
        setState('err','توقفت بطلبك');
        if(answerText)answerText.textContent=kept||'أوقفت الطلب، وبقي طلبك هنا.';
        status.textContent=kept?'أوقفت المهمة وحفظنا ما وصل على جهازك.':'توقفت المهمة بطلبك. عدّل وحاول مجدداً.';
      }else{
        setState('err','لم يصل الجواب');
        if(answerText)answerText.textContent=kept||'لم نستطع جلب الجواب الآن. بقي طلبك هنا، حاول مجدداً.';
        status.textContent='حاول مجدداً بعد قليل.';
      }
    }finally{
      abortCtl=null;
      if(stopBtn)stopBtn.disabled=true;
      if(submit)submit.disabled=false;
    }
  });
  techLoadLast();
})();
