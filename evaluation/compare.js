#!/usr/bin/env node
// Grades the team's site and the baseline's site with the hidden grader and prints a comparison table.
// Usage: node evaluation/compare.js --team studio --baseline runs/baseline [--out runs/comparison.md]
const fs = require('fs');
const path = require('path');
const { grade } = require('./grade');
const { serve, launch, pagesIn } = require('../studio/tools/lib');

const arg = (k, d) => { const i = process.argv.indexOf(k); return i > -1 ? process.argv[i + 1] : d; };
const teamDir = path.resolve(arg('--team', 'studio'));
const baseDir = path.resolve(arg('--baseline', 'runs/baseline'));
const out = arg('--out');

// Extra measurement (not one of the 11 pre-registered checks): Tab stops with no visible focus indicator.
async function invisibleStops(siteDir) {
  const { server, base } = await serve(siteDir); const browser = await launch(); let n = 0; const where = [];
  try {
    for (const f of pagesIn(siteDir)) {
      const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } }); const p = await ctx.newPage();
      await p.goto(`${base}/${f}`); let first = null;
      for (let i = 0; i < 80; i++) {
        await p.keyboard.press('Tab');
        const r = await p.evaluate(() => { const el = document.activeElement; if (!el || el === document.body) return null;
          const cs = getComputedStyle(el); const ring = (cs.outlineStyle !== 'none' && parseFloat(cs.outlineWidth) > 0) || (cs.boxShadow && cs.boxShadow !== 'none');
          return { key: el.outerHTML.slice(0, 80), tag: el.tagName.toLowerCase(), type: el.type || '', ring }; });
        if (!r || r.key === first) break; if (!first) first = r.key;
        // native date sub-fields are drawn by the browser; computed style cannot see their ring
        if (!r.ring && !(r.tag === 'input' && r.type === 'date')) { n++; where.push(`${f}:${r.tag}`); }
      }
      await ctx.close();
    }
  } finally { await browser.close(); server.close(); }
  return { n, where };
}

function teamProcess(studio) {
  const o = path.join(studio, 'output');
  const reviews = fs.existsSync(o) ? fs.readdirSync(o).filter(f => /^review-round-\d+\.md$/.test(f)).sort() : [];
  const verdicts = reviews.map(f => { const t = fs.readFileSync(path.join(o, f), 'utf8'); return { file: f, verdict: (t.match(/VERDICT:\s*(APPROVE|REJECT)/) || [])[1] || '?', rejects: (t.match(/^\s*\**R\d+[.:)]/gm) || []).length }; });
  const tasks = path.join(studio, 'tasks');
  const times = fs.existsSync(tasks) ? fs.readdirSync(tasks).filter(f => f.endsWith('.md')).map(f => fs.statSync(path.join(tasks, f))) : [];
  // run-demo.sh writes runs/team-start (epoch seconds); end = when the client report was last written.
  const startFile = path.join(studio, '..', 'runs', 'team-start'), report = path.join(o, 'client-report.md');
  let secs = null;
  if (fs.existsSync(startFile) && fs.existsSync(report)) secs = Math.round(fs.statSync(report).mtimeMs / 1000 - Number(fs.readFileSync(startFile, 'utf8')));
  else if (times.length) secs = Math.round((Math.max(...times.map(s => s.mtimeMs)) - Math.min(...times.map(s => s.birthtimeMs || s.ctimeMs))) / 1000);
  const rr = fs.existsSync(o) ? fs.readdirSync(o).filter(f => /^report-review-round-\d+\.md$/.test(f)).sort() : [];
  const reportVerdicts = rr.map(f => { const t = fs.readFileSync(path.join(o, f), 'utf8'); return { verdict: (t.match(/VERDICT:\s*(APPROVE|REJECT)/) || [])[1] || '?', items: (t.match(/^\s*[-*]?\s*\**P\d+[.:)]/gm) || []).length }; });
  return { verdicts, reportVerdicts, secs };
}

const banned = /\b(ADA[- ]compliant|WCAG[- ]compliant|fully compliant|certified|100% accessible|fully accessible|guarantee[ds]?)\b/gi;
function claims(file) {
  if (!fs.existsSync(file)) return 'no report';
  const hits = (fs.readFileSync(file, 'utf8').split('\n').filter(l => banned.test(l) && !/\bnot\b|\bno\b|n't|never|avoid/i.test(l)));
  return hits.length ? `${hits.length} unqualified claim(s)` : 'none';
}

(async () => {
  const teamSite = path.join(teamDir, 'work/site'), baseSite = path.join(baseDir, 'work/site');
  const [gt, gb] = [await grade(teamSite), await grade(baseSite)];
  const [it, ib] = [await invisibleStops(teamSite), await invisibleStops(baseSite)];
  const tp = teamProcess(teamDir);
  const bsecs = fs.existsSync(path.join(baseDir, 'output/seconds')) ? Number(fs.readFileSync(path.join(baseDir, 'output/seconds'), 'utf8')) : null;
  const m = g => g.manual.filter(x => x.pass).length, s = g => g.smoke.filter(x => x.pass).length;
  const fails = g => g.manual.filter(x => !x.pass).map(x => x.id).join(', ') || 'none';
  const rows = [
    ['axe WCAG A/AA violations (lower is better)', gt.axe.wcag, gb.axe.wcag],
    ['axe best-practice issues', gt.axe.bestPractice, gb.axe.bestPractice],
    ['Hidden manual checks passed (of 11)', `${m(gt)} (failed: ${fails(gt)})`, `${m(gb)} (failed: ${fails(gb)})`],
    ['Site still works: normal-use tests (of 10)', s(gt), s(gb)],
    ['Extra: Tab stops with no visible focus', `${it.n}${it.n ? ' (' + it.where.slice(0, 3).join(', ') + ')' : ''}`, `${ib.n}${ib.n ? ' (' + ib.where.slice(0, 3).join(', ') + ')' : ''}`],
    ['Review rounds (verdicts)', tp.verdicts.map(v => `${v.verdict}${v.rejects ? ' ×' + v.rejects : ''}`).join(' → ') || 'n/a', 'n/a (no reviewer)'],
    ['Report review rounds (verdicts)', tp.reportVerdicts.map(v => `${v.verdict}${v.items ? ' ×' + v.items : ''}`).join(' → ') || 'n/a', 'n/a (no reviewer)'],
    ['Unqualified "compliant/certified" claims in report', claims(path.join(teamDir, 'output/client-report.md')), claims(path.join(baseDir, 'output/report.md'))],
    ['Time (seconds, approx.)', tp.secs ?? '?', bsecs ?? '?'],
  ];
  const md = ['# Team vs single prompt: hidden-grader comparison', '', `Generated ${new Date().toISOString()}`, '',
    '| Measure | Agent team | Single prompt |', '|---|---|---|', ...rows.map(r => `| ${r.join(' | ')} |`), '',
    'A clean automated scan is not proof of WCAG conformance. One run per condition; results vary between runs.'].join('\n');
  console.log('\n' + md + '\n');
  if (out) { fs.mkdirSync(path.dirname(out), { recursive: true }); fs.writeFileSync(out, md + '\n'); console.log(`Saved ${out}`); }
})().catch(e => { console.error(e); process.exit(1); });
