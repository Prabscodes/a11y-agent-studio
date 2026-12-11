// Rebuild the evidence slides (5-9, 11) and the "after" site clip (10) from the LIVE Herdr run, then splice
// them into demo.mp4 in place of the rehearsal versions. Audio is untouched (the voice-over helper replaces it).
// Usage, from the repo root:  node video/live-slides.js video/demo.mp4 video/demo-live.mp4
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const ROOT = path.resolve(__dirname, '..');
const { chromium } = require(ROOT + '/node_modules/playwright');
const { serve } = require(ROOT + '/studio/tools/lib');
const [IN, OUT] = process.argv.slice(2).map(p => path.resolve(p));
const L = ROOT + '/evaluation/live-run-2026-12-10';
const SEGS = Object.fromEntries(JSON.parse(fs.readFileSync(__dirname + '/voiceover/segments.json')).map(s => [s.id, s]));
const css = fs.readFileSync(__dirname + '/style.css', 'utf8');
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const TAG = '<div class="tag">Live run in Herdr · real files · Codex audits and reviews, Claude Code fixes and reports</div>';
const page = (id, body) => `<!doctype html><html><head><meta charset="utf-8"><style>${css}</style></head><body>${body}<div class="cap">${esc(SEGS[id].text)}</div>
<script>const t0=performance.now();function tick(){const t=(performance.now()-t0)/1000;document.querySelectorAll('[data-at]').forEach(e=>{if(t>=+e.dataset.at)e.classList.add('show')});requestAnimationFrame(tick)}tick();</script></body></html>`;
const findings = fs.readFileSync(L + '/team/output/findings.md', 'utf8').split('\n').filter(l => /^\| A-\d+/.test(l)).map(l => l.split('|').map(x => x.trim()));
const sevColor = s => ({ Critical: '#ff7b72', Serious: '#e3b341', Moderate: '#79c0ff' }[s] || '#ccc');

const slides = {
  s05_audit: page('s05_audit', `${TAG}<div class="slide" style="padding-top:50px"><h2 style="margin-bottom:10px">Audit: ${findings.length} barriers, each with evidence</h2><div class="doc" style="padding:8px 18px"><div class="fn">output/findings.md</div>
    <table style="font-size:12px;color:#2b2b2b">${findings.map((f, i) => `<tr class="fade" data-at="${(0.5 + i * 0.25).toFixed(2)}"><td style="padding:0 8px" class="mono">${f[1]}</td><td style="padding:0 8px">${esc(f[2]).replace(/`/g, '')}</td><td style="padding:0 8px;color:${sevColor(f[4])};font-weight:700;background:#2b2b2b">${f[4]}</td></tr>`).join('')}</table></div></div>`),
  s06_reject: page('s06_reject', `${TAG}<div class="slide"><h2>Send-back 1: code review (Codex)</h2>
    <div class="doc"><div class="fn">output/review-round-1.md</div><span class="verdict rej">VERDICT: REJECT</span>
    <p class="fade" data-at="2.0"><b>R1. Reject an invalid email before the order succeeds.</b><br>With the email set to <span class="mono">dana@</span>, the browser itself says the address is invalid, <mark>yet pressing Place order shows "Thanks."</mark></p></div>
    <div class="doc fade" data-at="8.0" style="margin-top:18px"><div class="fn">output/review-round-2.md</div><span class="verdict app">VERDICT: APPROVE</span> <span style="margin-left:12px">The round 1 email rejection is resolved.</span></div></div>`),
  s07_report: page('s07_report', `${TAG}<div class="slide"><h2>Send-back 2: report fact-check (Codex)</h2>
    <div class="doc"><div class="fn">output/report-review-round-1.md</div><span class="verdict rej">VERDICT: REJECT</span>
    <p class="fade" data-at="1.8" style="margin:10px 0 0"><b>P1.</b> The draft <mark>implied screen-reader and phone-zoom results</mark> that nobody had tested.</p></div>
    <div class="doc fade" data-at="5.0" style="margin-top:16px"><div class="fn">output/report-review-round-2.md</div><span class="verdict rej">VERDICT: REJECT</span>
    <p style="margin:10px 0 0">Still one "cursor moves" wording and a five-sentence summary. Stopped at the two-round limit: <b>two small issues left open.</b></p></div></div>`),
  s08_grader: page('s08_grader', `<div class="tag">Live run · evaluation/compare.js · grader never shown to any agent</div><div class="slide"><h2>Hidden grader: team vs one prompt</h2><div class="term">${[
    ['<span class="b">$ node evaluation/grade.js</span> <span class="y">original site</span>', 0.3], ['  axe WCAG violations: <span class="r">73</span>   manual checks: <span class="r">0/11</span>', 1.0],
    ['<span class="b">$ node evaluation/grade.js</span> <span class="y">agent team (Herdr)</span>', 3.0], ['  axe WCAG violations: <span class="g">0</span>    manual checks: <span class="g">11/11</span>   invisible focus stops: <span class="g">0</span>', 3.7],
    ['<span class="b">$ node evaluation/grade.js</span> <span class="y">single prompt (Claude)</span>', 6.5], ['  axe WCAG violations: <span class="g">0</span>    manual checks: <span class="g">11/11</span>   invisible focus stops: <span class="r">1</span> <span class="r">(map iframe)</span>', 7.2]
  ].map(([l, a]) => `<div class="fade" data-at="${a}">${l}</div>`).join('')}</div>
    <div class="fade sub" data-at="10" style="margin-top:14px;font-size:17px">"Invisible focus stops" is an extra measurement from keyboard-walk, not one of the 11 checks written before the runs. One run per condition.</div></div>`),
  s09_verdict: page('s09_verdict', `<div class="slide"><h2>Verdict: the team's value is checking</h2>
    <table><tr><th></th><th>Agent team</th><th>Single prompt</th></tr>
    <tr><td>Scanner violations left</td><td>0</td><td>0</td></tr>
    <tr><td>Hidden manual checks</td><td>11/11</td><td>11/11</td></tr>
    <tr><td>Invisible focus stops</td><td>0</td><td style="color:#ff7b72">1</td></tr>
    <tr class="fade" data-at="1.5"><td>Mistakes caught by review</td><td style="color:#7ee787">bad email accepted · report overclaim</td><td>none (no reviewer)</td></tr>
    <tr class="fade" data-at="4.5"><td>Time</td><td colspan="2" style="color:#cfd8d2">Not comparable: the live run sat waiting for my approvals</td></tr></table></div>`),
  s11_close: page('s11_close', `<div class="slide" style="display:flex;flex-direction:column;justify-content:center">
    <h2>Honest limits</h2><div class="sub" style="font-size:24px;line-height:1.6">• A clean scan is not proof of WCAG conformance. Nothing was tested with real screen-reader users.<br>• One run per condition. The live run needed a human to answer approval prompts.</div>
    <div class="fade mono" data-at="2.5" style="margin-top:30px;font-size:20px;color:#e8c27a">github.com/Prabscodes/a11y-agent-studio</div></div>`),
};

const TMP = fs.mkdtempSync(path.join(require('os').tmpdir(), 'live-slides-'));
async function rec(browser, id, fn) {
  const dir = path.join(TMP, 'v-' + id);
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 }, recordVideo: { dir, size: { width: 1280, height: 720 } } });
  const p = await ctx.newPage(); const v = p.video();
  await fn(p); await ctx.close();
  const raw = path.join(TMP, id + '.webm'); await v.saveAs(raw); return raw;
}
const OVERLAY = `(() => { const b=document.createElement('div'); b.id='kbd'; b.style.cssText='position:fixed;right:16px;top:84px;z-index:99999;background:rgba(0,0,0,.85);color:#fff;font:16px DejaVu Sans Mono,monospace;padding:8px 12px;border-radius:8px;max-width:620px';
  const t=document.createElement('div'); t.style.cssText='position:fixed;top:84px;left:16px;z-index:99999;background:#e8c27a;color:#1b1b1b;font:700 15px DejaVu Sans,sans-serif;padding:5px 12px;border-radius:14px'; t.textContent=window.__tag||'';
  document.body.append(b,t); window.__key=k=>{const el=document.activeElement; const d=!el||el===document.body?'(page body)':el.tagName.toLowerCase()+' "'+(el.getAttribute('aria-label')||el.textContent||'').trim().slice(0,28)+'"'; b.textContent='key: '+k+'   focus → '+d;}; window.__key('—'); })()`;

(async () => {
  const browser = await chromium.launch();
  const clips = [];
  for (const id of Object.keys(slides)) {
    const s = SEGS[id], html = path.join(TMP, id + '.html'); fs.writeFileSync(html, slides[id]);
    // Playwright's recording starts ~0.6 s before the page paints; keep the tail.
    clips.push([s, await rec(browser, id, async p => { await p.goto('file://' + html); await p.waitForTimeout(s.dur * 1000 + 600); })]);
  }
  const s10 = SEGS.s10_after, { server, base } = await serve(L + '/team/final-site');
  clips.push([s10, await rec(browser, 's10_after', async p => {
    await p.addInitScript(() => { window.__tag = 'Real site · after the live team\'s fixes'; });
    await p.goto(base + '/menu.html'); await p.evaluate(OVERLAY); const t0 = Date.now();
    for (let i = 0; i < 25; i++) { await p.keyboard.press('Tab'); await p.evaluate(() => window.__key('Tab')); if (await p.evaluate(() => document.activeElement.classList.contains('add-btn'))) break; await p.waitForTimeout(90); }
    for (const k of ['Enter', 'Tab', 'Enter']) { await p.waitForTimeout(800); await p.keyboard.press(k); await p.evaluate(k => window.__key(k), k); }
    const left = s10.dur * 1000 + 600 - (Date.now() - t0); if (left > 0) await p.waitForTimeout(left);
  })]);
  server.close(); await browser.close();

  // Splice: keep the original video outside the replaced segments, original audio throughout.
  clips.sort((a, b) => a[0].start - b[0].start);
  const args = ['-y', '-v', 'error', '-i', IN]; clips.forEach(([, f]) => args.push('-i', f));
  const parts = []; let t = 0, k = 0;
  clips.forEach(([s], i) => {
    if (s.start > t + 0.01) parts.push(`[0:v]trim=${t}:${s.start},setpts=PTS-STARTPTS[p${k++}]`);
    parts.push(`[${i + 1}:v]fps=30,scale=1280:720,format=yuv420p,trim=start=0.6,setpts=PTS-STARTPTS,trim=0:${s.dur},setpts=PTS-STARTPTS[p${k++}]`);
    t = s.start + s.dur;
  });
  parts.push(`[0:v]trim=start=${t},setpts=PTS-STARTPTS[p${k++}]`);
  const graph = parts.join(';') + ';' + Array.from({ length: k }, (_, i) => `[p${i}]`).join('') + `concat=n=${k}:v=1[v]`;
  execFileSync('ffmpeg', [...args, '-filter_complex', graph, '-map', '[v]', '-map', '0:a', '-c:v', 'libx264', '-crf', '20', '-preset', 'medium', '-c:a', 'copy', '-movflags', '+faststart', OUT], { stdio: 'inherit' });
  fs.rmSync(TMP, { recursive: true, force: true });
  console.log('Wrote', OUT);
})().catch(e => { console.error(e); process.exit(1); });
