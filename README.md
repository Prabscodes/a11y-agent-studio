# Harbor Access Studio: a one-person AI accessibility company

CS4680 Assignment 5. I am the boss. A team of five AI agents running in **Herdr** (Claude Code and Codex) audits a small business website for accessibility barriers, fixes them, independently reviews the fixes (sending work back when they fall short), and writes the owner a plain-English report. The repo also includes a single-prompt baseline and a hidden grader to compare the two.

- **Write-up** (scenario, team design, review loop, comparison, prompt techniques, limitations): [`docs/WRITEUP.md`](docs/WRITEUP.md)
- **How to run it and record the demo:** [`docs/DEMO-SCRIPT.md`](docs/DEMO-SCRIPT.md)
- **Results and grader:** [`evaluation/README.md`](evaluation/README.md)

## Where each assignment requirement is met

| Requirement | Where to look |
|---|---|
| At least four agent roles, each with its own instruction file (job, inputs, outputs, quality bar) | Five roles: [`studio/roles/`](studio/roles/) (`coordinator.md`, `auditor.md`, `fixer.md`, `reviewer.md`, `reporter.md`) |
| One coordinator, the only agent the boss talks to | [`studio/roles/coordinator.md`](studio/roles/coordinator.md); `scripts/run-demo.sh` turns the boss's pane into the coordinator |
| Herdr: every agent in its own terminal in one workspace, at least two AI tools | [`scripts/start-team.sh`](scripts/start-team.sh) (one Herdr pane per agent) and [`scripts/config.sh`](scripts/config.sh) (auditor and reviewer on Codex; coordinator, fixer and reporter on Claude Code) |
| Coordinator writes a task file for each role | Templates in [`studio/templates/`](studio/templates/); real examples in [`evaluation/rehearsal-2026-12-08/team/tasks/`](evaluation/rehearsal-2026-12-08/team/tasks/) |
| Agents pick up tasks, save deliverables to an output folder, mark tasks done | [`scripts/dispatch.sh`](scripts/dispatch.sh) (waits for `Status: DONE`); deliverables in [`evaluation/rehearsal-2026-12-08/team/output/`](evaluation/rehearsal-2026-12-08/team/output/) |
| No copying work between agents by hand | Handoffs are `herdr agent prompt <role> "…read your role file, then do <task file>" --wait`; prompts name files and never paste content |
| A reviewer role checks the others' work | [`studio/roles/reviewer.md`](studio/roles/reviewer.md): a code review gate and a report fact-check gate |
| Work is sent back and improved at least once | Rehearsal: [`review-round-1.md`](evaluation/rehearsal-2026-12-08/team/output/review-round-1.md) (REJECT) → [`fix-notes-round-2.md`](evaluation/rehearsal-2026-12-08/team/output/fix-notes-round-2.md) → [`review-round-2.md`](evaluation/rehearsal-2026-12-08/team/output/review-round-2.md) (APPROVE); the report was also sent back once |
| Same request to a single AI in one prompt | [`evaluation/baseline-prompt.md`](evaluation/baseline-prompt.md), [`scripts/baseline.sh`](scripts/baseline.sh) |
| Compare the results; what the team did better or worse | [`docs/WRITEUP.md` section 5](docs/WRITEUP.md#5-demonstration-of-value-team-vs-a-single-prompt); grader in [`evaluation/grade.js`](evaluation/grade.js) |
| Prompt engineering techniques | [`docs/WRITEUP.md` section 6](docs/WRITEUP.md#6-prompt-engineering-techniques-used) |
| Final deliverable | Fixed site: [`evaluation/rehearsal-2026-12-08/team/final-site/`](evaluation/rehearsal-2026-12-08/team/final-site/); client report: [`client-report.md`](evaluation/rehearsal-2026-12-08/team/output/client-report.md) |

**What kind of evidence this is.** The dress rehearsal in `evaluation/rehearsal-2026-12-08/` ran the full workflow with real AI agents, but headless and with Claude models in every seat (Opus stood in for Codex). The Herdr wiring was checked against Herdr's source code and with stand-in programs (`tests/plumbing-test.sh`). A live Herdr + Codex run, once saved with `scripts/save-run.sh`, appears as `evaluation/live-run-<date>/`. If that folder is absent, the only real-agent evidence in this repo is the rehearsal.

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
scripts/                 run-demo.sh (one command), dispatch.sh (handoffs), start-team.sh, baseline.sh, watch-and-grade.sh, preflight.sh, save-run.sh, config.sh
evaluation/              hidden grader, baseline prompt, reference fix, rehearsal results (agents never see this)
docs/                    write-up and demo script
tests/                   plumbing-test.sh: runs the whole demo with stand-in programs instead of Herdr and the AI tools
video/                   sources for the demo video
```

## Quick start

```bash
npm install && npx playwright install chromium
scripts/preflight.sh        # checks node, browser, herdr, claude, codex
herdr                       # then, inside the Herdr pane, from the repo root:
scripts/run-demo.sh         # starts the whole team, the baseline and the grader with one command
```
After a run, `scripts/save-run.sh` copies its files into `evaluation/live-run-<date>/`. To re-check the published numbers: `node evaluation/grade.js evaluation/rehearsal-2026-12-08/team/final-site` (or any other site folder there).

Reviewer fallback: `REVIEWER_TOOL=opencode scripts/run-demo.sh` (OpenCode + GLM; model id in `scripts/config.sh`). Dry run without Herdr: `DEMO_HEADLESS=1 scripts/run-demo.sh`.

## Rehearsal result (one run per condition, Claude models only)

| | axe WCAG violations | Hidden manual checks (11) | Site still works (10) | Review rounds |
|---|---|---|---|---|
| Original site | 73 | 0 | 10 | n/a |
| Single prompt (Sonnet) | 0 | 10 | 10 | n/a |
| Single prompt (Opus) | 0 | 11 | 10 | n/a |
| Agent team | 0 | 11 | 10 | code: REJECT → APPROVE; report: REJECT → APPROVE (both real, unplanted) |

The team's advantage was verification. It caught an invisible keyboard focus stop that every single-prompt run left in place. Its report gate also caught an untested screen-reader claim. The cost was about 3–5× the time and 7–8× the tokens. A clean axe scan is not proof of WCAG conformance.
