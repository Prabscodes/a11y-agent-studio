# Harbor Access Studio: a one-person AI accessibility company

CS4680 Assignment 5. I am the boss. A team of five AI agents running in **Herdr** (Claude Code and Codex) audits a small business website for accessibility barriers, fixes them, independently reviews the fixes (sending work back when they fall short), and writes the owner a plain-English report. The repo also includes a single-prompt baseline and a hidden grader to compare the two.

- **Write-up** (scenario, team design, review loop, comparison, prompt techniques, limitations): [`docs/WRITEUP.md`](docs/WRITEUP.md)
- **How to run it and record the demo:** [`docs/DEMO-SCRIPT.md`](docs/DEMO-SCRIPT.md)
- **Results and grader:** [`evaluation/README.md`](evaluation/README.md)

## Layout

```
studio/                  ← the agents' workspace (start Herdr here)
  CLIENT-BRIEF.md        client request, do-not-break hooks, honesty rule
  AGENTS.md, CLAUDE.md   shared rules (read automatically by Codex / Claude Code)
  roles/                 one instruction file per agent: job, inputs, outputs, quality bar
  templates/             task-file templates the coordinator fills in
  tasks/                 task files (handoffs), created during a run
  output/                deliverables, created during a run
  client-site/           the client's original site (3 pages, planted WCAG problems)
  work/site/             the team's working copy
  tools/                 audit.js (axe-core), smoke.js (site still works), keyboard-walk.js
scripts/                 run-demo.sh (one command), dispatch.sh (handoffs), start-team.sh, baseline.sh, watch-and-grade.sh, preflight.sh, config.sh
evaluation/              hidden grader, baseline prompt, reference fix, rehearsal results (agents never see this)
docs/                    write-up and demo script
```

## Quick start

```bash
npm install && npx playwright install chromium
scripts/preflight.sh        # checks node, browser, herdr, claude, codex
herdr                       # then, inside the Herdr pane, from the repo root:
scripts/run-demo.sh         # starts the whole team, the baseline and the grader with one command
```
Reviewer fallback: `REVIEWER_TOOL=opencode scripts/run-demo.sh` (OpenCode + GLM; model id in `scripts/config.sh`). Dry run without Herdr: `DEMO_HEADLESS=1 scripts/run-demo.sh`.

## Rehearsal result (one run per condition, Claude models only)

| | axe WCAG violations | Hidden manual checks (11) | Site still works (10) | Review rounds |
|---|---|---|---|---|
| Original site | 73 | 0 | 10 | n/a |
| Single prompt (Sonnet) | 0 | 10 | 10 | n/a |
| Single prompt (Opus) | 0 | 11 | 10 | n/a |
| Agent team | 0 | 11 | 10 | code: REJECT → APPROVE; report: REJECT → APPROVE (both real, unplanted) |

The team's advantage was verification. It caught an invisible keyboard focus stop that every single-prompt run left in place. Its report gate also caught an untested screen-reader claim. The cost was about 3–5× the time and 7–8× the tokens. A clean axe scan is not proof of WCAG conformance.
