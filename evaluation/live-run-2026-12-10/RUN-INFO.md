# Live run saved 2026-12-10 19:04 PST

- Ran inside Herdr: yes
- Seats: auditor=codex, fixer=claude, reviewer=codex, reporter=claude, coordinator=claude, baseline=claude
- Codex sandbox setting: danger-full-access
- Versions: herdr: herdr 0.9.5 | claude: 2.1.341 (Claude Code) | codex: codex-cli 0.156.1 | opencode: opencode v2.0.16
- Code review verdicts: REJECT → APPROVE
- Report review verdicts: REJECT → REJECT


Generated 2026-12-11T03:04:36.633Z

| Measure | Agent team | Single prompt |
|---|---|---|
| axe WCAG A/AA violations (lower is better) | 0 | 0 |
| axe best-practice issues | 0 | 0 |
| Hidden manual checks passed (of 11) | 11 (failed: none) | 11 (failed: none) |
| Site still works: normal-use tests (of 10) | 10 | 10 |
| Extra: Tab stops with no visible focus | 0 | 1 (index.html:iframe) |
| Review rounds (verdicts) | REJECT → APPROVE | n/a (no reviewer) |
| Report review rounds (verdicts) | REJECT → REJECT | n/a (no reviewer) |
| Unqualified "compliant/certified" claims in report | none | none |
| Time (seconds, approx.) | 94051 | 317 |

A clean automated scan is not proof of WCAG conformance. One run per condition; results vary between runs.
