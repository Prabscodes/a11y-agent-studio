const fs = require('fs'), path = require('path');
const { chromium } = require('/home/claude/a11y-studio/node_modules/playwright');
const { serve } = require('/home/claude/a11y-studio/studio/tools/lib');
const DUR = JSON.parse(fs.readFileSync('durations.json')); const NAR = Object.fromEntries(JSON.parse(fs.readFileSync('narration.json')));
const REPO = '/home/claude/a11y-studio', R = REPO + '/evaluation/rehearsal-2026-12-08';
const css = fs.readFileSync('style.css', 'utf8');
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const LEAD = 0.4, TAIL = 0.7;
const segDur = n => n === 's04_herdr' ? 8 : n === 's10_after' ? 7 : +(DUR[n] + LEAD + TAIL).toFixed(2);
const REH = '<div class="tag">Dress rehearsal · real files · all agents were Claude models (Opus stood in for Codex)</div>';
const page = (name, body) => `<!doctype html><html><head><meta charset="utf-8"><style>${css}</style></head><body>${body}<div class="cap">${esc(NAR[name])}</div>
<script>const t0=performance.now();function tick(){const t=(performance.now()-t0)/1000;document.querySelectorAll('[data-at]').forEach(e=>{if(t>=+e.dataset.at)e.classList.add('show')});requestAnimationFrame(tick)}tick();</script></body></html>`;

const findings = fs.readFileSync(R + '/team/output/findings.md', 'utf8').split('\n').filter(l => /^\| A-\d+/.test(l)).map(l => l.split('|').map(x => x.trim()));
const sevColor = s => ({ Critical: '#ff7b72', Serious: '#e3b341', Moderate: '#79c0ff' }[s] || '#ccc');

const slides = {
  s01_title: page('s01_title', `<div class="slide" style="display:flex;flex-direction:column;justify-content:center">
    <div class="sub" style="color:#e8c27a;letter-spacing:2px">CS4680 · ASSIGNMENT 5 · YOUR ONE-PERSON COMPANY</div>
    <h1 style="font-size:66px;margin-top:14px">Harbor Access Studio</h1>
    <div class="sub" style="font-size:30px">An accessibility audit-and-fix company.<br>One boss. Five AI agents. Two AI tools.</div>
    <div class="fade sub" data-at="2.5" style="margin-top:30px;font-size:22px">Claude Code + Codex CLI, running in Herdr</div></div>`),
  s03_team: page('s03_team', `<div class="slide"><h2>The team</h2>
    <div style="display:grid;grid-template-columns:1fr 1.4fr;gap:34px;align-items:start">
    <div><div class="doc" style="background:#e8c27a"><b>Me (the boss)</b><br>talks only to ↓</div><div style="text-align:center;font-size:30px">↓</div>
      <div class="doc"><b>Coordinator</b> · Claude Code<br><span style="font-size:16px">writes one task file per role, hands off through Herdr, runs the review loop</span></div></div>
    <table style="font-size:19px"><tr><th>Role</th><th>Tool</th><th>Delivers</th></tr>
      <tr class="fade" data-at="3.5"><td>Auditor</td><td>Codex</td><td class="mono" style="font-size:15px">output/findings.md</td></tr>
      <tr class="fade" data-at="4.7"><td>Fixer</td><td>Claude Code</td><td class="mono" style="font-size:15px">work/site + fix-notes</td></tr>
      <tr class="fade" data-at="5.9"><td>Reviewer</td><td>Codex</td><td class="mono" style="font-size:15px">VERDICT: APPROVE / REJECT</td></tr>
      <tr class="fade" data-at="7.1"><td>Report writer</td><td>Claude Code</td><td class="mono" style="font-size:15px">client-report.md</td></tr></table></div>
    <div class="fade sub" data-at="9.5" style="margin-top:22px;font-size:20px">Every role file: <b>job · inputs · outputs · quality bar</b> — <span class="mono" style="font-size:17px">studio/roles/*.md</span></div></div>`),
  s04_herdr: page('s04_herdr', `<div class="slide" style="display:flex;align-items:center;justify-content:center">
    <div style="border:4px dashed #e8c27a;border-radius:16px;width:1000px;height:440px;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center">
      <div style="font-size:44px;color:#e8c27a;font-weight:700">HERDR CLIP GOES HERE</div>
      <div class="sub" style="margin-top:18px">Placeholder · to be replaced with a screen recording from my machine</div>
      <div class="mono" style="margin-top:26px;font-size:24px;background:#111;padding:10px 18px;border-radius:8px">$ scripts/run-demo.sh</div>
      <div class="sub" style="margin-top:18px;font-size:19px">coordinator pane + 4 agent panes (auditor, fixer, reviewer, reporter)</div></div></div>`),
  s05_audit: page('s05_audit', `${REH}<div class="slide"><h2 style="margin-bottom:12px">Audit: 19 barriers, each with evidence</h2><div class="doc" style="padding:10px 18px"><div class="fn">output/findings.md</div>
    <table style="font-size:13px;color:#2b2b2b">${findings.map((f, i) => `<tr class="fade" data-at="${(0.6 + i * 0.28).toFixed(2)}"><td style="padding:1px 8px" class="mono">${f[1]}</td><td style="padding:1px 8px">${esc(f[2]).replace(/`/g, '')}</td><td style="padding:1px 8px;color:${sevColor(f[4])};font-weight:700;background:#2b2b2b">${f[4]}</td></tr>`).join('')}</table></div></div>`),
  s06_reject: page('s06_reject', `${REH}<div class="slide"><h2>Send-back #1: code review</h2>
    <div class="doc"><div class="fn">output/review-round-1.md</div><span class="verdict rej">VERDICT: REJECT</span>
    <p class="fade" data-at="2.2"><b>R1. Invisible focus stop on the home-page map iframe (WCAG 2.4.7).</b><br>Tabbing past the Facebook link on index.html moves focus to the map iframe, and <mark>nothing on screen shows it</mark>. The fix notes call this a "native frame", but it is fixable.</p>
    <p class="fade mono" data-at="4.5" style="font-size:15px">Evidence: keyboard-walk.js work/site index.html → stop 17 iframe … focus-indicator=NO</p></div>
    <div class="doc fade" data-at="8.0" style="margin-top:18px"><div class="fn">output/review-round-2.md</div><span class="verdict app">VERDICT: APPROVE</span> <span style="margin-left:12px">R1 fixed: the decorative map was taken out of the Tab order.</span></div></div>`),
  s07_report: page('s07_report', `${REH}<div class="slide"><h2>Send-back #2: report fact-check</h2>
    <div class="doc"><div class="fn">output/report-review-round-1.md</div><span class="verdict rej">VERDICT: REJECT</span> <span style="margin-left:10px">4 items · every number traced and correct</span>
    <p class="fade" data-at="1.8"><b>P2. Do not state screen-reader behaviour as fact.</b><br>Draft said buttons <mark>"are announced by screen readers"</mark>, but no screen reader was ever used.</p></div>
    <div class="doc fade" data-at="5.6" style="margin-top:18px"><div class="fn">output/client-report.md (revised, then APPROVED)</div>"…are now set up to be announced by screen readers <mark>(not yet tested with a real one)</mark>."</div></div>`),
  s08_grader: page('s08_grader', `<div class="tag">Real results, condensed · evaluation/grade.js + keyboard-walk · grader never shown to any agent</div><div class="slide"><h2>Hidden grader: team vs one prompt</h2><div class="term">${[
    ['<span class="b">$ node evaluation/grade.js</span> <span class="y">original site</span>', 0.3], ['  axe WCAG violations: <span class="r">73</span>   manual checks: <span class="r">0/11</span>', 1.0],
    ['<span class="b">$ node evaluation/grade.js</span> <span class="y">agent team</span>', 2.6], ['  axe WCAG violations: <span class="g">0</span>    manual checks: <span class="g">11/11</span>   invisible focus stops: <span class="g">0</span>', 3.3],
    ['<span class="b">$ node evaluation/grade.js</span> <span class="y">single prompt (Opus)</span>', 5.3], ['  axe WCAG violations: <span class="g">0</span>    manual checks: <span class="g">11/11</span>   invisible focus stops: <span class="r">1</span>', 6.0],
    ['<span class="b">$ node evaluation/grade.js</span> <span class="y">single prompt (Sonnet)</span>', 8.0], ['  axe WCAG violations: <span class="g">0</span>    manual checks: <span class="r">10/11</span>  invisible focus stops: <span class="r">1</span>', 8.7],
    ['    FAIL K7 Carousel pause button does not stop rotation', 9.6]].map(([l, a]) => `<div class="fade" data-at="${a}">${l}</div>`).join('')}</div>
    <div class="fade sub" data-at="11" style="margin-top:14px;font-size:17px">"Invisible focus stops" is an extra measurement from keyboard-walk, not one of the 11 checks written before the runs. One run per condition.</div></div>`),
  s09_verdict: page('s09_verdict', `<div class="slide"><h2>Verdict: the team's value is verification</h2>
    <table><tr><th></th><th>Agent team</th><th>Single prompt</th></tr>
    <tr><td>Scanner violations left</td><td>0</td><td>0</td></tr>
    <tr><td>Hidden manual checks</td><td>11/11</td><td>11/11 (Opus) · 10/11 (Sonnet)</td></tr>
    <tr class="fade" data-at="1.5"><td>Real mistakes caught by review</td><td style="color:#7ee787">2 (focus stop, report overclaim)</td><td>none (no reviewer)</td></tr>
    <tr class="fade" data-at="5.5"><td>Agent time</td><td style="color:#ff7b72">~13 min</td><td>~3–4 min</td></tr>
    <tr class="fade" data-at="5.5"><td>Tokens</td><td style="color:#ff7b72">~606k</td><td>~71–83k</td></tr></table></div>`),
  s11_close: page('s11_close', `<div class="slide" style="display:flex;flex-direction:column;justify-content:center">
    <h2>Honest limits</h2><div class="sub" style="font-size:24px;line-height:1.6">• A clean scan is not proof of WCAG conformance. Nothing was tested with real screen-reader users.<br>• One run per condition; rehearsal used Claude models only.</div>
    <h2 class="fade" data-at="2.6" style="margin-top:30px">Next service: security hardening</h2>
    <div class="fade sub" data-at="2.6">Same audit → fix → adversarial review → report pipeline.</div>
    <div class="fade mono" data-at="3.2" style="margin-top:26px;font-size:20px;color:#e8c27a">github.com/Prabscodes/a11y-agent-studio</div></div>`),
};

// overlay for real-site recordings: shows key presses and the focused element (because the site hides focus)
const OVERLAY = `(() => { const b=document.createElement('div'); b.id='kbd'; b.style.cssText='position:fixed;right:16px;top:84px;z-index:99999;background:rgba(0,0,0,.85);color:#fff;font:16px DejaVu Sans Mono,monospace;padding:8px 12px;border-radius:8px;max-width:620px';
  const c=document.createElement('div'); c.className='cap'; c.style.cssText='position:fixed;left:0;right:0;bottom:0;min-height:96px;background:rgba(0,0,0,.82);color:#fff;font:24px/1.35 DejaVu Sans,sans-serif;padding:16px 80px;text-align:center;display:flex;align-items:center;justify-content:center;z-index:99999';
  c.textContent=window.__cap||''; const t=document.createElement('div'); t.style.cssText='position:fixed;top:84px;left:16px;z-index:99999;background:#e8c27a;color:#1b1b1b;font:700 15px DejaVu Sans,sans-serif;padding:5px 12px;border-radius:14px'; t.textContent=window.__tag||'';
  document.body.append(b,c,t); window.__key=k=>{const el=document.activeElement; const d=!el||el===document.body?'(page body)':el.tagName.toLowerCase()+(el.className?'.'+String(el.className).split(' ')[0]:'')+' "'+(el.getAttribute('aria-label')||el.textContent||'').trim().slice(0,28)+'"'; b.textContent='key: '+k+'   focus → '+d;}; window.__key('—'); })()`;

async function recordSlide(browser, name) {
  const D = segDur(name); const dir = `seg/tmp-${name}`; fs.rmSync(dir, { recursive: true, force: true });
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 }, recordVideo: { dir, size: { width: 1280, height: 720 } } });
  const p = await ctx.newPage(); fs.writeFileSync(`seg/${name}.html`, slides[name]);
  const v = p.video();
  await p.goto('file:///tmp/video/seg/' + name + '.html'); await p.waitForTimeout(D * 1000 + 600); await ctx.close();
  await v.saveAs(`seg/${name}.raw.webm`); fs.rmSync(dir, { recursive: true, force: true });
}

async function recordSite(browser, name, siteDir, tag, actions) {
  const D = segDur(name); const dir = `seg/tmp-${name}`; fs.rmSync(dir, { recursive: true, force: true });
  const { server, base } = await serve(siteDir);
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 }, recordVideo: { dir, size: { width: 1280, height: 720 } } });
  const p = await ctx.newPage();
  await p.addInitScript(([cap, tag]) => { window.__cap = cap; window.__tag = tag; }, [NAR[name], tag]);
  await p.goto(base + '/menu.html'); await p.evaluate(OVERLAY);
  const t0 = Date.now(); await actions(p, base);
  const left = D * 1000 + 600 - (Date.now() - t0); if (left > 0) await p.waitForTimeout(left);
  const v = p.video(); await ctx.close(); server.close();
  await v.saveAs(`seg/${name}.raw.webm`); fs.rmSync(dir, { recursive: true, force: true });
}
const press = async (p, k, n = 1, gap = 450) => { for (let i = 0; i < n; i++) { await p.keyboard.press(k); await p.evaluate(k => window.__key && window.__key(k), k); await p.waitForTimeout(gap); } };

(async () => {
  const browser = await chromium.launch({ channel: 'chrome' }).catch(() => chromium.launch());
  const only = process.argv[2];
  for (const n of Object.keys(slides)) if (!only || only === n) await recordSlide(browser, n);
  if (!only || only === 's02_problem') await recordSite(browser, 's02_problem', REPO + '/studio/client-site', 'Real site · original (before)', async p => {
    await p.waitForTimeout(500); await press(p, 'Tab', 10, 700); await p.mouse.move(640, 500);
    await p.evaluate(() => { document.querySelectorAll('.add-btn').forEach(b => b.style.boxShadow = '0 0 0 4px #ff3b30'); document.getElementById('kbd').textContent = 'Red: "Add to order" — never reached by Tab'; });
  });
  if (!only || only === 's10_after') await recordSite(browser, 's10_after', R + '/team/final-site', 'Real site · after the team\'s fixes', async p => {
    await p.waitForTimeout(300);
    for (let i = 0; i < 25; i++) { await p.keyboard.press('Tab'); const ok = await p.evaluate(() => document.activeElement.classList.contains('add-btn')); await p.evaluate(() => window.__key('Tab')); if (ok) break; await p.waitForTimeout(90); }
    await p.waitForTimeout(700); await press(p, 'Enter', 1, 900); await press(p, 'Tab', 1, 600); await press(p, 'Enter', 1, 1200); await press(p, 'Escape', 1, 800);
  });
  await browser.close();
  console.log('recorded', fs.readdirSync('seg').filter(f => f.endsWith('.raw.webm')).join(' '));
})().catch(e => { console.error(e); process.exit(1); });
