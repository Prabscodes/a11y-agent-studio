// Build the silent picture track of the demo video (v2, from the LIVE Herdr run) and write the segment
// timings the voice-over helper uses. The voice-over helper (voiceover/server.py) then adds your voice and captions.
// Usage, from the repo root:
//   node video/live-slides.js <rehearsal-demo.mp4> <herdr-recording.mkv> video/demo.mp4
//   <rehearsal-demo.mp4> supplies the title, problem and team segments; <herdr-recording.mkv> is the raw Herdr screen
//   recording (rec-start.epoch next to it). Segment texts and lengths come from SCRIPT below.
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const ROOT = path.resolve(__dirname, '..');
const { chromium } = require(ROOT + '/node_modules/playwright');
const { serve } = require(ROOT + '/studio/tools/lib');
const [BASE, RAW, OUT] = process.argv.slice(2).map(p => path.resolve(p));
const L = ROOT + '/evaluation/live-run-2026-12-10';
const FONT = '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf';

// id, seconds, narration. About 2.3 spoken words per second at most.
const SCRIPT = [
  ['s01_title', 8.5, "Some users can only use a keyboard or a screen reader, and a lot of small shop sites lock them out."],
  ['s02_problem', 9.5, "My client's a bakery. Its custom site uses clickable boxes instead of real buttons, so pressing Tab skips right past Add to order."],
  ['s03_team', 13.5, "Full audits cost more than most small shops can pay, so my whole staff is AI agents. I only talk to the coordinator, and it hands out jobs: audit, fix, review and report."],
  ['s04_herdr', 11.0, "Here's a live run. One command opens Codex and Claude Code agents, each in their own terminal, and the coordinator writes each one a task file."],
  ['s05_audit', 10.0, "First, the auditor runs axe, an automated scanner, and gets seventy-three hits. Then it checks by hand and narrows it to twenty-two real barriers."],
  ['s05b_roles', 10.0, "Each agent's role file sets its job, inputs, outputs and quality bar. The reviewer's one says: assume every fix is broken until it's proven."],
  ['s06_reject', 10.0, "The reviewer's a different model, so no one grades their own work. It caught the form accepting a half-typed email, and sent it back."],
  ['s07_report', 10.5, "It also checks the client report against what was tested. It caught an untested screen reader claim, then flagged two small fixes for me."],
  ['s08_grader', 12.5, "Then I gave the same job to a single AI. Both passed eleven hidden tests, but the solo one still accepted that broken email, and lost keyboard focus on the map."],
  ['s09_verdict', 8.0, "So the team doesn't fix better. It checks better, and it catches mistakes before the client ever sees them."],
  ['s10_after', 7.5, "Now a keyboard user can add bread, fill in the form, and place the order, no mouse needed."],
  ['s11_close', 8.5, "One honest limit: tests can check for accessibility, but they can't prove it. Real people still need to try it."],
];
let t = 0; const SEGS = SCRIPT.map(([id, dur, text]) => { const s = { id, start: +t.toFixed(3), dur, text }; t += dur; return s; });
const S = Object.fromEntries(SEGS.map(s => [s.id, s]));

const css = fs.readFileSync(__dirname + '/style.css', 'utf8');
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const TAG = '<div class="tag">Live run in Herdr · real files · Codex audits and reviews, Claude Code fixes and reports</div>';
const page = body => `<!doctype html><html><head><meta charset="utf-8"><style>${css}</style></head><body>${body}
<script>const t0=performance.now();function tick(){const t=(performance.now()-t0)/1000;document.querySelectorAll('[data-at]').forEach(e=>{if(t>=+e.dataset.at)e.classList.add('show')});requestAnimationFrame(tick)}tick();</script></body></html>`;
const findings = fs.readFileSync(L + '/team/output/findings.md', 'utf8').split('\n').filter(l => /^\| A-\d+/.test(l)).map(l => l.split('|').map(x => x.trim()));
const sevColor = s => ({ Critical: '#ff7b72', Serious: '#e3b341', Moderate: '#79c0ff' }[s] || '#ccc');
const role = fs.readFileSync(ROOT + '/studio/roles/reviewer.md', 'utf8');
const sect = name => (role.split('\n## ').find(x => x.startsWith(name)) || '').split('\n').slice(1).join(' ').trim();
const firstSentence = s => s.split(/(?<=\.)\s/)[0];

const slides = {
  s05_audit: page(`${TAG}<div class="slide" style="padding-top:50px"><h2 style="margin-bottom:10px">Audit: ${findings.length} barriers, each with evidence</h2><div class="doc" style="padding:8px 18px"><div class="fn">output/findings.md</div>
    <table style="font-size:12px;color:#2b2b2b">${findings.map((f, i) => `<tr class="fade" data-at="${(0.3 + i * 0.18).toFixed(2)}"><td style="padding:0 8px" class="mono">${f[1]}</td><td style="padding:0 8px">${esc(f[2]).replace(/`/g, '')}</td><td style="padding:0 8px;color:${sevColor(f[4])};font-weight:700;background:#2b2b2b">${f[4]}</td></tr>`).join('')}</table></div></div>`),
  s05b_roles: page(`<div class="tag">Real role file · studio/roles/reviewer.md (each of the 5 roles has one)</div><div class="slide" style="padding-top:50px"><h2 style="margin-bottom:12px">Prompt design: one role file per agent</h2>
    <div class="doc" style="font-size:17px;line-height:1.5;padding:16px 24px"><div class="fn">studio/roles/reviewer.md</div>
    <div class="fade" data-at="0.6"><b>## Job</b> ${esc(sect('Job')).replace('assume each fix is incomplete until you have evidence that it works', '<mark>assume each fix is incomplete until you have evidence that it works</mark>')}</div>
    <div class="fade" data-at="2.0" style="margin-top:8px"><b>## Inputs</b> task file, findings, fix notes, earlier reviews, the fixed and original site</div>
    <div class="fade" data-at="3.2" style="margin-top:8px"><b>## Output</b> ${esc(firstSentence(sect('Output').replace(/`/g, '')))} <mark>The first line must be exactly VERDICT: APPROVE or VERDICT: REJECT.</mark></div>
    <div class="fade" data-at="4.6" style="margin-top:8px"><b>## Quality bar</b> ${esc(sect('Quality bar').split('- ')[1] || '').replace(/`/g, '')}</div></div>
    <div class="fade sub" data-at="6.2" style="margin-top:14px;font-size:18px">Techniques: role prompting · output contract · adversarial framing · evidence-grounded checks · a different AI as reviewer</div></div>`),
  s06_reject: page(`${TAG}<div class="slide"><h2>Send-back 1: code review (Codex)</h2>
    <div class="doc"><div class="fn">output/review-round-1.md</div><span class="verdict rej">VERDICT: REJECT</span>
    <p class="fade" data-at="2.0"><b>R1. Reject an invalid email before the order succeeds.</b><br>With the email set to <span class="mono">dana@</span>, the browser itself says the address is invalid, <mark>yet pressing Place order shows "Thanks."</mark></p></div>
    <div class="doc fade" data-at="7.5" style="margin-top:18px"><div class="fn">output/review-round-2.md</div><span class="verdict app">VERDICT: APPROVE</span> <span style="margin-left:12px">The round 1 email rejection is resolved.</span></div></div>`),
  s07_report: page(`${TAG}<div class="slide"><h2>Send-back 2: report fact-check (Codex)</h2>
    <div class="doc"><div class="fn">output/report-review-round-1.md</div><span class="verdict rej">VERDICT: REJECT</span>
    <p class="fade" data-at="1.8" style="margin:10px 0 0"><b>P1.</b> The draft <mark>implied screen-reader and phone-zoom results</mark> that nobody had tested.</p></div>
    <div class="doc fade" data-at="5.0" style="margin-top:16px"><div class="fn">output/report-review-round-2.md</div><span class="verdict rej">VERDICT: REJECT</span>
    <p style="margin:10px 0 0">Two small wording issues left. The loop stops at two rounds and hands them to me.</p></div></div>`),
  s08_grader: page(`<div class="tag">Live-run results, condensed onto one screen · grader never shown to any agent</div><div class="slide"><h2>Hidden grader: team vs one prompt</h2><div class="term">${[
    ['<span class="b">$ node evaluation/grade.js</span> <span class="y">original site</span>', 0.3], ['  axe WCAG violations: <span class="r">73</span>   manual checks: <span class="r">0/11</span>', 1.0],
    ['<span class="b">$ node evaluation/grade.js</span> <span class="y">agent team (Herdr)</span>', 2.6], ['  axe WCAG violations: <span class="g">0</span>    manual checks: <span class="g">11/11</span>   invisible focus stops: <span class="g">0</span>', 3.3],
    ['<span class="b">$ node evaluation/grade.js</span> <span class="y">single prompt (Claude)</span>', 5.6], ['  axe WCAG violations: <span class="g">0</span>    manual checks: <span class="g">11/11</span>   invisible focus stops: <span class="r">1</span> <span class="r">(map iframe)</span>', 6.3], ['  <span class="r">email "dana@" still places an order</span> <span class="y">(checked after the run)</span>', 7.4]
  ].map(([l, a]) => `<div class="fade" data-at="${a}">${l}</div>`).join('')}</div>
    <div class="fade sub" data-at="8.5" style="margin-top:14px;font-size:17px">"Invisible focus stops" is an extra measurement, not one of the 11 tests written before the runs. One run per condition.</div></div>`),
  s09_verdict: page(`<div class="slide"><h2>Verdict: the team's value is checking</h2>
    <table><tr><th></th><th>Agent team</th><th>Single prompt</th></tr>
    <tr><td>Scanner violations left</td><td>0</td><td>0</td></tr>
    <tr><td>Hidden manual tests</td><td>11/11</td><td>11/11</td></tr>
    <tr><td>Invisible focus stops</td><td>0</td><td style="color:#ff7b72">1</td></tr>
    <tr class="fade" data-at="1.5"><td>Own mistakes caught before delivery</td><td style="color:#7ee787">2 (bad email accepted, report overclaim)</td><td>no review step; shipped the same email bug</td></tr>
    <tr class="fade" data-at="4.0"><td>Time</td><td colspan="2" style="color:#cfd8d2">Not comparable: the live run sat waiting for my approvals</td></tr></table></div>`),
  s11_close: page(`<div class="slide" style="display:flex;flex-direction:column;justify-content:center">
    <h2>Honest limits</h2><div class="sub" style="font-size:24px;line-height:1.6">• A clean scan is not proof of WCAG conformance. Nothing was tested with real screen-reader users.<br>• One run per condition. The live run needed me to answer tool permission prompts.</div>
    <div class="fade mono" data-at="2.0" style="margin-top:30px;font-size:22px;color:#e8c27a">github.com/Prabscodes/a11y-agent-studio</div></div>`),
};

const TMP = fs.mkdtempSync(path.join(require('os').tmpdir(), 'demo-v2-'));
const ff = args => execFileSync('ffmpeg', ['-y', '-v', 'error', ...args], { stdio: 'inherit' });
const NORM = 'fps=30,scale=1280:720:force_original_aspect_ratio=decrease,pad=1280:720:(ow-iw)/2:(oh-ih)/2:color=0x0f1d17,format=yuv420p';
// Every segment becomes an exact-length 1280x720 30 fps clip; short recordings hold their last frame.
const fit = (input, inArgs, filter, s) => { const out = path.join(TMP, s.id + '.mp4');
  ff([...inArgs, '-i', input, '-vf', `${filter ? filter + ',' : ''}${NORM},tpad=stop_mode=clone:stop_duration=5,trim=0:${s.dur},setpts=PTS-STARTPTS`, '-an', '-c:v', 'libx264', '-crf', '18', '-preset', 'medium', out]); return out; };

async function rec(browser, id, fn) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 }, recordVideo: { dir: path.join(TMP, 'v-' + id), size: { width: 1280, height: 720 } } });
  const p = await ctx.newPage(); const v = p.video(); await fn(p); await ctx.close();
  const raw = path.join(TMP, id + '.webm'); await v.saveAs(raw); return raw;
}
const OVERLAY = `(() => { const b=document.createElement('div'); b.id='kbd'; b.style.cssText='position:fixed;right:16px;top:16px;z-index:99999;background:rgba(0,0,0,.85);color:#fff;font:16px DejaVu Sans Mono,monospace;padding:8px 12px;border-radius:8px;max-width:620px';
  const t=document.createElement('div'); t.style.cssText='position:fixed;top:16px;left:16px;z-index:99999;background:#e8c27a;color:#1b1b1b;font:700 15px DejaVu Sans,sans-serif;padding:5px 12px;border-radius:14px'; t.textContent=window.__tag||'';
  document.body.append(b,t); window.__key=k=>{const el=document.activeElement; const d=!el||el===document.body?'(page body)':el.tagName.toLowerCase()+' "'+(el.getAttribute('aria-label')||el.id||el.textContent||'').trim().slice(0,24)+'"'; b.textContent='key: '+k+'   focus → '+d;}; window.__key('—'); })()`;

(async () => {
  const clips = {};
  // 1-3: reuse the title, problem and team segments of the earlier video, with their old burned-in captions covered.
  for (const [id, from] of [['s01_title', 0], ['s02_problem', 8.61], ['s03_team', 20.53]]) clips[id] = fit(BASE, ['-ss', String(from), '-t', String(S[id].dur + 0.5)], 'drawbox=x=0:y=ih-132:w=iw:h=132:color=0x262626:t=fill', S[id]);
  // 4: Herdr. 12 s of the start at 2x (command typed, panes open), then the coordinator pane up close writing and
  // dispatching a task file, 50 s at 10x. Recording times come from rec-start.epoch.
  const recStart = +fs.readFileSync(path.join(path.dirname(RAW), 'rec-start.epoch'), 'utf8');
  const dispatchAt = Math.round(Date.parse('2026-12-10T17:52:20-08:00') / 1000) - recStart;
  const a = path.join(TMP, 'h1.mp4'), b = path.join(TMP, 'h2.mp4');
  ff(['-ss', '0', '-t', '12', '-i', RAW, '-vf', `setpts=PTS/2,${NORM}`, '-an', '-c:v', 'libx264', '-crf', '18', a]);
  ff(['-ss', String(dispatchAt), '-t', '50', '-i', RAW, '-vf', `crop=880:495:236:20,setpts=PTS/10,${NORM}`, '-an', '-c:v', 'libx264', '-crf', '18', b]);
  const lab = (txt) => `drawbox=x=16:y=14:w=${16 + txt.length * 9.6}:h=32:color=0xe8c27a:t=fill,drawtext=fontfile=${FONT}:text='${txt}':fontcolor=0x1b1b1b:fontsize=17:x=26:y=21`;
  const h = path.join(TMP, 'h.mp4');
  ff(['-i', a, '-i', b, '-filter_complex', `[0:v]${lab('Live run in Herdr · one command starts the team · sped up 2x')}[x];[1:v]${lab('Coordinator pane · writes the reviewer task file and hands it off · sped up 10x')}[y];[x][y]concat=n=2:v=1[v]`, '-map', '[v]', '-c:v', 'libx264', '-crf', '18', h]);
  clips.s04_herdr = fit(h, [], '', S.s04_herdr);

  const browser = await chromium.launch();
  for (const id of Object.keys(slides)) {
    const html = path.join(TMP, id + '.html'); fs.writeFileSync(html, slides[id]);
    clips[id] = fit(await rec(browser, id, async p => { await p.goto('file://' + html); await p.waitForTimeout(S[id].dur * 1000 + 700); }), [], 'trim=start=0.6,setpts=PTS-STARTPTS', S[id]);
  }
  // 10: the fixed site, by keyboard only: add sourdough, go to the order page, fill the form, place the order.
  const { server, base } = await serve(L + '/team/final-site');
  clips.s10_after = fit(await rec(browser, 's10_after', async p => {
    const key = async (k, wait = 120) => { await p.keyboard.press(k); await p.evaluate(k => window.__key && window.__key(k), k); await p.waitForTimeout(wait); };
    await p.addInitScript(() => { window.__tag = "Real site · after the live team's fixes · keyboard only"; });
    await p.goto(base + '/menu.html'); await p.evaluate(OVERLAY); await p.waitForTimeout(300);
    for (let i = 0; i < 25; i++) { await key('Tab', 60); if (await p.evaluate(() => document.activeElement.classList.contains('add-btn'))) break; }
    await key('Enter', 500);
    await p.goto(base + '/order.html'); await p.evaluate(OVERLAY); await p.waitForTimeout(200);
    const tabTo = async id => { for (let i = 0; i < 30 && await p.evaluate(() => document.activeElement.id) !== id; i++) await key('Tab', 30); };
    for (const [id, text] of [['name', 'Dana Lee'], ['email', 'dana@example.com'], ['phone', '555 0142']]) { await tabTo(id); await p.keyboard.type(text, { delay: 18 }); }
    await tabTo('pickup_date'); await p.keyboard.type('12182026', { delay: 25 });
    await tabTo('pickup_time'); await key('ArrowDown', 150); await key('ArrowDown', 150);
    await p.evaluate(() => document.querySelector('button[type=submit]').scrollIntoView({ block: 'center' }));
    await p.focus('button[type=submit]'); await p.evaluate(() => window.__key('Tab')); await p.waitForTimeout(300); await key('Enter', 400);
    await p.evaluate(() => document.getElementById('order-success').scrollIntoView({ block: 'center' }));
    await p.waitForTimeout(2500);
  }), [], 'trim=start=0.6,setpts=PTS-STARTPTS', S.s10_after);
  server.close(); await browser.close();

  // Join in order, with a silent stereo track so the voice-over helper always finds audio.
  const list = path.join(TMP, 'list.txt'); fs.writeFileSync(list, SEGS.map(s => `file '${clips[s.id]}'`).join('\n'));
  ff(['-f', 'concat', '-safe', '0', '-i', list, '-f', 'lavfi', '-i', 'anullsrc=r=48000:cl=stereo', '-c:v', 'copy', '-c:a', 'aac', '-shortest', '-movflags', '+faststart', OUT]);
  // Keep transcripts of existing takes (caption, caption_take) when the script is unchanged for that line.
  const segFile = __dirname + '/voiceover/segments.json';
  const prev = fs.existsSync(segFile) ? Object.fromEntries(JSON.parse(fs.readFileSync(segFile)).map(s => [s.id, s])) : {};
  fs.writeFileSync(segFile, JSON.stringify(SEGS.map(s => prev[s.id] && prev[s.id].text === s.text && prev[s.id].caption
    ? { ...s, caption: prev[s.id].caption, caption_take: prev[s.id].caption_take } : s), null, 1));
  fs.rmSync(TMP, { recursive: true, force: true });
  console.log(`Wrote ${OUT} (${t.toFixed(1)} s) and voiceover/segments.json`);
})().catch(e => { console.error(e); process.exit(1); });
