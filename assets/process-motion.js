(() => {
  'use strict';
  const root = document.documentElement;
  const section = document.getElementById('ablauf');
  const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (!section || preference.matches || !('IntersectionObserver' in window)) return;
  const targets = [...section.querySelectorAll('.section-heading, .process-step')];
  let observer;
  const reveal = (el) => { el.classList.add('motion-visible'); observer?.unobserve(el); };
  const revealAll = () => { root.classList.remove('process-motion-ready'); observer?.disconnect(); targets.forEach(reveal); };
  try {
    targets.forEach((el, index) => { el.classList.add('motion-item'); el.style.setProperty('--motion-delay', `${el.classList.contains('process-step') ? (index - 1) * 135 : 0}ms`); });
    observer = new IntersectionObserver(entries => entries.forEach(entry => { if (entry.isIntersecting) reveal(entry.target); }), { threshold: 0.06, rootMargin: '0px 0px -3% 0px' });
    root.classList.add('process-motion-ready');
    requestAnimationFrame(() => targets.forEach(el => { if (el.getBoundingClientRect().bottom <= 0) reveal(el); else observer.observe(el); }));
    section.addEventListener('focusin', e => { const el = e.target.closest('.motion-item'); if (el) { el.classList.add('motion-visible'); observer.unobserve(el); } });
    window.addEventListener('beforeprint', revealAll);
    window.addEventListener('pageshow', e => { if (e.persisted) targets.forEach(el => { if (el.getBoundingClientRect().top < innerHeight) reveal(el); }); });
    preference.addEventListener?.('change', e => { if (e.matches) revealAll(); });
  } catch { revealAll(); }
})();
