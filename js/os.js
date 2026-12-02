/* ═══════════════════════════════════════════════════════════
   OS — janelas, drag, dock, maximizar, minimizar e modo leitura
   ═══════════════════════════════════════════════════════════ */

(function () {
  'use strict';

  var App = window.ENZOL = window.ENZOL || {};
  var main = document.getElementById('main');
  if (!main) return;

  var windows = [];
  var triggers = [];
  var dockItems = [];
  var states = {};
  var hideTimers = {};
  var activeId = null;
  var zIndex = 30;
  var view = 'reading';
  var initialized = false;
  var resizeFrame = null;

  var ORDER = ['inicio', 'sobre', 'projetos', 'stack', 'arcade', 'contato'];
  var OFFSETS = {
    inicio: { x: 58, y: 14 },
    sobre: { x: 30, y: 20 },
    projetos: { x: 52, y: 10 },
    stack: { x: 78, y: 18 },
    arcade: { x: 96, y: 22 },
    contato: { x: 112, y: 26 }
  };

  function getWindow(id) {
    return windows.find(function (win) { return win.id === id; }) || null;
  }

  function isVisible(win) {
    return !!win && !win.hidden && !win.inert && win.classList.contains('is-visible');
  }

  function updateHash(id) {
    try {
      var base = window.location.href.split('#')[0];
      window.history.replaceState(null, '', id ? base + '#' + id : base);
    } catch (error) { /* file:// ou política de histórico restrita */ }
  }

  function updateDock() {
    dockItems.forEach(function (item) {
      var id = item.getAttribute('data-open');
      var state = states[id];
      item.classList.toggle('is-open', !!(state && state.open));
      if (id === activeId && view === 'os') item.setAttribute('aria-current', 'page');
      else item.removeAttribute('aria-current');
      var label = item.querySelector('.dock-label');
      var name = label ? label.textContent : id;
      var isActive = id === activeId && view === 'os';
      item.setAttribute('aria-label', (isActive ? 'Minimizar ' : 'Abrir ') + name);
    });
  }

  function bringToFront(id) {
    var win = getWindow(id);
    if (!win || view !== 'os' || win.hidden) return;
    activeId = id;
    zIndex += 1;
    win.style.zIndex = zIndex;
    windows.forEach(function (item) { item.classList.toggle('is-active', item === win); });
    updateDock();
  }

  function focusDock(id) {
    if (view !== 'os') return;
    var item = dockItems.find(function (entry) { return entry.getAttribute('data-open') === id; });
    if (item) item.focus({ preventScroll: true });
  }

  function clampPosition(win, left, top) {
    var mainRect = main.getBoundingClientRect();
    var rect = win.getBoundingClientRect();
    var maxLeft = Math.max(8, mainRect.width - rect.width - 8);
    var maxTop = Math.max(8, mainRect.height - 46);
    return {
      left: Math.min(maxLeft, Math.max(8, left)),
      top: Math.min(maxTop, Math.max(8, top))
    };
  }

  function positionWindow(win, forceCenter) {
    if (view !== 'os' || App.isMobile() || states[win.id].maximized) return;
    var state = states[win.id];
    if (state.custom && !forceCenter) {
      var current = clampPosition(win, parseFloat(win.style.left) || 8, parseFloat(win.style.top) || 8);
      win.style.left = current.left + 'px';
      win.style.top = current.top + 'px';
      return;
    }

    var offset = OFFSETS[win.id] || { x: 0, y: 12 };
    var rect = win.getBoundingClientRect();
    var left = (main.clientWidth - rect.width) / 2 + offset.x;
    var top = offset.y;
    var position = clampPosition(win, left, top);
    win.style.left = position.left + 'px';
    win.style.top = position.top + 'px';
  }

  function showWindow(win) {
    var id = win.id;
    clearTimeout(hideTimers[id]);
    win.hidden = false;
    win.inert = false;
    win.removeAttribute('aria-hidden');
    win.classList.remove('is-hiding', 'is-minimizing');
    positionWindow(win, false);
    window.requestAnimationFrame(function () {
      if (!win.hidden && view === 'os') win.classList.add('is-visible');
    });
  }

  function hideWindow(win, minimizing, immediate) {
    var id = win.id;
    clearTimeout(hideTimers[id]);
    if (document.activeElement && win.contains(document.activeElement)) focusDock(id);

    win.classList.remove('is-visible');
    win.classList.add('is-hiding');
    if (minimizing) win.classList.add('is-minimizing');
    win.inert = true;
    win.setAttribute('aria-hidden', 'true');
    App.emit('enzol:window-hidden', { id: id, minimized: !!minimizing });

    function complete() {
      win.hidden = true;
      win.classList.remove('is-hiding', 'is-minimizing');
    }

    if (immediate || App.isReduced()) complete();
    else hideTimers[id] = setTimeout(complete, 230);
  }

  function nextVisible(exceptId) {
    var visible = windows.filter(function (win) {
      return win.id !== exceptId && isVisible(win) && states[win.id].open && !states[win.id].minimized;
    });
    if (!visible.length) return null;
    return visible.sort(function (a, b) {
      return (parseInt(a.style.zIndex, 10) || 0) - (parseInt(b.style.zIndex, 10) || 0);
    }).pop();
  }

  function openWindow(id, options) {
    options = options || {};
    var win = getWindow(id);
    if (!win) return;
    if (view !== 'os') return;

    if (App.isMobile()) {
      windows.forEach(function (other) {
        if (other !== win && isVisible(other)) {
          states[other.id].minimized = true;
          hideWindow(other, true, true);
        }
      });
    }

    var state = states[id];
    state.open = true;
    state.minimized = false;
    showWindow(win);
    bringToFront(id);
    if (options.hash !== false) updateHash(id);

    if (options.focus !== false) {
      window.requestAnimationFrame(function () {
        if (isVisible(win)) win.focus({ preventScroll: true });
      });
    }
    App.emit('enzol:window-open', { id: id });
  }

  function minimizeWindow(id) {
    var win = getWindow(id);
    var state = states[id];
    if (!win || !state || !state.open || win.hidden) return;
    state.minimized = true;
    hideWindow(win, true, false);
    if (activeId === id) {
      var next = nextVisible(id);
      activeId = null;
      if (next) {
        bringToFront(next.id);
        updateHash(next.id);
      } else updateHash(null);
    }
    updateDock();
  }

  function closeWindow(id) {
    var win = getWindow(id);
    var state = states[id];
    if (!win || !state || !state.open) return;
    state.open = false;
    state.minimized = false;
    state.maximized = false;
    win.classList.remove('is-maximized');
    var maxButton = win.querySelector('[data-action="maximize"]');
    if (maxButton) maxButton.setAttribute('aria-pressed', 'false');
    hideWindow(win, false, false);

    if (activeId === id) {
      var next = nextVisible(id);
      activeId = null;
      if (next) {
        bringToFront(next.id);
        updateHash(next.id);
      } else updateHash(null);
    }
    updateDock();
  }

  function toggleMaximize(id) {
    var win = getWindow(id);
    var state = states[id];
    if (!win || !state || App.isMobile()) return;
    state.maximized = !state.maximized;
    win.classList.toggle('is-maximized', state.maximized);
    var button = win.querySelector('[data-action="maximize"]');
    if (button) {
      button.setAttribute('aria-pressed', String(state.maximized));
      button.setAttribute('aria-label', (state.maximized ? 'Restaurar ' : 'Maximizar ') + id);
    }
    bringToFront(id);
  }

  function updateViewButton() {
    var button = document.getElementById('viewToggle');
    var label = document.getElementById('viewToggleLabel');
    if (!button) return;
    var toReading = view === 'os';
    if (label) label.textContent = toReading ? 'Modo leitura' : 'Modo OS';
    button.setAttribute('aria-label', toReading ? 'Ativar modo leitura' : 'Ativar modo OS');
    button.title = toReading ? 'Ver todo o conteúdo em uma página linear' : 'Voltar ao desktop interativo';
  }

  function applyView(nextView, persist) {
    view = nextView === 'reading' ? 'reading' : 'os';
    App.view = view;
    document.body.classList.toggle('os-mode', view === 'os');
    document.body.classList.toggle('reading-mode', view === 'reading');
    document.body.classList.remove('no-scroll');
    updateViewButton();

    if (view === 'reading') {
      windows.forEach(function (win) {
        clearTimeout(hideTimers[win.id]);
        win.hidden = false;
        win.inert = false;
        win.removeAttribute('aria-hidden');
        win.classList.remove('is-hiding', 'is-minimizing');
      });
      activeId = null;
      updateDock();
    } else {
      var keepId = null;
      if (App.isMobile()) {
        var candidates = windows.filter(function (win) {
          return states[win.id].open && !states[win.id].minimized;
        });
        if (candidates.length) keepId = candidates[candidates.length - 1].id;
      }

      windows.forEach(function (win) {
        var state = states[win.id];
        var shouldShow = state.open && !state.minimized && (!App.isMobile() || win.id === keepId);
        if (App.isMobile() && state.open && !state.minimized && !shouldShow) state.minimized = true;
        if (shouldShow) {
          showWindow(win);
          bringToFront(win.id);
        } else {
          clearTimeout(hideTimers[win.id]);
          win.classList.remove('is-visible', 'is-hiding', 'is-minimizing');
          win.hidden = true;
          win.inert = true;
          win.setAttribute('aria-hidden', 'true');
        }
      });
    }

    if (persist) App.storage.set('enzol-view', view);
    App.emit('enzol:viewchange', { view: view });
    window.requestAnimationFrame(function () {
      windows.forEach(function (win) {
        if (!win.hidden && view === 'os') positionWindow(win, false);
      });
    });
  }

  function bindTriggers() {
    document.addEventListener('click', function (event) {
      var trigger = event.target.closest ? event.target.closest('[data-open]') : null;
      if (!trigger || view !== 'os') return;
      var id = trigger.getAttribute('data-open');
      if (!getWindow(id)) return;
      event.preventDefault();
      var win = getWindow(id);
      var fromDock = !!trigger.closest('#dock');
      if (fromDock && activeId === id && isVisible(win)) minimizeWindow(id);
      else openWindow(id, { focus: true });
    });

    windows.forEach(function (win) {
      win.addEventListener('pointerdown', function () { bringToFront(win.id); });
      win.addEventListener('focusin', function () { bringToFront(win.id); });
      win.querySelectorAll('[data-action]').forEach(function (button) {
        button.addEventListener('click', function () {
          var action = button.getAttribute('data-action');
          if (action === 'minimize') minimizeWindow(win.id);
          else if (action === 'maximize') toggleMaximize(win.id);
          else if (action === 'close') closeWindow(win.id);
        });
      });
    });
  }

  function bindDrag(win) {
    var handle = win.querySelector('[data-drag-handle]');
    if (!handle) return;
    var drag = null;

    handle.addEventListener('pointerdown', function (event) {
      if (view !== 'os' || App.isMobile() || states[win.id].maximized) return;
      if (event.button !== 0 || event.target.closest('button, a')) return;
      var rect = win.getBoundingClientRect();
      var mainRect = main.getBoundingClientRect();
      drag = {
        pointerId: event.pointerId,
        offsetX: event.clientX - rect.left,
        offsetY: event.clientY - rect.top,
        mainLeft: mainRect.left,
        mainTop: mainRect.top
      };
      states[win.id].custom = true;
      handle.setPointerCapture(event.pointerId);
      win.classList.add('is-dragging');
      bringToFront(win.id);
      event.preventDefault();
    });

    handle.addEventListener('pointermove', function (event) {
      if (!drag || drag.pointerId !== event.pointerId) return;
      var position = clampPosition(
        win,
        event.clientX - drag.mainLeft - drag.offsetX,
        event.clientY - drag.mainTop - drag.offsetY
      );
      win.style.left = position.left + 'px';
      win.style.top = position.top + 'px';
    });

    function endDrag(event) {
      if (!drag || drag.pointerId !== event.pointerId) return;
      drag = null;
      win.classList.remove('is-dragging');
      if (handle.hasPointerCapture(event.pointerId)) handle.releasePointerCapture(event.pointerId);
    }

    handle.addEventListener('pointerup', endDrag);
    handle.addEventListener('pointercancel', endDrag);
    handle.addEventListener('dblclick', function (event) {
      if (!event.target.closest('button, a')) toggleMaximize(win.id);
    });
  }

  function bindDockMotion() {
    var dock = document.getElementById('dock');
    if (!dock) return;
    var frame = null;

    function reset() {
      dockItems.forEach(function (item) {
        var icon = item.querySelector('.dock-icon');
        if (icon) icon.style.transform = '';
      });
    }

    dock.addEventListener('pointermove', function (event) {
      if (!App.isFine() || App.isReduced() || App.isMobile() || view !== 'os') return;
      if (frame) cancelAnimationFrame(frame);
      frame = requestAnimationFrame(function () {
        dockItems.forEach(function (item) {
          var icon = item.querySelector('.dock-icon');
          if (!icon) return;
          var rect = item.getBoundingClientRect();
          var distance = Math.abs(event.clientX - (rect.left + rect.width / 2));
          var influence = Math.max(0, 1 - distance / 120);
          icon.style.transform = 'translateY(' + (-11 * influence).toFixed(1) + 'px) scale(' + (1 + influence * 0.2).toFixed(3) + ')';
        });
      });
    });
    dock.addEventListener('pointerleave', reset);
    document.addEventListener('enzol:motionchange', reset);
  }

  function bindKeyboard() {
    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && view === 'os' && activeId) {
        var state = states[activeId];
        if (state && state.maximized) {
          event.preventDefault();
          toggleMaximize(activeId);
        }
      }

      if (event.altKey && /^[1-6]$/.test(event.key) && view === 'os') {
        event.preventDefault();
        openWindow(ORDER[Number(event.key) - 1], { focus: true });
      }
    });
  }

  function onResize() {
    if (resizeFrame) cancelAnimationFrame(resizeFrame);
    resizeFrame = requestAnimationFrame(function () {
      if (view !== 'os') return;
      if (App.isMobile()) {
        var visible = windows.filter(isVisible);
        visible.slice(0, -1).forEach(function (win) {
          states[win.id].minimized = true;
          hideWindow(win, true, true);
        });
      }
      windows.forEach(function (win) {
        if (!win.hidden) positionWindow(win, false);
      });
    });
  }

  function init() {
    if (initialized) return;
    initialized = true;
    windows = Array.prototype.slice.call(document.querySelectorAll('[data-window]'));
    triggers = Array.prototype.slice.call(document.querySelectorAll('[data-open]'));
    dockItems = Array.prototype.slice.call(document.querySelectorAll('.dock-item[data-open]'));

    windows.forEach(function (win) {
      states[win.id] = {
        open: win.id === 'inicio',
        minimized: false,
        maximized: false,
        custom: false
      };
      bindDrag(win);
    });

    var stored = App.storage.get('enzol-view');
    applyView(stored === 'reading' ? 'reading' : 'os', false);
    bindTriggers();
    bindDockMotion();
    bindKeyboard();

    var hashId = window.location.hash.replace('#', '');
    if (view === 'os' && getWindow(hashId)) openWindow(hashId, { focus: false, hash: false });

    window.addEventListener('hashchange', function () {
      var id = window.location.hash.replace('#', '');
      if (view === 'os' && getWindow(id)) openWindow(id, { focus: true, hash: false });
    });
    window.addEventListener('resize', onResize, { passive: true });
    updateDock();
  }

  App.os = {
    open: openWindow,
    close: closeWindow,
    minimize: minimizeWindow,
    setView: applyView,
    getView: function () { return view; }
  };

  var viewButton = document.getElementById('viewToggle');
  if (viewButton) {
    viewButton.addEventListener('click', function () {
      applyView(view === 'os' ? 'reading' : 'os', true);
    });
  }

  document.addEventListener('DOMContentLoaded', init);
})();
