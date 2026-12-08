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
  if (burger) burger.addEventListener('click', function () { var open = document.querySelector('.nav').classList.toggle('open'); burger.setAttribute('aria-expanded', open ? 'true' : 'false'); });

  // ---- hero carousel ----
  var slides = document.querySelectorAll('.carousel .slide');
  if (slides.length) {
    var i = 0;
    function show(n) { slides[i].classList.remove('active'); i = (n + slides.length) % slides.length; slides[i].classList.add('active'); }
    var timer = setInterval(function () { show(i + 1); }, 4000);
    var pauseBtn = document.querySelector('.carousel .pause');
    if (pauseBtn) pauseBtn.addEventListener('click', function () { if (timer) { clearInterval(timer); timer = null; pauseBtn.setAttribute('aria-label', 'Play slideshow'); pauseBtn.textContent = '▶'; } else { timer = setInterval(function () { show(i + 1); }, 4000); pauseBtn.setAttribute('aria-label', 'Pause slideshow'); pauseBtn.textContent = '❚❚'; } });
    var next = document.querySelector('.carousel .next'), prev = document.querySelector('.carousel .prev');
    if (next) next.addEventListener('click', function () { show(i + 1); });
    if (prev) prev.addEventListener('click', function () { show(i - 1); });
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
      window.hpAddToCart(b.getAttribute('data-name'), Number(b.getAttribute('data-price')));
      b.textContent = 'Added!';
      setTimeout(function () { b.textContent = 'Add to order'; }, 1200);
    });
  });

  // ---- allergen modal ----
  var backdrop = document.getElementById('allergen-modal');
  document.querySelectorAll('.allergen-link').forEach(function (l) {
    l.addEventListener('click', function () {
      document.getElementById('allergen-text').textContent = l.getAttribute('data-allergens');
      document.getElementById('allergen-title').textContent = l.getAttribute('data-name') + ' — allergens';
      lastTrigger = l; backdrop.classList.add('show'); close.focus();
    });
  });
  var lastTrigger = null;
  var close = document.querySelector('.modal .close');
  function closeModal() { backdrop.classList.remove('show'); if (lastTrigger) lastTrigger.focus(); }
  if (close) close.addEventListener('click', closeModal);
  if (backdrop) backdrop.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeModal(); if (e.key === 'Tab') { e.preventDefault(); close.focus(); } });

  // ---- pickup time dropdown ----
  var dd = document.querySelector('.dropdown');
  if (dd) {
    dd.querySelector('.selected').addEventListener('click', function () { dd.classList.toggle('open'); });
    dd.querySelectorAll('.option').forEach(function (o) {
      o.addEventListener('click', function () {
        dd.querySelector('.selected').textContent = o.textContent;
        document.getElementById('pickup_time').value = o.textContent;
        dd.classList.remove('open');
      });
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
  if (form) form.addEventListener('submit', function (e) {
    e.preventDefault();
    var ok = true;
    ['name', 'email', 'phone', 'pickup_date', 'pickup_time'].forEach(function (n) {
      var f = form.elements[n];
      var bad = !f.value || (n === 'email' && f.value.indexOf('@') < 1);
      f.classList.toggle('invalid', bad); f.setAttribute('aria-invalid', bad ? 'true' : 'false');
      var err = document.getElementById(n + '-error'); if (err) err.textContent = bad ? (n === 'email' && f.value ? 'Enter a valid email address, like name@example.com.' : 'This field is required.') : '';
      if (bad) ok = false;
    });
    if (ok) {
      document.getElementById('order-success').classList.add('show');
      localStorage.removeItem('hp_cart'); renderCount();
    }
  });

  // ---- newsletter ----
  var nl = document.querySelector('.newsletter');
  if (nl) nl.addEventListener('submit', function (e) { e.preventDefault(); nl.querySelector('input').value = ''; nl.querySelector('.nl-msg').textContent = 'Subscribed!'; });
})();
