#!/usr/bin/env node
// "Does the site still work?" tests. These are the client's normal-use behaviours that every fix must keep.
// Usage: node studio/tools/smoke.js <siteDir> [--json out.json]
// Hooks these tests rely on are listed in studio/CLIENT-BRIEF.md ("Do not break" section).
const fs = require('fs');
const { serve, launch, pagesIn } = require('./lib');

const tests = [
  { id: 'S1', name: 'Every page loads with no JavaScript errors', run: async ({ browser, base, siteDir }) => {
      const errs = [];
      for (const f of pagesIn(siteDir)) {
        const ctx = await browser.newContext(); const p = await ctx.newPage();
        p.on('pageerror', e => errs.push(`${f}: ${e.message}`));
        await p.goto(`${base}/${f}`); await p.waitForTimeout(300); await ctx.close();
      }
      return errs.length ? `errors: ${errs.join('; ')}` : true;
  } },
  { id: 'S2', name: 'Menu: choosing the "Pastries" filter shows only the 3 pastries', run: async ({ page, base }) => {
      await page.goto(`${base}/menu.html`);
      await page.locator('.filters [data-filter="pastry"]').click();
      const vis = await page.$$eval('.product', ps => ps.filter(p => p.offsetParent !== null).map(p => p.getAttribute('data-category')));
      return (vis.length === 3 && vis.every(c => c === 'pastry')) || `visible categories: ${vis.join(',')}`;
  } },
  { id: 'S3', name: 'Menu: "Add to order" on two items sets the cart count to 2 and both appear on the order page', run: async ({ page, base }) => {
      await page.goto(`${base}/menu.html`);
      const adds = page.locator('.add-btn');
      await adds.nth(0).click(); await adds.nth(3).click();
      const count = (await page.locator('#cart-count').first().textContent()).trim();
      if (!/\b2\b/.test(count)) return `cart count shows "${count}"`;
      await page.goto(`${base}/order.html`);
      const s = await page.locator('#order-summary').textContent();
      return (s.includes('Country sourdough') && s.includes('Butter croissant')) || `summary: ${s}`;
  } },
  { id: 'S4', name: 'Menu: "Allergens" opens the allergen popup with the right text, and the close button closes it', run: async ({ page, base }) => {
      await page.goto(`${base}/menu.html`);
      await page.locator('.allergen-link').first().click();
      const modal = page.locator('#allergen-modal');
      if (!(await modal.isVisible())) return 'popup did not open';
      const t = await modal.textContent();
      if (!t.includes('Wheat, rye')) return `popup text: ${t.slice(0, 80)}`;
      await page.locator('#allergen-modal .close').click();
      await page.waitForTimeout(200);
      return !(await modal.isVisible()) || 'popup did not close';
  } },
  { id: 'S5', name: 'Home: the carousel "next" control shows a different slide', run: async ({ page, base }) => {
      await page.goto(`${base}/index.html`);
      const idx = () => page.$$eval('.carousel .slide', s => s.findIndex(x => x.classList.contains('active')));
      const a = await idx(); await page.locator('.carousel .next').click(); await page.waitForTimeout(100); const b = await idx();
      return (a !== b && b > -1) || `active slide ${a} -> ${b}`;
  } },
  { id: 'S6', name: 'Order: submitting the empty form does NOT show the success message', run: async ({ page, base }) => {
      await page.goto(`${base}/order.html`);
      await page.locator('#order-form [type="submit"]').click(); await page.waitForTimeout(200);
      return !(await page.locator('#order-success').isVisible()) || 'success shown for empty form';
  } },
  { id: 'S7', name: 'Order: a fully filled form (pickup time 10:00 AM) submits and shows "Thanks"', run: async ({ page, base }) => {
      await page.goto(`${base}/order.html`);
      await page.fill('#order-form [name="name"]', 'Dana Reyes');
      await page.fill('#order-form [name="email"]', 'dana@example.com');
      await page.fill('#order-form [name="phone"]', '555-0142');
      await page.fill('#order-form [name="pickup_date"]', '2026-12-12');
      if (await page.locator('select[name="pickup_time"]').count()) await page.selectOption('select[name="pickup_time"]', { label: '10:00 AM' });
      else { await page.locator('[data-pickup-time] .selected').click(); await page.locator('[data-pickup-time]').getByText('10:00 AM', { exact: true }).click(); }
      await page.locator('#order-form [type="submit"]').click(); await page.waitForTimeout(200);
      const s = page.locator('#order-success');
      return ((await s.isVisible()) && (await s.textContent()).includes('Thanks')) || 'no success message';
  } },
  { id: 'S8', name: 'Mobile (375px): the menu button opens the navigation', run: async ({ browser, base }) => {
      const ctx = await browser.newContext({ viewport: { width: 375, height: 800 } }); const p = await ctx.newPage();
      await p.goto(`${base}/index.html`);
      const before = await p.locator('.nav a[href="menu.html"]').isVisible();
      await p.locator('.burger').click(); await p.waitForTimeout(200);
      const after = await p.locator('.nav a[href="menu.html"]').isVisible();
      await ctx.close();
      return (!before && after) || `nav visible before=${before} after=${after}`;
  } },
  { id: 'S9', name: 'Home: newsletter sign-up shows "Subscribed!"', run: async ({ page, base }) => {
      await page.goto(`${base}/index.html`);
      await page.fill('.newsletter input[type="email"]', 'sam@example.com');
      await page.locator('.newsletter [type="submit"]').click(); await page.waitForTimeout(200);
      return (await page.locator('.newsletter').textContent()).includes('Subscribed') || 'no confirmation';
  } },
  { id: 'S10', name: 'Menu: searching "rye" shows only the rye loaf', run: async ({ page, base }) => {
      await page.goto(`${base}/menu.html`);
      await page.fill('.search', 'rye');
      const vis = await page.$$eval('.product', ps => ps.filter(p => p.offsetParent !== null).length);
      return vis === 1 || `${vis} products visible`;
  } },
];

async function runSmoke(siteDir) {
  const { server, base } = await serve(siteDir);
  const browser = await launch();
  const out = [];
  try {
    for (const t of tests) {
      const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
      const page = await ctx.newPage();
      page.setDefaultTimeout(4000);
      let r;
      try { r = await t.run({ page, browser, base, siteDir }); } catch (e) { r = 'error: ' + e.message.split('\n')[0]; }
      out.push({ id: t.id, name: t.name, pass: r === true, detail: r === true ? '' : String(r) });
      await ctx.close();
    }
  } finally { await browser.close(); server.close(); }
  return out;
}

if (require.main === module) {
  (async () => {
    const siteDir = process.argv[2];
    if (!siteDir) { console.error('Usage: node smoke.js <siteDir>'); process.exit(2); }
    const r = await runSmoke(siteDir);
    const j = process.argv.indexOf('--json'); if (j > -1) fs.writeFileSync(process.argv[j + 1], JSON.stringify(r, null, 2));
    for (const t of r) console.log(`${t.pass ? 'PASS' : 'FAIL'} ${t.id} ${t.name}${t.pass ? '' : '\n      -> ' + t.detail}`);
    const passed = r.filter(t => t.pass).length;
    console.log(`\n${passed}/${r.length} normal-use tests pass`);
    process.exit(passed === r.length ? 0 : 1);
  })().catch(e => { console.error(e); process.exit(1); });
}
module.exports = { runSmoke };
