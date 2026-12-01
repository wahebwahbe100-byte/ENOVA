/* EuroBud: a shared, accessible motion system for every page. */
(() => {
  'use strict';
  const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
  const root = document.documentElement;
  if (preference.matches || !('IntersectionObserver' in window)) return;

  const targets = new Set();
  let observer;
  const register = (selector, { direction = '', stagger = 0, columns = 1, start = 0 } = {}) => {
    document.querySelectorAll(selector).forEach((element, index) => {
      if (targets.has(element) || element.closest('dialog, [hidden]')) return;
      // One animated layer per component keeps forms and text predictable.
      if (element.parentElement?.closest('.motion-item')) return;
      element.classList.add('motion-item');
      const side = typeof direction === 'function' ? direction(element) : direction;
      if (side) element.dataset.motionDirection = side;
      element.style.setProperty('--motion-delay', `${Math.min(start + (index % columns) * stagger, 420)}ms`);
      targets.add(element);
    });
  };
  const reveal = (element, immediate = false) => {
    if (immediate) element.style.setProperty('--motion-delay', '0ms');
    element.classList.add('motion-visible');
    observer?.unobserve(element);
  };
  const revealAll = () => {
    root.classList.remove('motion-ready');
    observer?.disconnect();
    targets.forEach((element) => reveal(element, true));
  };

  try {
    // The homepage slider already uses EuroBud's dedicated hero animation.
    // Use the shared reference intro for every other page.
    register('.inner-head-content > h1, .inner-head-content > .lead, .page-head:not(.page-head-featured) > h1, .page-head:not(.page-head-featured) > .lead, .contact-intro > *', { stagger: 100, columns: 4, start: 70 });
    targets.forEach(element => element.classList.add('motion-intro'));
    register('.service-rail .wrap > a', { stagger: 95, columns: 4 });
    register('.section-head, .section-heading');
    register('.photo-card, .small-grid > article', { stagger: 95, columns: 3 });
    register('.gallery-bar, .gallery-section > .credit');
    register('.gallery-item', { stagger: 75, columns: 3 });
    register('.feature > img, .feature > div', {
      direction: element => {
        const row = element.closest('.feature');
        const reversed = [...row.parentElement.children].indexOf(row) % 2 === 1;
        return (element.tagName === 'IMG') !== reversed ? 'left' : 'right';
      }
    });
    register('.about-copy, .home-company-copy, .company > div', { direction: 'right' });
    register('.about-process-panel-refined');
    register('.home-company-vehicle, .company > .vehicle', { direction: 'left' });
    register('.case-pair > figure', { stagger: 95, columns: 2 });
    register('.case-section .credit');
    register('.process-step', { stagger: 135, columns: 3 });
    register('.about-split > :first-child', { direction: 'left' });
    register('.about-split > :last-child', { direction: 'right' });
    register('.contact-aside', { direction: 'left' });
    register('.contact-layout > .inquiry', { direction: 'right' });
    register('.faq > :first-child', { direction: 'left' });
    register('.faq details', { stagger: 100, columns: 4 });
    register('.cta > .wrap');
    register('.foot-grid > div', { stagger: 80, columns: 4 });
    register('.foot-bottom');
    register('.legal > *', { stagger: 70, columns: 3 });
    register('[data-reveal]');

    observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) reveal(entry.target);
      });
    }, { threshold: 0.06, rootMargin: '0px 0px -3% 0px' });

    // Hidden states exist only after the observer is successfully constructed.
    root.classList.add('motion-ready');
    requestAnimationFrame(() => {
      targets.forEach((element) => {
        const bounds = element.getBoundingClientRect();
        if (bounds.bottom <= 0) reveal(element, true);
        else if (element.classList.contains('motion-intro') && bounds.top < window.innerHeight) reveal(element);
        else observer.observe(element);
      });
    });
    // Keyboard focus, anchor links and printing must never land on hidden text.
    document.addEventListener('focusin', (event) => {
      const element = event.target.closest?.('.motion-item');
      if (element) reveal(element, true);
    });
    const revealAnchor = () => {
      if (!location.hash) return;
      try {
        const anchor = document.getElementById(decodeURIComponent(location.hash.slice(1)));
        if (!anchor) return;
        targets.forEach(element => {
          if (element === anchor || element.contains(anchor) || anchor.contains(element)) reveal(element, true);
        });
      } catch { /* malformed URL fragment */ }
    };
    window.addEventListener('hashchange', revealAnchor);
    revealAnchor();
    window.addEventListener('beforeprint', revealAll);
    window.addEventListener('pageshow', (event) => {
      if (event.persisted) targets.forEach((element) => {
        if (element.getBoundingClientRect().top < window.innerHeight) reveal(element, true);
      });
    });
    preference.addEventListener?.('change', (event) => { if (event.matches) revealAll(); });
  } catch {
    // Reading the website never depends on animation support.
    revealAll();
  }
})();
