# Evaluation (instructor-facing, never shown to agents)

- `grade.js`: the hidden grader. `node evaluation/grade.js <siteDir> [--json out.json]`. It reports:
  1. axe-core WCAG A/AA violations and best-practice issues (desktop and mobile);
  2. 11 checks that axe cannot do (K1–K11: keyboard operation, dialog focus handling, `aria-expanded` and `aria-pressed` state, visible focus, text error messages, carousel pause, keyboard pickup-time selection, real labels, meaningful alt text, announced status message). Each check accepts several valid implementations;
  3. the 10 normal-use tests from `studio/tools/smoke.js` (regressions).
- Validity check: the original site scores **0/11** and 73 axe violations. `reference-fix/` (a reference fix prepared before any agent run) scores **11/11**, 0 axe, 10/10 smoke.
- Known gap: K5 (focus visible) only tabs through the first few stops of `index.html` and `order.html`, so it misses the invisible map-iframe focus stop that the team's reviewer caught in round 1. I left the grader unchanged after the runs so the scores stay pre-registered, and I report that defect separately.
- `walkthrough.js` (`npm run walkthrough -- <siteDir>`): an end-to-end visitor walkthrough written after the live run (every link, button and form; keyboard only; phone size). Not pre-registered. On the team's final site: 65 pass, 3 fail, 11 "extra" (nice-to-have behaviour such as an order total, not broken features); the failures are described in `docs/WRITEUP.md` 5b.
- `compare.js`: grades the team and baseline sites and prints the comparison table (run automatically by `scripts/watch-and-grade.sh`).
- `live-run-<date>/` (if present): a real Herdr run saved with `scripts/save-run.sh`; its `RUN-INFO.md` lists the tools, versions, verdicts and the comparison table.
- `baseline-prompt.md`: the single-prompt comparison (automated by `scripts/baseline.sh`).
- `rehearsal-2026-12-08/`: full dress-rehearsal outputs (task files, findings, both review rounds, fix notes, client report, final sites, grade JSON for every condition). In this rehearsal all agents were Claude models (Opus stood in for Codex as reviewer); see `docs/WRITEUP.md`.

| Condition | axe WCAG | axe BP | Manual (11) | Smoke (10) |
|---|---|---|---|---|
| Original | 73 | 39 | 0 | 10 |
| Reference fix | 0 | 0 | 11 | 10 |
| Single prompt, Sonnet | 0 | 0 | 10 (K7 pause button broken) | 10 |
| Single prompt, Opus | 0 | 0 | 11 | 10 |
| Team, after round 1 | 0 | 0 | 11 | 10 |
| Team, final (after send-back) | 0 | 0 | 11 | 10 |
