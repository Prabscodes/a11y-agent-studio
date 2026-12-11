# Harbor Access Studio: a one-person AI accessibility company

CS4680 Assignment 5. I am the boss. A team of five AI agents running in **Herdr** (Claude Code and Codex) audits a small business website for accessibility barriers, fixes them, independently reviews the fixes (sending work back when they fall short), and writes the owner a plain-English report. The repo also includes a single-prompt baseline and a hidden grader to compare the two.

- **Demo video (1–2 min):** [https://youtu.be/abUjKwvtFA0](https://youtu.be/abUjKwvtFA0) (unlisted YouTube)
- **Interactive replay of the live run:** [prabscodes.github.io/a11y-agent-studio](https://prabscodes.github.io/a11y-agent-studio/)
- **Write-up** (scenario, team design, review loop, comparison, prompt techniques, limitations): [`docs/WRITEUP.md`](docs/WRITEUP.md)
- **Live Herdr run, all files:** [`evaluation/live-run-2026-12-10/`](evaluation/live-run-2026-12-10/) (settings and grader table in [`RUN-INFO.md`](evaluation/live-run-2026-12-10/RUN-INFO.md))
- **How to run it:** [`docs/DEMO-SCRIPT.md`](docs/DEMO-SCRIPT.md) · **Results and grader:** [`evaluation/README.md`](evaluation/README.md)

## For graders: check it yourself in about 5 minutes

You need Node.js 18 or newer. No AI tools or Herdr are needed for these steps.

```bash
git clone https://github.com/Prabscodes/a11y-agent-studio && cd a11y-agent-studio
npm install && npx playwright install chromium      # one time, about a minute
npm run sites                                        # prints links to the three bakery sites
```

Open the printed links to click through the original site, the team's fixed site and the single-prompt site. To try the "dana@" difference, add an item on the Menu page, go to Order ahead, fill the form with the email `dana@` and press Place order: the team's site refuses it, the single-prompt site says "Thanks!".

Re-check the published numbers (each takes about 20 seconds):

```bash
npm run grade -- evaluation/live-run-2026-12-10/team/final-site       # hidden grader: axe + 11 manual checks + 10 normal-use tests
npm run grade -- evaluation/live-run-2026-12-10/baseline/site         # same grader, single-prompt site
npm run walkthrough -- evaluation/live-run-2026-12-10/team/final-site # every button, link and form, keyboard only and on a phone screen
```

The walkthrough was written after the run, not before it, and it finds three real bugs that the team, its reviewer and my grader all missed (listed under the results table below). Opening the `.html` files directly by double-clicking also works in Chrome; the local server above is safer across browsers.

## Where each assignment requirement is met

All evidence below is from the live run inside Herdr on 2026-12-10 (Codex auditor and reviewer, Claude Code coordinator, fixer and reporter).

| Requirement | Where to look |
|---|---|
| At least four agent roles, each with its own instruction file (job, inputs, outputs, quality bar) | Five roles: [`studio/roles/`](studio/roles/) (`coordinator.md`, `auditor.md`, `fixer.md`, `reviewer.md`, `reporter.md`) |
| One coordinator, the only agent the boss talks to | [`studio/roles/coordinator.md`](studio/roles/coordinator.md); `scripts/run-demo.sh` turns the boss's pane into the coordinator. Besides the request, it only received three "that step is finished" nudges when it stalled, and I answered tool permission prompts in the panes (disclosed in [`WRITEUP` 5b](docs/WRITEUP.md#5b-the-live-run-inside-herdr-2026-12-10)) |
| Herdr: every agent in its own terminal in one workspace, at least two AI tools | [`scripts/start-team.sh`](scripts/start-team.sh) and [`scripts/config.sh`](scripts/config.sh); the live run's settings and tool versions are in [`RUN-INFO.md`](evaluation/live-run-2026-12-10/RUN-INFO.md); the demo video shows the panes |
| Coordinator writes a task file for each role | Templates in [`studio/templates/`](studio/templates/); the 9 task files it wrote: [`evaluation/live-run-2026-12-10/team/tasks/`](evaluation/live-run-2026-12-10/team/tasks/) |
| Agents pick up tasks, save deliverables to an output folder, mark tasks done | [`scripts/dispatch.sh`](scripts/dispatch.sh) (waits for `Status: DONE`); every task file above ends `DONE`; deliverables in [`evaluation/live-run-2026-12-10/team/output/`](evaluation/live-run-2026-12-10/team/output/) |
| No copying work between agents by hand | Handoffs are `herdr agent prompt <role> "…read your role file, then do <task file>" --wait`; prompts name files and never paste content |
| A reviewer role checks the others' work | [`studio/roles/reviewer.md`](studio/roles/reviewer.md): a code review gate and a report fact-check gate, run by Codex while Claude Code fixes |
| Work is sent back and improved at least once | Code: [`review-round-1.md`](evaluation/live-run-2026-12-10/team/output/review-round-1.md) (REJECT: an invalid email still placed an order) → [`fix-notes-round-2.md`](evaluation/live-run-2026-12-10/team/output/fix-notes-round-2.md) → [`review-round-2.md`](evaluation/live-run-2026-12-10/team/output/review-round-2.md) (APPROVE). Report: [`report-review-round-1.md`](evaluation/live-run-2026-12-10/team/output/report-review-round-1.md) (REJECT: untested screen-reader claims) → revised report |
| Same request to a single AI in one prompt | [`evaluation/baseline-prompt.md`](evaluation/baseline-prompt.md), [`scripts/baseline.sh`](scripts/baseline.sh); its output: [`evaluation/live-run-2026-12-10/baseline/`](evaluation/live-run-2026-12-10/baseline/) |
| Compare the results; what the team did better or worse | [`docs/WRITEUP.md` 5b](docs/WRITEUP.md#5b-the-live-run-inside-herdr-2026-12-10); grader in [`evaluation/grade.js`](evaluation/grade.js) |
| Prompt engineering techniques | [`docs/WRITEUP.md` section 6](docs/WRITEUP.md#6-prompt-engineering-techniques-used), including one prompt fix made after the live run |
| Final deliverable | Fixed site: [`evaluation/live-run-2026-12-10/team/final-site/`](evaluation/live-run-2026-12-10/team/final-site/); client report: [`client-report-final.md`](evaluation/live-run-2026-12-10/team/output/client-report-final.md) (the team's version is `client-report.md`; my two small edits are disclosed in the write-up) |

## Live run result (one run per condition)

| | Agent team (Herdr) | Single prompt (Claude) |
|---|---|---|
| axe WCAG A/AA violations (original site: 73) | 0 | 0 |
| Hidden manual checks passed (of 11) | 11 | 11 |
| Site still works (of 10 tests) | 10 | 10 |
| Tab stops with no visible focus | 0 | 1 (map iframe) |
| Order placed with invalid email `dana@` (checked after the run) | no | yes |
| Phone-size home page: opened menu hidden behind the slideshow (checked after the run) | yes | no |
| Code review | REJECT → APPROVE | no review |
| Report review | REJECT → REJECT (2-round cap; two small items fixed by hand) | no review |
| Time | not comparable: the team sat waiting overnight for my approval clicks | 317 s |

The team did not fix better than one strong prompt; it **checked** better. Its reviewer caught an email bug that the single prompt shipped, and it left no invisible focus stop. What it did worse: far more time and tokens, permission prompts that needed a human, and a report loop that ran out of rounds on a formatting point. A clean axe scan is not proof of WCAG conformance.

**An end-to-end walkthrough after the run** (`npm run walkthrough`, 79 checks on every link, button and form, by mouse, by keyboard and at phone size) found three real bugs in the team's shipped site that no agent, reviewer or grader check caught. I left the site exactly as the team shipped it:
1. On a phone-size screen, the opened menu on the home page is drawn behind the slideshow, so its links cannot be seen or tapped (the client's original site had the same layout bug; the single prompt fixed it, the team did not).
2. The newsletter form says "Subscribed!" when the email box is empty (also true of the single-prompt site and the original).
3. If you click the dark area outside the allergen popup, the popup stays open and Esc stops closing it; the × button still works.

An earlier dress rehearsal (headless, Claude models in every seat) is in [`evaluation/rehearsal-2026-12-08/`](evaluation/rehearsal-2026-12-08/) and section 4 of the write-up.

## Layout

```
studio/                  the agents' workspace
  CLIENT-BRIEF.md        client request, do-not-break hooks, honesty rule
  AGENTS.md, CLAUDE.md   shared rules (read automatically by Codex / Claude Code)
  roles/                 one instruction file per agent: job, inputs, outputs, quality bar
  templates/             task-file templates the coordinator fills in
  tasks/                 task files (handoffs), created during a run
  output/                deliverables, created during a run
  client-site/           the client's original site (3 pages, planted WCAG problems)
  work/site/             the team's working copy
  tools/                 audit.js (axe-core), smoke.js (site still works), keyboard-walk.js
scripts/                 run-demo.sh (one command), dispatch.sh (handoffs), start-team.sh, baseline.sh, watch-and-grade.sh, preflight.sh, save-run.sh, config.sh;
                         view-sites.js (npm run sites), build-pages.sh (GitHub Pages build)
evaluation/              hidden grader, walkthrough, baseline prompt, reference fix, live-run and rehearsal results (agents never see this)
pages/                   the GitHub Pages replay of the live run
docs/                    write-up and how to run the demo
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
After a run, `scripts/save-run.sh` copies its files into `evaluation/live-run-<date>/`. To re-check the published numbers: `node evaluation/grade.js evaluation/live-run-2026-12-10/team/final-site` (or the `baseline/site` folder next to it).

Reviewer fallback: `REVIEWER_TOOL=opencode scripts/run-demo.sh` (OpenCode + GLM; model id in `scripts/config.sh`). Dry run without Herdr: `DEMO_HEADLESS=1 scripts/run-demo.sh`.
