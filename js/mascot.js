/* ═══════════════════════════════════════════════════════════
   BUGGY — rig vetorial: olhar, piscada e reação ao clique
   ═══════════════════════════════════════════════════════════ */

(function () {
  'use strict';

  var App = window.ENZOL = window.ENZOL || {};
  var button = document.getElementById('buggyButton');
  if (!button) return;

  var speech = document.getElementById('buggySpeech');
  var pupils = Array.prototype.slice.call(button.querySelectorAll('.buggy-pupil'));
  var cheerTimer = null;
  var eyeFrame = null;
  var phraseIndex = 0;
  var phrases = [
    'clique detectado. felicidade compilada!',
    'sem bugs por aqui. quer dizer… quase.',
    'tente arrastar uma janela pelo topo!',
    'o modo leitura também é bem legal.',
    'existe um arcade no dock. só dizendo.'
  ];

  function resetEyes() {
    pupils.forEach(function (pupil) { pupil.style.transform = ''; });
  }

  window.addEventListener('pointermove', function (event) {
    if (!App.isFine() || App.isReduced()) return;
    if (eyeFrame) cancelAnimationFrame(eyeFrame);
    eyeFrame = requestAnimationFrame(function () {
      var rect = button.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      var dx = event.clientX - (rect.left + rect.width / 2);
      var dy = event.clientY - (rect.top + rect.height / 2);
      var distance = Math.max(1, Math.hypot(dx, dy));
      var strength = Math.min(4, distance / 70);
      var x = (dx / distance) * strength;
      var y = (dy / distance) * strength;
      pupils.forEach(function (pupil) {
        pupil.style.transform = 'translate(' + x.toFixed(2) + 'px, ' + y.toFixed(2) + 'px)';
      });
    });
  }, { passive: true });

  document.addEventListener('mouseleave', resetEyes);

  button.addEventListener('click', function () {
    clearTimeout(cheerTimer);
    button.classList.remove('is-cheering');
    void button.offsetWidth;
    if (!App.isReduced()) button.classList.add('is-cheering');
    if (speech) speech.textContent = phrases[phraseIndex % phrases.length];
    phraseIndex += 1;
    cheerTimer = setTimeout(function () { button.classList.remove('is-cheering'); }, 750);
  });

  document.addEventListener('enzol:motionchange', function () {
    resetEyes();
    if (App.isReduced()) button.classList.remove('is-cheering');
  });

  document.addEventListener('enzol:window-open', function (event) {
    if (!event.detail || event.detail.id !== 'inicio' || App.isReduced()) return;
    button.classList.remove('is-cheering');
    void button.offsetWidth;
    button.classList.add('is-cheering');
    clearTimeout(cheerTimer);
    cheerTimer = setTimeout(function () { button.classList.remove('is-cheering'); }, 750);
  });
})();
