/* ═══════════════════════════════════════════════════════════
   MAIN — preferências compartilhadas, boot e movimento
   ═══════════════════════════════════════════════════════════ */

(function () {
  'use strict';

  var App = window.ENZOL = window.ENZOL || {};
  var motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  var fineQuery = window.matchMedia('(pointer: fine)');
  var mobileQuery = window.matchMedia('(max-width: 760px)');

  App.storage = {
    get: function (key) {
      try { return window.localStorage.getItem(key); } catch (error) { return null; }
    },
    set: function (key, value) {
      try { window.localStorage.setItem(key, String(value)); return true; } catch (error) { return false; }
    }
  };

  App.manualReduced = App.storage.get('enzol-motion') === 'reduced';
  App.isReduced = function () { return motionQuery.matches || App.manualReduced; };
  App.isFine = function () { return fineQuery.matches; };
  App.isMobile = function () { return mobileQuery.matches; };
  App.emit = function (name, detail) {
    document.dispatchEvent(new CustomEvent(name, { detail: detail || {} }));
  };

  function syncMotionClass() {
    document.documentElement.classList.toggle('motion-reduced', App.isReduced());
  }
  syncMotionClass();

  /* ── Abertura curta: não simula carregamento de recursos ── */
  var boot = document.getElementById('boot');
  var bootedThisSession = false;
  try { bootedThisSession = window.sessionStorage.getItem('enzol-booted') === 'yes'; } catch (error) { /* armazenamento indisponível */ }
  var bootDuration = (App.isReduced() || bootedThisSession) ? 0 : 720;
  var bootTimer = null;

  function finishBoot() {
    if (window.__appBooted) return;
    window.__appBooted = true;
    clearTimeout(window.__enzolSafety);
    document.body.classList.remove('is-booting');
    document.body.classList.add('is-ready');
    if (boot) {
      boot.classList.add('is-leaving');
      bootTimer = setTimeout(function () { boot.hidden = true; }, App.isReduced() ? 0 : 360);
    }
    try { window.sessionStorage.setItem('enzol-booted', 'yes'); } catch (error) { /* modo privado */ }
    App.emit('enzol:ready');
  }

  setTimeout(finishBoot, bootDuration);

  document.addEventListener('visibilitychange', function () {
    if (!document.hidden && !window.__appBooted && bootDuration === 0) finishBoot();
  });

  /* ── Split tipográfico: o h1 conserva seu nome acessível ── */
  function splitTitle() {
    if (App.isReduced()) return;
    document.querySelectorAll('[data-split]').forEach(function (el) {
      if (el.dataset.splitDone) return;
      var text = el.textContent;
      el.textContent = '';
      el.setAttribute('aria-hidden', 'true');
      el.dataset.splitDone = 'true';
      Array.prototype.forEach.call(text, function (character, index) {
        var span = document.createElement('span');
        span.className = 'ch';
        span.style.setProperty('--ci', index);
        span.textContent = character === ' ' ? '\u00A0' : character;
        el.appendChild(span);
      });
    });
  }

  /* ── Controle explícito de movimento ────────────────────── */
  function initMotionControl() {
    var button = document.getElementById('motionToggle');
    if (!button) return;
    var label = button.querySelector('.control-label');

    function render() {
      var systemReduced = motionQuery.matches;
      var reduced = App.isReduced();
      button.setAttribute('aria-pressed', String(reduced));
      button.setAttribute('aria-label', systemReduced
        ? 'Movimento reduzido pela preferência do sistema'
        : (reduced ? 'Ativar movimento completo' : 'Reduzir movimento'));
      button.title = systemReduced
        ? 'Seu sistema solicitou movimento reduzido'
        : (reduced ? 'Ativar animações' : 'Reduzir animações');
      button.disabled = systemReduced;
      if (label) label.textContent = systemReduced ? 'Reduzido' : 'Movimento';
      syncMotionClass();
    }

    button.addEventListener('click', function () {
      if (motionQuery.matches) return;
      App.manualReduced = !App.manualReduced;
      App.storage.set('enzol-motion', App.manualReduced ? 'reduced' : 'full');
      render();
      App.emit('enzol:motionchange', { reduced: App.isReduced() });
    });

    render();
  }

  function onMotionPreferenceChange() {
    syncMotionClass();
    App.emit('enzol:motionchange', { reduced: App.isReduced() });
  }

  if (motionQuery.addEventListener) motionQuery.addEventListener('change', onMotionPreferenceChange);
  else motionQuery.addListener(onMotionPreferenceChange);

  document.addEventListener('DOMContentLoaded', function () {
    splitTitle();
    initMotionControl();
  });

  window.addEventListener('pagehide', function () { clearTimeout(bootTimer); });

  try {
    console.log(
      '%cENZOL.OS%c\nUm desktop feito à mão com HTML, CSS e JavaScript puro.\n' +
      'Dica: os botões de movimento e leitura também funcionam com teclado.',
      'font: 900 24px "Unbounded", monospace; color: #c8ff5a; background: #17151b; padding: 8px;',
      'font: 400 12px monospace; color: #65e6e2; line-height: 1.8;'
    );
  } catch (error) { /* console indisponível */ }
})();
