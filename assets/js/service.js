/* ============================================================
   ORAKSER — SERVICE PAGES
   1. Case file: built from the page's own content (service name,
      authority, process steps), it works through each stage on load
      and ends with the authority's stamp. Click it to replay.
   2. Process rail: the line fills and stages light up as you scroll.
   ============================================================ */
(function () {
  'use strict';
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };

  /* ---------- 1. Case file ---------- */
  var heroInner = document.querySelector('.hero-sub-inner');
  var h1 = heroInner && heroInner.querySelector('h1');
  if (heroInner && h1) {
    var service = h1.textContent.replace(/\s+in Pakistan\s*$/i, '').trim();

    /* Authority and its logo come from the page's regulator badge */
    var authority = '', logo = '';
    heroInner.querySelectorAll('div[style*="border-radius:30px"]').forEach(function (b) {
      var label = b.textContent.trim();
      var m = label.match(/^(?:Regulated by|Registered via|Licensed by|Accredited bodies under)\s+(.+)$/i);
      authority = m ? m[1] : label;
      var img = b.querySelector('img');
      if (img) logo = img.getAttribute('src');
    });
    if (!authority) authority = 'The relevant authority';

    /* Stages come from the page's own process section */
    var stages = Array.prototype.map.call(document.querySelectorAll('.process-step .step-title'), function (t) { return t.textContent.trim(); });
    if (!stages.length) stages = ['Consultation', 'Documents', 'Filing', 'Approval'];

    /* Typical timeline, if the page states one */
    var chip = document.querySelector('.tag-chip');
    var timeline = chip ? chip.textContent.trim().replace(/^Typically\s+/i, '') : '';
    if (timeline.length > 48) timeline = '';

    var lower = service.toLowerCase();
    var word = /licen[cs]/.test(lower) ? 'LICENSED'
      : /certif/.test(lower) ? 'CERTIFIED'
      : /search/.test(lower) ? 'CLEARED'
      : /watch/.test(lower) ? 'ON WATCH'
      : /protection/.test(lower) ? 'PROTECTED'
      : /registration/.test(lower) ? 'REGISTERED'
      : 'APPROVED';
    var ring = ('ORAKSER \u2605 ' + authority.toUpperCase() + ' \u2605 ').slice(0, 46);

    var fields = '<div class="case-field"><dt>Filed with</dt><span class="dots"></span><dd>' + esc(authority) + '</dd></div>' +
      '<div class="case-field"><dt>Handled by</dt><span class="dots"></span><dd>Orakser, since 2010</dd></div>' +
      (timeline ? '<div class="case-field"><dt>Typical time</dt><span class="dots"></span><dd>' + esc(timeline) + '</dd></div>' : '');

    var steps = stages.map(function (s) {
      return '<li class="case-step"><span class="case-box"><svg viewBox="0 0 14 14" aria-hidden="true"><path d="M2 7.5 5.5 11 12 3"/></svg></span><span>' + esc(s) + '</span></li>';
    }).join('');

    var seal = logo ? '<span class="case-seal"><img src="' + esc(logo) + '" alt=""></span>' : '';

    var wrap = document.createElement('div');
    wrap.className = 'case';
    wrap.setAttribute('aria-hidden', 'true');
    wrap.innerHTML =
      '<svg width="0" height="0" style="position:absolute"><filter id="case-ink"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="3"/></filter></svg>' +
      '<span class="case-clip"></span>' +
      '<div class="case-sheet">' +
        '<div class="case-head">' + seal + '<div class="case-authority">' + esc(authority) + '<small>Application prepared by Orakser</small></div><span class="case-kind">Case file</span></div>' +
        '<div class="case-title">' + esc(service) + '</div>' +
        '<dl class="case-fields">' + fields + '</dl>' +
        '<ol class="case-steps">' + steps + '</ol>' +
        '<span class="case-splash"></span>' +
        '<div class="case-stamp"><svg viewBox="0 0 160 160">' +
          '<circle cx="80" cy="80" r="74" fill="none" stroke="currentColor" stroke-width="4"/>' +
          '<circle cx="80" cy="80" r="66" fill="none" stroke="currentColor" stroke-width="1.5"/>' +
          '<circle cx="80" cy="80" r="44" fill="none" stroke="currentColor" stroke-width="1.5"/>' +
          '<path id="case-ring" d="M80 80 m-55 0 a55 55 0 1 1 110 0 a55 55 0 1 1 -110 0" fill="none"/>' +
          '<text font-size="11.5" letter-spacing="2.4"><textPath href="#case-ring" startOffset="0">' + esc(ring) + '</textPath></text>' +
          '<text x="80" y="' + (word.length > 9 ? 86 : 87) + '" text-anchor="middle" font-size="' + (word.length > 9 ? 13 : 15) + '" letter-spacing="1">' + word + '</text>' +
        '</svg></div>' +
      '</div>';

    /* place it as the right-hand column of the hero */
    heroInner.appendChild(wrap);
    heroInner.classList.add('has-file');

    var sheet = wrap.querySelector('.case-sheet');
    var rows = wrap.querySelectorAll('.case-step');
    var timers = [];
    var play = function () {
      timers.forEach(clearTimeout); timers = [];
      wrap.classList.remove('stamped');
      rows.forEach(function (r) { r.classList.remove('done'); });
      if (reduce) {
        wrap.classList.add('in');
        rows.forEach(function (r) { r.classList.add('done'); });
        wrap.classList.add('stamped');
        return;
      }
      timers.push(setTimeout(function () { wrap.classList.add('in'); }, 200));
      rows.forEach(function (r, i) {
        timers.push(setTimeout(function () { r.classList.add('done'); }, 1100 + i * 430));
      });
      timers.push(setTimeout(function () {
        void wrap.offsetWidth;
        wrap.classList.add('stamped');
      }, 1100 + rows.length * 430 + 250));
    };
    play();

    /* click the file to watch it again */
    sheet.style.cursor = 'pointer';
    sheet.addEventListener('click', play);

    /* gentle tilt that follows the cursor (mouse only) */
    if (fine && !reduce) {
      wrap.addEventListener('pointermove', function (e) {
        var r = wrap.getBoundingClientRect();
        var x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        sheet.style.transform = 'rotate(-1.5deg) rotateY(' + (x * 6).toFixed(2) + 'deg) rotateX(' + (-y * 5).toFixed(2) + 'deg)';
      });
      wrap.addEventListener('pointerleave', function () { sheet.style.transform = ''; });
    }
  }

  /* ---------- 2. Process rail ---------- */
  var rail = document.querySelector('.process-steps');
  if (rail) {
    var cards = rail.querySelectorAll('.process-step');
    var n = cards.length;
    var paint = function () {
      var r = rail.getBoundingClientRect(), vh = window.innerHeight;
      var p = Math.min(1, Math.max(0, (vh * 0.8 - r.top) / Math.max(1, vh * 0.45)));
      if (reduce && r.top < vh) p = 1;
      rail.style.setProperty('--p', p.toFixed(3));
      cards.forEach(function (c, i) { c.classList.toggle('on', n > 1 ? p >= i / (n - 1) - 0.01 : p > 0); });
    };
    var queued = false;
    window.addEventListener('scroll', function () {
      if (queued) return; queued = true;
      requestAnimationFrame(function () { queued = false; paint(); });
    }, { passive: true });
    window.addEventListener('resize', paint);
    paint();
  }
})();
