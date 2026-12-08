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
  if (burger) {
    burger.addEventListener('click', function () {
      var open = document.querySelector('.nav').classList.toggle('open');
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    document.addEventListener('keydown', function (e) {
      var nav = document.querySelector('.nav');
      if (e.key === 'Escape' && nav.classList.contains('open')) {
        nav.classList.remove('open'); burger.setAttribute('aria-expanded', 'false'); burger.focus();
      }
    });
  }

  // ---- polite announcements for screen readers ----
  var live = document.createElement('div');
  live.className = 'sr-only'; live.setAttribute('role', 'status'); live.setAttribute('aria-live', 'polite');
  document.body.appendChild(live);
  function announce(msg) { live.textContent = ''; setTimeout(function () { live.textContent = msg; }, 50); }

  // ---- hero carousel ----
  var slides = document.querySelectorAll('.carousel .slide');
  if (slides.length) {
    var i = 0;
    var cstatus = document.getElementById('carousel-status');
    slides.forEach(function (sl, k) { sl.setAttribute('aria-hidden', k === 0 ? 'false' : 'true'); });
    function show(n, user) {
      slides[i].classList.remove('active'); slides[i].setAttribute('aria-hidden', 'true');
      i = (n + slides.length) % slides.length;
      slides[i].classList.add('active'); slides[i].setAttribute('aria-hidden', 'false');
      if (user && cstatus) cstatus.textContent = 'Slide ' + (i + 1) + ' of ' + slides.length + ': ' + slides[i].querySelector('.caption').textContent;
    }
    var paused = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var timer = setInterval(function () { if (!paused) show(i + 1); }, 4000);
    var pauseBtn = document.querySelector('.carousel-pause');
    function syncPause() {
      if (!pauseBtn) return;
      pauseBtn.setAttribute('aria-pressed', paused ? 'true' : 'false');
      pauseBtn.textContent = paused ? 'Play slideshow' : 'Pause slideshow';
    }
    syncPause();
    if (pauseBtn) pauseBtn.addEventListener('click', function () { paused = !paused; syncPause(); });
    var carouselEl = document.querySelector('.carousel');
    carouselEl.addEventListener('focusin', function () { if (!paused) { paused = true; syncPause(); } });
    var next = document.querySelector('.carousel .next'), prev = document.querySelector('.carousel .prev');
    if (next) next.addEventListener('click', function () { show(i + 1, true); });
    if (prev) prev.addEventListener('click', function () { show(i - 1, true); });
  }

  function countShown() {
    var n = 0; document.querySelectorAll('.product').forEach(function (p) { if (p.style.display !== 'none') n++; }); return n;
  }
  // ---- menu filters ----
  document.querySelectorAll('.filters .tab').forEach(function (tab) {
    tab.addEventListener('click', function () {
      document.querySelectorAll('.filters .tab').forEach(function (t) { t.classList.remove('active'); t.setAttribute('aria-pressed', 'false'); });
      tab.classList.add('active'); tab.setAttribute('aria-pressed', 'true');
      var f = tab.getAttribute('data-filter');
      document.querySelectorAll('.product').forEach(function (p) {
        p.style.display = (f === 'all' || p.getAttribute('data-category') === f) ? '' : 'none';
      });
      announce(countShown() + ' items shown');
    });
  });

  // ---- menu search ----
  var search = document.querySelector('.search');
  if (search) search.addEventListener('input', function () {
    var q = search.value.toLowerCase();
    document.querySelectorAll('.product').forEach(function (p) {
      p.style.display = p.textContent.toLowerCase().indexOf(q) > -1 ? '' : 'none';
    });
    var st = document.getElementById('search-status');
    if (st) st.textContent = countShown() + ' items shown';
  });

  // ---- add to order ----
  document.querySelectorAll('.add-btn').forEach(function (b) {
    b.addEventListener('click', function () {
      window.hpAddToCart(b.getAttribute('data-name'), Number(b.getAttribute('data-price')));
      b.textContent = 'Added!';
      announce(b.getAttribute('data-name') + ' added to your order. ' + getCart().length + ' items in order.');
      setTimeout(function () { b.textContent = 'Add to order'; }, 1200);
    });
  });

  // ---- allergen modal ----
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
      document.getElementById('allergen-title').focus();
    });
  });
  var close = document.querySelector('.modal .close');
  if (close) close.addEventListener('click', closeModal);
  if (backdrop) {
    backdrop.addEventListener('click', function (e) { if (e.target === backdrop) closeModal(); });
    backdrop.addEventListener('keydown', function (e) {
      if (!backdrop.classList.contains('show')) return;
      if (e.key === 'Escape') { e.preventDefault(); closeModal(); }
      else if (e.key === 'Tab') {
        // only the close button is focusable inside: keep focus within the dialog
        e.preventDefault();
        if (close) close.focus();
      }
    });
  }

  // ---- order summary ----
  var summary = document.getElementById('order-summary');
  if (summary) {
    var c = getCart();
    summary.innerHTML = c.length ? c.map(function (x) { return '<li>' + x.name + ' — $' + x.price.toFixed(2) + '</li>'; }).join('') : '<li>Your order is empty.</li>';
  }

  // ---- order form ----
  var form = document.getElementById('order-form');
  var labels = { name: 'Full name', email: 'Email', phone: 'Phone', pickup_date: 'Pickup date', pickup_time: 'Pickup time' };
  if (form) form.addEventListener('submit', function (e) {
    e.preventDefault();
    var errors = [], firstBad = null;
    document.getElementById('order-success').classList.remove('show');
    ['name', 'email', 'phone', 'pickup_date', 'pickup_time'].forEach(function (n) {
      var f = form.elements[n];
      var msg = '';
      if (!f.value.trim()) msg = labels[n] + ' is required.';
      else if (n === 'email' && f.value.indexOf('@') < 1) msg = 'Enter a valid email address, like name@example.com.';
      var errId = n + '-error';
      var old = document.getElementById(errId); if (old) old.remove();
      f.classList.toggle('invalid', !!msg);
      if (msg) {
        f.setAttribute('aria-invalid', 'true');
        f.setAttribute('aria-describedby', errId);
        var p = document.createElement('p'); p.className = 'field-error'; p.id = errId; p.textContent = msg;
        f.parentNode.appendChild(p);
        errors.push(msg); if (!firstBad) firstBad = f;
      } else { f.removeAttribute('aria-invalid'); f.removeAttribute('aria-describedby'); }
    });
    var box = document.getElementById('form-errors');
    if (errors.length) {
      box.textContent = 'Please fix ' + errors.length + (errors.length === 1 ? ' problem' : ' problems') + ' before placing your order: ' + errors.join(' ');
      firstBad.focus();
    } else {
      box.textContent = '';
      document.getElementById('order-success').classList.add('show');
      localStorage.removeItem('hp_cart'); renderCount();
    }
  });

  // ---- newsletter ----
  var nl = document.querySelector('.newsletter');
  if (nl) nl.addEventListener('submit', function (e) { e.preventDefault(); nl.querySelector('input').value = ''; nl.querySelector('.nl-msg').textContent = 'Subscribed!'; });
})();
