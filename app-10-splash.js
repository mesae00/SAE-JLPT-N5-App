// Launch splash, light haptics, and safe replacements for inline handlers (needed for the strict Content-Security-Policy).
'use strict';
(function () {
  try {
    if (window.top !== window.self) window.top.location = window.location;
    
  } catch (e) {
    document.documentElement.style.display = 'none';
    
  }
  if (typeof document !== 'undefined' && document.addEventListener) {
    document.addEventListener('click', e => {
      const t = e.target && e.target.closest ? e.target : null;
      if (!t) return;
      if (t.closest('[data-print]')) window.print();
      if (t.closest('[data-reload]')) location.reload();
      const yt = t.closest('[data-yt-load]');
      if (yt) {
        const f = document.querySelector('iframe[data-yt]');
        if (f) {
          f.src = f.dataset.yt;
          f.hidden = false;
          
        }
        yt.remove();
        
      }
      if (typeof navigator !== 'undefined' && navigator.vibrate && t.closest('.nav-item,.btn,.quiz-option')) navigator.vibrate(8);
      
    });
    
  }
  const s = document.getElementById && document.getElementById('splash');
  if (!s || !s.classList || typeof MutationObserver === 'undefined') return;
  const app = document.querySelector('#app'), t0 = Date.now(), MIN = 1700;
  let done = false;
  function hide() {
    if (done) return;
    done = true;
    setTimeout(() => {
      s.classList.add('hide');
      setTimeout(() => s.remove(), 700);
      
    }, Math.max(0, MIN - (Date.now() - t0)));
    
  }
  const ready = () => app && !app.querySelector('.loading-card');
  if (ready()) hide();
  else new MutationObserver(() => {
    if (ready()) hide();
    
  }).observe(app, { childList: true, subtree: true });
  setTimeout(hide, 10000);
  
})();
