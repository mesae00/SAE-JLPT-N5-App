// Celebration effect: confetti when a test result of 80% or more is shown. Skipped for reduced-motion users.
'use strict';
(function () {
  if (typeof MutationObserver === 'undefined' || typeof matchMedia === 'undefined') return;
  const root = document.querySelector('#app');
  if (!root || typeof root.nodeType === 'undefined') return;
  const colors = ['#265f9e', '#c83c46', '#f2b705', '#14734b', '#78aee0'];
  let lastShown = '';
  function confetti() {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    for (let i = 0; i < 36; i++) {
      const p = document.createElement('span');
      p.className = 'confetti-piece';
      p.style.left = Math.random() * 100 + 'vw';
      p.style.background = colors[i % colors.length];
      p.style.setProperty('--dx', (Math.random() * 160 - 80) + 'px');
      p.style.animationDelay = (Math.random() * 0.35) + 's';
      document.body.appendChild(p);
      setTimeout(() => p.remove(), 2800);
      
    }
    
  }
  new MutationObserver(() => {
    const h = root.querySelector('.hero h1');
    const m = h && /(\d+)%/.exec(h.textContent);
    if (m && +m[1] >= 80 && h.textContent !== lastShown) {
      lastShown = h.textContent;
      confetti();
      
    }
    else if (!m) lastShown = '';
    
  }).observe(root, { childList: true });
  
})();
