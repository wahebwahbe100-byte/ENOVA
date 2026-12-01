(() => {
  'use strict';
  const root = document.documentElement;
  const section = document.getElementById('projektplaner');
  const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (!section || preference.matches || !('IntersectionObserver' in window)) return;
  const targets = [...section.querySelectorAll('.about-copy, .about-process-panel-refined')];
  let observer;
  const reveal = (el) => { el.classList.add('motion-visible'); observer?.unobserve(el); };
  const revealAll = () => { root.classList.remove('guide-motion-ready'); observer?.disconnect(); targets.forEach(reveal); };
  try {
    targets.forEach(el => { el.classList.add('motion-item'); if (el.classList.contains('about-copy')) el.dataset.motionDirection = 'right'; el.style.setProperty('--motion-delay', '0ms'); });
    observer = new IntersectionObserver(entries => entries.forEach(entry => { if (entry.isIntersecting) reveal(entry.target); }), { threshold: 0.06, rootMargin: '0px 0px -3% 0px' });
    root.classList.add('guide-motion-ready');
    requestAnimationFrame(() => targets.forEach(el => { if (el.getBoundingClientRect().bottom <= 0) reveal(el); else observer.observe(el); }));
    section.addEventListener('focusin', e => { const el = e.target.closest('.motion-item'); if (el) { el.classList.add('motion-visible'); observer.unobserve(el); } });
    window.addEventListener('beforeprint', revealAll);
    window.addEventListener('pageshow', e => { if (e.persisted) targets.forEach(el => { if (el.getBoundingClientRect().top < innerHeight) reveal(el); }); });
    preference.addEventListener?.('change', e => { if (e.matches) revealAll(); });
  } catch { revealAll(); }
})();
