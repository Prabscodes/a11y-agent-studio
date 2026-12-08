// Harbor & Pine Bakery — site behaviour (accessibility-reviewed version)
(function () {
  function announce(id, msg) {
    var el = document.getElementById(id); if (!el) return;
    el.textContent = '';
    setTimeout(function () { el.textContent = msg; }, 50);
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
  if (burger && nav) {
    burger.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('open')) {
        nav.classList.remove('open'); burger.setAttribute('aria-expanded', 'false'); burger.focus();
      }
    });
  }

  // ---- hero carousel ----
  var slides = document.querySelectorAll('.carousel .slide');
  if (slides.length) {
    var i = 0, timer = null;
    var carousel = document.querySelector('.carousel');
    var slideBox = document.querySelector('.carousel .slides');
    var pauseBtn = document.querySelector('.carousel-pause');
    var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var userPaused = reduceMotion;
    function sync() {
      slides.forEach(function (s, k) {
        var on = k === i;
        s.classList.toggle('active', on);
        if (on) s.removeAttribute('aria-hidden'); else s.setAttribute('aria-hidden', 'true');
      });
    }
    function show(n) { i = (n + slides.length) % slides.length; sync(); }
    function start() { if (!timer && !userPaused) { timer = setInterval(function () { show(i + 1); }, 6000); if (slideBox) slideBox.setAttribute('aria-live', 'off'); } }
    function stop() { if (timer) { clearInterval(timer); timer = null; } if (slideBox) slideBox.setAttribute('aria-live', 'polite'); }
    function updatePauseBtn() {
      if (!pauseBtn) return;
      pauseBtn.textContent = userPaused ? 'Play slideshow' : 'Pause slideshow';
      pauseBtn.setAttribute('aria-pressed', userPaused ? 'true' : 'false');
    }
    sync(); updatePauseBtn(); start();
    var next = document.querySelector('.carousel .next'), prev = document.querySelector('.carousel .prev');
    if (next) next.addEventListener('click', function () { show(i + 1); });
    if (prev) prev.addEventListener('click', function () { show(i - 1); });
    if (pauseBtn) pauseBtn.addEventListener('click', function () { userPaused = !userPaused; updatePauseBtn(); if (userPaused) stop(); else start(); });
    // stop rotation while the user is hovering or keyboard-focused inside the carousel
    if (carousel) {
      carousel.addEventListener('mouseenter', stop);
      carousel.addEventListener('mouseleave', start);
      carousel.addEventListener('focusin', stop);
      carousel.addEventListener('focusout', function (e) { if (!carousel.contains(e.relatedTarget)) start(); });
    }
  }

  // ---- menu filters + search ----
  var products = document.querySelectorAll('.product');
  function reportCount() {
    if (!products.length) return;
    var n = 0; products.forEach(function (p) { if (p.style.display !== 'none') n++; });
    announce('results-count', n === 0 ? 'No items match.' : (n === 1 ? '1 item shown.' : n + ' items shown.'));
  }
  document.querySelectorAll('.filters .tab').forEach(function (tab) {
    tab.addEventListener('click', function () {
      document.querySelectorAll('.filters .tab').forEach(function (t) { t.classList.remove('active'); t.setAttribute('aria-pressed', 'false'); });
      tab.classList.add('active'); tab.setAttribute('aria-pressed', 'true');
      var f = tab.getAttribute('data-filter');
      products.forEach(function (p) {
        p.style.display = (f === 'all' || p.getAttribute('data-category') === f) ? '' : 'none';
      });
      reportCount();
    });
  });

  var search = document.querySelector('.search');
  if (search) search.addEventListener('input', function () {
    var q = search.value.toLowerCase();
    products.forEach(function (p) {
      p.style.display = p.textContent.toLowerCase().indexOf(q) > -1 ? '' : 'none';
    });
    reportCount();
  });

  // ---- add to order ----
  document.querySelectorAll('.add-btn').forEach(function (b) {
    b.addEventListener('click', function () {
      var name = b.getAttribute('data-name');
      window.hpAddToCart(name, Number(b.getAttribute('data-price')));
      var n = getCart().length;
      announce('cart-status', name + ' added. Your order has ' + n + (n === 1 ? ' item.' : ' items.'));
      b.textContent = 'Added!';
      setTimeout(function () { b.textContent = 'Add to order'; }, 1200);
    });
  });

  // ---- allergen modal (dialog) ----
  var backdrop = document.getElementById('allergen-modal');
  var lastTrigger = null;
  function focusables() {
    return Array.prototype.filter.call(backdrop.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'), function (el) { return !el.disabled; });
  }
  function closeModal() {
    if (!backdrop.classList.contains('show')) return;
    backdrop.classList.remove('show');
    if (lastTrigger) lastTrigger.focus();
  }
  if (backdrop) {
    document.querySelectorAll('.allergen-link').forEach(function (l) {
      l.addEventListener('click', function () {
        lastTrigger = l;
        document.getElementById('allergen-text').textContent = l.getAttribute('data-allergens');
        document.getElementById('allergen-title').textContent = l.getAttribute('data-name') + ' — allergens';
        backdrop.classList.add('show');
        var c = backdrop.querySelector('.close'); if (c) c.focus();
      });
    });
    var close = backdrop.querySelector('.close');
    if (close) close.addEventListener('click', closeModal);
    backdrop.addEventListener('click', function (e) { if (e.target === backdrop) closeModal(); });
    backdrop.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { e.preventDefault(); closeModal(); return; }
      if (e.key === 'Tab') {
        var f = focusables(); if (!f.length) return;
        var first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
  }

  // ---- order summary ----
  var summary = document.getElementById('order-summary');
  if (summary) {
    var c = getCart();
    summary.innerHTML = '';
    if (!c.length) { var li0 = document.createElement('li'); li0.textContent = 'Your order is empty.'; summary.appendChild(li0); }
    c.forEach(function (x) { var li = document.createElement('li'); li.textContent = x.name + ' — $' + Number(x.price).toFixed(2); summary.appendChild(li); });
  }

  // ---- order form ----
  var form = document.getElementById('order-form');
  if (form) form.addEventListener('submit', function (e) {
    e.preventDefault();
    var labels = { name: 'full name', email: 'email address', phone: 'phone number', pickup_date: 'pickup date', pickup_time: 'pickup time' };
    var errors = [];
    ['name', 'email', 'phone', 'pickup_date', 'pickup_time'].forEach(function (n) {
      var f = form.elements[n];
      var msg = '';
      if (!f.value) msg = (n === 'pickup_time' || n === 'pickup_date' ? 'Please choose a ' : 'Please enter your ') + labels[n] + '.';
      else if (n === 'email' && f.value.indexOf('@') < 1) msg = 'Please enter an email address with an @, like name@example.com.';
      var bad = !!msg;
      f.classList.toggle('invalid', bad);
      if (bad) f.setAttribute('aria-invalid', 'true'); else f.removeAttribute('aria-invalid');
      var errEl = document.getElementById(n + '-error');
      if (errEl) errEl.textContent = msg;
      if (bad) errors.push({ id: f.id, msg: msg });
    });
    var box = document.getElementById('error-summary');
    var ok = !errors.length;
    if (box) {
      if (ok) { box.hidden = true; box.innerHTML = ''; }
      else {
        box.innerHTML = '';
        var h = document.createElement('p'); h.className = 'error-title';
        h.textContent = errors.length === 1 ? 'There is 1 problem with your order:' : 'There are ' + errors.length + ' problems with your order:';
        var ul = document.createElement('ul');
        errors.forEach(function (er) {
          var li = document.createElement('li'); var a = document.createElement('a');
          a.href = '#' + er.id; a.textContent = er.msg;
          a.addEventListener('click', function (ev) { ev.preventDefault(); document.getElementById(er.id).focus(); });
          li.appendChild(a); ul.appendChild(li);
        });
        box.appendChild(h); box.appendChild(ul); box.hidden = false; box.focus();
      }
    }
    if (ok) {
      var s = document.getElementById('order-success');
      s.classList.add('show'); s.focus();
      localStorage.removeItem('hp_cart'); renderCount();
    }
  });

  // ---- newsletter ----
  var nl = document.querySelector('.newsletter');
  if (nl) nl.addEventListener('submit', function (e) {
    e.preventDefault();
    var input = nl.querySelector('input');
    var msg = nl.querySelector('.nl-msg');
    if (!input.value || input.value.indexOf('@') < 1) {
      input.setAttribute('aria-invalid', 'true');
      msg.textContent = 'Please enter a valid email address.';
      input.focus();
      return;
    }
    input.removeAttribute('aria-invalid');
    input.value = '';
    msg.textContent = 'Subscribed!';
  });
})();
