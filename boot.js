/* MADINDZ boot, simplified 22 Dec (owner phone: site = dead image,
   no button works, even after the SW-heal publishes).
   Diagnosis, different this time: every heal so far depended on the
   OLD service worker letting the NEW page in - if it serves a stale
   bundle, boot.js itself never runs, so no heal can start. Decision:
   NO service worker at all. sw.js is now a kill switch that deletes
   its caches and unregisters itself; this file only cleans up any
   registration it finds and never registers a new one. The page then
   always loads fresh from the network (HTML is max-age=0 already).
   Written in plain ES5 (var/function, no arrow/async/?. /??) so it
   parses even on an old Android WebView where newer syntax in other
   files could kill a whole script. No reload loop: cleanup affects
   the NEXT load; the only reload is a button the visitor taps.
   User data is never touched: localStorage is not cleared. */
(function () {
  var VERSION = '2026d23j';
  window.__madindzBootAlive = true;

  function clearCaches(done) {
    try {
      if (!('caches' in window) || !window.caches.keys) { done(); return; }
      window.caches.keys().then(function (ks) {
        var left = ks.length;
        if (!left) { done(); return; }
        ks.forEach(function (k) {
          window.caches.delete(k).then(function () {
            left -= 1; if (!left) done();
          }, function () { left -= 1; if (!left) done(); });
        });
      }, function () { done(); });
    } catch (e) { done(); }
  }
  function unregisterAll(done) {
    try {
      var sw = navigator.serviceWorker;
      if (!sw || !sw.getRegistrations) { done(); return; }
      sw.getRegistrations().then(function (rs) {
        var left = rs.length;
        if (!left) { done(); return; }
        rs.forEach(function (r) {
          r.unregister().then(function () {
            left -= 1; if (!left) done();
          }, function () { left -= 1; if (!left) done(); });
        });
      }, function () { done(); });
    } catch (e) { done(); }
  }
  function cleanup(done) {
    clearCaches(function () { unregisterAll(done || function () {}); });
  }
  window.MADINDZBoot = { version: VERSION, cleanup: cleanup };

  /* Clean up silently on every load. No registration, no reload:
     if an old SW controlled this load, the next one is free of it. */
  cleanup(null);

  /* Watchdog with a VISIBLE, honest fallback (never a silent dead
     picture): if the chat core never booted, say so in Darija and
     offer one tap that clears caches/SW and reloads. */
  function watchdog() {
    setTimeout(function () {
      if (window.__madindzBooted) return;
      if (!document.getElementById('inp')) return;
      if (document.getElementById('bootFallback')) return;
      var box = document.createElement('div');
      box.id = 'bootFallback';
      box.className = 'bootFallback';
      box.setAttribute('role', 'alert');
      var txt = document.createElement('div');
      txt.textContent = 'المحادثة ما بداتش في هذا المتصفح. اضغط الزر، نمسحو الكاش القديم ونعاودو التحميل — بياناتك ما تتمسش.';
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.textContent = 'عاود التحميل';
      btn.onclick = function () {
        btn.disabled = true;
        cleanup(function () { location.reload(); });
        setTimeout(function () { location.reload(); }, 2500);
      };
      box.appendChild(txt);
      box.appendChild(btn);
      document.body.appendChild(box);
    }, 3000);
  }
  /* Timer starts NOW, never waits for load: a hanging defer script
     delays load forever, and a load-gated watchdog never fires -
     proven 22 Dec by hang-core/block-all-js simulation (silent dead
     picture). The inline watchdog in index.html covers boot.js
     itself never arriving. */
  watchdog();
})();
