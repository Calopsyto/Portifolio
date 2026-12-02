/* ═══════════════════════════════════════════════════════════
   UI — projetos, contato configurável, toast, relógio e tilt
   ═══════════════════════════════════════════════════════════ */

(function () {
  'use strict';

  var App = window.ENZOL = window.ENZOL || {};
  var PROJECTS = window.PROJECTS || [];
  var CONTACT = window.CONTACT || {};
  var toastTimer = null;
  var projectTimer = null;
  var copyTimer = null;

  /* ── Feedback global acessível ── */
  App.toast = function (message) {
    var toast = document.getElementById('toast');
    if (!toast) return;
    clearTimeout(toastTimer);
    toast.textContent = message;
    toast.hidden = false;
    toastTimer = setTimeout(function () { toast.hidden = true; }, 2800);
  };

  /* ── Ilustrações abstratas, não capturas dos produtos ── */
  var VISUALS = {
    smartroom:
      '<svg viewBox="0 0 400 260" xmlns="http://www.w3.org/2000/svg">' +
      '<path class="sv-faint" d="M60 190 200 125 340 190 200 250Z"/><path class="sv-faint" d="M60 190V95l140-65 140 65v95M200 250V160M60 190l140-65 140 65M200 125V30"/>' +
      '<path class="sv-accent" d="M60 95 200 30l140 65"/><rect class="sv-line" x="150" y="88" width="100" height="55" rx="5"/><line class="sv-line" x1="150" y1="109" x2="250" y2="109"/>' +
      '<circle class="sv-fill-accent pulse" cx="108" cy="139" r="6"/><circle class="sv-fill-accent pulse pulse-2" cx="292" cy="139" r="6"/><circle class="sv-fill-accent pulse pulse-3" cx="200" cy="57" r="6"/>' +
      '<text class="sv-text" x="46" y="229">sensor.presenca — ok</text><text class="sv-text" x="224" y="229">ambiente.sinc — ok</text></svg>',
    soia:
      '<svg viewBox="0 0 400 260" xmlns="http://www.w3.org/2000/svg"><rect class="sv-line" x="40" y="28" width="320" height="204" rx="9"/><line class="sv-line" x1="40" y1="60" x2="360" y2="60"/>' +
      '<circle class="sv-fill-accent" cx="58" cy="44" r="4"/><circle cx="74" cy="44" r="4" fill="#ff8066"/><circle cx="90" cy="44" r="4" fill="#b9a7ff"/>' +
      '<text class="sv-text" x="60" y="90">$ soia init</text><text class="sv-text" x="60" y="117">✓ fluxo configurado</text><text class="sv-text" x="60" y="149">$ soia run --flow diario</text><text class="sv-text" x="60" y="176">→ executando tarefas…</text><text class="sv-text" x="60" y="202">✓ concluído</text><rect class="sv-fill-accent blink" x="326" y="190" width="9" height="14"/></svg>',
    locallead:
      '<svg viewBox="0 0 400 260" xmlns="http://www.w3.org/2000/svg"><path class="sv-faint" d="M30 188Q120 125 200 166t170-27M30 112Q140 66 240 99t140-40"/><line class="sv-faint" x1="120" y1="145" x2="200" y2="105"/><line class="sv-faint" x1="200" y1="105" x2="280" y2="153"/><line class="sv-faint" x1="280" y1="153" x2="330" y2="81"/>' +
      '<circle class="sv-fill-accent pulse" cx="120" cy="145" r="7"/><circle class="sv-fill-accent pulse pulse-2" cx="200" cy="105" r="9"/><circle class="sv-fill-accent pulse pulse-3" cx="280" cy="153" r="6"/><circle cx="330" cy="81" r="5" fill="#ff8066"/><path class="sv-accent" d="M200 78c-10 0-16 7-16 15 0 12 16 29 16 29s16-17 16-29c0-8-6-15-16-15Z"/><text class="sv-text" x="42" y="228">dados → organização → lista acionável</text></svg>',
    dash:
      '<svg viewBox="0 0 400 260" xmlns="http://www.w3.org/2000/svg"><line class="sv-faint" x1="50" y1="222" x2="350" y2="222"/><line class="sv-faint" x1="50" y1="40" x2="50" y2="222"/>' +
      '<rect class="sv-faint" x="80" y="166" width="26" height="56"/><rect class="sv-faint" x="120" y="140" width="26" height="82"/><rect class="sv-faint" x="160" y="153" width="26" height="69"/><rect x="200" y="111" width="26" height="111" fill="#65e6e2" opacity=".85"/><rect x="240" y="88" width="26" height="134" fill="#b9a7ff" opacity=".75"/><path class="sv-accent" d="m80 149 40-28 40 10 53-48 40-20 47-20"/><circle class="sv-fill-accent pulse" cx="300" cy="43" r="5"/><text class="sv-text" x="50" y="29">PAINEL / VISUALIZAÇÃO ABSTRATA</text></svg>'
  };

  function safeExternalUrl(value) {
    if (!value || typeof value !== 'string') return null;
    try {
      var url = new URL(value);
      return (url.protocol === 'https:' || url.protocol === 'http:') ? url.href : null;
    } catch (error) { return null; }
  }

  function appendProjectLink(container, label, value) {
    var href = safeExternalUrl(value);
    if (!href) return false;
    var link = document.createElement('a');
    link.href = href;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.textContent = label + ' ↗';
    container.appendChild(link);
    return true;
  }

  function fillProject(id, animate) {
    var index = PROJECTS.findIndex(function (project) { return project.id === id; });
    if (index < 0) return;
    var detail = document.getElementById('projectDetail');
    if (!detail) return;
    clearTimeout(projectTimer);

    document.querySelectorAll('.project-row').forEach(function (row) {
      var selected = row.getAttribute('data-project') === id;
      row.classList.toggle('is-active', selected);
      row.setAttribute('aria-pressed', String(selected));
    });

    function render() {
      var project = PROJECTS[index];
      document.getElementById('projectIndex').textContent = project.index + ' / ' + String(PROJECTS.length).padStart(2, '0');
      document.getElementById('projectName').textContent = project.name;
      document.getElementById('projectTag').textContent = project.tag;
      document.getElementById('projectVisual').innerHTML = VISUALS[project.visual] || '';

      var description = document.getElementById('projectDescription');
      description.textContent = '';
      project.desc.forEach(function (text) {
        var paragraph = document.createElement('p');
        paragraph.textContent = text;
        description.appendChild(paragraph);
      });

      var stack = document.getElementById('projectStack');
      stack.textContent = '';
      project.stack.forEach(function (tech) {
        var item = document.createElement('li');
        item.textContent = tech;
        stack.appendChild(item);
      });

      var links = document.getElementById('projectLinks');
      links.textContent = '';
      var hasDemo = appendProjectLink(links, 'Demonstração', project.links && project.links.demo);
      var hasRepo = appendProjectLink(links, 'Código', project.links && project.links.repo);
      if (!hasDemo && !hasRepo) links.textContent = 'Demonstração e código: links ainda não adicionados.';
      detail.classList.remove('is-changing');
      detail.dataset.project = id;
    }

    if (animate && !App.isReduced()) {
      detail.classList.add('is-changing');
      projectTimer = setTimeout(render, 140);
    } else render();
  }

  function initProjects() {
    if (!PROJECTS.length) return;
    document.querySelectorAll('.project-row').forEach(function (row) {
      row.addEventListener('click', function () { fillProject(row.getAttribute('data-project'), true); });
    });
    fillProject(PROJECTS[0].id, false);
  }

  /* ── Contato: somente canais reais e válidos ── */
  function initContact() {
    var anyChannel = false;
    var email = typeof CONTACT.email === 'string' ? CONTACT.email.trim() : '';
    var validEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    var emailChannel = document.getElementById('emailChannel');
    var mailLink = document.getElementById('mailLink');

    if (validEmail && emailChannel && mailLink) {
      emailChannel.hidden = false;
      mailLink.textContent = email;
      mailLink.href = 'mailto:' + email;
      anyChannel = true;
    }

    ['github', 'linkedin'].forEach(function (network) {
      var link = document.getElementById(network + 'Link');
      var href = safeExternalUrl(CONTACT[network]);
      if (link && href) {
        link.href = href;
        link.hidden = false;
        anyChannel = true;
      }
    });

    var empty = document.getElementById('contactEmpty');
    if (empty) empty.hidden = anyChannel;
  }

  function initCopy() {
    var button = document.getElementById('copyMail');
    var mailLink = document.getElementById('mailLink');
    var status = document.getElementById('copyStatus');
    if (!button || !mailLink || !status) return;

    function report(message) {
      clearTimeout(copyTimer);
      status.textContent = message;
      copyTimer = setTimeout(function () { status.textContent = ''; }, 3500);
    }

    function fallbackCopy(text) {
      var area = document.createElement('textarea');
      area.value = text;
      area.setAttribute('readonly', '');
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.appendChild(area);
      area.select();
      var success = false;
      try { success = document.execCommand('copy'); } catch (error) { success = false; }
      area.remove();
      return success;
    }

    button.addEventListener('click', function () {
      var email = mailLink.textContent.trim();
      if (!email || document.getElementById('emailChannel').hidden) return;
      var operation = navigator.clipboard && navigator.clipboard.writeText
        ? navigator.clipboard.writeText(email)
        : Promise.resolve(fallbackCopy(email));

      Promise.resolve(operation).then(function (result) {
        if (result === false) throw new Error('copy-failed');
        report('E-mail copiado ✓');
      }).catch(function () {
        if (fallbackCopy(email)) report('E-mail copiado ✓');
        else {
          var selection = window.getSelection();
          var range = document.createRange();
          range.selectNodeContents(mailLink);
          selection.removeAllRanges();
          selection.addRange(range);
          report('Não foi possível copiar automaticamente. O endereço foi selecionado para cópia manual.');
        }
      });
    });
  }

  /* ── Relógio com atualização econômica ── */
  function initClock() {
    var clock = document.getElementById('clock');
    if (!clock) return;
    var formatter = new Intl.DateTimeFormat('pt-BR', { hour: '2-digit', minute: '2-digit' });
    function tick() {
      var now = new Date();
      clock.textContent = formatter.format(now);
      clock.dateTime = now.toISOString();
    }
    tick();
    setInterval(tick, 30000);
  }

  /* ── Tilt leve, separado das animações de reveal ── */
  function initTilt() {
    var cards = Array.prototype.slice.call(document.querySelectorAll('[data-tilt]'));
    cards.forEach(function (card) {
      var frame = null;
      card.addEventListener('pointermove', function (event) {
        if (!App.isFine() || App.isReduced()) return;
        if (frame) cancelAnimationFrame(frame);
        frame = requestAnimationFrame(function () {
          var rect = card.getBoundingClientRect();
          var x = (event.clientX - rect.left) / rect.width - 0.5;
          var y = (event.clientY - rect.top) / rect.height - 0.5;
          card.style.setProperty('--tilt-x', (-y * 4).toFixed(2) + 'deg');
          card.style.setProperty('--tilt-y', (x * 4).toFixed(2) + 'deg');
        });
      });
      card.addEventListener('pointerleave', function () {
        card.style.setProperty('--tilt-x', '0deg');
        card.style.setProperty('--tilt-y', '0deg');
      });
    });

    document.addEventListener('enzol:motionchange', function () {
      cards.forEach(function (card) {
        card.style.setProperty('--tilt-x', '0deg');
        card.style.setProperty('--tilt-y', '0deg');
      });
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    initProjects();
    initContact();
    initCopy();
    initClock();
    initTilt();
  });
})();
