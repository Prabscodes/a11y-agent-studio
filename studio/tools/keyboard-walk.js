#!/usr/bin/env node
// Keyboard helper for manual checks (axe cannot test these).
// Presses Tab through a page and prints, for each stop: element, role, accessible name, and whether a focus indicator is visible.
// Then lists "clickable but not keyboard reachable" elements (cursor:pointer but never receives focus).
// Usage: node studio/tools/keyboard-walk.js <siteDir> <page.html> [--mobile] [--max 60]
const { serve, launch } = require('./lib');

(async () => {
  const [siteDir, file] = process.argv.slice(2);
  if (!siteDir || !file) { console.error('Usage: node keyboard-walk.js <siteDir> <page.html> [--mobile]'); process.exit(2); }
  const mobile = process.argv.includes('--mobile');
  const mi = process.argv.indexOf('--max'); const max = mi > -1 ? Number(process.argv[mi + 1]) : 60;
  const { server, base } = await serve(siteDir);
  const browser = await launch();
  const ctx = await browser.newContext({ viewport: mobile ? { width: 375, height: 800 } : { width: 1280, height: 900 } });
  const page = await ctx.newPage();
  await page.goto(`${base}/${file}`);
  await page.evaluate(() => { window.__seen = new Set(); });
  console.log(`Tab order for ${file} (${mobile ? 'mobile' : 'desktop'}):`);
  let first = null;
  for (let i = 1; i <= max; i++) {
    await page.keyboard.press('Tab');
    const info = await page.evaluate(() => {
      const el = document.activeElement;
      if (!el || el === document.body) return null;
      el.dataset.kwSeen = '1';
      const cs = getComputedStyle(el);
      const focusRing = (cs.outlineStyle !== 'none' && parseFloat(cs.outlineWidth) > 0) || (cs.boxShadow && cs.boxShadow !== 'none');
      const name = (el.getAttribute('aria-label') || (el.getAttribute('aria-labelledby') && document.getElementById(el.getAttribute('aria-labelledby'))?.textContent) ||
        (el.labels && el.labels[0] && el.labels[0].textContent) || el.textContent || el.getAttribute('alt') || el.getAttribute('title') || el.getAttribute('placeholder') || '').replace(/\s+/g, ' ').trim().slice(0, 50);
      const path = el.tagName.toLowerCase() + (el.id ? '#' + el.id : '') + (el.className && typeof el.className === 'string' ? '.' + el.className.trim().split(/\s+/).join('.') : '');
      return { path, role: el.getAttribute('role') || '', name, focusRing, key: path + '|' + name };
    });
    if (!info) { console.log(`  ${i}. (focus left the page / body)`); break; }
    if (first && info.key === first) { console.log('  (wrapped around to the first stop)'); break; }
    if (!first) first = info.key;
    console.log(`  ${String(i).padStart(2)}. ${info.path}${info.role ? ' [role=' + info.role + ']' : ''}  name="${info.name}"  focus-indicator=${info.focusRing ? 'yes' : 'NO'}`);
  }
  const unreachable = await page.evaluate(() => [...document.querySelectorAll('body *')].filter(el => {
    const cs = getComputedStyle(el);
    if (cs.cursor !== 'pointer' || el.offsetParent === null) return false;
    if (el.dataset.kwSeen || el.closest('[data-kw-seen]')) return false;
    if (el.parentElement && getComputedStyle(el.parentElement).cursor === 'pointer') return false;
    return true;
  }).map(el => el.tagName.toLowerCase() + (el.className ? '.' + String(el.className).trim().split(/\s+/).join('.') : '') + ' "' + el.textContent.replace(/\s+/g, ' ').trim().slice(0, 30) + '"'));
  console.log(`\nClickable but never reached by Tab (${unreachable.length}):`);
  unreachable.forEach(u => console.log('  - ' + u));
  await browser.close(); server.close();
})().catch(e => { console.error(e); process.exit(1); });
