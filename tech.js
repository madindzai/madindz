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
  function token(){return new Promise(function(resolve){function run(){try{var id=window.turnstile.render('#techTs',{sitekey:'0x4AAAAAAGzCIG4gfYKCul8Q',size:'flexible',language:'ar',action:'madindz',execution:'execute',appearance:'interaction-only',callback:function(t){resolve(t||'')},'error-callback':function(){resolve('')},'expired-callback':function(){resolve('')}});window.turnstile.execute(id);}catch(e){resolve('')}}if(window.turnstile)return run();var s=document.createElement('script');s.src='https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';s.async=true;s.onload=run;s.onerror=function(){resolve('')};document.head.appendChild(s);setTimeout(function(){resolve('')},8000);});}
  form.addEventListener('submit',async function(ev){ev.preventDefault();var clean=String(text.value||'').trim().slice(0,1200).replace(/(\+213|00213|0)(5|6|7)(?:[ .-]?\d){8}/g,'[رقم محذوف]').replace(/(token|secret|password|api[-_ ]?key)\s*[:=]\s*\S+/gi,'$1: [محذوف]');if(!clean){status.textContent='اكتب طلبك التقني أولاً.';text.focus();return;}status.textContent='نجهّز الجواب…';answer.hidden=false;answerText.textContent='…';try{var tok=await token();var r=await fetch('/api/chat',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({skill:'chat',persona:'tech',messages:[{role:'user',content:'طلب تقني: '+clean}],deviceId:localStorage.getItem('madindz-device')||'tech',turnstile:tok,hp:''})});if(!r.ok)throw new Error(r.status);var raw=await r.text(),out='';raw.split(/\n/).forEach(function(l){if(l.startsWith('data:')){try{var j=JSON.parse(l.slice(5));out+=j.delta||j.text||j.content||'';}catch(e){}}});answerText.textContent=out.trim()||raw.trim()||'ما وصلش جواب واضح، عاود جرّب.';status.textContent='راجع الجواب. ما تنفذ والو على جهازك.';}catch(e){answerText.textContent='ما قدرناش نجيبو الجواب درك. طلبك بقى هنا، عاود جرّب.';status.textContent='التنفيذ على جهازك ما زال ما وجدش، بصح نشرحلك خطوة بخطوة.';}});
})();
