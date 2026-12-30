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

  /* One language source: stored/UI language governs every dynamic
     string and is sent to /api/tech, so the result cannot return in
     another language under translated buttons. */
  var techLang='ar';
  try{
    var savedLang=localStorage.getItem('madindz-lang');
    var qLang=new URLSearchParams(location.search).get('lang');
    techLang=['ar','fr','en'].indexOf(savedLang)>=0?savedLang:(['ar','fr','en'].indexOf(qLang)>=0?qLang:'ar');
    if(['ar','fr','en'].indexOf(savedLang)<0&&techLang===qLang){try{localStorage.setItem('madindz-lang',techLang)}catch(e){}}
  }catch(e){}
  var TECH_UI={
    ar:{micOff:'الميكروفون غير متاح هنا، اكتب طلبك.',micDone:'أصبح صوتك نصاً، راجعه ثم اضغط «ابنِ الكود».',micDenied:'الميكروفون غير متاح هنا: اسمح به من قفل العنوان في المتصفح ثم حاول مجدداً، أو اكتب طلبك.',micRetry:'لم أسمعك جيداً، قرّب الميكروفون وحاول مجدداً، أو اكتب طلبك.',micLabel:'اكتب طلبك بصوتك',micStop:'أستمع إليك، اضغط للإيقاف',micLive:'أستمع إليك… تحدث، واضغط مرة أخرى للإيقاف.',writeHere:'اكتب، وستظهر مهمتك هنا.',ready:'جاهز',building:'نبرمج…',buildingStatus:'نبني النتيجة…',codeReady:'الكود جاهز',approved:'وافقت',rejected:'رفضت النتيجة',stopped:'توقفت بطلبك',noAnswer:'لم يصل الجواب',review:'للمراجعة',approvalNote:'الموافقة على النتيجة فقط، والتنفيذ على الجهاز ما زال مقفلاً.',restored:'استرجعنا آخر مهمة من جهازك.',approveOk:'سجلنا موافقتك الموقعة على النتيجة. التنفيذ على الجهاز ما زال مقفلاً.',approveFail:'لم تصل الموافقة الموقعة، حاول مجدداً.',editRetry:'عدّل المهمة وحاول مجدداً.',mission:'مهمة',build:'برمجة',fix:'إصلاح',reviewMode:'مراجعة',check:'فحص',copy:'انسخ',download:'نزّل',preview:'عاين',copied:'تم النسخ ✓',downloaded:'بدأ التنزيل ✓',previewTitle:'معاينة آمنة للكود',previewSample:'نص مثال لمعاينة التنسيق.',previewHeading:'معاينة',previewButton:'زر',console:'الفحص المعزول: ',error:'خطأ',writeFirst:'اكتب مهمة البرمجة أولاً.',readyStatus:'تحققنا من إغلاق الكود وصياغته. انسخ أو نزّل أو عاين، ثم وافق أو ارفض.',stoppedSaved:'أوقفت المهمة وحفظنا ما وصل على جهازك.',stoppedStatus:'توقفت المهمة بطلبك. عدّل وحاول مجدداً.',failed:'لم نستطع جلب الجواب الآن. بقي طلبك هنا، حاول مجدداً.',retryLater:'حاول مجدداً بعد قليل.',qualityFail:'وصلت نتيجة ناقصة أو كود غير مغلق، فلم نفعّل الموافقة. عدّل الطلب وحاول مجدداً.',copyFail:'تعذّر النسخ الآن',handoffBlocked:'حجب المتصفح النافذة. افتح الرابط يدوياً:',handoffMissing:'سجلنا موافقتك، لكن النتيجة لم تنتقل لأن النقل غير مهيأ. نتيجتك باقية هنا؛ انسخها أو نزّلها، أو افتح الرابط يدوياً:',openLink:'افتح رابط',timeout:'انتهت مهلة هذه الخطوة. بقي طلبك وما وصل هنا، حاول مجدداً.',wipeDone:'حذفنا مهام تقني من هذا الجهاز.',wipeFail:'تعذّر حذف مهام تقني من هذا الجهاز. أغلق أي صفحة تقني أخرى وحاول مجدداً.'},
    fr:{micOff:'Micro indisponible ici, écrivez votre demande.',micDone:'Votre voix est devenue texte, relisez puis appuyez sur « Construire le code ».',micDenied:'Micro indisponible ici : autorisez-le depuis le cadenas du navigateur, ou écrivez votre demande.',micRetry:'Je ne vous ai pas bien entendu, rapprochez le micro ou écrivez votre demande.',micLabel:'Écrire votre demande à la voix',micStop:'Je vous écoute, appuyez pour arrêter',micLive:'Je vous écoute… parlez, puis appuyez encore pour arrêter.',writeHere:'Écrivez, votre tâche apparaîtra ici.',ready:'Prêt',building:'Programmation…',buildingStatus:'Nous construisons le résultat…',codeReady:'Code prêt',approved:'Approuvé',rejected:'Résultat refusé',stopped:'Arrêté à votre demande',noAnswer:'Réponse non reçue',review:'À relire',approvalNote:"L’approbation porte sur le résultat uniquement, et l’exécution sur l’appareil reste verrouillée.",restored:'Dernière tâche récupérée depuis votre appareil.',approveOk:"Votre approbation signée est enregistrée. L’exécution sur l’appareil reste verrouillée.",approveFail:"L’approbation signée n’est pas arrivée, réessayez.",editRetry:'Modifiez la tâche et réessayez.',mission:'Tâche',build:'Programmation',fix:'Correction',reviewMode:'Relecture',check:'Vérification',copy:'Copier',download:'Télécharger',preview:'Aperçu',copied:'Copié ✓',downloaded:'Téléchargement commencé ✓',previewTitle:'Aperçu sécurisé du code',previewSample:'Texte exemple pour prévisualiser le style.',previewHeading:'Aperçu',previewButton:'Bouton',console:'Contrôle isolé : ',error:'Erreur',writeFirst:"Écrivez d’abord la tâche de programmation.",readyStatus:'Code vérifié. Copiez, téléchargez ou prévisualisez, puis approuvez ou refusez.',stoppedSaved:'Tâche arrêtée et partie reçue enregistrée sur votre appareil.',stoppedStatus:'Tâche arrêtée à votre demande. Modifiez et réessayez.',failed:'Impossible de recevoir la réponse maintenant. Votre demande est conservée, réessayez.',retryLater:'Réessayez dans un instant.',qualityFail:'Résultat incomplet ou code non fermé : approbation non activée. Modifiez la demande et réessayez.',copyFail:'Copie impossible maintenant',handoffBlocked:'Le navigateur a bloqué la fenêtre. Ouvre le lien manuellement :',handoffMissing:"Ton accord est enregistré, mais le résultat n’a pas été transféré car le transfert n’est pas prêt. Ton résultat reste ici ; copie-le ou télécharge-le, ou ouvre le lien manuellement :",openLink:'Ouvrir le lien',timeout:'Cette étape a dépassé son délai. Ta demande et ce qui est arrivé restent ici ; réessaie.',wipeDone:'Tâches Tech effacées de cet appareil.',wipeFail:"Impossible d’effacer les tâches Tech de cet appareil. Ferme toute autre page Tech et réessaie."},
    en:{micOff:'Microphone unavailable here; type your request.',micDone:'Your voice is now text; review it, then press “Build the code”.',micDenied:'Microphone unavailable here: allow it from the browser address lock, or type your request.',micRetry:'I did not hear you clearly; move closer or type your request.',micLabel:'Type your request by voice',micStop:'Listening; press to stop',micLive:'Listening… speak, then press again to stop.',writeHere:'Type, and your task will appear here.',ready:'Ready',building:'Programming…',buildingStatus:'Building the result…',codeReady:'Code ready',approved:'Approved',rejected:'Result rejected',stopped:'Stopped at your request',noAnswer:'No answer received',review:'For review',approvalNote:'Approval covers the result only; execution on the device remains locked.',restored:'Your last task was restored from this device.',approveOk:'Your signed approval is recorded. Execution on the device remains locked.',approveFail:'The signed approval did not arrive; try again.',editRetry:'Edit the task and try again.',mission:'Task',build:'Programming',fix:'Fix',reviewMode:'Review',check:'Check',copy:'Copy',download:'Download',preview:'Preview',copied:'Copied ✓',downloaded:'Download started ✓',previewTitle:'Safe code preview',previewSample:'Sample text to preview the styling.',previewHeading:'Preview',previewButton:'Button',console:'Isolated check: ',error:'Error',writeFirst:'Write the programming task first.',readyStatus:'Code checked. Copy, download or preview it, then approve or reject.',stoppedSaved:'Task stopped; what arrived is saved on your device.',stoppedStatus:'Task stopped at your request. Edit and try again.',failed:'Could not get the answer now. Your request is kept; try again.',retryLater:'Try again in a moment.',qualityFail:'Incomplete result or unclosed code, so approval stays off. Edit the request and try again.',copyFail:'Copy failed just now',handoffBlocked:'The browser blocked the window. Open the link manually:',handoffMissing:'Your approval is recorded, but the result was not transferred because transfer is not ready. Your result stays here; copy or download it, or open the link manually:',openLink:'Open link',timeout:'This step timed out. Your request and what arrived stay here; try again.',wipeDone:'Tech tasks deleted from this device.',wipeFail:'Could not delete Tech tasks from this device. Close any other Tech page and try again.'}
  };
  function tt(k){return (TECH_UI[techLang]&&TECH_UI[techLang][k])||TECH_UI.ar[k]||k;}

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
  try { var g = new URLSearchParams(location.search).get('goal'); if (g && !text.value) text.value = g.slice(0, 600); if (!text.value) text.value = localStorage.getItem('madindz-tech-draft') || ''; text.addEventListener('input', function(){ try { localStorage.setItem('madindz-tech-draft', text.value); } catch(e){} }); } catch (e) {}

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
        if (status) status.textContent = tt('micOff');
        text.focus();
      });
    } else {
      var rec = new SR();
      rec.lang = techLang==='fr'?'fr-FR':techLang==='en'?'en-US':'ar-DZ';
      rec.interimResults = true;
      rec.continuous = false;
      var live = false, base = '', heard = false;
      var stopMic = function () {
        live = false;
        mic.classList.remove('live');
        mic.setAttribute('aria-pressed', 'false');
        mic.setAttribute('aria-label', tt('micLabel'));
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
          status.textContent = tt('micDone');
      };
      rec.onerror = function (e) {
        stopMic();
        if (status) status.textContent =
          e && (e.error === 'not-allowed' || e.error === 'service-not-allowed')
            ? tt('micDenied')
            : tt('micRetry');
      };
      mic.addEventListener('click', function () {
        if (live) { try { rec.stop(); } catch (e) { stopMic(); } return; }
        base = text.value.trim();
        heard = false;
        live = true;
        mic.classList.add('live');
        mic.setAttribute('aria-pressed', 'true');
        mic.setAttribute('aria-label', tt('micStop'));
        if (status) status.textContent =
          tt('micLive');
        try { rec.start(); } catch (e) {
          stopMic();
          if (status) status.textContent = tt('micOff');
        }
      });
    }
  }
  var answer=document.getElementById('techAnswer'),answerText=document.getElementById('techAnswerText');
  /* mission room: live status pill + plan steps + task kind.
     Status/steps mirror the real request lifecycle only — no fake
     progress, approval stays locked until a device bridge exists. */
  var stateEl=document.getElementById('techState'),stateTx=document.getElementById('techStateTx');
  function setState(cls,tx){if(stateEl)stateEl.className='techState'+(cls?' '+cls:'');if(stateTx)stateTx.textContent=tx;}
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
    if(badge)badge.textContent=tt('review');
    if(approvalNote)approvalNote.textContent=tt('approvalNote');
  }
  /* Guest memory: tasks, code and approval state stay in IndexedDB on
     this device, no account. Export is the existing download button;
     pushing to Poster/Studio happens only on explicit approval. */
  var techTask={id:'',wing:'madindz',mode:'build',lang:techLang,text:'',result:'',approval:'pending',at:0};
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
      try{var tx=db.transaction('tasks','readwrite');var store=tx.objectStore('tasks');store.put(copy);
        var all=store.getAll();all.onsuccess=function(){var rows=(all.result||[]).sort(function(a,b){return b.at-a.at;});
          rows.slice(20).forEach(function(r){try{store.delete(r.id);}catch(e){}});};
        tx.oncomplete=function(){try{db.close();}catch(e){}};
        tx.onerror=function(){try{db.close();}catch(e){}};}catch(e){try{db.close();}catch(_){}}
    });
  }
  function techLoadLast(){
    techDb().then(function(db){
      if(!db)return;
      try{
        var req=db.transaction('tasks','readonly').objectStore('tasks').getAll();
        req.onsuccess=function(){try{db.close();}catch(e){}
          var rows=(req.result||[]).sort(function(a,b){return b.at-a.at;});
          if(rows[0]&&rows[0].result&&!text.value&&(rows[0].lang===techLang||(!rows[0].lang&&techLang==='ar'))){
            techTask=rows[0];text.value=rows[0].text||'';
            if(answer)answer.hidden=false;
            techRenderAnswer(rows[0].result);
            planReady=rows[0].approval==='pending'||!rows[0].approval;
            if(approveBtn)approveBtn.disabled=!planReady;
            if(rejectBtn)rejectBtn.disabled=!planReady;
            if(badge&&rows[0].approval==='approved')badge.textContent=tt('approved');
            if(badge&&rows[0].approval==='rejected')badge.textContent=tt('rejected');
            if(status)status.textContent=tt('restored');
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
        body:JSON.stringify({taskId:techTask.id,tool:'apply-result',codeHash:codeHash,wing:techTask.wing,goal:(techTask.text||'').slice(0,500),result:(techTask.result||'').slice(0,8000)})});
      var j=await r.json().catch(function(){return {};});
      if(!r.ok||!j.ok)throw new Error('approve');
      techTask.approval='approved';techTask.approvalSig=j.sig;techTask.approvalExp=j.exp;techTask.approvalNonce=j.nonce;techTask.approvalHash=j.codeHash;techSave();
      if(badge)badge.textContent=tt('approved');
      setState('',tt('approved'));
      if(status)status.textContent=tt('approveOk');
      if(techTask.wing==='poster'||techTask.wing==='studio'){
        var host=techTask.wing==='poster'?'https://poster.madindz.eu.org/':'https://studio.madindz.eu.org/';
        var wingUrl=host+(j.handoff?'?handoff='+encodeURIComponent(j.handoff):'?goal='+encodeURIComponent((techTask.text||'').slice(0,200)));
        function manualLink(msg){
          if(!status)return;
          status.textContent=msg+' ';
          var a=document.createElement('a');
          a.href=wingUrl;a.target='_blank';a.rel='noopener';
          a.textContent=tt('openLink');
          status.appendChild(a);
        }
        if(!j.handoff){
          /* No CACHE handoff was stored server-side: the result did
             not travel. Say so; never dress it as transfer success. */
          manualLink(tt('handoffMissing'));
        }else{
          var opened=null;
          try{opened=window.open(wingUrl,'_blank','noopener');}catch(e){opened=null;}
          if(!opened)manualLink(tt('handoffBlocked'));
        }
      }
    }catch(e){
      approveBtn.disabled=false;rejectBtn.disabled=false;
      if(status)status.textContent=tt('approveFail');
    }
  });
  if(rejectBtn)rejectBtn.addEventListener('click',function(){
    if(!planReady)return;
    techTask.approval='rejected';techSave();resetApproval();setState('',tt('rejected'));
    if(badge)badge.textContent=tt('rejected');
    if(status)status.textContent=tt('editRetry');
    text.focus();
  });
  var wipeBtn=document.getElementById('techWipe');
  if(wipeBtn)wipeBtn.addEventListener('click',async function(){
    wipeBtn.disabled=true;
    var gone=await new Promise(function(res){
      var done=false;function fin(v){if(!done){done=true;res(v);}}
      try{
        var rq=indexedDB.deleteDatabase('madindz-tech');
        rq.onsuccess=function(){fin(true);};
        rq.onerror=function(){fin(false);};
        rq.onblocked=function(){setTimeout(function(){fin(false);},2500);};
      }catch(e){fin(false);}
    });
    if(!gone){
      if(status)status.textContent=tt('wipeFail');
      wipeBtn.disabled=false;
      return;
    }
    try{localStorage.removeItem('madindz-tech-draft');}catch(e){}
    techTask={id:'',wing:'madindz',mode:'build',lang:techLang,text:'',result:'',approval:'pending',at:0};
    if(text)text.value='';if(answer)answer.hidden=true;resetApproval();
    if(status)status.textContent=tt('wipeDone');
  });
  if(stopBtn)stopBtn.addEventListener('click',function(){
    if(abortCtl){abortCtl.abort();}
  });
  /* Kind and wing are inferred from the one writing box at submit;
     there are no chip rows in the DOM and no chip listeners. */
  var techKind='build';
  var techWing='madindz';

  /* tech follow-up helpers: only a follow-up cue after a result
     carries the previous code to the model; a fresh task never
     drags old code along. */
  function techIsFollowUp(clean){
    var t=String(clean||'').trim();
    if(!t)return false;
    return /(غيّ?ر|بدّ?ل|عدّ?ل|حوّ?ل)\s+(اللون|الشكل|الحجم|العنوان|النص|الخلفية|الخط|الزر|الصفحة|الكود|هذا|هذه|ذلك)/.test(t)
      ||/(اجعله|خلّيه|خليه|عدّله|عدله|بدّله|بدله|غيّره|غيره|أضف عليه|اضف عليه|أضف لها|احذف منه|احذف منها|نفس الكود|نفس الصفحة|نفس النتيجة|كما هو لكن|مثل السابق)/.test(t)
      ||/\b(change|modify|update|edit|fix)\s+(it|this|that|the\s+(color|colour|size|title|text|background|font|button|page|code))\b/i.test(t)
      ||/\b(make it|add to it|remove from it|same code|same page|as before but)\b/i.test(t)
      ||/\b(change|modifie|remplace)\s+(la couleur|le titre|le texte|le fond|la taille|ce code|cette page)\b/i.test(t)
      ||/\b(rends-le|modifie-le|ajoute-lui|même code|même page|comme avant mais)\b/i.test(t);
  }
  function techFollowUpText(clean,prevResult){
    var prev=String(prevResult||'').trim();
    if(!prev||!techIsFollowUp(clean))return clean;
    return clean+'\n\n[Previous result: apply only the requested change and return the complete updated result.]\n'+prev.slice(0,4000);
  }
  /* tech follow-up helpers end */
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
    var hook='<script>window.addEventListener("error",function(e){parent.postMessage({madindzTechConsole:String(e.message||"error")},"*");});["log","error","warn"].forEach(function(k){var f=console[k];console[k]=function(){parent.postMessage({madindzTechConsole:[].join.call(arguments," ")},"*");if(f)f.apply(console,arguments);};});<\/script>';
    if(block.lang==='html'||block.lang==='htm')
      return block.code.replace(/<head([^>]*)>/i,'<head$1>'+csp+hook)
        .replace(/^(?!.*<head)/i,csp+hook);
    if(block.lang==='css')return '<!DOCTYPE html><html lang="'+techLang+'" dir="'+(techLang==='ar'?'rtl':'ltr')+'"><head><meta charset="utf-8">'+csp+'<style>'+block.code.replace(/<\/style/gi,'<\\/style')+'</style></head><body><h1>'+tt('previewHeading')+'</h1><p>'+tt('previewSample')+'</p><button>'+tt('previewButton')+'</button></body></html>';
    if(block.lang==='js'||block.lang==='javascript')
      return '<!DOCTYPE html><html lang="'+techLang+'" dir="'+(techLang==='ar'?'rtl':'ltr')+'"><head><meta charset="utf-8"></head><body><pre id="out"></pre><script>var o=document.getElementById("out");console.log=function(){o.textContent+=[].join.call(arguments," ")+"\\n";};try{'+block.code.replace(/<\/script/gi,'<\\/script')+'}catch(e){o.textContent+=e.message;}<\/script></body></html>';
    return '';
  }
  /* tech code tools end */
  function techCopy(code,btn){
    function done(){if(btn){var t=btn.textContent;btn.textContent=tt('copied');setTimeout(function(){btn.textContent=t;},1600);}}
    if(navigator.clipboard&&navigator.clipboard.writeText)
      navigator.clipboard.writeText(code).then(done,function(){fallback();});
    else fallback();
    function fallback(){
      var ta=document.createElement('textarea');ta.value=code;
      ta.style.position='fixed';ta.style.opacity='0';
      document.body.appendChild(ta);ta.select();
      try{if(document.execCommand('copy'))done();else if(status)status.textContent=tt('copyFail');}catch(e){if(status)status.textContent=tt('copyFail')}
      ta.remove();
    }
  }
  function techDownload(block,i,btn){
    var blob=new Blob([block.code],{type:'text/plain;charset=utf-8'});
    var url=URL.createObjectURL(blob),a=document.createElement('a');
    a.href=url;a.download=techFileName(block.lang,i);a.rel='noopener';
    a.style.display='none';document.body.appendChild(a);a.click();
    if(btn){var t=btn.textContent;btn.textContent=tt('downloaded');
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
          el.className='techProse';el.dir=techLang==='ar'?'rtl':'ltr';el.textContent=para.trim();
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
      copyBtn.textContent=tt('copy');
      copyBtn.addEventListener('click',function(){techCopy(part.code,copyBtn);});
      tools.appendChild(copyBtn);
      var dlBtn=document.createElement('button');dlBtn.type='button';
      dlBtn.textContent=tt('download');
      dlBtn.addEventListener('click',function(){techDownload(part,i,dlBtn);});
      tools.appendChild(dlBtn);
      var frame=null;
      if(techPreviewDoc(part)){
        var pvBtn=document.createElement('button');pvBtn.type='button';
        pvBtn.textContent=tt('preview');pvBtn.setAttribute('aria-expanded','false');
        pvBtn.addEventListener('click',function(){
          if(frame){frame.remove();frame=null;
            pvBtn.setAttribute('aria-expanded','false');return;}
          frame=document.createElement('iframe');
          frame.className='techPreviewFrame';
          frame.setAttribute('sandbox','allow-scripts');
          frame.setAttribute('referrerpolicy','no-referrer');
          frame.title=tt('previewTitle');
          frame.srcdoc=techPreviewDoc(part);
          card.appendChild(frame);
          pvBtn.setAttribute('aria-expanded','true');
          var onMsg=function(ev){
            if(ev.source!==frame.contentWindow)return;
            if(ev.data&&typeof ev.data.madindzTechConsole==='string'&&status)
              status.textContent=tt('console')+ev.data.madindzTechConsole.slice(0,200);
          };
          window.addEventListener('message',onMsg);
          setTimeout(function(){
            window.removeEventListener('message',onMsg);
          },8000);
        });
        tools.appendChild(pvBtn);
      }
      head.appendChild(tools);card.appendChild(head);
      if(part.lang==='html'||part.lang==='htm')card.dataset.autoPreview='1';
      var pre=document.createElement('pre');pre.dir='ltr';
      var codeEl=document.createElement('code');codeEl.textContent=part.code;
      pre.appendChild(codeEl);card.appendChild(pre);
      answerText.appendChild(card);
      if(card.dataset.autoPreview){var autoBtn=tools.querySelector('button:last-child');if(autoBtn)autoBtn.click();}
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
            sitekey:'0x4AAAAAAGzCIG4gfYKCul8Q',size:'flexible',language:techLang,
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
    if(s.length<20)return 'short';
    if((s.match(/```/g)||[]).length%2)return 'unclosed-code';
    var blocks=techExtractCode(s).filter(function(x){return x.type==='code';});
    for(var i=0;i<blocks.length;i++){
      try{
        if(blocks[i].lang==='json')JSON.parse(blocks[i].code);
        if(blocks[i].lang==='js'||blocks[i].lang==='javascript')new Function(blocks[i].code);
      }catch(e){return 'code-syntax';}
    }
    return '';
  }
  async function techAsk(clean,onText,signal,timeoutMs){
    var ctl=('AbortController' in window)?new AbortController():null;
    var timedOut=false;
    var deadline=setTimeout(function(){
      timedOut=true;
      if(ctl)try{ctl.abort();}catch(e){}
    },timeoutMs==null?90000:timeoutMs);
    function onStop(){if(ctl)try{ctl.abort();}catch(e){}}
    if(signal){
      if(signal.aborted)onStop();
      else signal.addEventListener('abort',onStop,{once:true});
    }
    try{
    var tok=await token(ctl?ctl.signal:signal);
    if(timedOut){var te=new Error('tech-timeout');te.code='timeout';throw te;}
    if(signal&&signal.aborted)throw new DOMException('stopped','AbortError');
    var r=await fetch('/api/tech',{method:'POST',signal:ctl?ctl.signal:signal,
      headers:{'content-type':'application/json'},
      body:JSON.stringify({wing:techWing,mode:techKind,lang:techLang,text:clean,
        taskId:techTask.id,turnstile:tok,hp:''})});
    if(!r.ok){var eb='';try{eb=(await r.json()).error||'';}catch(e){}var he=new Error('http '+r.status);he.status=r.status;he.code=eb;throw he;}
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
    }catch(e){
      if(timedOut){
        var err=new Error('tech-timeout');
        err.code='timeout';
        err.partial=(typeof out==='string'&&out)||(e&&e.partial)||'';
        throw err;
      }
      throw e;
    }finally{
      clearTimeout(deadline);
      if(signal)try{signal.removeEventListener('abort',onStop);}catch(e){}
    }
  }
  form.addEventListener('submit',async function(ev){
    ev.preventDefault();
    var clean=String(text.value||'').trim().slice(0,6000)
      .replace(/(\+213|00213|0)(5|6|7)(?:[ .-]?\d){8}/g,'[removed]')
      .replace(/(token|secret|password|api[-_ ]?key)\s*[:=]\s*\S+/gi,'$1: [removed]');
    if(!clean){status.textContent=tt('writeFirst');text.focus();return;}
    /* One writing box: kind and destination are inferred, not chosen. */
    techKind=/أصلح|إصلاح|صحّح|خطأ|fix|corrige|erreur/i.test(clean)?'fix':/راجع|مراجعة|review|relis/i.test(clean)?'review':/افحص|فحص|check|vérifie/i.test(clean)?'check':'build';
    techWing=/poster|منشور/i.test(clean)?'poster':/studio|فيديو|صورة/i.test(clean)?'studio':'general';
    var prevResult=(techTask&&techTask.result)||'';
    var sendText=techFollowUpText(clean,prevResult);
    var submit=form.querySelector('button[type="submit"]');
    if(submit)submit.disabled=true;
    resetApproval();
    techTask={id:(window.crypto&&crypto.randomUUID)?crypto.randomUUID():'tech-'+Date.now(),
      wing:techWing,mode:techKind,lang:techLang,text:clean,result:'',approval:'pending',at:Date.now()};
    techSave();
    abortCtl=('AbortController' in window)?new AbortController():null;
    if(stopBtn){stopBtn.disabled=!abortCtl;stopBtn.hidden=!abortCtl;}
    setState('busy',tt('building'));
    status.textContent=tt('buildingStatus');
    if(answer){answer.hidden=false;answer.setAttribute('aria-busy','true');}
    if(answerText)answerText.textContent=tt('buildingStatus');
    var partial='';
    try{
      var out=await techAsk(sendText,function(p){
        partial=p;
        techTask.result=p;techSave();
        if(answerText)answerText.textContent=p;
      },abortCtl?abortCtl.signal:undefined);
      techTask.result=out;techSave();
      techRenderAnswer(out);
      if(techQuality(out)){
        planReady=false;
        if(approveBtn)approveBtn.disabled=true;
        if(rejectBtn)rejectBtn.disabled=true;
        setState('err',tt('noAnswer'));
        status.textContent=tt('qualityFail');
      }else{
        planReady=true;
        if(approveBtn)approveBtn.disabled=false;
        if(rejectBtn)rejectBtn.disabled=false;
        setState('',tt('codeReady'));
        status.textContent=tt('readyStatus');
      }
    }catch(e){
      var kept=(e&&e.partial)||partial;
      if(kept){techTask.result=kept;techSave();}
      if(e&&e.name==='AbortError'){
        setState('err',tt('stopped'));
        if(answerText)answerText.textContent=kept?kept+'\n\n'+tt('stopped'):tt('stopped');
        status.textContent=kept?tt('stoppedSaved'):tt('stoppedStatus');
      }else if(e&&e.code==='timeout'){
        setState('err',tt('noAnswer'));
        if(answerText)answerText.textContent=kept?kept+'\n\n'+tt('timeout'):tt('timeout');
        status.textContent=tt('timeout');
      }else{
        setState('err',tt('noAnswer'));
        if(answerText)answerText.textContent=kept?kept+'\n\n'+tt('failed'):tt('failed');
        status.textContent=tt('retryLater');
      }
    }finally{
      abortCtl=null;
      if(answer)answer.setAttribute('aria-busy','false');
      /* One final announcement; streamed text and progress updates
         are visual only, never a live region. */
      var ann=document.getElementById('techAnnouncer');
      if(ann&&status&&status.textContent){
        ann.textContent='';
        var finalMsg=status.textContent;
        requestAnimationFrame(function(){ann.textContent=finalMsg;});
      }
      if(stopBtn){stopBtn.disabled=true;stopBtn.hidden=true;}
      if(submit)submit.disabled=false;
    }
  });
  techLoadLast();
})();
