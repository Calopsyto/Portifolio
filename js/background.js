/* ═══════════════════════════════════════════════════════════
   WALLPAPER — pixels flutuantes e rastro de pointer com delta time
   ═══════════════════════════════════════════════════════════ */

(function () {
  'use strict';

  var App = window.ENZOL = window.ENZOL || {};
  var canvas = document.getElementById('field');
  if (!canvas || !canvas.getContext) return;

  var ctx = canvas.getContext('2d');
  var COLORS = ['#c8ff5a', '#b9a7ff', '#65e6e2', '#ff8066'];
  var W = 0;
  var H = 0;
  var particles = [];
  var trail = [];
  var pointer = { x: -999, y: -999 };
  var raf = null;
  var running = false;
  var lastFrame = 0;
  var lastTrail = 0;
  var resizeTimer = null;

  function spawn() {
    return {
      x: Math.random() * W,
      y: Math.random() * H,
      vx: (Math.random() - 0.5) * 8,
      vy: (Math.random() - 0.5) * 8 - 2,
      size: 1.5 + Math.random() * 3,
      color: COLORS[Math.floor(Math.random() * COLORS.length)],
      rotation: Math.random() * Math.PI,
      spin: (Math.random() - 0.5) * 0.25,
      shape: Math.random() > 0.55 ? 'plus' : 'square',
      alpha: 0.18 + Math.random() * 0.35
    };
  }

  function resize() {
    var dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    W = window.innerWidth;
    H = window.innerHeight;
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    canvas.style.width = W + 'px';
    canvas.style.height = H + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var count = Math.min(75, Math.max(12, Math.round((W * H) / 22000)));
    particles = [];
    for (var i = 0; i < count; i += 1) particles.push(spawn());
    draw(0, true);
  }

  function drawPlus(particle) {
    var s = particle.size + 1;
    ctx.beginPath();
    ctx.moveTo(-s, 0);
    ctx.lineTo(s, 0);
    ctx.moveTo(0, -s);
    ctx.lineTo(0, s);
    ctx.stroke();
  }

  function draw(delta, staticFrame) {
    ctx.clearRect(0, 0, W, H);
    ctx.lineWidth = 1.25;

    particles.forEach(function (particle) {
      if (!staticFrame) {
        particle.x += particle.vx * delta;
        particle.y += particle.vy * delta;
        particle.rotation += particle.spin * delta;

        var dx = particle.x - pointer.x;
        var dy = particle.y - pointer.y;
        var distance = Math.hypot(dx, dy);
        if (distance > 1 && distance < 120) {
          var force = (1 - distance / 120) * 24 * delta;
          particle.x += (dx / distance) * force;
          particle.y += (dy / distance) * force;
        }

        if (particle.x < -15) particle.x = W + 15;
        else if (particle.x > W + 15) particle.x = -15;
        if (particle.y < -15) particle.y = H + 15;
        else if (particle.y > H + 15) particle.y = -15;
      }

      ctx.save();
      ctx.translate(particle.x, particle.y);
      ctx.rotate(particle.rotation);
      ctx.globalAlpha = particle.alpha;
      ctx.strokeStyle = particle.color;
      ctx.fillStyle = particle.color;
      if (particle.shape === 'plus') drawPlus(particle);
      else ctx.fillRect(-particle.size / 2, -particle.size / 2, particle.size, particle.size);
      ctx.restore();
    });

    if (!staticFrame) {
      trail = trail.filter(function (dot) {
        dot.life -= delta * 1.7;
        if (dot.life <= 0) return false;
        ctx.save();
        ctx.translate(dot.x, dot.y);
        ctx.rotate(dot.life * 2);
        ctx.globalAlpha = dot.life * 0.55;
        ctx.fillStyle = dot.color;
        var size = 3 + dot.life * 5;
        ctx.fillRect(-size / 2, -size / 2, size, size);
        ctx.restore();
        return true;
      });
    }
    ctx.globalAlpha = 1;
  }

  function loop(now) {
    if (!running) return;
    raf = requestAnimationFrame(loop);
    if (now - lastFrame < 1000 / 30) return;
    var delta = Math.min(0.06, Math.max(0, (now - lastFrame) / 1000));
    lastFrame = now;
    draw(delta, false);
  }

  function start() {
    if (running || App.isReduced() || document.hidden) return;
    running = true;
    lastFrame = performance.now();
    raf = requestAnimationFrame(loop);
  }

  function stop() {
    running = false;
    cancelAnimationFrame(raf);
    raf = null;
  }

  window.addEventListener('pointermove', function (event) {
    pointer.x = event.clientX;
    pointer.y = event.clientY;
    if (App.isReduced()) return;
    var now = performance.now();
    if (now - lastTrail > 55) {
      lastTrail = now;
      trail.push({ x: event.clientX, y: event.clientY, life: 1, color: COLORS[trail.length % COLORS.length] });
      if (trail.length > 12) trail.shift();
    }
  }, { passive: true });

  document.addEventListener('mouseleave', function () {
    pointer.x = -999;
    pointer.y = -999;
    trail = [];
  });

  document.addEventListener('visibilitychange', function () {
    if (document.hidden) stop();
    else start();
  });

  document.addEventListener('enzol:motionchange', function () {
    if (App.isReduced()) {
      stop();
      trail = [];
      draw(0, true);
    } else start();
  });

  window.addEventListener('resize', function () {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(resize, 140);
  }, { passive: true });

  resize();
  start();
})();
