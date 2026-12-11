// Harbor Access Studio: replay of a recorded run. No dependencies.
(function () {
  'use strict';

  var ROLES = [
    { name: 'Coordinator', tool: 'Claude Code', file: 'coordinator.md', job: 'Turns the request into task files, hands them out through Herdr and enforces the review loop.' },
    { name: 'Auditor', tool: 'Codex', file: 'auditor.md', job: 'Finds barriers with an automated scan, a keyboard walk and manual checks, with evidence for each.' },
    { name: 'Fixer', tool: 'Claude Code', file: 'fixer.md', job: 'Fixes each finding in a working copy without breaking the site\'s normal behaviour.' },
    { name: 'Reviewer', tool: 'Codex', file: 'reviewer.md', job: 'Re-tests the fixes and fact-checks the report. Says APPROVE or REJECT and sends work back.' },
    { name: 'Reporter', tool: 'Claude Code', file: 'reporter.md', job: 'Writes the owner a plain-English report that claims only what was tested.' }
  ];

  var T = 'run/tasks/', O = 'run/output/';
  var STEPS = [
    { title: 'The client asks for help', who: 'Boss → Coordinator', tool: 'Claude Code',
      text: 'The owner of Harbor & Pine Bakery says a customer could not reach the "Add to order" buttons by keyboard or order with a screen reader. The coordinator reads the brief and plans the work.',
      files: [['Client brief', 'studio/CLIENT-BRIEF.md'], ['Coordinator instructions', 'studio/roles/coordinator.md']] },
    { title: 'Audit the site', who: 'Coordinator → Auditor', tool: 'Codex',
      text: 'The auditor scans all three pages at desktop and phone width, walks them by keyboard and checks the code. It reports 22 barriers, 3 of them critical: the "Add to order" buttons, the pickup-time picker and the order form errors could not be used by keyboard or understood without colour. The automated scan flagged 73 WCAG A/AA hits.',
      files: [['Task 01: audit', T + '01-audit.md'], ['Findings (output)', O + 'findings.md']] },
    { title: 'Fix, round 1', who: 'Coordinator → Fixer', tool: 'Claude Code',
      text: 'The fixer works through all 22 findings in a working copy and checks that the 10 normal-use tests still pass.',
      files: [['Task 02: fix round 1', T + '02-fix-round-1.md'], ['Fix notes round 1', O + 'fix-notes-round-1.md']] },
    { title: 'Code review, round 1', who: 'Coordinator → Reviewer', tool: 'Codex', verdict: 'REJECT',
      text: 'The reviewer re-tests every fix and finds a real defect: the order form still accepts the email "dana@" and says "Thanks". It sends the work back with one required fix.',
      files: [['Task 03: review round 1', T + '03-review-round-1.md'], ['Review round 1', O + 'review-round-1.md']] },
    { title: 'Fix, round 2', who: 'Coordinator → Fixer', tool: 'Claude Code',
      text: 'The fixer makes the email check use the browser\'s own validity test, so a malformed address shows an error and no order is placed.',
      files: [['Task 02: fix round 2', T + '02-fix-round-2.md'], ['Fix notes round 2', O + 'fix-notes-round-2.md']] },
    { title: 'Code review, round 2', who: 'Coordinator → Reviewer', tool: 'Codex', verdict: 'APPROVE',
      text: 'The email bug is resolved. The automated scan shows 0 WCAG A/AA violations and all 10 normal-use tests pass. The reviewer approves the site.',
      files: [['Task 03: review round 2', T + '03-review-round-2.md'], ['Review round 2', O + 'review-round-2.md']] },
    { title: 'Write the client report', who: 'Coordinator → Reporter', tool: 'Claude Code',
      text: 'The reporter writes a plain-English report for the owner: what was wrong, what changed, and what still needs a human to test. Its first draft was replaced in round 2, so only the final text is saved.',
      files: [['Task 04: report', T + '04-report.md'], ['Reporter instructions', 'studio/roles/reporter.md']] },
    { title: 'Report review, round 1', who: 'Coordinator → Reviewer', tool: 'Codex', verdict: 'REJECT',
      text: 'The reviewer fact-checks every sentence against the evidence. It rejects the draft because it implied real screen-reader and zoom results that nobody had tested.',
      files: [['Task 05: report review round 1', T + '05-report-review-round-1.md'], ['Report review round 1', O + 'report-review-round-1.md']] },
    { title: 'Report, round 2', who: 'Coordinator → Reporter', tool: 'Claude Code',
      text: 'The reporter limits screen-reader claims to what was checked in the code and lists real screen-reader, zoom and device testing as work for a human.',
      files: [['Task 04: report round 2', T + '04-report-round-2.md'], ['Client report as shipped', O + 'client-report.md']] },
    { title: 'Report review, round 2', who: 'Coordinator → Reviewer', tool: 'Codex', verdict: 'REJECT',
      text: 'Still rejected, on two small points: the summary had five sentences instead of three or four, and one sentence said the "cursor moves" to the first problem field. The run hit its two-round limit, so the report went out with these two points open.',
      files: [['Task 05: report review round 2', T + '05-report-review-round-2.md'], ['Report review round 2', O + 'report-review-round-2.md']] },
    { title: 'Delivered to the client', who: 'Coordinator → Boss', tool: 'Claude Code',
      text: 'The client gets the fixed site and the report. Afterwards the boss closed the two open wording points by hand and discloses it: that edited copy is "client-report-final.md". Try the fixed site below.',
      files: [['Client report as shipped', O + 'client-report.md'], ['Report after the boss\'s edit', O + 'client-report-final.md'], ['Run settings', 'run/RUN-INFO.md']],
      link: ['#compare', 'Try the fixed site'] }
  ];

  function esc(s) {
    return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function el(tag, attrs, text) {
    var e = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) { e.setAttribute(k, attrs[k]); });
    if (text != null) e.textContent = text;
    return e;
  }

  // ---- Tiny Markdown renderer (headings, lists, tables, code, quotes, inline) ----
  function inline(s) {
    var codes = [];
    s = s.replace(/`([^`]+)`/g, function (m, c) { codes.push(c); return '\u0000' + (codes.length - 1) + '\u0000'; });
    s = esc(s);
    s = s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
         .replace(/(^|[^*\w])\*([^*\s][^*]*)\*/g, '$1<em>$2</em>')
         .replace(/\[([^\]]+)\]\((https?:[^)\s]+)\)/g, '<a href="$2">$1</a>')
         .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '$1');
    return s.replace(/\u0000(\d+)\u0000/g, function (m, i) { return '<code>' + esc(codes[+i]) + '</code>'; });
  }
  function md(src) {
    var lines = src.replace(/\r/g, '').split('\n'), out = [], i = 0;
    function isTableSep(l) { return /^\s*\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)*\|?\s*$/.test(l); }
    function cells(l) { return l.trim().replace(/^\||\|$/g, '').split('|').map(function (c) { return c.trim(); }); }
    while (i < lines.length) {
      var l = lines[i];
      if (/^```/.test(l)) {
        var buf = []; i++;
        while (i < lines.length && !/^```/.test(lines[i])) buf.push(lines[i++]);
        i++; out.push('<pre><code>' + esc(buf.join('\n')) + '</code></pre>'); continue;
      }
      var h = /^(#{1,6})\s+(.*)$/.exec(l);
      if (h) { var lv = Math.min(h[1].length + 2, 6); out.push('<h' + lv + '>' + inline(h[2]) + '</h' + lv + '>'); i++; continue; }
      if (/^\s*(---|\*\*\*)\s*$/.test(l)) { out.push('<hr>'); i++; continue; }
      if (/^\s*\|/.test(l) && i + 1 < lines.length && isTableSep(lines[i + 1])) {
        var head = cells(l); i += 2;
        var t = '<div class="table-wrap" tabindex="0" role="region" aria-label="Table"><table><thead><tr>' +
          head.map(function (c) { return '<th scope="col">' + inline(c) + '</th>'; }).join('') + '</tr></thead><tbody>';
        while (i < lines.length && /^\s*\|/.test(lines[i])) {
          t += '<tr>' + cells(lines[i]).map(function (c) { return '<td>' + inline(c) + '</td>'; }).join('') + '</tr>'; i++;
        }
        out.push(t + '</tbody></table></div>'); continue;
      }
      if (/^\s*>/.test(l)) {
        var q = [];
        while (i < lines.length && /^\s*>/.test(lines[i])) q.push(lines[i++].replace(/^\s*>\s?/, ''));
        out.push('<blockquote>' + md(q.join('\n')) + '</blockquote>'); continue;
      }
      var lm = /^\s*([-*+]|\d+[.)])\s+/.exec(l);
      if (lm) {
        var ordered = /\d/.test(lm[1]), items = [];
        while (i < lines.length && (/^\s*([-*+]|\d+[.)])\s+/.test(lines[i]) || (/^\s{2,}\S/.test(lines[i]) && items.length))) {
          var m = /^\s*(?:[-*+]|\d+[.)])\s+(.*)$/.exec(lines[i]);
          if (m) items.push(m[1]); else items[items.length - 1] += ' ' + lines[i].trim();
          i++;
        }
        var tagL = ordered ? 'ol' : 'ul';
        out.push('<' + tagL + '>' + items.map(function (it) {
          var cb = /^\[( |x|X)\]\s+(.*)$/.exec(it);
          if (cb) return '<li class="check ' + (cb[1] === ' ' ? 'no' : 'yes') + '"><span class="sr">' + (cb[1] === ' ' ? 'Not met: ' : 'Met: ') + '</span>' + inline(cb[2]) + '</li>';
          return '<li>' + inline(it) + '</li>';
        }).join('') + '</' + tagL + '>');
        continue;
      }
      if (!l.trim()) { i++; continue; }
      var p = [];
      while (i < lines.length && lines[i].trim() && !/^(#{1,6}\s|```|\s*>|\s*([-*+]|\d+[.)])\s+|\s*\|)/.test(lines[i])) p.push(lines[i++].trim());
      if (!p.length) p.push(lines[i++].trim());
      var para = inline(p.join(' '));
      para = para.replace(/^VERDICT: (APPROVE|REJECT)$/, '<span class="badge $1">VERDICT: $1</span>');
      out.push('<p>' + para + '</p>');
    }
    return out.join('\n');
  }

  // ---- File viewer dialog ----
  var dlg = document.getElementById('viewer'), opener = null, loadId = 0;
  function openFile(path, title, from) {
    opener = from || document.activeElement;
    document.getElementById('viewer-title').textContent = title;
    document.getElementById('viewer-path').textContent = path.replace(/^run\//, 'evaluation/live-run-2026-12-10/team/').replace('team/baseline-report.md', 'baseline/report.md').replace('team/RUN-INFO.md', 'RUN-INFO.md').replace('team/comparison.md', 'comparison.md');
    var body = document.getElementById('viewer-body');
    body.innerHTML = '<p>Loading…</p>';
    if (typeof dlg.showModal === 'function') dlg.showModal(); else dlg.setAttribute('open', '');
    document.getElementById('viewer-close').focus();
    var id = ++loadId;
    fetch(path).then(function (r) { if (!r.ok) throw new Error(r.status); return r.text(); })
      .then(function (t) { if (id === loadId) { body.innerHTML = md(t); body.scrollTop = 0; } })
      .catch(function () { if (id === loadId) body.innerHTML = '<p>Could not load this file. It is in the GitHub repository.</p>'; });
  }
  function closeFile() { loadId++; if (dlg.open) dlg.close(); }
  dlg.addEventListener('close', function () { if (opener && opener.focus) opener.focus(); });
  dlg.addEventListener('click', function (e) { if (e.target === dlg) closeFile(); });
  document.getElementById('viewer-close').addEventListener('click', closeFile);
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-open]');
    if (b) { e.preventDefault(); openFile(b.getAttribute('data-open'), b.getAttribute('data-title') || b.textContent, b); }
  });

  // ---- Roles ----
  var rolesEl = document.getElementById('roles');
  ROLES.forEach(function (r) {
    var li = el('li', { 'class': 'role' });
    var h = el('h4', {}, r.name); li.appendChild(h);
    li.appendChild(el('p', { 'class': 'tool ' + (r.tool === 'Codex' ? 'codex' : 'claude') }, r.tool));
    li.appendChild(el('p', {}, r.job));
    var b = el('button', { type: 'button', 'class': 'link', 'data-open': 'studio/roles/' + r.file, 'data-title': r.name + ' instructions' }, 'Read its instructions');
    b.appendChild(el('span', { 'class': 'sr' }, ' (' + r.name + ')'));
    li.appendChild(b);
    rolesEl.appendChild(li);
  });

  // ---- Replay stepper ----
  var stepsEl = document.getElementById('steps'), stage = document.getElementById('stage'), cur = 0;
  STEPS.forEach(function (s, i) {
    var li = el('li');
    var b = el('button', { type: 'button', 'class': 'step', 'data-i': String(i) });
    b.appendChild(el('span', { 'class': 'step-n', 'aria-hidden': 'true' }, String(i + 1)));
    var lab = el('span', { 'class': 'step-t' }, s.title);
    b.appendChild(lab);
    if (s.verdict) b.appendChild(el('span', { 'class': 'badge ' + s.verdict }, s.verdict));
    b.addEventListener('click', function () { show(i, true); });
    li.appendChild(b); stepsEl.appendChild(li);
  });
  function show(i, focusStage) {
    cur = i;
    var s = STEPS[i];
    Array.prototype.forEach.call(stepsEl.querySelectorAll('.step'), function (b, j) {
      if (j === i) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current');
    });
    stage.innerHTML = '';
    var head = el('div', { 'class': 'stage-head' });
    head.appendChild(el('p', { 'class': 'count' }, 'Step ' + (i + 1) + ' of ' + STEPS.length));
    var h = el('h3', { id: 'stage-h', tabindex: '-1' }, s.title); head.appendChild(h);
    var meta = el('p', { 'class': 'meta' });
    meta.appendChild(el('span', { 'class': 'who' }, s.who));
    meta.appendChild(el('span', { 'class': 'tool ' + (s.tool === 'Codex' ? 'codex' : 'claude') }, s.tool));
    if (s.verdict) meta.appendChild(el('span', { 'class': 'badge ' + s.verdict }, 'Verdict: ' + s.verdict));
    head.appendChild(meta);
    stage.appendChild(head);
    stage.appendChild(el('p', { 'class': 'stage-text' }, s.text));
    var files = el('ul', { 'class': 'files', 'aria-label': 'Files for this step' });
    s.files.forEach(function (f) {
      var li = el('li');
      li.appendChild(el('button', { type: 'button', 'class': 'file', 'data-open': f[1], 'data-title': f[0] }, f[0]));
      files.appendChild(li);
    });
    stage.appendChild(files);
    if (s.link) { var a = el('a', { href: s.link[0], 'class': 'btn primary' }, s.link[1]); stage.appendChild(a); }
    var nav = el('div', { 'class': 'stage-nav' });
    var prev = el('button', { type: 'button', 'class': 'btn' }, 'Previous step');
    var next = el('button', { type: 'button', 'class': 'btn primary' }, 'Next step');
    prev.disabled = i === 0; next.disabled = i === STEPS.length - 1;
    prev.addEventListener('click', function () { show(i - 1, true); });
    next.addEventListener('click', function () { show(i + 1, true); });
    nav.appendChild(prev); nav.appendChild(next);
    stage.appendChild(nav);
    if (focusStage) h.focus();
  }
  show(0, false);

  // ---- Before / after frames ----
  var NAMES = { team: "Team's fixed site", 'single-prompt': 'Single-prompt site' };
  function updateFrames() {
    var page = document.querySelector('input[name=page]:checked').value;
    var right = document.querySelector('input[name=right]:checked').value;
    var L = document.getElementById('left'), R = document.getElementById('right');
    if (L.getAttribute('src') !== 'original/' + page) L.src = 'original/' + page; document.getElementById('left-open').href = 'original/' + page;
    R.src = right + '/' + page; document.getElementById('right-open').href = right + '/' + page;
    R.title = NAMES[right] + ', after fixes';
    document.getElementById('right-h').textContent = NAMES[right];
    document.getElementById('right-sr').textContent = ' (' + NAMES[right].toLowerCase() + ')';
  }
  Array.prototype.forEach.call(document.querySelectorAll('input[name=page], input[name=right]'), function (r) {
    r.addEventListener('change', updateFrames);
  });

  // Move focus to a section when its nav link is used (helps screen reader and keyboard users).
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[href^="#"]');
    if (!a) return;
    var t = document.getElementById(a.getAttribute('href').slice(1));
    if (t) setTimeout(function () { t.focus({ preventScroll: true }); }, 0);
  });
})();
