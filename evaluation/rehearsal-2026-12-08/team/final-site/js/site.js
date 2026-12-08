// Harbor & Pine Bakery — site behaviour
(function () {
  // ---- status announcements (polite live region) ----
  var statusEl = document.getElementById('status');
  var statusTimer;
  function announce(msg) {
    if (!statusEl) return;
    statusEl.textContent = '';
    clearTimeout(statusTimer);
    statusTimer = setTimeout(function () { statusEl.textContent = msg; }, 50);
  }

  // ---- cart (stored in localStorage) ----
  function getCart() { try { return JSON.parse(localStorage.getItem('hp_cart') || '[]'); } catch (e) { return []; } }
  function saveCart(c) { localStorage.setItem('hp_cart', JSON.stringify(c)); renderCount(); }
  function renderCount() { var el = document.getElementById('cart-count'); if (el) el.textContent = getCart().length; }
  window.hpAddToCart = function (name, price) { var c = getCart(); c.push({ name: name, price: price }); saveCart(c); };
  renderCount();

  // ---- mobile nav ----
  var burger = document.querySelector('.burger');
  var nav = document.querySelector('.nav');
  function setNav(open) {
    nav.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
  }
  if (burger && nav) {
    burger.addEventListener('click', function () { setNav(!nav.classList.contains('open')); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('open')) { setNav(false); burger.focus(); }
    });
  }

  // ---- hero carousel ----
  var slides = document.querySelectorAll('.carousel .slide');
  if (slides.length) {
    var i = 0;
    var carousel = document.querySelector('.carousel');
    var toggle = document.querySelector('.carousel-toggle');
    var timer = null;
    var userPaused = false;
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    function show(n) {
      slides[i].classList.remove('active'); slides[i].setAttribute('aria-hidden', 'true');
      i = (n + slides.length) % slides.length;
      slides[i].classList.add('active'); slides[i].removeAttribute('aria-hidden');
    }
    function start() { if (!timer && !userPaused && !reduce) timer = setInterval(function () { show(i + 1); }, 4000); }
    function stop() { clearInterval(timer); timer = null; }
    function setToggle() {
      if (!toggle) return;
      toggle.textContent = userPaused ? 'Play' : 'Pause';
      toggle.setAttribute('aria-label', userPaused ? 'Play slideshow' : 'Pause slideshow');
    }
    if (reduce) { userPaused = true; }
    setToggle();
    start();
    if (toggle) toggle.addEventListener('click', function () { userPaused = !userPaused; userPaused ? stop() : start(); setToggle(); });
    carousel.addEventListener('mouseenter', stop);
    carousel.addEventListener('mouseleave', start);
    carousel.addEventListener('focusin', stop);
    carousel.addEventListener('focusout', function (e) { if (!carousel.contains(e.relatedTarget)) start(); });
    var next = document.querySelector('.carousel .next'), prev = document.querySelector('.carousel .prev');
    if (next) next.addEventListener('click', function () { show(i + 1); });
    if (prev) prev.addEventListener('click', function () { show(i - 1); });
  }

  // ---- menu filters + search ----
  function visibleCount() {
    var n = 0;
    document.querySelectorAll('.product').forEach(function (p) { if (p.style.display !== 'none') n++; });
    return n;
  }
  function announceCount() {
    var n = visibleCount();
    announce(n === 0 ? 'No items match' : n + (n === 1 ? ' item shown' : ' items shown'));
  }
  document.querySelectorAll('.filters .tab').forEach(function (tab) {
    tab.addEventListener('click', function () {
      document.querySelectorAll('.filters .tab').forEach(function (t) { t.classList.remove('active'); t.setAttribute('aria-pressed', 'false'); });
      tab.classList.add('active'); tab.setAttribute('aria-pressed', 'true');
      var f = tab.getAttribute('data-filter');
      document.querySelectorAll('.product').forEach(function (p) {
        p.style.display = (f === 'all' || p.getAttribute('data-category') === f) ? '' : 'none';
      });
      announceCount();
    });
  });

  var search = document.querySelector('.search');
  var searchTimer;
  if (search) search.addEventListener('input', function () {
    var q = search.value.toLowerCase();
    document.querySelectorAll('.product').forEach(function (p) {
      p.style.display = p.textContent.toLowerCase().indexOf(q) > -1 ? '' : 'none';
    });
    clearTimeout(searchTimer);
    searchTimer = setTimeout(announceCount, 600);
  });

  // ---- add to order ----
  document.querySelectorAll('.add-btn').forEach(function (b) {
    b.addEventListener('click', function () {
      var name = b.getAttribute('data-name');
      window.hpAddToCart(name, Number(b.getAttribute('data-price')));
      var n = getCart().length;
      announce(name + ' added to order, ' + n + (n === 1 ? ' item' : ' items') + ' in total');
      b.textContent = 'Added!';
      setTimeout(function () { b.textContent = 'Add to order'; }, 1200);
    });
  });

  // ---- allergen modal ----
  var backdrop = document.getElementById('allergen-modal');
  var lastTrigger = null;
  function focusables() {
    return backdrop.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])');
  }
  function closeModal() {
    backdrop.classList.remove('show');
    document.removeEventListener('keydown', modalKey);
    if (lastTrigger) lastTrigger.focus();
  }
  function modalKey(e) {
    if (e.key === 'Escape') { e.preventDefault(); closeModal(); return; }
    if (e.key === 'Tab') {
      var f = focusables(); if (!f.length) return;
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  }
  document.querySelectorAll('.allergen-link').forEach(function (l) {
    l.addEventListener('click', function () {
      lastTrigger = l;
      document.getElementById('allergen-text').textContent = l.getAttribute('data-allergens');
      document.getElementById('allergen-title').textContent = l.getAttribute('data-name') + ' — allergens';
      backdrop.classList.add('show');
      document.addEventListener('keydown', modalKey);
      var c = backdrop.querySelector('.close'); if (c) c.focus();
    });
  });
  var close = document.querySelector('.modal .close');
  if (close) close.addEventListener('click', closeModal);
  if (backdrop) backdrop.addEventListener('click', function (e) { if (e.target === backdrop) closeModal(); });

  // ---- order summary ----
  var summary = document.getElementById('order-summary');
  if (summary) {
    var c = getCart();
    summary.innerHTML = c.length ? c.map(function (x) { return '<li>' + x.name + ' — $' + x.price.toFixed(2) + '</li>'; }).join('') : '<li>Your order is empty.</li>';
  }

  // ---- order form ----
  var form = document.getElementById('order-form');
  var labels = { name: 'full name', email: 'email', phone: 'phone number', pickup_date: 'pickup date', pickup_time: 'pickup time' };
  if (form) form.addEventListener('submit', function (e) {
    e.preventDefault();
    var errors = [];
    ['name', 'email', 'phone', 'pickup_date', 'pickup_time'].forEach(function (n) {
      var f = form.elements[n];
      var empty = !f.value;
      var badEmail = n === 'email' && !empty && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(f.value);
      var bad = empty || badEmail;
      var msg = '';
      if (bad) msg = 'Error: ' + (badEmail ? 'enter an email address like name@example.com.' : 'enter your ' + labels[n] + '.');
      if (n === 'pickup_time' && bad) msg = 'Error: choose a pickup time.';
      var err = document.getElementById(n + '-error');
      if (err) err.textContent = msg;
      f.classList.toggle('invalid', bad);
      if (bad) { f.setAttribute('aria-invalid', 'true'); errors.push({ field: f, msg: msg }); }
      else f.removeAttribute('aria-invalid');
    });
    var summaryEl = document.getElementById('error-summary');
    var success = document.getElementById('order-success');
    if (!errors.length) {
      if (summaryEl) { summaryEl.hidden = true; summaryEl.innerHTML = ''; }
      success.classList.add('show');
      announce('Thanks, your order has been placed.');
      localStorage.removeItem('hp_cart'); renderCount();
    } else {
      success.classList.remove('show');
      if (summaryEl) {
        summaryEl.innerHTML = '<strong>There ' + (errors.length === 1 ? 'is 1 problem' : 'are ' + errors.length + ' problems') + ' with your order:</strong><ul>' +
          errors.map(function (x) { return '<li><a href="#' + x.field.id + '">' + x.msg.replace('Error: ', '') + '</a></li>'; }).join('') + '</ul>';
        summaryEl.hidden = false;
        summaryEl.setAttribute('role', 'alert');
      }
      errors[0].field.focus();
    }
  });

  // ---- newsletter ----
  var nl = document.querySelector('.newsletter');
  if (nl) nl.addEventListener('submit', function (e) { e.preventDefault(); nl.querySelector('input').value = ''; nl.querySelector('.nl-msg').textContent = 'Subscribed!'; });
})();
