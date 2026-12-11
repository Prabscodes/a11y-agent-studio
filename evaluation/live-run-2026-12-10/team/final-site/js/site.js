// Harbor & Pine Bakery — site behaviour
(function () {
  // ---- cart (stored in localStorage) ----
  function getCart() { try { return JSON.parse(localStorage.getItem('hp_cart') || '[]'); } catch (e) { return []; } }
  function saveCart(c) { localStorage.setItem('hp_cart', JSON.stringify(c)); renderCount(); }
  function renderCount() { var el = document.getElementById('cart-count'); if (el) el.textContent = getCart().length; }
  window.hpAddToCart = function (name, price) { var c = getCart(); c.push({ name: name, price: price }); saveCart(c); };
  renderCount();

  // ---- mobile nav ----
  var burger = document.querySelector('.burger');
  if (burger) burger.addEventListener('click', function () {
    var open = document.querySelector('.nav').classList.toggle('open');
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
  });

  // ---- hero carousel ----
  var slides = document.querySelectorAll('.carousel .slide');
  if (slides.length) {
    var i = 0;
    function show(n) { slides[i].classList.remove('active'); i = (n + slides.length) % slides.length; slides[i].classList.add('active'); }
    var carousel = document.querySelector('.carousel');
    var pauseBtn = document.querySelector('.carousel-pause');
    // Rotation runs only while the user has not paused it, focus is outside the carousel,
    // and the user has not asked for reduced motion.
    var userPaused = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var focusInside = false, timer = null;
    function sync() {
      var run = !userPaused && !focusInside;
      if (run && !timer) timer = setInterval(function () { show(i + 1); }, 4000);
      if (!run && timer) { clearInterval(timer); timer = null; }
      if (pauseBtn) pauseBtn.textContent = userPaused ? 'Play slideshow' : 'Pause slideshow';
    }
    if (pauseBtn) pauseBtn.addEventListener('click', function () { userPaused = !userPaused; sync(); });
    carousel.addEventListener('focusin', function () { focusInside = true; sync(); });
    carousel.addEventListener('focusout', function (e) { if (!carousel.contains(e.relatedTarget)) { focusInside = false; sync(); } });
    sync();
    var next = document.querySelector('.carousel .next'), prev = document.querySelector('.carousel .prev');
    if (next) next.addEventListener('click', function () { show(i + 1); });
    if (prev) prev.addEventListener('click', function () { show(i - 1); });
  }

  // ---- menu filters ----
  document.querySelectorAll('.filters .tab').forEach(function (tab) {
    tab.addEventListener('click', function () {
      document.querySelectorAll('.filters .tab').forEach(function (t) { t.classList.remove('active'); t.setAttribute('aria-pressed', 'false'); });
      tab.classList.add('active');
      tab.setAttribute('aria-pressed', 'true');
      var f = tab.getAttribute('data-filter');
      document.querySelectorAll('.product').forEach(function (p) {
        p.style.display = (f === 'all' || p.getAttribute('data-category') === f) ? '' : 'none';
      });
    });
  });

  // ---- menu search ----
  var search = document.querySelector('.search');
  if (search) search.addEventListener('input', function () {
    var q = search.value.toLowerCase();
    document.querySelectorAll('.product').forEach(function (p) {
      p.style.display = p.textContent.toLowerCase().indexOf(q) > -1 ? '' : 'none';
    });
  });

  // ---- add to order ----
  document.querySelectorAll('.add-btn').forEach(function (b) {
    b.addEventListener('click', function () {
      var name = b.getAttribute('data-name');
      window.hpAddToCart(name, Number(b.getAttribute('data-price')));
      // Change only the visible label so the hidden product name stays in the button's name.
      var label = b.firstChild;
      label.nodeValue = 'Added!';
      setTimeout(function () { label.nodeValue = 'Add to order'; }, 1200);
      var status = document.getElementById('cart-status');
      var n = getCart().length;
      if (status) status.textContent = name + ' added. Your order has ' + n + (n === 1 ? ' item.' : ' items.');
    });
  });

  // ---- allergen modal ----
  var backdrop = document.getElementById('allergen-modal');
  var close = document.querySelector('.modal .close');
  var opener = null;
  function closeModal() {
    backdrop.classList.remove('show');
    if (opener) { opener.focus(); opener = null; }
  }
  document.querySelectorAll('.allergen-link').forEach(function (l) {
    l.addEventListener('click', function () {
      document.getElementById('allergen-text').textContent = l.getAttribute('data-allergens');
      document.getElementById('allergen-title').textContent = l.getAttribute('data-name') + ' — allergens';
      backdrop.classList.add('show');
      opener = l;
      close.focus();
    });
  });
  if (close) close.addEventListener('click', closeModal);
  if (backdrop) backdrop.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { e.preventDefault(); closeModal(); return; }
    if (e.key === 'Tab') {
      // Keep focus inside the popup while it is open.
      var items = backdrop.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])');
      var first = items[0], last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });

  // ---- order summary ----
  var summary = document.getElementById('order-summary');
  if (summary) {
    var c = getCart();
    summary.innerHTML = c.length ? c.map(function (x) { return '<li>' + x.name + ' — $' + x.price.toFixed(2) + '</li>'; }).join('') : '<li>Your order is empty.</li>';
  }

  // ---- order form ----
  var form = document.getElementById('order-form');
  if (form) form.addEventListener('submit', function (e) {
    e.preventDefault();
    var ok = true, firstBad = null;
    var labels = { name: 'your full name', email: 'your email address', phone: 'your phone number', pickup_date: 'a pickup date', pickup_time: 'a pickup time' };
    ['name', 'email', 'phone', 'pickup_date', 'pickup_time'].forEach(function (n) {
      var f = form.elements[n];
      var msg = '';
      if (!f.value) msg = (n === 'pickup_date' || n === 'pickup_time' ? 'Please choose ' : 'Please enter ') + labels[n] + '.';
      else if (n === 'email' && (f.validity.typeMismatch || f.value.indexOf('@') < 1)) msg = 'Please enter a valid email address, like name@example.com.';
      var err = document.getElementById(n + '-error');
      err.textContent = msg;
      f.classList.toggle('invalid', !!msg);
      if (msg) {
        f.setAttribute('aria-invalid', 'true');
        f.setAttribute('aria-describedby', err.id);
        ok = false;
        if (!firstBad) firstBad = f;
      } else {
        f.removeAttribute('aria-invalid');
        f.removeAttribute('aria-describedby');
      }
    });
    if (firstBad) firstBad.focus();
    if (ok) {
      document.getElementById('order-success').classList.add('show');
      localStorage.removeItem('hp_cart'); renderCount();
    }
  });

  // ---- map frame focus ring ----
  // Focus inside an iframe cannot be styled from CSS, so mark the frame while it holds focus.
  var frame = document.querySelector('.site-footer iframe');
  if (frame) {
    window.addEventListener('blur', function () { frame.classList.toggle('has-focus', document.activeElement === frame); });
    window.addEventListener('focus', function () { frame.classList.remove('has-focus'); });
  }

  // ---- newsletter ----
  var nl = document.querySelector('.newsletter');
  if (nl) nl.addEventListener('submit', function (e) { e.preventDefault(); nl.querySelector('input').value = ''; nl.querySelector('.nl-msg').textContent = 'Subscribed!'; });
})();
