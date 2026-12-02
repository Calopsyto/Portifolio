/* ═══════════════════════════════════════════════════════════
   SCROLL — reveals e navegação ativa somente no modo leitura
   ═══════════════════════════════════════════════════════════ */

(function () {
  'use strict';

  var App = window.ENZOL = window.ENZOL || {};
  var revealObserver = null;
  var sectionObserver = null;
  var prepared = false;
  var navLinks = [];

  function prepareReveals() {
    if (prepared) return;
    prepared = true;
    var selectors = [
      '.section-heading',
      '.about-grid',
      '.focus-list li',
      '.projects-layout',
      '.stack-card',
      '.game-shell',
      '.contact-lead',
      '.contact-empty',
      '.contact-channels'
    ];
    document.querySelectorAll(selectors.join(',')).forEach(function (element, index) {
      element.setAttribute('data-reveal', '');
      element.style.transitionDelay = ((index % 4) * 45) + 'ms';
    });
  }

  function showAll() {
    document.querySelectorAll('[data-reveal]').forEach(function (element) {
      element.classList.add('is-in');
    });
  }

  function observeReveals() {
    if (App.view !== 'reading') return;
    prepareReveals();
    var elements = document.querySelectorAll('[data-reveal]:not(.is-in)');
    if (App.isReduced() || !('IntersectionObserver' in window)) {
      showAll();
      return;
    }
    if (!revealObserver) {
      revealObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-in');
            revealObserver.unobserve(entry.target);
          }
        });
      }, { threshold: 0.08, rootMargin: '0px 0px -5% 0px' });
    }
    elements.forEach(function (element) { revealObserver.observe(element); });
  }

  function setCurrent(id) {
    navLinks.forEach(function (link) {
      if (link.getAttribute('href') === '#' + id) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  }

  function initSections() {
    var sections = document.querySelectorAll('[data-window]');
    if (!('IntersectionObserver' in window)) return;
    sectionObserver = new IntersectionObserver(function (entries) {
      if (App.view !== 'reading') return;
      entries.forEach(function (entry) {
        if (entry.isIntersecting) setCurrent(entry.target.id);
      });
    }, { rootMargin: '-30% 0px -60% 0px', threshold: 0 });
    sections.forEach(function (section) { sectionObserver.observe(section); });
  }

  document.addEventListener('enzol:viewchange', function (event) {
    if (event.detail && event.detail.view === 'reading') observeReveals();
    else navLinks.forEach(function (link) { link.removeAttribute('aria-current'); });
  });

  document.addEventListener('enzol:motionchange', function () {
    if (App.isReduced()) showAll();
  });

  document.addEventListener('DOMContentLoaded', function () {
    navLinks = Array.prototype.slice.call(document.querySelectorAll('.reading-nav a'));
    initSections();
    if (App.view === 'reading') observeReveals();
  });
})();
