/* ═══════════════════════════════════════════════════════════
   BUG BASH — minijogo real com rAF, delta time, teclado e pausa
   ═══════════════════════════════════════════════════════════ */

(function () {
  'use strict';

  var App = window.ENZOL = window.ENZOL || {};
  var board = document.getElementById('gameBoard');
  if (!board) return;

  var DURATION = 30;
  var BUG_SIZE = 62;
  var state = 'idle';
  var score = 0;
  var best = 0;
  var timeLeft = DURATION;
  var x = 40;
  var y = 40;
  var vx = 110;
  var vy = 95;
  var raf = null;
  var lastTime = 0;
  var lastSecond = DURATION;
  var boardWidth = 0;
  var boardHeight = 0;

  var bug = document.getElementById('gameBug');
  var intro = document.getElementById('gameIntro');
  var introTitle = document.getElementById('gameIntroTitle');
  var introText = document.getElementById('gameIntroText');
  var startButton = document.getElementById('gameStart');
  var pauseButton = document.getElementById('gamePause');
  var pausedOverlay = document.getElementById('gamePaused');
  var scoreEl = document.getElementById('gameScore');
  var timeEl = document.getElementById('gameTime');
  var bestEl = document.getElementById('gameBest');
  var statusEl = document.getElementById('gameStatus');
  var effects = document.getElementById('gameEffects');

  function two(value) { return String(value).padStart(2, '0'); }

  function readBest() {
    var stored = Number(App.storage.get('enzol-bug-best'));
    best = Number.isFinite(stored) && stored > 0 ? Math.floor(stored) : 0;
    bestEl.textContent = two(best);
  }

  function measure() {
    boardWidth = board.clientWidth;
    boardHeight = board.clientHeight;
    BUG_SIZE = bug.offsetWidth || (App.isMobile() ? 58 : 62);
    x = Math.min(Math.max(0, x), Math.max(0, boardWidth - BUG_SIZE));
    y = Math.min(Math.max(0, y), Math.max(0, boardHeight - BUG_SIZE));
    renderPosition();
  }

  function renderPosition() {
    bug.style.transform = 'translate3d(' + x.toFixed(1) + 'px, ' + y.toFixed(1) + 'px, 0)';
  }

  function randomPosition() {
    var margin = 12;
    var maxX = Math.max(margin, boardWidth - BUG_SIZE - margin);
    var maxY = Math.max(margin, boardHeight - BUG_SIZE - margin);
    x = margin + Math.random() * Math.max(0, maxX - margin);
    y = margin + Math.random() * Math.max(0, maxY - margin);
    renderPosition();
  }

  function updateTimer() {
    var second = Math.max(0, Math.ceil(timeLeft));
    if (second !== lastSecond) {
      lastSecond = second;
      timeEl.textContent = two(second);
    }
  }

  function loop(now) {
    if (state !== 'running') return;
    var elapsed = Math.max(0, (now - lastTime) / 1000);
    var movementDelta = Math.min(elapsed, 0.05);
    lastTime = now;
    timeLeft = Math.max(0, timeLeft - elapsed);
    updateTimer();

    if (!App.isReduced()) {
      x += vx * movementDelta;
      y += vy * movementDelta;
      var maxX = Math.max(0, boardWidth - BUG_SIZE);
      var maxY = Math.max(0, boardHeight - BUG_SIZE);
      if (x <= 0 || x >= maxX) {
        x = Math.min(maxX, Math.max(0, x));
        vx *= -1;
      }
      if (y <= 0 || y >= maxY) {
        y = Math.min(maxY, Math.max(0, y));
        vy *= -1;
      }
      renderPosition();
    }

    if (timeLeft <= 0) {
      endGame();
      return;
    }
    raf = requestAnimationFrame(loop);
  }

  function startLoop() {
    cancelAnimationFrame(raf);
    lastTime = performance.now();
    raf = requestAnimationFrame(loop);
  }

  function startGame() {
    cancelAnimationFrame(raf);
    state = 'running';
    score = 0;
    timeLeft = DURATION;
    lastSecond = DURATION;
    scoreEl.textContent = '00';
    timeEl.textContent = String(DURATION);
    intro.hidden = true;
    pausedOverlay.hidden = true;
    pauseButton.hidden = false;
    pauseButton.textContent = 'Pausar';
    bug.hidden = false;
    bug.disabled = false;
    statusEl.textContent = 'Jogo em andamento. Capture o máximo de bugs em 30 segundos.';
    measure();
    randomPosition();
    var angle = Math.random() * Math.PI * 2;
    var speed = 115;
    vx = Math.cos(angle) * speed;
    vy = Math.sin(angle) * speed;
    startLoop();
    requestAnimationFrame(function () { bug.focus({ preventScroll: true }); });
    App.emit('enzol:game-start');
  }

  function pauseGame(automatic) {
    if (state !== 'running') return;
    state = 'paused';
    cancelAnimationFrame(raf);
    raf = null;
    bug.hidden = true;
    pausedOverlay.hidden = false;
    pauseButton.textContent = 'Continuar';
    statusEl.textContent = automatic
      ? 'Jogo pausado porque a área foi ocultada. Selecione Continuar para seguir.'
      : 'Jogo pausado. O tempo foi preservado.';
    pauseButton.focus({ preventScroll: true });
    App.emit('enzol:game-pause', { automatic: !!automatic });
  }

  function resumeGame() {
    if (state !== 'paused') return;
    state = 'running';
    pausedOverlay.hidden = true;
    bug.hidden = false;
    pauseButton.textContent = 'Pausar';
    statusEl.textContent = 'Jogo retomado.';
    measure();
    startLoop();
    bug.focus({ preventScroll: true });
  }

  function endGame() {
    state = 'over';
    cancelAnimationFrame(raf);
    raf = null;
    bug.hidden = true;
    pausedOverlay.hidden = true;
    pauseButton.hidden = true;
    intro.hidden = false;

    var isRecord = score > best;
    if (isRecord) {
      best = score;
      App.storage.set('enzol-bug-best', best);
      bestEl.textContent = two(best);
    }

    introTitle.textContent = score === 0 ? 'O bug escapou!' : 'Tempo esgotado!';
    introText.textContent = 'Você capturou ' + score + (score === 1 ? ' bug. ' : ' bugs. ') +
      (isRecord && score > 0 ? 'Novo recorde local!' : 'Seu recorde local é ' + best + '.');
    startButton.textContent = 'Jogar de novo';
    statusEl.textContent = 'Fim de jogo: ' + score + (score === 1 ? ' captura. ' : ' capturas. ') +
      (isRecord && score > 0 ? 'Novo recorde!' : 'Recorde: ' + best + '.');
    startButton.focus({ preventScroll: true });
    App.emit('enzol:game-end', { score: score, best: best });
  }

  function spawnScoreEffect() {
    if (App.isReduced()) return;
    var pop = document.createElement('span');
    pop.className = 'score-pop';
    pop.textContent = '+1';
    pop.style.left = (x + BUG_SIZE / 2) + 'px';
    pop.style.top = (y + BUG_SIZE / 2) + 'px';
    effects.appendChild(pop);
    setTimeout(function () { pop.remove(); }, 600);
  }

  function captureBug() {
    if (state !== 'running') return;
    score += 1;
    scoreEl.textContent = two(score);
    bug.classList.remove('is-hit');
    void bug.offsetWidth;
    bug.classList.add('is-hit');
    spawnScoreEffect();

    var speed = Math.min(265, 115 + score * 7);
    var angle = Math.random() * Math.PI * 2;
    vx = Math.cos(angle) * speed;
    vy = Math.sin(angle) * speed;
    randomPosition();
    if (score === 10) statusEl.textContent = '10 capturas! O bug está mais rápido agora.';
  }

  startButton.addEventListener('click', startGame);
  bug.addEventListener('click', captureBug);
  pauseButton.addEventListener('click', function () {
    if (state === 'running') pauseGame(false);
    else if (state === 'paused') resumeGame();
  });

  document.addEventListener('enzol:window-hidden', function (event) {
    if (event.detail && event.detail.id === 'arcade') pauseGame(true);
  });
  document.addEventListener('enzol:viewchange', function () { pauseGame(true); });
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) pauseGame(true);
  });
  window.addEventListener('resize', function () {
    if (state === 'running' || state === 'paused') measure();
  }, { passive: true });

  if ('IntersectionObserver' in window) {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting && state === 'running') pauseGame(true);
      });
    }, { threshold: 0.15 });
    observer.observe(board);
  }

  readBest();
  measure();
})();
