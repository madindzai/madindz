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
  form.addEventListener('submit', function (ev) {
    ev.preventDefault();
    var clean = String(text.value || '').trim().slice(0, 1200)
      .replace(/(\+213|00213|0)(5|6|7)(?:[ .-]?\d){8}/g, '[رقم محذوف]')
      .replace(/(token|secret|password|api[-_ ]?key)\s*[:=]\s*\S+/gi, '$1: [محذوف]');
    if (!clean) {
      if (status) status.textContent = 'اكتب طلبك التقني أولاً، ومن بعد اضغط «نفّذ».';
      text.focus();
      return;
    }
    var prefix = mode && mode.value === 'explain' ? 'اشرح لي تقنياً: '
      : mode && mode.value === 'plan' ? 'خطة تقنية مفصلة وآمنة: '
      : 'طلب تقني: ';
    try {
      localStorage.setItem('madindz-draft-sync-v1', JSON.stringify({
        text: prefix + clean, idea: prefix + clean,
        surface: 'developer', intent: 'developer',
        expiresAt: Date.now() + 86400000
      }));
    } catch (e) { /* draft mirror is best-effort; chat still opens */ }
    /* A tech draft ALWAYS lands in the chat composer (owner 28 Dec
       2026: نفّذ landed in the Studio sheet). The main page restores
       the last open sheet from sessionStorage on boot, so forget it
       here — whatever sheet was open before /tech stays closed. */
    try { sessionStorage.removeItem('madindz-open-sheet'); } catch (e) {}
    if (status) status.textContent = 'طلبك تحفظ كمسودة. نرجعوك للمحادثة تراجعو وتبعثو بنفسك — ما تنفذ والو على جهازك.';
    location.href = '/';
  });
})();
