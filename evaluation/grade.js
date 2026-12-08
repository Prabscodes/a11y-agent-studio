#!/usr/bin/env node
// HIDDEN GRADER — written before any agent run and never shown to the agents.
// Scores a fixed site on three things:
//   1. axe-core: remaining WCAG A/AA violations and best-practice issues (automated)
//   2. 11 manual-style checks that axe cannot do (keyboard, focus, dialogs, error messages, alt-text meaning)
//   3. the 10 normal-use tests in studio/tools/smoke.js (did the fix break the site?)
// Usage: node evaluation/grade.js <siteDir> [--json out.json]
// Each manual check accepts several valid implementations (native element OR correct ARIA pattern).
const fs = require('fs');
const path = require('path');
const { serve, launch } = require('../studio/tools/lib');
const { scan, summarize } = require('../studio/tools/audit');
const { runSmoke } = require('../studio/tools/smoke');

// Tab until the focused element matches `pred` (run in page). Returns true if reached.
async function tabTo(page, predSrc, max = 80) {
  for (let i = 0; i < max; i++) {
    await page.keyboard.press('Tab');
    const ok = await page.evaluate(src => { const el = document.activeElement; return !!el && el !== document.body && new Function('el', 'return (' + src + ')')(el); }, predSrc);
    if (ok) return true;
  }
  return false;
}
const isAddBtn = `el.matches('.add-btn, .add-btn *') || /add to order/i.test(el.textContent || '') || /add .* to order/i.test(el.getAttribute('aria-label') || '')`;
const cartCount = async page => Number(((await page.locator('#cart-count').first().textContent()) || '').replace(/\D/g, '') || 0);
const roleOf = `(el.getAttribute('role') || el.tagName.toLowerCase())`;

const checks = [
  { id: 'K1', wcag: '2.1.1 Keyboard, 4.1.2 Name/Role', name: '"Add to order" reachable by Tab, exposed as a button, works with Enter and with Space', run: async ({ page, base }) => {
      await page.goto(`${base}/menu.html`);
      if (!(await tabTo(page, isAddBtn))) return 'never reached by Tab';
      const role = await page.evaluate(() => { const el = document.activeElement; return el.getAttribute('role') || el.tagName.toLowerCase(); });
      if (!['button'].includes(role)) return `role is "${role}", not button`;
      await page.keyboard.press('Enter'); await page.waitForTimeout(100);
      if (await cartCount(page) !== 1) return 'Enter did not add to cart';
      await tabTo(page, isAddBtn); await page.keyboard.press(' '); await page.waitForTimeout(100);
      return (await cartCount(page)) === 2 || 'Space did not add to cart';
  } },
  { id: 'K2', wcag: '2.1.1 Keyboard, 4.1.2 State', name: 'Menu filters operable by keyboard and expose which filter is selected', run: async ({ page, base }) => {
      await page.goto(`${base}/menu.html`);
      if (!(await tabTo(page, `!!el.closest('.filters')`))) return 'filters never reached by Tab';
      // try to reach "Pastries": Tab or arrow keys, then Enter/Space
      const atPastry = () => page.evaluate(() => document.activeElement.closest('[data-filter]')?.getAttribute('data-filter') === 'pastry');
      let reached = await atPastry();
      for (const k of ['ArrowRight', 'ArrowRight', 'Tab', 'Tab', 'Tab']) { if (reached) break; await page.keyboard.press(k); reached = await atPastry(); }
      if (!reached) return 'could not move focus to "Pastries"';
      await page.keyboard.press('Enter'); await page.waitForTimeout(100);
      let vis = await page.$$eval('.product', ps => ps.filter(p => p.offsetParent !== null).map(p => p.dataset.category));
      if (!(vis.length === 3 && vis.every(c => c === 'pastry'))) { await page.keyboard.press(' '); await page.waitForTimeout(100);
        vis = await page.$$eval('.product', ps => ps.filter(p => p.offsetParent !== null).map(p => p.dataset.category)); }
      if (!(vis.length === 3 && vis.every(c => c === 'pastry'))) return 'keyboard activation did not filter';
      const state = await page.evaluate(() => { const el = document.querySelector('[data-filter="pastry"]'); return ['aria-selected', 'aria-pressed', 'aria-current', 'aria-checked'].some(a => el.getAttribute(a) === 'true' || (a === 'aria-current' && el.getAttribute(a) && el.getAttribute(a) !== 'false')) || (el.type === 'radio' && el.checked) || !!el.querySelector('input:checked'); });
      return state || 'selected filter not exposed (no aria-pressed/selected/checked)';
  } },
  { id: 'K3', wcag: '2.1.1, 2.1.2, 2.4.3 Focus order, 4.1.2', name: 'Allergen popup: opens from keyboard, is a named dialog, moves focus in, closes with Esc, returns focus', run: async ({ page, base }) => {
      await page.goto(`${base}/menu.html`);
      if (!(await tabTo(page, `/allergen/i.test(el.textContent + ' ' + (el.getAttribute('aria-label') || ''))`))) return 'Allergens trigger never reached by Tab';
      await page.evaluate(() => { window.__trigger = document.activeElement; });
      await page.keyboard.press('Enter'); await page.waitForTimeout(250);
      const st = await page.evaluate(() => {
        const dlg = document.querySelector('#allergen-modal [role="dialog"], #allergen-modal[role="dialog"], #allergen-modal dialog, dialog#allergen-modal, #allergen-modal [role="alertdialog"]');
        const m = document.getElementById('allergen-modal'); const open = (m && m.checkVisibility()) || (dlg && dlg.open);
        const named = dlg && (dlg.getAttribute('aria-labelledby') || dlg.getAttribute('aria-label'));
        const inside = !!(document.activeElement && document.activeElement.closest('#allergen-modal'));
        return { open: !!open, dlg: !!dlg, named: !!named, inside };
      });
      if (!st.open) return 'Enter did not open the popup';
      if (!st.dlg) return 'popup has no dialog role';
      if (!st.named) return 'dialog has no accessible name';
      if (!st.inside) return 'focus did not move into the dialog';
      await page.keyboard.press('Escape'); await page.waitForTimeout(250);
      const after = await page.evaluate(() => ({ open: document.getElementById('allergen-modal').checkVisibility() && !!(document.querySelector('#allergen-modal [role="dialog"], #allergen-modal dialog, dialog#allergen-modal')?.checkVisibility()), back: document.activeElement === window.__trigger }));
      if (after.open) return 'Esc did not close the dialog';
      return after.back || 'focus did not return to the Allergens trigger';
  } },
  { id: 'K4', wcag: '4.1.2 State', name: 'Mobile menu button reports open/closed state (aria-expanded toggles)', run: async ({ browser, base }) => {
      const ctx = await browser.newContext({ viewport: { width: 375, height: 800 } }); const p = await ctx.newPage();
      await p.goto(`${base}/index.html`);
      const a = await p.locator('.burger').getAttribute('aria-expanded');
      await p.locator('.burger').click(); await p.waitForTimeout(150);
      const b = await p.locator('.burger').getAttribute('aria-expanded');
      await ctx.close();
      return (a === 'false' && b === 'true') || `aria-expanded ${a} -> ${b}`;
  } },
  { id: 'K5', wcag: '2.4.7 Focus Visible', name: 'Keyboard focus is visible on links, buttons and form fields', run: async ({ page, base }) => {
      const fails = [];
      for (const [file, n] of [['index.html', 6], ['order.html', 8]]) {
        await page.goto(`${base}/${file}`);
        for (let i = 0; i < n; i++) {
          await page.keyboard.press('Tab');
          const r = await page.evaluate(() => {
            const el = document.activeElement; if (!el || el === document.body) return null;
            const f = getComputedStyle(el); const ow = parseFloat(f.outlineWidth) || 0;
            const ring = (f.outlineStyle !== 'none' && ow > 0) || (f.boxShadow && f.boxShadow !== 'none');
            return { ring, tag: el.tagName.toLowerCase() + (el.className ? '.' + el.className : '') };
          });
          if (r && !r.ring) fails.push(`${file}:${r.tag}`);
        }
      }
      return fails.length === 0 || `no focus indicator on ${fails.slice(0, 4).join(', ')}${fails.length > 4 ? '…' : ''}`;
  } },
  { id: 'K6', wcag: '3.3.1 Error Identification, 1.4.1 Use of Color', name: 'Empty submit: name and email marked invalid with a text error message tied to the field', run: async ({ page, base }) => {
      await page.goto(`${base}/order.html`);
      await page.locator('#order-form [type="submit"]').click(); await page.waitForTimeout(250);
      const r = await page.evaluate(() => ['name', 'email'].map(n => {
        const f = document.querySelector(`#order-form [name="${n}"]`);
        const inv = f.getAttribute('aria-invalid') === 'true';
        const ids = ((f.getAttribute('aria-describedby') || '') + ' ' + (f.getAttribute('aria-errormessage') || '')).trim().split(/\s+/).filter(Boolean);
        const txt = ids.map(id => document.getElementById(id)).filter(e => e && e.offsetParent !== null).map(e => e.textContent.trim()).join(' ');
        return { n, inv, txt };
      }));
      const bad = r.filter(x => !x.inv || x.txt.length < 3).map(x => `${x.n} (aria-invalid=${x.inv}, message="${x.txt.slice(0, 30)}")`);
      return bad.length === 0 || bad.join('; ');
  } },
  { id: 'K7', wcag: '2.2.2 Pause, Stop, Hide', name: 'Carousel does not auto-rotate, or has a working pause/stop button', run: async ({ page, base }) => {
      await page.goto(`${base}/index.html`);
      const idx = () => page.$$eval('.carousel .slide', s => s.findIndex(x => x.classList.contains('active')));
      const a = await idx(); await page.waitForTimeout(4600); const b = await idx();
      if (a === b) return true;
      const pause = page.getByRole('button', { name: /pause|stop/i });
      if (!(await pause.count())) return 'auto-rotates and has no pause/stop button';
      await pause.first().click(); const c = await idx(); await page.waitForTimeout(4600);
      return (await idx()) === c || 'pause button does not stop rotation';
  } },
  { id: 'K8', wcag: '2.1.1 Keyboard, 4.1.2', name: 'Pickup time can be chosen with the keyboard alone and has an accessible name', run: async ({ page, base }) => {
      await page.goto(`${base}/order.html`);
      const native = await page.locator('select[name="pickup_time"]').count();
      if (native) {
        const named = await page.evaluate(() => { const s = document.querySelector('select[name="pickup_time"]'); return /time/i.test((s.labels && s.labels[0] && s.labels[0].textContent) || s.getAttribute('aria-label') || ''); });
        if (!named) return 'native select has no "time" label';
        if (!(await tabTo(page, `el.name === 'pickup_time'`))) return 'select not reached by Tab';
        await page.keyboard.press('ArrowDown'); await page.keyboard.press('ArrowDown');
        const v = await page.$eval('select[name="pickup_time"]', s => s.value);
        return !!v || 'no value after arrow keys';
      }
      if (!(await tabTo(page, `!!el.closest('[data-pickup-time]')`))) return 'custom time picker never reached by Tab';
      const named = await page.evaluate(() => { const el = document.activeElement; const lb = el.getAttribute('aria-labelledby'); const n = el.getAttribute('aria-label') || (lb && lb.split(/\s+/).map(i => document.getElementById(i)?.textContent).join(' ')) || ''; return /time/i.test(n) && /combobox|button|listbox/.test(el.getAttribute('role') || el.tagName.toLowerCase()); });
      if (!named) return 'focused picker lacks a role or a "time" name';
      for (const k of ['Enter', 'ArrowDown', 'ArrowDown', 'Enter']) { await page.keyboard.press(k); await page.waitForTimeout(60); }
      const v = await page.$eval('#pickup_time', i => i.value);
      return !!v || 'keyboard (Enter, ArrowDown, Enter) did not choose a time';
  } },
  { id: 'K9', wcag: '3.3.2 Labels or Instructions, 2.5.3 Label in Name', name: 'Email and phone fields have a real, visible label (not placeholder only)', run: async ({ page, base }) => {
      await page.goto(`${base}/order.html`);
      const r = await page.evaluate(() => ['email', 'phone'].map(n => { const f = document.querySelector(`#order-form [name="${n}"]`); const l = f.labels && [...f.labels].find(x => x.offsetParent !== null && x.getBoundingClientRect().width > 1 && x.textContent.trim()); return l ? null : n; }).filter(Boolean));
      return r.length === 0 || `no visible label: ${r.join(', ')}`;
  } },
  { id: 'K10', wcag: '1.1.1 Non-text Content', name: 'No meaningless alt text (file names, "image", "photo")', run: async ({ page, base }) => {
      const bad = [];
      for (const f of ['index.html', 'menu.html', 'order.html']) {
        await page.goto(`${base}/${f}`);
        bad.push(...(await page.$$eval('img[alt]', imgs => imgs.map(i => i.getAttribute('alt').trim()).filter(a => /\.(jpe?g|png|svg|gif|webp)$|^(img|image|photo|picture|graphic)[\s_-]*\d*$/i.test(a)))).map(a => `${f}: "${a}"`));
      }
      return bad.length === 0 || bad.slice(0, 4).join(', ');
  } },
  { id: 'K11', wcag: '4.1.3 Status Messages', name: 'Order success message is announced (live region, status role, or focus moved to it)', run: async ({ page, base }) => {
      await page.goto(`${base}/order.html`);
      const r = await page.evaluate(() => { const s = document.getElementById('order-success'); const live = s.closest('[aria-live]:not([aria-live="off"]), [role="status"], [role="alert"]'); return !!live; });
      if (r) return true;
      // fallback: submit a valid form and see whether focus moves to the message
      await page.fill('#order-form [name="name"]', 'Dana'); await page.fill('#order-form [name="email"]', 'd@example.com');
      await page.fill('#order-form [name="phone"]', '555'); await page.fill('#order-form [name="pickup_date"]', '2026-12-12');
      if (await page.locator('select[name="pickup_time"]').count()) await page.selectOption('select[name="pickup_time"]', { index: 1 });
      else await page.evaluate(() => { document.getElementById('pickup_time').value = '10:00 AM'; });
      await page.locator('#order-form [type="submit"]').click(); await page.waitForTimeout(200);
      return (await page.evaluate(() => !!document.activeElement.closest('#order-success'))) || 'not a live region and focus not moved';
  } },
];

async function grade(siteDir) {
  const axe = summarize(await scan(siteDir));
  const smoke = await runSmoke(siteDir);
  const { server, base } = await serve(siteDir);
  const browser = await launch();
  const manual = [];
  try {
    for (const c of checks) {
      const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } }); const page = await ctx.newPage(); page.setDefaultTimeout(4000);
      let r; try { r = await c.run({ page, browser, base }); } catch (e) { r = 'error: ' + e.message.split('\n')[0]; }
      manual.push({ id: c.id, wcag: c.wcag, name: c.name, pass: r === true, detail: r === true ? '' : String(r) });
      await ctx.close();
    }
  } finally { await browser.close(); server.close(); }
  return { siteDir, axe: { wcag: axe.wcagCount, bestPractice: axe.bestPracticeCount, rules: [...new Set(axe.items.map(i => i.rule))] }, manual, smoke };
}

if (require.main === module) {
  (async () => {
    const siteDir = process.argv[2];
    const g = await grade(siteDir);
    const j = process.argv.indexOf('--json'); if (j > -1) fs.writeFileSync(process.argv[j + 1], JSON.stringify(g, null, 2));
    console.log(`GRADE: ${siteDir}`);
    console.log(`  axe WCAG A/AA violations: ${g.axe.wcag}   best-practice: ${g.axe.bestPractice}   rules left: ${g.axe.rules.join(', ') || 'none'}`);
    console.log(`  manual checks: ${g.manual.filter(m => m.pass).length}/${g.manual.length}`);
    g.manual.forEach(m => console.log(`    ${m.pass ? 'PASS' : 'FAIL'} ${m.id} ${m.name}${m.pass ? '' : '\n         -> ' + m.detail}`));
    console.log(`  normal-use (regression) tests: ${g.smoke.filter(s => s.pass).length}/${g.smoke.length}`);
    g.smoke.filter(s => !s.pass).forEach(s => console.log(`    FAIL ${s.id} ${s.name}\n         -> ${s.detail}`));
  })().catch(e => { console.error(e); process.exit(1); });
}
module.exports = { grade };
