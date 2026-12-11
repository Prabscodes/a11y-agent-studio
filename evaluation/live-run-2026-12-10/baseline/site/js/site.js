// Harbor & Pine Bakery — site behaviour
(function () {
  // ---- cart (stored in localStorage) ----
  function getCart() { try { return JSON.parse(localStorage.getItem('hp_cart') || '[]'); } catch (e) { return []; } }
  function saveCart(c) { localStorage.setItem('hp_cart', JSON.stringify(c)); renderCount(); }
  function renderCount() { var el = document.getElementById('cart-count'); if (el) el.textContent = getCart().length; }
  window.hpAddToCart = function (name, price) { var c = getCart(); c.push({ name: name, price: price }); saveCart(c); };
  renderCount();

  // Screen-reader announcement helper: writes into a role="status" element.
  function announce(id, msg) {
    var el = document.getElementById(id);
    if (!el) return;
    el.textContent = '';
    setTimeout(function () { el.textContent = msg; }, 50);
  }

  // ---- mobile nav ----
  var burger = document.querySelector('.burger');
  if (burger) burger.addEventListener('click', function () {
    var open = document.querySelector('.nav').classList.toggle('open');
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
  });

  // ---- hero carousel ----
  var slides = document.querySelectorAll('.carousel .slide');
  if (slides.length) {
    var carousel = document.querySelector('.carousel');
    var slideBox = carousel.querySelector('.slides');
    var pauseBtn = carousel.querySelector('.pause');
    var i = 0, timer = null, userPaused = false;
    function show(n) { slides[i].classList.remove('active'); i = (n + slides.length) % slides.length; slides[i].classList.add('active'); }
    function start() { if (!timer && !userPaused) { timer = setInterval(function () { show(i + 1); }, 4000); slideBox.setAttribute('aria-live', 'off'); } }
    function stop() { clearInterval(timer); timer = null; slideBox.setAttribute('aria-live', 'polite'); }
    function setPaused(p) {
      userPaused = p;
      pauseBtn.setAttribute('aria-pressed', p ? 'true' : 'false');
      pauseBtn.textContent = p ? 'Play slideshow' : 'Pause slideshow';
      if (p) stop(); else start();
    }
    // Respect the visitor's "reduce motion" setting: no auto-advance.
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) setPaused(true); else start();
    pauseBtn.addEventListener('click', function () { setPaused(!userPaused); });
    // Hold still while someone is hovering over or tabbing through the slideshow.
    carousel.addEventListener('mouseenter', stop);
    carousel.addEventListener('mouseleave', start);
    carousel.addEventListener('focusin', stop);
    carousel.addEventListener('focusout', function (e) { if (!carousel.contains(e.relatedTarget)) start(); });
    var next = carousel.querySelector('.next'), prev = carousel.querySelector('.prev');
    if (next) next.addEventListener('click', function () { show(i + 1); });
    if (prev) prev.addEventListener('click', function () { show(i - 1); });
  }

  // ---- menu: filters + search ----
  function reportVisible() {
    var all = document.querySelectorAll('.product');
    var shown = Array.prototype.filter.call(all, function (p) { return p.style.display !== 'none'; }).length;
    announce('menu-status', 'Showing ' + shown + ' of ' + all.length + ' items.');
  }
  document.querySelectorAll('.filters .tab').forEach(function (tab) {
    tab.addEventListener('click', function () {
      document.querySelectorAll('.filters .tab').forEach(function (t) { t.classList.remove('active'); t.setAttribute('aria-pressed', 'false'); });
      tab.classList.add('active');
      tab.setAttribute('aria-pressed', 'true');
      var f = tab.getAttribute('data-filter');
      document.querySelectorAll('.product').forEach(function (p) {
        p.style.display = (f === 'all' || p.getAttribute('data-category') === f) ? '' : 'none';
      });
      reportVisible();
    });
  });

  var search = document.querySelector('.search');
  if (search) search.addEventListener('input', function () {
    var q = search.value.toLowerCase();
    document.querySelectorAll('.product').forEach(function (p) {
      p.style.display = p.textContent.toLowerCase().indexOf(q) > -1 ? '' : 'none';
    });
    reportVisible();
  });

  // ---- add to order ----
  document.querySelectorAll('.add-btn').forEach(function (b) {
    var label = b.querySelector('.add-label') || b;
    b.addEventListener('click', function () {
      window.hpAddToCart(b.getAttribute('data-name'), Number(b.getAttribute('data-price')));
      var n = getCart().length;
      announce('cart-status', b.getAttribute('data-name') + ' added. ' + n + (n === 1 ? ' item' : ' items') + ' in your order.');
      label.textContent = 'Added!';
      setTimeout(function () { label.textContent = 'Add to order'; }, 1200);
    });
  });

  // ---- allergen popup (dialog) ----
  var backdrop = document.getElementById('allergen-modal');
  var lastTrigger = null;
  function closeModal() {
    backdrop.classList.remove('show');
    if (lastTrigger) lastTrigger.focus();
  }
  document.querySelectorAll('.allergen-link').forEach(function (l) {
    l.addEventListener('click', function () {
      lastTrigger = l;
      document.getElementById('allergen-text').textContent = l.getAttribute('data-allergens');
      document.getElementById('allergen-title').textContent = l.getAttribute('data-name') + ' — allergens';
      backdrop.classList.add('show');
      backdrop.querySelector('.close').focus();
    });
  });
  if (backdrop) {
    backdrop.querySelector('.close').addEventListener('click', closeModal);
    backdrop.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { closeModal(); return; }
      if (e.key === 'Tab') {
        // Keep keyboard focus inside the popup while it is open.
        var f = backdrop.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])');
        var first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
    backdrop.addEventListener('click', function (e) { if (e.target === backdrop) closeModal(); });
  }

  // ---- order summary ----
  var summary = document.getElementById('order-summary');
  if (summary) {
    var c = getCart();
    summary.innerHTML = c.length ? c.map(function (x) { return '<li>' + x.name + ' — $' + x.price.toFixed(2) + '</li>'; }).join('') : '<li>Your order is empty.</li>';
  }

  // ---- order form ----
  var form = document.getElementById('order-form');
  var messages = {
    name: 'Please enter your full name.',
    email: 'Please enter an email address, like name@example.com.',
    phone: 'Please enter a phone number.',
    pickup_date: 'Please choose a pickup date.',
    pickup_time: 'Please choose a pickup time.'
  };
  if (form) form.addEventListener('submit', function (e) {
    e.preventDefault();
    var firstBad = null;
    ['name', 'email', 'phone', 'pickup_date', 'pickup_time'].forEach(function (n) {
      var f = form.elements[n];
      var bad = !f.value || (n === 'email' && f.value.indexOf('@') < 1);
      f.classList.toggle('invalid', bad);
      f.setAttribute('aria-invalid', bad ? 'true' : 'false');
      var err = document.getElementById(n + '-error');
      if (err) err.textContent = bad ? messages[n] : '';
      if (bad && !firstBad) firstBad = f;
    });
    if (firstBad) { firstBad.focus(); return; }
    var ok = document.getElementById('order-success');
    ok.classList.add('show');
    ok.focus();
    localStorage.removeItem('hp_cart'); renderCount();
  });

  // ---- newsletter ----
  var nl = document.querySelector('.newsletter');
  if (nl) nl.addEventListener('submit', function (e) { e.preventDefault(); nl.querySelector('input').value = ''; nl.querySelector('.nl-msg').textContent = 'Subscribed!'; });
})();
