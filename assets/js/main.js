/* ============================================================
   ORAKSER — SHARED SITE BEHAVIOR
   Nav scroll state, mobile menu, FAQ accordion, counters,
   scroll-reveal, and WhatsApp form submission.
   ============================================================ */
(function () {
  'use strict';

  var WA_NUMBER = '923000091881'; /* +92-300-0091881, wa.me format */

  /* ---------- Sticky navbar shrink on scroll ---------- */
  var navbar = document.getElementById('navbar');
  function onScroll() {
    if (!navbar) return;
    if (window.scrollY > 12) navbar.classList.add('scrolled');
    else navbar.classList.remove('scrolled');
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- Mobile menu ---------- */
  var hamburger = document.getElementById('hamburger');
  var mobileNav = document.getElementById('mobileNav');
  var navOverlay = document.getElementById('navOverlay');
  var mobileNavClose = document.getElementById('mobileNavClose');

  function openMobileNav() {
    hamburger && hamburger.classList.add('open');
    mobileNav && mobileNav.classList.add('open');
    navOverlay && navOverlay.classList.add('open');
    document.body.style.overflow = 'hidden';
  }
  function closeMobileNav() {
    hamburger && hamburger.classList.remove('open');
    mobileNav && mobileNav.classList.remove('open');
    navOverlay && navOverlay.classList.remove('open');
    document.body.style.overflow = '';
  }
  if (hamburger) {
    hamburger.addEventListener('click', function () {
      if (mobileNav && mobileNav.classList.contains('open')) closeMobileNav();
      else openMobileNav();
    });
  }
  navOverlay && navOverlay.addEventListener('click', closeMobileNav);
  mobileNavClose && mobileNavClose.addEventListener('click', closeMobileNav);

  /* Mobile dropdown toggle (Services submenu) */
  document.querySelectorAll('.mobile-sub-toggle').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var sub = btn.nextElementSibling;
      if (!sub) return;
      var isOpen = sub.style.maxHeight && sub.style.maxHeight !== '0px';
      sub.style.maxHeight = isOpen ? '0px' : sub.scrollHeight + 'px';
      btn.classList.toggle('open', !isOpen);
    });
  });

  /* ---------- FAQ accordion ---------- */
  document.querySelectorAll('.faq-question').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var item = btn.closest('.faq-item');
      if (!item) return;
      var wasOpen = item.classList.contains('open');
      item.parentElement.querySelectorAll('.faq-item.open').forEach(function (openItem) {
        if (openItem !== item) openItem.classList.remove('open');
      });
      item.classList.toggle('open', !wasOpen);
    });
  });

  /* ---------- Animated stat counters ---------- */
  function animateCount(el) {
    var target = parseInt(el.getAttribute('data-target'), 10) || 0;
    var suffix = el.getAttribute('data-suffix') || '';
    var duration = 1600;
    var start = null;
    function step(ts) {
      if (!start) start = ts;
      var progress = Math.min((ts - start) / duration, 1);
      var eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = Math.floor(eased * target).toLocaleString() + suffix;
      if (progress < 1) requestAnimationFrame(step);
      else el.textContent = target.toLocaleString() + suffix;
    }
    requestAnimationFrame(step);
  }

  /* ---------- Scroll reveal + counter trigger (single observer) ---------- */
  var STAGGER_SELECTOR = '.gov-badge, .quick-card, .service-card, .team-card, .office-card, .price-card';

  var io = ('IntersectionObserver' in window) ? new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) return;
      var el = entry.target;
      if (el.matches(STAGGER_SELECTOR)) {
        var siblings = Array.prototype.filter.call(el.parentElement.children, function (c) { return c.matches(STAGGER_SELECTOR); });
        var idx = siblings.indexOf(el);
        el.style.transitionDelay = Math.min(idx * 70, 420) + 'ms';
      }
      el.classList.add('in-view');
      if (el.classList.contains('stat-num') && !el.dataset.counted) {
        el.dataset.counted = '1';
        animateCount(el);
      }
      io.unobserve(el);
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' }) : null;

  document.querySelectorAll('.reveal, .reveal-left, .reveal-right, .stat-num, .gov-badge, .quick-card').forEach(function (el) {
    if (io) io.observe(el);
    else { el.classList.add('in-view'); if (el.classList.contains('stat-num')) animateCount(el); }
  });

  /* ---------- Service catalog filter tabs ---------- */
  document.querySelectorAll('.filter-tabs').forEach(function (tabs) {
    var cards = document.querySelectorAll('[data-category]');
    tabs.addEventListener('click', function (e) {
      var btn = e.target.closest('.filter-tab');
      if (!btn) return;
      tabs.querySelectorAll('.filter-tab').forEach(function (b) { b.classList.remove('active'); });
      btn.classList.add('active');
      var cat = btn.getAttribute('data-filter');
      cards.forEach(function (card) {
        var match = cat === 'all' || card.getAttribute('data-category') === cat;
        card.style.display = match ? '' : 'none';
      });
    });
  });

  /* ============================================================
     WHATSAPP FORM SUBMISSION
     Any <form class="wa-form"> auto-wires to WhatsApp.
     Optional form attribute: data-wa-heading="Custom Title"
     ============================================================ */
  function buildWaMessage(form) {
    var heading = form.getAttribute('data-wa-heading') || 'New Inquiry — Orakser Website';
    var lines = ['*' + heading + '*', ''];
    var labels = {
      name: 'Name', phone: 'Phone', email: 'Email', service: 'Service Required',
      city: 'Preferred Office', message: 'Message', company: 'Company Name'
    };
    Array.prototype.forEach.call(form.elements, function (field) {
      if (!field.name || field.type === 'submit' || field.type === 'button') return;
      var value = (field.value || '').toString().trim();
      if (!value) return;
      var label = labels[field.name] || (field.name.charAt(0).toUpperCase() + field.name.slice(1));
      lines.push(label + ': ' + value);
    });
    lines.push('', '_Sent via Orakser Website_');
    return lines.join('\n');
  }

  function validateForm(form) {
    var valid = true;
    var firstInvalid = null;
    Array.prototype.forEach.call(form.querySelectorAll('[required]'), function (field) {
      var fieldWrap = field.closest('.field') || field.parentElement;
      var value = (field.value || '').trim();
      var ok = true;
      if (!value) ok = false;
      if (ok && field.type === 'email') {
        ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
      }
      if (ok && field.type === 'tel') {
        ok = value.replace(/[^0-9]/g, '').length >= 7;
      }
      if (!ok) {
        valid = false;
        fieldWrap && fieldWrap.classList.add('has-error');
        if (!firstInvalid) firstInvalid = field;
      } else {
        fieldWrap && fieldWrap.classList.remove('has-error');
      }
    });
    if (firstInvalid) firstInvalid.focus();
    return valid;
  }

  document.querySelectorAll('form.wa-form').forEach(function (form) {
    form.setAttribute('novalidate', 'novalidate');
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!validateForm(form)) return;

      var message = buildWaMessage(form);
      var url = 'https://wa.me/' + WA_NUMBER + '?text=' + encodeURIComponent(message);

      var successBox = form.querySelector('.form-success');
      if (successBox) successBox.classList.add('show');
      var submitBtn = form.querySelector('button[type="submit"]');
      if (submitBtn) { submitBtn.disabled = true; submitBtn.style.opacity = '0.7'; }

      setTimeout(function () {
        window.open(url, '_blank', 'noopener');
        form.reset();
        if (submitBtn) { submitBtn.disabled = false; submitBtn.style.opacity = ''; }
        setTimeout(function () { successBox && successBox.classList.remove('show'); }, 6000);
      }, 700);
    });
  });

  /* ---------- Live-clear error state while typing ---------- */
  document.querySelectorAll('.field input, .field select, .field textarea').forEach(function (el) {
    el.addEventListener('input', function () {
      var wrap = el.closest('.field');
      if (wrap) wrap.classList.remove('has-error');
    });
  });
})();

/* ============================================================
   HOME HERO: live trademark register entry
   CHATBOT: guided intake on every page, hands off to WhatsApp
   ============================================================ */
(function () {
  'use strict';
  var WA_NUMBER = '923000091881';
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function clean(v) { return String(v || '').trim().replace(/\s+/g, ' '); }
  function validPhone(v) { return /^(\+?92|0)?3\d{9}$/.test(String(v).replace(/[^\d+]/g, '')); }
  function waLink(t) { return 'https://wa.me/' + WA_NUMBER + '?text=' + encodeURIComponent(t); }

  /* ---------- Register entry ---------- */
  var hrName = document.getElementById('hrName');
  var hrBrand = document.getElementById('hrBrand');
  if (hrName && hrBrand) {
    var hrPerson = document.getElementById('hrPerson');
    var hrApplicant = document.getElementById('hrApplicant');
    var hrStatus = document.getElementById('hrStatus');
    var hrSeal = document.getElementById('hrSeal');
    var stampT;
    var stamp = function () { hrSeal.classList.remove('is-stamped'); void hrSeal.offsetWidth; hrSeal.classList.add('is-stamped'); };
    var update = function () {
      var b = clean(hrBrand.value), n = clean(hrPerson && hrPerson.value);
      hrName.textContent = b || 'Your Brand';
      hrName.classList.toggle('is-empty', !b);
      hrApplicant.textContent = n || 'Your name';
      hrStatus.textContent = b ? 'Ready for clearance search' : 'Awaiting clearance search';
      hrStatus.classList.toggle('is-ready', !!b);
    };
    hrBrand.addEventListener('input', function () {
      update(); clearTimeout(stampT);
      if (clean(hrBrand.value).length > 1) stampT = setTimeout(stamp, 650);
    });
    hrPerson && hrPerson.addEventListener('input', update);
  }

  /* ---------- Chatbot ---------- */
  var SEND = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3.4 20.4l17.45-7.48a1 1 0 0 0 0-1.84L3.4 3.6a.99.99 0 0 0-1.39.91L2 9.12c0 .5.37.93.87.99L17 12 2.87 13.88c-.5.07-.87.5-.87 1l.01 4.61c0 .71.73 1.2 1.39.91z"/></svg>';
  var root = document.createElement('div');
  root.className = 'ob-chat';
  root.innerHTML =
    '<div class="ob-teaser" hidden>' +
      '<button type="button" class="ob-teaser-x" aria-label="Dismiss">✕</button>' +
      '<button type="button" class="ob-teaser-body">Need a trademark or registration? Ask me, it takes 30 seconds.</button>' +
    '</div>' +
    '<section class="ob-panel" role="dialog" aria-modal="false" aria-labelledby="obTitle" hidden>' +
      '<header class="ob-top"><span class="ob-avatar" aria-hidden="true">O<i></i></span>' +
        '<div><h2 id="obTitle">Orakser legal desk</h2><p>Online · an advocate follows up</p></div>' +
        '<button type="button" class="ob-close" aria-label="Close chat">✕</button></header>' +
      '<div class="ob-log" aria-live="polite"></div>' +
      '<div class="ob-chips"></div>' +
      '<form class="ob-input" autocomplete="off"><label for="obText" class="sr-only">Your reply</label>' +
        '<input id="obText" type="text" placeholder="Type your answer"><button type="submit" aria-label="Send">' + SEND + '</button></form>' +
    '</section>' +
    '<button type="button" class="ob-launcher" aria-expanded="false"><span class="ob-avatar" aria-hidden="true">O<i></i></span><span class="ob-launcher-text">Ask an advocate</span></button>';
  document.body.appendChild(root);

  var panel = root.querySelector('.ob-panel'), launcher = root.querySelector('.ob-launcher');
  var log = root.querySelector('.ob-log'), chips = root.querySelector('.ob-chips');
  var form = root.querySelector('.ob-input'), input = form.querySelector('input'), sendBtn = form.querySelector('button');
  var teaser = root.querySelector('.ob-teaser');
  launcher.setAttribute('aria-controls', 'obPanel'); panel.id = 'obPanel';

  /* Guess the service from the page the visitor is on */
  var pageService = (function () {
    var h = document.querySelector('h1');
    var path = location.pathname;
    if (/services\/[a-z-]+\.html/.test(path) && !/services\/index\.html/.test(path) && h) return clean(h.textContent).replace(/ in Pakistan.*$/i, '');
    return '';
  })();
  var SERVICES = ['Trademark registration', 'Company registration', 'Copyright or patent', 'NTN and tax', 'Licence or certification', 'Something else'];

  var data = {}, step = 0, started = false;
  var flow = [
    { key: 'service',
      ask: function () { return pageService ? 'Assalam-o-Alaikum! I am the Orakser legal desk. Are you looking for help with ' + pageService + ', or something else?' : 'Assalam-o-Alaikum! I am the Orakser legal desk. What can we help you register or protect?'; },
      chips: function () { return pageService ? [pageService, 'Something else'] : SERVICES; },
      placeholder: 'Pick one or type it', check: function (v) { return v.length > 1 || 'Please tell me what you need.'; } },
    { key: 'brand', ask: 'Good. What is the brand or business name?', placeholder: 'Brand or business name',
      check: function (v) { return v.length > 1 || 'Please type the name.'; } },
    { key: 'name', ask: function () { return 'Thank you. And your name, please?'; }, placeholder: 'Full name',
      check: function (v) { return v.length > 1 || 'Please type your name.'; } },
    { key: 'phone', ask: function () { return 'Nice to meet you, ' + data.name.split(' ')[0] + '. What is your WhatsApp number? Your advocate will reply there.'; },
      placeholder: '0300 1234567', type: 'tel',
      check: function (v) { return validPhone(v) || 'That number does not look right. Please use a Pakistani mobile number, e.g. 0300 1234567.'; } }
  ];

  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; }
  function down() { log.scrollTop = log.scrollHeight; }
  function say(text, cb) {
    var t = el('div', 'ob-typing'); t.setAttribute('aria-hidden', 'true');
    t.appendChild(el('span')); t.appendChild(el('span')); t.appendChild(el('span'));
    log.appendChild(t); down();
    setTimeout(function () { t.remove(); log.appendChild(el('div', 'ob-msg ob-bot', text)); down(); cb && cb(); }, reduce ? 0 : 650);
  }
  function me(text) { log.appendChild(el('div', 'ob-msg ob-me', text)); down(); }
  function setChips(list, handler) {
    chips.innerHTML = '';
    (list || []).forEach(function (c) {
      var b = el('button', 'ob-chip', c); b.type = 'button';
      b.addEventListener('click', function () { (handler || answer)(c); });
      chips.appendChild(b);
    });
  }
  function setInput(on, s) {
    input.disabled = !on; sendBtn.disabled = !on;
    input.type = (s && s.type) || 'text';
    input.inputMode = (s && s.type === 'tel') ? 'tel' : 'text';
    input.placeholder = (s && s.placeholder) || 'Type your answer';
    if (on && !('ontouchstart' in window)) input.focus();
  }
  function chipsFor(s) { return typeof s.chips === 'function' ? s.chips() : s.chips; }
  function ask() {
    var s = flow[step]; setInput(false);
    say(typeof s.ask === 'function' ? s.ask() : s.ask, function () { setChips(chipsFor(s)); setInput(true, s); });
  }
  function answer(raw) {
    var v = clean(raw); if (!v) return;
    var s = flow[step];
    me(v); input.value = ''; setChips(null);
    var ok = s.check(v);
    if (ok !== true) { setInput(false); say(ok, function () { setChips(chipsFor(s)); setInput(true, s); }); return; }
    data[s.key] = v; step++;
    if (step < flow.length) ask(); else finish();
  }
  function finish() {
    setInput(false);
    say('Thank you. Here is your request. Tap below to send it to your advocate on WhatsApp.', function () {
      var text = ['*Consultation Request — Orakser Website Chat*', '', 'Service: ' + data.service, 'Brand / business: ' + data.brand,
        'Name: ' + data.name, 'WhatsApp: ' + data.phone, 'Page: ' + document.title, '', '_Sent via Orakser Website_'].join('\n');
      var card = el('div', 'ob-msg ob-summary');
      card.appendChild(el('strong', null, 'Consultation request'));
      var dl = el('dl');
      [['Service', data.service], ['Brand', data.brand], ['Name', data.name], ['WhatsApp', data.phone]].forEach(function (r) {
        dl.appendChild(el('dt', null, r[0])); dl.appendChild(el('dd', null, r[1]));
      });
      card.appendChild(dl);
      var acts = el('div', 'ob-actions');
      var wa = el('a', 'btn btn-wa btn-block', 'Send on WhatsApp'); wa.href = waLink(text); wa.target = '_blank'; wa.rel = 'noopener';
      var call = el('a', 'btn btn-outline-navy btn-block', 'Or call 021-35897959'); call.href = 'tel:+922135897959';
      acts.appendChild(wa); acts.appendChild(call); card.appendChild(acts);
      log.appendChild(card); down();
      setChips(['Start again'], function () { data = {}; step = 0; log.innerHTML = ''; setChips(null); ask(); });
    });
  }
  function seen() { try { sessionStorage.setItem('ob-teaser', '1'); } catch (e) {} }
  function openChat() {
    panel.hidden = false; launcher.setAttribute('aria-expanded', 'true'); teaser.hidden = true; seen();
    if (!started) { started = true; ask(); } else if (!input.disabled) input.focus();
  }
  function closeChat() { panel.hidden = true; launcher.setAttribute('aria-expanded', 'false'); launcher.focus(); }

  launcher.addEventListener('click', openChat);
  root.querySelector('.ob-close').addEventListener('click', closeChat);
  root.querySelector('.ob-teaser-body').addEventListener('click', openChat);
  root.querySelector('.ob-teaser-x').addEventListener('click', function () { teaser.hidden = true; seen(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !panel.hidden) closeChat(); });
  form.addEventListener('submit', function (e) { e.preventDefault(); if (!input.disabled) answer(input.value); });
  document.querySelectorAll('.js-open-chat').forEach(function (b) { b.addEventListener('click', function (e) { e.preventDefault(); openChat(); }); });

  var shown = false; try { shown = sessionStorage.getItem('ob-teaser'); } catch (e) {}
  if (!shown) setTimeout(function () { if (panel.hidden) teaser.hidden = false; }, 8000);

  var ticking = false;
  window.addEventListener('scroll', function () {
    if (ticking) return; ticking = true;
    requestAnimationFrame(function () { root.classList.toggle('is-compact', window.scrollY > 300); ticking = false; });
  }, { passive: true });
})();
