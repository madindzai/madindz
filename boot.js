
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


  cleanup(null);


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

  watchdog();
})();
