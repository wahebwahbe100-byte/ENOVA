'use strict';

const company = window.ENOVA || {};
const query = new URLSearchParams(location.search);

function contactHref(key) {
  const value = String(company[key] || '').trim();
  if (key === 'phone') {
    const number = value.replace(/[\s().-]/g, '');
    return /^\+?\d{5,20}$/.test(number) ? 'tel:' + number : '';
  }
  return /^[^\s@?&]+@[^\s@?&]+\.[^\s@?&]+$/.test(value) ? 'mailto:' + value : '';
}

document.querySelectorAll('[data-cfg]').forEach(node => {
  if (company[node.dataset.cfg]) node.textContent = company[node.dataset.cfg];
});
document.querySelectorAll('[data-if]').forEach(node => {
  node.hidden = !company[node.dataset.if];
});
document.querySelectorAll('[data-contact-link], [data-footer-contact]').forEach(node => {
  const url = contactHref(node.dataset.contactLink || node.dataset.footerContact);
  if (url) node.href = url;
  node.hidden = !url;
});
const contactMethods = document.querySelector('.contact-methods');
if (contactMethods) contactMethods.hidden = !contactMethods.querySelector(':scope > :not([hidden])');

const menu = document.querySelector('#menu');
const navigation = document.querySelector('#navigation');
function setMenu(open) {
  navigation.classList.toggle('open', open);
  menu.setAttribute('aria-expanded', String(open));
  menu.setAttribute('aria-label', open ? 'Menü schließen' : 'Menü öffnen');
}
menu.addEventListener('click', () => setMenu(!navigation.classList.contains('open')));
navigation.addEventListener('click', () => setMenu(false));
matchMedia('(min-width:761px)').addEventListener('change', () => setMenu(false));
document.addEventListener('click', event => {
  if (!event.target.closest('.nav')) setMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && navigation.classList.contains('open')) {
    setMenu(false);
    menu.focus();
  }
});

function initHero(hero) {
  const slides = [...hero.querySelectorAll('[data-slide]')];
  const controls = hero.querySelector('.hero-controls');
  if (!controls || slides.length < 2) return;
  const counter = controls.querySelector('.hero-count');
  const caption = hero.querySelector('.hero-caption');
  const play = controls.querySelector('#play');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const preferred = Number(query.get('motiv'));
  let index = preferred >= 1 && preferred <= slides.length && Number.isInteger(preferred) ? preferred - 1 : 0;
  let playing = !motion.matches;
  let inView = true;
  let timer;
  let transitionTimer;
  let previousIndex = index;
  const ordinal = n => String(n).padStart(2, '0');
  function schedule() {
    clearTimeout(timer);
    if (playing && inView && !document.hidden) timer = setTimeout(() => move(1, false), 6000);
  }
  function paint() {
    clearTimeout(transitionTimer);
    slides.forEach((slide, i) => {
      const active = i === index;
      slide.classList.toggle('is-leaving', !motion.matches && previousIndex !== index && i === previousIndex);
      slide.hidden = false;
      slide.classList.toggle('is-active', active);
      slide.setAttribute('aria-hidden', String(!active));
      slide.inert = !active;
      slide.setAttribute('role', 'group');
      slide.setAttribute('aria-roledescription', 'Folie');
      slide.setAttribute('aria-label', `${i + 1} von ${slides.length}`);
    });
    previousIndex = index;
    transitionTimer = setTimeout(() => slides.forEach(slide => slide.classList.remove('is-leaving')), 900);
    counter.textContent = ordinal(index + 1) + ' / ' + ordinal(slides.length);
    counter.setAttribute('aria-live', playing ? 'off' : 'polite');
    caption.textContent = slides[index].dataset.caption;
    play.firstElementChild.textContent = playing ? 'Ⅱ' : '▷';
    play.setAttribute('aria-pressed', String(playing));
    play.setAttribute('aria-label', playing ? 'Automatischen Bildwechsel pausieren' : 'Automatischen Bildwechsel starten');
    schedule();
  }
  function move(step, manual = true) {
    if (manual) playing = false;
    index = (index + step + slides.length) % slides.length;
    paint();
  }
  controls.hidden = false;
  controls.querySelectorAll('[data-step]').forEach(button => button.addEventListener('click', () => move(Number(button.dataset.step))));
  play.addEventListener('click', () => { playing = !playing; paint(); });
  hero.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      move(event.key === 'ArrowLeft' ? -1 : 1);
    }
  });
  hero.addEventListener('focusin', event => {
    if (playing && event.target !== play) { playing = false; paint(); }
  });
  let touch;
  hero.addEventListener('touchstart', event => { touch = [event.touches[0].clientX, event.touches[0].clientY]; }, { passive: true });
  hero.addEventListener('touchend', event => {
    if (!touch) return;
    const dx = event.changedTouches[0].clientX - touch[0];
    const dy = event.changedTouches[0].clientY - touch[1];
    if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.5) move(dx < 0 ? 1 : -1);
    touch = null;
  }, { passive: true });
  hero.addEventListener('touchcancel', () => { touch = null; }, { passive: true });
  if ('IntersectionObserver' in window) new IntersectionObserver(([entry]) => { inView = entry.isIntersecting; schedule(); }).observe(hero);
  document.addEventListener('visibilitychange', schedule);
  motion.addEventListener('change', () => { if (motion.matches) { playing = false; paint(); } });
  paint();
  slides.forEach(slide => { slide.querySelector('img').loading = 'eager'; });
}
const hero = document.querySelector('.hero');
if (hero) initHero(hero);

function initGuide(guide) {
  const tablist = guide.querySelector('[role="tablist"]');
  const tabs = [...tablist.querySelectorAll('[data-guide]')];
  const panels = [...guide.querySelectorAll('[data-guide-panel]')];
  function choose(key) {
    tabs.forEach(tab => {
      const active = tab.dataset.guide === key;
      tab.setAttribute('aria-selected', String(active));
      tab.tabIndex = active ? 0 : -1;
    });
    panels.forEach(panel => {
      panel.hidden = panel.dataset.guidePanel !== key;
      panel.setAttribute('role', 'tabpanel');
      panel.setAttribute('aria-labelledby', 'tab-' + panel.dataset.guidePanel);
      panel.tabIndex = 0;
    });
  }
  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => choose(tab.dataset.guide));
    tab.addEventListener('keydown', event => {
      let next;
      if (event.key === 'ArrowRight') next = (index + 1) % tabs.length;
      if (event.key === 'ArrowLeft') next = (index - 1 + tabs.length) % tabs.length;
      if (event.key === 'Home') next = 0;
      if (event.key === 'End') next = tabs.length - 1;
      if (next === undefined) return;
      event.preventDefault();
      choose(tabs[next].dataset.guide);
      tabs[next].focus();
    });
  });
  tablist.hidden = false;
  choose('neubau');
}
const guide = document.querySelector('.project-guide');
if (guide) initGuide(guide);


function initGallery(dialog) {
  const all = [...document.querySelectorAll('[data-zoom]')];
  const filters = [...document.querySelectorAll('[data-filter]')];
  const count = document.querySelector('#gallery-count');
  const image = dialog.querySelector('img');
  const caption = dialog.querySelector('.viewer-caption p');
  const position = dialog.querySelector('.viewer-count');
  let items = all;
  let current = 0;
  let trigger;

  function filter(category) {
    all.forEach(item => { item.hidden = category !== 'Alle' && item.dataset.group !== category; });
    items = all.filter(item => !item.hidden);
    filters.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.filter === category)));
    if (count) count.textContent = items.length + (items.length === 1 ? ' Bild' : ' Bilder');
  }
  filters.forEach(button => button.addEventListener('click', () => filter(button.dataset.filter)));
  const bar = document.querySelector('.gallery-bar');
  if (bar) bar.hidden = false;
  filter('Alle');
  if (typeof dialog.showModal !== 'function') return;
  function show(index) {
    current = (index + items.length) % items.length;
    const item = items[current];
    image.src = item.href;
    image.alt = item.dataset.zoom;
    caption.textContent = item.dataset.zoom;
    position.textContent = (current + 1) + ' / ' + items.length;
    dialog.querySelectorAll('.viewer-prev, .viewer-next').forEach(button => { button.disabled = items.length < 2; });
  }
  all.forEach(item => item.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    trigger = item;
    show(items.indexOf(item));
    dialog.showModal();
    document.documentElement.classList.add('viewer-open');
    dialog.querySelector('.closebox').focus({ preventScroll: true });
  }));
  dialog.querySelector('.viewer-prev').addEventListener('click', () => show(current - 1));
  dialog.querySelector('.viewer-next').addEventListener('click', () => show(current + 1));
  dialog.querySelector('.closebox').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
  dialog.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      show(current + (event.key === 'ArrowLeft' ? -1 : 1));
    }
  });
  let touch;
  image.addEventListener('touchstart', event => {
    touch = [event.touches[0].clientX, event.touches[0].clientY];
  }, { passive: true });
  image.addEventListener('touchend', event => {
    if (!touch) return;
    const dx = event.changedTouches[0].clientX - touch[0];
    const dy = event.changedTouches[0].clientY - touch[1];
    if (Math.abs(dx) > 46 && Math.abs(dx) > Math.abs(dy) * 1.3) show(current + (dx < 0 ? 1 : -1));
    touch = null;
  }, { passive: true });
  dialog.addEventListener('close', () => {
    document.documentElement.classList.remove('viewer-open');
    trigger?.focus({ preventScroll: true });
  });
}
const dialog = document.querySelector('#lightbox');
if (dialog) initGallery(dialog);

function initInquiry(form) {
  const service = form.elements.leistung;
  const selected = query.get('leistung');
  if ([...service.options].some(option => option.value === selected)) service.value = selected;
  const result = form.querySelector('.result');
  const mail = result.querySelector('.mail');
  const preview = document.createElement('textarea');
  preview.className = 'draft-preview';
  preview.readOnly = true;
  preview.rows = 8;
  preview.setAttribute('aria-label', 'Ihr Anfrageentwurf zur Prüfung');
  result.querySelector('.result-actions').before(preview);
  let message = '';
  form.addEventListener('input', event => {
    if (event.target.setCustomValidity) event.target.setCustomValidity('');
    result.hidden = true; message = '';
  });
  form.addEventListener('submit', event => {
    event.preventDefault();
    for (const field of [form.elements.name, form.elements.nachricht]) field.setCustomValidity(field.value.trim() ? '' : 'Bitte füllen Sie dieses Feld aus.');
    if (!form.reportValidity()) return;
    const values = new FormData(form);
    const subject = 'Projektanfrage – ' + values.get('leistung');
    message = [
      subject, '', 'Name: ' + values.get('name'), 'E-Mail: ' + values.get('email'),
      'Bauort: ' + (values.get('ort') || '–'), '', values.get('nachricht')
    ].join('\n');
    preview.value = message;
    const url = contactHref('email');
    mail.hidden = !url;
    if (url) mail.href = url + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(message);
    result.querySelector('[role=status]').textContent = url
      ? 'Ihr Entwurf ist bereit. Öffnen Sie ihn in Ihrem E-Mail-Programm und senden Sie ihn von dort aus.'
      : 'Ihr Entwurf ist bereit. Sie können ihn als Textdatei speichern. Die Kontaktadresse ist noch nicht hinterlegt.';
    result.hidden = false;
    result.focus();
  });
  result.querySelector('.download').addEventListener('click', () => {
    if (!message) return;
    const url = URL.createObjectURL(new Blob(['\ufeff' + message], { type: 'text/plain;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'ENOVA-BAU-Projektanfrage.txt';
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
  });
}
const form = document.querySelector('.inquiry');
if (form) initInquiry(form);
