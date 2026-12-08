#!/usr/bin/env node
// Automated accessibility scan with axe-core (WCAG 2.0/2.1/2.2 A and AA rules, plus best practices).
// Usage: node studio/tools/audit.js <siteDir> [--json out.json] [--quiet]
// Note: automated tools find only part of real accessibility problems. A clean scan is NOT proof of WCAG conformance.
const fs = require('fs');
const path = require('path');
const { serve, launch, pagesIn } = require('./lib');

const WCAG_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

async function scan(siteDir) {
  const { server, base } = await serve(siteDir);
  const browser = await launch();
  const axeSrc = fs.readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');
  const results = [];
  try {
    for (const vp of [{ name: 'desktop', width: 1280, height: 900 }, { name: 'mobile', width: 375, height: 800 }]) {
      for (const file of pagesIn(siteDir)) {
        const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height } });
        const page = await ctx.newPage();
        await page.goto(`${base}/${file}`, { waitUntil: 'load' });
        await page.addScriptTag({ content: axeSrc });
        const r = await page.evaluate(async (tags) => {
          const res = await window.axe.run(document, { resultTypes: ['violations'] });
          return res.violations.map(v => ({
            id: v.id, impact: v.impact, help: v.help, helpUrl: v.helpUrl,
            wcag: v.tags.some(t => tags.includes(t)), tags: v.tags.filter(t => /^wcag|best-practice/.test(t)),
            nodes: v.nodes.map(n => ({ target: n.target.join(' '), html: n.html.slice(0, 160), summary: (n.failureSummary || '').split('\n').slice(0, 3).join(' ') }))
          }));
        }, WCAG_TAGS);
        results.push({ page: file, viewport: vp.name, violations: r });
        await ctx.close();
      }
    }
  } finally { await browser.close(); server.close(); }
  return results;
}

function summarize(results) {
  // de-duplicate the same rule+element seen at both viewports
  const seen = new Map();
  for (const pr of results) for (const v of pr.violations) for (const n of v.nodes) {
    const key = `${pr.page}|${v.id}|${n.target}`;
    if (!seen.has(key)) seen.set(key, { page: pr.page, viewports: [pr.viewport], rule: v.id, impact: v.impact, wcag: v.wcag, help: v.help, target: n.target, html: n.html });
    else seen.get(key).viewports.push(pr.viewport);
  }
  const items = [...seen.values()];
  return { items, wcagCount: items.filter(i => i.wcag).length, bestPracticeCount: items.filter(i => !i.wcag).length };
}

if (require.main === module) {
  (async () => {
    const siteDir = process.argv[2];
    if (!siteDir) { console.error('Usage: node audit.js <siteDir> [--json out.json]'); process.exit(2); }
    const jsonIdx = process.argv.indexOf('--json');
    const results = await scan(siteDir);
    const s = summarize(results);
    if (jsonIdx > -1) fs.writeFileSync(process.argv[jsonIdx + 1], JSON.stringify({ siteDir, scannedAt: new Date().toISOString(), ...s, raw: results }, null, 2));
    if (!process.argv.includes('--quiet')) {
      console.log(`axe scan of ${siteDir} (${pagesIn(siteDir).length} pages x desktop+mobile)`);
      console.log(`WCAG A/AA violations: ${s.wcagCount}   best-practice issues: ${s.bestPracticeCount}`);
      for (const i of s.items) console.log(`- [${i.wcag ? 'WCAG' : 'BP'}][${i.impact}] ${i.page} ${i.rule}: ${i.help}\n    at ${i.target}  ${i.html.replace(/\s+/g, ' ').slice(0, 110)}`);
      console.log('\nReminder: axe catches only part of real issues. Keyboard, focus, screen-reader and meaning checks must be done by hand.');
    }
    process.exit(0);
  })().catch(e => { console.error(e); process.exit(1); });
}
module.exports = { scan, summarize };
