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
    if (status) status.textContent = 'طلبك تحفظ كمسودة. نرجعوك للمحادثة تراجعو وتبعثو بنفسك — ما تنفذ والو على جهازك.';
    location.href = '/';
  });
})();
