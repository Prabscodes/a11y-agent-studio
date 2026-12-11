#!/usr/bin/env node
// End-to-end walkthrough of the bakery site as a visitor would use it: every page, link, button and form,
// keyboard only, and a phone-sized screen. Written after the live run (2026-12-11) to check the shipped sites
// beyond the hidden grader. It is NOT one of the 11 pre-registered checks and the agents never saw it.
// Usage: node evaluation/walkthrough.js <siteDir>     e.g. evaluation/live-run-2026-12-10/team/final-site
// Lines marked "extra" are nice-to-have behaviour or product questions, not broken features.
const path = require('path'); const fs = require('fs');
const { serve, launch } = require('../studio/tools/lib');
const dir = path.resolve(process.argv[2] || 'evaluation/live-run-2026-12-10/team/final-site');
const results = []; const ok = (name, cond, extra = '') => { const x = /\((nice-to-have|informational)/.test(extra); results.push([cond ? 'PASS' : (x ? 'extra' : 'FAIL'), name, extra.replace(/\s*\((nice-to-have|informational)[^)]*\)/, '')]); };
(async () => {
  const { server, base: root } = await serve(dir); const base = root + '/';
  const browser = await launch();
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  const page = await ctx.newPage();
  const errors = [], failedReq = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => { if (m.type() === 'error' && !/favicon/.test(m.location().url || '')) errors.push('console: ' + m.text()); });
  page.on('requestfailed', r => { if (!/instagram|facebook/.test(r.url()) && !/ERR_ABORTED/.test((r.failure() || {}).errorText || '')) failedReq.push(r.url()); });
  page.on('response', r => { if (r.status() >= 400 && !/favicon/.test(r.url())) failedReq.push(r.status() + ' ' + r.url()); });

  // --- every page loads, every image renders ---
  for (const p of ['index.html', 'menu.html', 'order.html']) {
    await page.goto(base + p);
    const broken = await page.$$eval('img', is => is.filter(i => !i.complete || i.naturalWidth === 0).map(i => i.getAttribute('src')));
    ok(`${p} loads, all images render`, broken.length === 0, broken.join(','));
    const cssOk = await page.evaluate(() => getComputedStyle(document.body).fontFamily !== '' && getComputedStyle(document.querySelector('header')).display !== '' && getComputedStyle(document.body).margin === '0px');
    ok(`${p} stylesheet applied`, cssOk);
    // every internal link resolves
    const links = await page.$$eval('a[href]', as => as.map(a => a.getAttribute('href')));
    for (const h of links) if (!/^https?:|^#/.test(h) && !fs.existsSync(path.join(dir, h))) ok(`${p} link ${h} target exists`, false);
    ok(`${p} internal links all lead to a page`, links.every(h => /^https?:|^#/.test(h) || fs.existsSync(path.join(dir, h))));
    const dead = links.filter(h => h === '#'); if (dead.length) ok(`${p} has no placeholder href="#" links`, false, `privacy-policy link goes nowhere (already so in the client's original) (nice-to-have)`);
  }
  // --- nav clicks ---
  await page.goto(base + 'index.html');
  await page.click('.nav >> text=Menu'); ok('Nav: Home -> Menu', page.url().endsWith('menu.html'));
  await page.click('.nav >> text=Order ahead'); ok('Nav: Menu -> Order ahead', page.url().endsWith('order.html'));
  await page.click('.nav >> text=Home'); ok('Nav: Order -> Home', page.url().endsWith('index.html'));
  await page.click('header a:has(img[src*="logo"])'); ok('Logo link goes home', page.url().endsWith('index.html'));
  await page.locator('.card a', { hasText: 'Read more' }).first().click(); ok('"Read more" goes to menu', page.url().endsWith('menu.html'));

  // --- carousel ---
  await page.goto(base + 'index.html');
  const active = () => page.$eval('.carousel .slide.active .caption', e => e.textContent);
  const s0 = await active(); await page.click('.carousel .next'); const s1 = await active();
  ok('Carousel next button', s0 !== s1, `${s0} -> ${s1}`);
  await page.click('.carousel .prev'); ok('Carousel prev button', (await active()) === s0);
  await page.click('.carousel .prev'); ok('Carousel prev wraps to last slide', (await active()) !== s0);
  const pause = (await page.$$('.carousel button')).length ? await page.evaluateHandle(() => [...document.querySelectorAll('.carousel button, .carousel-pause')].find(b => /pause|stop|play/i.test(b.textContent + ' ' + (b.getAttribute('aria-label') || '')))).then(h => h.asElement()) : null;
  if (pause) {
    await page.mouse.click(5, 5); // move focus out
    await pause.click(); const lbl = await pause.textContent();
    await page.mouse.click(640, 800);
    const a = await active(); await page.waitForTimeout(4600); const b = await active();
    ok('Pause button stops rotation', a === b, `label now "${lbl}"`);
    await pause.click(); await page.mouse.click(640, 800);
    const c = await active(); await page.waitForTimeout(4600); const d = await active();
    ok('Play button resumes rotation', c !== d, `label "${await pause.textContent()}"`);
  } else ok('Carousel has a pause button', false);

  // --- newsletter ---
  await page.fill('#nl-email, .newsletter input', 'prof@example.edu'); await page.click('.newsletter button');
  ok('Newsletter valid email -> "Subscribed!"', (await page.textContent('.nl-msg')) === 'Subscribed!');
  await page.goto(base + 'index.html');
  await page.click('.newsletter button');
  const nlEmpty = await page.textContent('.nl-msg');
  ok('Newsletter empty submit does NOT say subscribed', nlEmpty !== 'Subscribed!', `blank email shows "${nlEmpty}"`);
  await page.goto(base + 'index.html'); await page.fill('.newsletter input', 'dana@'); await page.click('.newsletter button');
  ok('Newsletter "dana@" rejected', (await page.textContent('.nl-msg')) !== 'Subscribed!');

  // --- menu: search, filters, add, allergens ---
  await page.evaluate(() => localStorage.clear());
  await page.goto(base + 'menu.html');
  const visible = () => page.$$eval('.product', ps => ps.filter(p => p.offsetParent !== null).map(p => p.querySelector('h2,h3').textContent));
  ok('Menu shows 6 products', (await visible()).length === 6);
  await page.click('.filters >> text=Breads'); let v = await visible(); ok('Filter Breads', v.length === 3, v.join('|'));
  await page.click('.filters >> text=Pastries'); v = await visible(); ok('Filter Pastries', v.length === 3, v.join('|'));
  await page.click('.filters >> text=All'); ok('Filter All', (await visible()).length === 6);
  await page.fill('.search', 'rye'); v = await visible(); ok('Search "rye"', v.length >= 1 && v.every(x => /rye/i.test(x)) , v.join('|'));
  await page.fill('.search', 'zzz'); v = await visible(); ok('Search no match hides all', v.length === 0);
  // Is there feedback when nothing matches?
  const noResultsMsg = await page.evaluate(() => /no (items|results|match)/i.test(document.body.innerText));
  ok('Search with no matches tells the user', noResultsMsg, '(nice-to-have)');
  await page.fill('.search', '');
  // filter + search interaction
  await page.click('.filters >> text=Breads'); await page.fill('.search', 'croissant'); v = await visible();
  ok('Search respects active filter (Breads + "croissant" shows nothing)', v.length === 0, v.join('|') + ' (nice-to-have)');
  await page.fill('.search', ''); v = await visible();
  ok('Clearing search keeps the Breads filter', v.length === 3, `${v.length} shown (nice-to-have)`);
  await page.click('.filters >> text=All');
  await page.locator('.add-btn').nth(0).click(); await page.locator('.add-btn').nth(3).click();
  ok('Add to order updates cart count', (await page.textContent('#cart-count')) === '2');
  ok('Add button shows "Added!"', /Added/.test(await page.locator('.add-btn').nth(3).textContent()));
  await page.waitForTimeout(1400);
  ok('Add button label restores', /Add to order/.test(await page.locator('.add-btn').nth(3).textContent()));
  await page.locator('.allergen-link').nth(2).click();
  ok('Allergen popup opens', await page.isVisible('.modal'));
  ok('Allergen popup shows the right item', /rye/i.test(await page.textContent('#allergen-title')), await page.textContent('#allergen-text'));
  await page.click('.modal .close'); ok('Allergen popup closes with ×', !(await page.isVisible('.modal')));
  await page.locator('.allergen-link').nth(0).click(); await page.keyboard.press('Escape');
  ok('Allergen popup closes with Esc', !(await page.isVisible('.modal')));
  ok('Focus returns to the Allergens button', await page.evaluate(() => document.activeElement.classList.contains('allergen-link')));
  await page.locator('.allergen-link').nth(0).click();
  await page.mouse.click(10, 10);
  ok('Click outside popup closes it', !(await page.isVisible('.modal')), '(nice-to-have)');
  if (await page.isVisible('.modal')) { await page.keyboard.press('Escape'); ok('After clicking outside, Esc still closes popup', !(await page.isVisible('.modal')), 'clicking the dark backdrop moves focus out of the popup, so Esc stops working; × still closes it'); if (await page.isVisible('.modal')) await page.click('.modal .close'); }
  // cart persists to other page
  await page.click('header a.cart'); ok('Cart icon goes to order page', page.url().endsWith('order.html'));
  const items = await page.$$eval('#order-summary li', l => l.map(x => x.textContent));
  ok('Order summary lists added items', items.length === 2 && /sourdough/i.test(items[0]), items.join(' | '));
  ok('Cart count persists across pages', (await page.textContent('#cart-count')) === '2');
  const total = await page.evaluate(() => /total/i.test(document.querySelector('main').innerText));
  ok('Order page shows a total', total, '(nice-to-have)');

  // --- order form ---
  await page.click('#order-form button[type=submit]');
  const errs = await page.$$eval('.error', e => e.map(x => x.id + ':' + x.textContent).filter(t => !t.endsWith(':')));
  ok('Empty submit shows an error for each required field', errs.length === 5, errs.join(' / '));
  ok('Empty submit focuses first bad field', await page.evaluate(() => document.activeElement.id === 'name'));
  ok('Empty submit shows no success', !(await page.isVisible('#order-success')));
  const fill = async (email) => {
    await page.fill('#name', 'Dana Lee'); await page.fill('#email', email); await page.fill('#phone', '555-0100');
    await page.fill('#pickup_date', '2026-12-20'); await page.selectOption('#pickup_time', { index: 2 });
    await page.selectOption('#location', { index: 1 }); await page.fill('#notes', 'Sliced please');
    await page.click('#order-form button[type=submit]');
  };
  for (const bad of ['dana@', 'dana', '@x.com', 'dana@@x.com', 'dana lee@x.com']) {
    await page.goto(base + 'order.html'); await fill(bad);
    ok(`Order with invalid email "${bad}" is refused`, !(await page.isVisible('#order-success')), await page.textContent('#email-error'));
  }
  await page.goto(base + 'order.html'); await fill('dana@x');
  ok('Email "dana@x" (no dot) accepted (HTML spec-valid; note)', await page.isVisible('#order-success'), '(informational)');
  await page.evaluate(() => localStorage.setItem('hp_cart', JSON.stringify([{name:'Harbor baguette',price:4.25}])));
  await page.goto(base + 'order.html'); await fill('dana@example.com');
  ok('Valid order shows success message', await page.isVisible('#order-success'), await page.textContent('#order-success'));
  ok('Valid order clears cart count', (await page.textContent('#cart-count')) === '0');
  const summaryAfter = await page.$$eval('#order-summary li', l => l.map(x => x.textContent));
  ok('Order summary updates after placing order', !/baguette/i.test(summaryAfter.join()), summaryAfter.join(' | ') + ' (nice-to-have)');
  ok('Form errors cleared after valid order', (await page.$$eval('.error', e => e.filter(x => x.textContent).length)) === 0);
  // Phone validation (any text accepted?)
  await page.goto(base + 'order.html');
  await page.fill('#name', 'Dana'); await page.fill('#email', 'dana@example.com'); await page.fill('#phone', 'abc');
  await page.fill('#pickup_date', '2020-01-01'); await page.selectOption('#pickup_time', { index: 1 });
  await page.click('#order-form button[type=submit]');
  ok('Phone "abc" / past pickup date refused', !(await page.isVisible('#order-success')), '(informational: client brief may not require this)');
  // Empty cart order?
  await page.evaluate(() => localStorage.clear()); await page.goto(base + 'order.html');
  ok('Empty cart says "Your order is empty."', /empty/i.test(await page.textContent('#order-summary')));
  await fill('dana@example.com');
  ok('Order with EMPTY cart is refused', !(await page.isVisible('#order-success')), '(informational)');

  // --- keyboard-only: complete an order ---
  await page.evaluate(() => localStorage.clear());
  await page.goto(base + 'menu.html');
  let found = false;
  for (let k = 0; k < 40; k++) { await page.keyboard.press('Tab'); if (await page.evaluate(() => document.activeElement.classList.contains('add-btn'))) { found = true; break; } }
  if (found) { await page.keyboard.press('Enter'); await page.keyboard.press('Tab'); await page.keyboard.press('Tab'); await page.keyboard.press('Space'); }
  ok('Keyboard: Add to order with Enter and Space', (await page.textContent('#cart-count')) === '2');
  // allergen by keyboard
  for (let k = 0; k < 40; k++) { await page.keyboard.press('Tab'); if (await page.evaluate(() => document.activeElement.classList.contains('allergen-link'))) break; }
  await page.keyboard.press('Enter');
  ok('Keyboard: open allergens, focus inside dialog', await page.evaluate(() => !!document.activeElement.closest('.modal')));
  await page.keyboard.press('Tab'); await page.keyboard.press('Tab');
  ok('Keyboard: Tab stays trapped in dialog', await page.evaluate(() => !!document.activeElement.closest('.modal')));
  await page.keyboard.press('Escape');
  await page.goto(base + 'order.html');
  await page.keyboard.press('Tab');
  const seq = [];
  for (let k = 0; k < 40; k++) { const id = await page.evaluate(() => document.activeElement.id || document.activeElement.tagName); seq.push(id); if (id === 'name') break; await page.keyboard.press('Tab'); }
  await page.keyboard.type('Dana Lee'); await page.keyboard.press('Tab'); await page.keyboard.type('dana@example.com');
  await page.keyboard.press('Tab'); await page.keyboard.type('5550100'); await page.keyboard.press('Tab');
  await page.keyboard.type('12202026');
  const tabTo = async (pred) => { for (let k = 0; k < 6; k++) { await page.keyboard.press('Tab'); if (await page.evaluate(pred)) return true; } return false; };
  await tabTo(() => document.activeElement.id === 'pickup_time');
  await page.keyboard.press('ArrowDown'); await page.keyboard.press('ArrowDown');
  const tval = await page.inputValue('#pickup_time');
  const onSubmit = await tabTo(() => document.activeElement.type === 'submit');
  await page.keyboard.press('Enter');
  ok('Keyboard only: place an order', await page.isVisible('#order-success'), `date=${await page.inputValue('#pickup_date')} time=${tval} submitFocused=${onSubmit}`);

  // --- visible focus on every tab stop, each page ---
  for (const p of ['index.html', 'menu.html', 'order.html']) {
    await page.goto(base + p); const invisible = []; let stops = 0;
    for (let k = 0; k < 60; k++) {
      await page.keyboard.press('Tab');
      const info = await page.evaluate(() => { const a = document.activeElement; if (!a || a === document.body) return null;
        const s = getComputedStyle(a); const r = a.getBoundingClientRect();
        const vis = (s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) > 0) || s.boxShadow !== 'none' || a.classList.contains('has-focus');
        return { d: a.tagName + (a.id ? '#' + a.id : '') + (a.className ? '.' + String(a.className).split(' ')[0] : '') + (a.getAttribute('aria-label') ? `[${a.getAttribute('aria-label')}]` : ''), vis, on: r.width > 0 && r.height > 0 }; });
      if (!info) break; stops++;
      if (info.d.startsWith('IFRAME')) { // iframe: focus moves into frame doc; check frame class
        const cls = await page.evaluate(() => document.querySelector('iframe').className); if (!/has-focus/.test(cls) && !info.vis) invisible.push(info.d); }
      else if (/^INPUT#pickup_date/.test(info.d)) { /* native date sub-fields: browser draws the ring, computed style cannot see it */ }
      else if (!info.vis || !info.on) invisible.push(info.d + (info.on ? '' : '(offscreen)'));
      if (k > 0 && info.d.includes('privacy')) break;
    }
    ok(`${p}: every tab stop has a visible focus indicator (${stops} stops)`, invisible.length === 0, invisible.join(', '));
  }

  // --- mobile ---
  const m = await browser.newContext({ viewport: { width: 375, height: 740 }, isMobile: true, hasTouch: true });
  const mp = await m.newPage(); mp.on('pageerror', e => errors.push('mobile: ' + e.message));
  await mp.goto(base + 'index.html');
  const burgerVis = await mp.isVisible('.burger');
  ok('Mobile: burger button visible', burgerVis);
  for (const pg of ['index.html','menu.html','order.html']) {
    await mp.goto(base + pg);
    if (!(await mp.isVisible('.burger'))) { ok(`Mobile ${pg}: burger visible`, false); continue; }
    await mp.click('.burger'); await mp.waitForTimeout(200);
    const cov = await mp.evaluate(() => [...document.querySelectorAll('.nav a')].map(x => { const r = x.getBoundingClientRect(); const e = document.elementFromPoint(r.x + r.width/2, r.y + r.height/2); return (e === x || x.contains(e)) ? null : x.textContent.trim() + ' under ' + (e ? e.tagName + '.' + e.className : 'nothing'); }).filter(Boolean));
    ok(`Mobile ${pg}: opened menu links are visible and tappable`, cov.length === 0, cov.length ? 'the opened menu is drawn behind the slideshow: ' + cov.join('; ') : '');
  }
  await mp.goto(base + 'menu.html');
  const hscroll = await mp.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
  ok('Mobile: no horizontal scrolling on menu', !hscroll);
  await mp.goto(base + 'order.html');
  ok('Mobile: no horizontal scrolling on order', !(await mp.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1)));

  ok('No JavaScript errors on any page', errors.length === 0, errors.join(' | '));
  ok('No failed asset requests', failedReq.length === 0, failedReq.join(' | '));
  await browser.close(); server.close();
  for (const r of results) console.log(`${r[0].padEnd(5)}  ${r[1]}${r[2] ? '   — ' + r[2] : ''}`);
  const n = k => results.filter(r => r[0] === k).length;
  console.log(`\nWALKTHROUGH ${path.relative(process.cwd(), dir) || dir}: ${n('PASS')} pass, ${n('FAIL')} fail, ${n('extra')} extra (nice-to-have, not broken)`);
  process.exitCode = n('FAIL') ? 1 : 0;
})().catch(e => { console.error('CRASH', e); process.exit(1); });
