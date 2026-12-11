# Harbor Access Studio: a one-person accessibility audit-and-fix company

CS4680 Prompt Engineering, Assignment 5 ("Your One-Person Company")

## 1. Scenario and why it is relevant

**The company:** a one-person web accessibility studio. Small businesses send in their website. An AI agent team audits it for accessibility barriers (WCAG 2.2 A/AA), fixes them, has the fixes independently checked, and sends the owner a plain-English report. I act as the boss.

**Why this is a real need:**
- Accessibility barriers stop real customers. In our sample client, a keyboard or screen-reader user cannot reach the "Add to order" buttons, so they cannot buy anything.
- There are thousands of US website accessibility lawsuits a year. Seyfarth Shaw counted 3,117 federal website suits in 2025 ([Seyfarth, March 2026](https://www.adatitleiii.com/2026/03/federal-court-website-accessibility-lawsuit-filings-bounce-back-in-2025/)), and Shopify stores were 45.9% of the website suits one vendor tracked in January–September 2026 ([EcomBack Q3 2026](https://www.ecomback.com/ada-website-lawsuits-recap-report/q3-2026)). Cheap "overlay" widgets do not fix the underlying code: in 2025 the FTC ordered one overlay vendor to pay $1 million over claims that its automated tool made sites compliant ([FTC](https://ftc.gov/news-events/news/press-releases/2025/04/ftc-approves-final-order-requiring-accessibe-pay-1-million)). Caveat: both lawsuit counts come from firms with a commercial interest in the topic (a defense law firm and a remediation vendor).
- The work suits a team. Auditing, fixing and verifying are separate skills, and the professional norm is that the person who fixed something should not be the only one who checks it.

**Client for this demo:** *Harbor & Pine Bakery*, a fictional three-page bakery site (home, menu, order-ahead form) in `studio/client-site/`. I planted realistic problems:
- 14 kinds of issue that axe-core detects automatically (73 WCAG A/AA violations and 39 best-practice issues across the 3 pages). Examples: missing alt text, low contrast, unlabeled fields, disabled zoom.
- 11 problems that automated scanners cannot see. Examples: `div` "buttons" that the keyboard cannot reach, a popup that does not take focus, form errors shown only in red, a carousel with no pause button, alt text like `IMG_2041.jpg`, and focus outlines removed.

## 2. Team design

| Role | AI tool | Instruction file | Job | Output |
|---|---|---|---|---|
| Coordinator (PM) | Claude Code | `studio/roles/coordinator.md` | The only agent the boss talks to. Writes one task file per role, starts each agent through the Herdr CLI, enforces the review loop (maximum 3 rounds), reports back | `studio/tasks/*.md`, summary to the boss |
| Auditor | Codex | `studio/roles/auditor.md` | Automated, keyboard and manual WCAG passes. Every finding needs evidence | `output/findings.md` |
| Fixer | Claude Code | `studio/roles/fixer.md` | Smallest change that removes each root cause, without breaking the "do not break" hooks; self-checks before handing off | edits to `work/site/`, `output/fix-notes-round-N.md` |
| Reviewer (QA) | Codex (fallback: OpenCode + GLM) | `studio/roles/reviewer.md` | Two gates: (1) adversarial verification of every fix, hunting for fake fixes; (2) fact-check of the client report (numbers, claims, coverage, length). Verdict on line 1 | `output/review-round-N.md`, `output/report-review-round-M.md` (`VERDICT: APPROVE/REJECT`) |
| Reporter | Claude Code | `studio/roles/reporter.md` | Plain-English report for a non-technical owner. Every number traced to a file; no compliance claims | `output/client-report.md` |

Each instruction file has the four required parts: **job, inputs, outputs, quality bar**.

**Two AI tools, on purpose:** the fixer is Claude Code and the reviewer is Codex. A model reviewing its own work tends to agree with itself, so cross-model review is a deliberate design choice, not only a way to meet the requirement.

**Herdr:** `scripts/run-demo.sh` is the one command. Run inside a Herdr pane, it:
- splits the window into a coordinator pane plus a 2×2 grid of workers, each started as a named Herdr agent (`herdr agent start auditor --kind codex --pane … -- --sandbox workspace-write …`);
- opens a second tab where the single-prompt baseline runs in parallel and the hidden grader waits;
- turns the first pane into the coordinator, with the boss's request already sent.

The coordinator hands off every task with `../scripts/dispatch.sh <role> <task-file>`, which calls `herdr agent prompt <role> "You are the <role>. Read roles/<role>.md, then do <task-file>…" --wait`. The script then waits until the task file says `Status: DONE`. If the agent is stuck on an approval prompt, it reports that back (exit code 2) so the coordinator can ask the boss to answer it. When the report review approves, the grader prints the team-vs-baseline table automatically.

The seat-to-tool mapping is in `scripts/config.sh`. `REVIEWER_TOOL=opencode` swaps the reviewer to OpenCode with GLM 5.4 as a fallback. I checked every Herdr command against Herdr 0.9.5's source code (argument parsing and agent-kind names), tested the full wiring with stand-in programs (`tests/plumbing-test.sh`, 23 checks), and then ran the whole team live in Herdr on my own machine (section 5b).

## 3. Task handoff workflow

```
Boss ──request──▶ Coordinator
                    │ writes tasks/01-audit.md ──▶ Auditor ──▶ output/findings.md
                    │ writes tasks/02-fix-round-1.md ──▶ Fixer ──▶ work/site + fix-notes-round-1.md
                    │ writes tasks/03-review-round-1.md ──▶ Reviewer ──▶ review-round-1.md
                    │        └─ VERDICT: REJECT ──▶ tasks/02-fix-round-2.md ──▶ Fixer ──▶ … ──▶ review-round-2.md
                    │        └─ VERDICT: APPROVE ──▶ tasks/04-report.md ──▶ Reporter ──▶ client-report.md
                    │ writes tasks/05-report-review-round-1.md ──▶ Reviewer ──▶ report-review-round-1.md
                    │        └─ REJECT ──▶ tasks/04-report-round-2.md ──▶ Reporter ──▶ … ──▶ APPROVE
                    └──summary──▶ Boss
```

- Task files are filled from templates in `studio/templates/`. Each has `Status: TODO → DONE`, its inputs, its deliverables and a "done when" line.
- Agents only pass work through files. The coordinator's prompts point to a file and never paste content, so nothing is copied between agents by hand.
- `studio/AGENTS.md` (read by Codex) and `studio/CLAUDE.md` (read by Claude Code) hold shared rules: stay in `studio/`, never edit the original site, never read the grader.

## 4. Review loop: what actually happened in the dress rehearsal

Neither send-back was **staged**. There are two review gates, and both sent work back in the rehearsal.

**Gate 1: code review.** The reviewer found a real defect that the fixer had missed:

| Round | Fixer | Reviewer verdict |
|---|---|---|
| 1 | Fixed 19 findings. axe 0, smoke 10/10. The notes call the map iframe's missing focus ring a browser limit ("native frame") | **REJECT, R1:** "Tabbing past the Facebook link moves focus to the map iframe, and nothing on screen shows it… The fix notes call this a 'native frame', but it is fixable." Evidence: keyboard-walk stop 17 `focus-indicator=NO`, plus a Playwright script showing `:focus-visible` never matches the iframe. Two fixes suggested |
| 2 | Added `tabindex="-1"` to the decorative map (the address is already in the footer text). Keyboard walk: 0 invisible stops | **APPROVE.** R1 verified; no new problems |

Files: `evaluation/rehearsal-2026-12-08/team/output/review-round-1.md` and `review-round-2.md`.

**Gate 2: report review.** The reviewer fact-checked the client report before it could go to the owner. It traced every number to a source file, and all matched. It rejected the draft with 4 items:
- **P2:** the report stated screen-reader announcements as fact, but no screen reader was ever used. This is exactly the kind of overclaim the studio's honesty rule forbids.
- **P3:** it left out an open issue that the code review had noted.
- **P1:** it was over the length limit (791 words).
- **P4:** it called the keyboard focus ring a "cursor outline".

The reporter revised it to 697 words, writing "built for screen readers, not yet tested with one", and the second report review approved it. Files: `report-review-round-1.md`, `report-review-round-2.md`, and `client-report-v1-before-review.md`.

On gate 1: this is WCAG 2.4.7 (Focus Visible): a keyboard user lands on an invisible stop. Every single-prompt run left the same defect in place, and so did my own reference fix (checked with `keyboard-walk.js`). My pre-written grader also missed it, because it only tabs through the first few stops of each page. So the reviewer found something that neither the baselines nor my grader caught.

## 5. Demonstration of value: team vs. a single prompt

**Baseline:** the same request in one prompt to one AI, with the same site, the same client brief and the same tools (`evaluation/baseline-prompt.md`; `scripts/config.sh` holds the request sentence that both the coordinator and the baseline receive). I ran it twice, once with Claude Sonnet (the same model as the team's fixer) and once with Claude Opus.

**Hidden grader** (`evaluation/grade.js`): written before any run and never shown to any agent. Before scoring the runs, I checked it against the original site (scores 0/11) and against a reference fix prepared before any agent run (scores 11/11).

| | Original site | Single prompt (Sonnet) | Single prompt (Opus) | Agent team |
|---|---|---|---|---|
| axe WCAG A/AA violations | 73 | 0 | 0 | 0 |
| axe best-practice issues | 39 | 0 | 0 | 0 |
| Hidden manual checks passed (11) | 0 | **10** | 11 | 11 |
| Normal-use tests still passing (10) | 10 | 10 | 10 | 10 |
| Invisible focus stop on the map (found by the reviewer, not in the grader) | yes | **yes** | **yes** | fixed |
| Client report fact-checked by a second agent | n/a | no | no | yes (an untested screen-reader claim was caught and removed) |
| Written audit trail (findings, fix notes, independent reviews) | n/a | one report | one report | 9 files |
| Agent time | n/a | ~2.7 min | ~4.2 min | ~13 min (9 agent runs) |
| Tokens used | n/a | ~71k | ~83k | ~606k |

**What the team did better**
- Its report gate caught the team's own overclaim (screen-reader behaviour stated as tested), which a single self-graded report would have shipped. Both single-prompt reports were careful in this run, so this is a process safeguard, not a measured difference.
- It fixed one real WCAG failure that both single-prompt runs left in place, and it fixed it *because* the reviewer sent the work back.
- The Sonnet single prompt shipped a broken "Pause slideshow" button. It also auto-paused the carousel whenever anything inside it got focus. Clicking Pause focuses the button, which pauses the slideshow, and then the click toggles it back to playing. So the button never works for mouse users. Its own self-check did not catch this. The team's fixer, on the same model, shipped a working pause button. With one run each, I can't say whether that difference came from the team process or from chance.
- Accountability: every claim in the client report traces to a findings ID, a fix note and a reviewer's verdict with the command that verified it. A single prompt gives one self-graded report.

**What the team did worse**
- It took about 3–5× the agent time and 7–8× the tokens.
- On the automated scan and 10 of the 11 hidden manual checks, a single prompt to a strong current model scored the same as the team. The Opus single prompt matched the team on every pre-written check. For a three-page site with textbook problems, one good prompt gets most of the way there.
- More moving parts means more ways to fail. Herdr handoffs, permission prompts and two sign-ins all have to work during the demo.

**Honest bottom line:** on this site, the team's advantage is **verification, not raw fixing ability**. It caught one real defect that a single pass missed, and it produced an auditable trail, at several times the cost. That matches the earlier security pilot, where a single prompt equalled the team on textbook SQL-injection fixes. Where the team is likely to matter more (untested here) is on larger sites, where one context cannot hold every page and a fresh reviewer is more likely to find what the fixer missed.

**Fairness caveats**
- The team's role files include a WCAG manual checklist that the single prompt did not get. That checklist is part of the "company's" process, but it means some of the team's quality comes from better prompts, not from having more agents.
- I wrote both the checklist and the grader, so their topics overlap. The grader accepts several valid implementations for each check (for example a native `<select>` or a correct ARIA combobox).
- One run per condition. Results will vary from run to run.
- The time and token figures were read from each agent session's own usage summary during the rehearsal. The raw session logs are not in the repo, so treat those two rows as approximate.
- "Hidden" grader means hidden by instruction. `studio/AGENTS.md` tells every agent not to read `../evaluation/`, and Claude Code is also denied read access in `studio/.claude/settings.json`, but nothing technically stops a Codex agent from opening that folder, which also holds the reference fix and the rehearsal outputs. A stricter setup would run the agents from a copy of `studio/` outside the repo.
- The rehearsal's single prompt was worded slightly differently from the coordinator's request (both wordings are in `evaluation/baseline-prompt.md`). The scripts now give both the same request sentence.
- In the rehearsal every agent was a Claude model. Opus stood in for Codex as the reviewer, because Codex and Herdr were not available in my environment. The live run in section 5b uses real Codex inside Herdr.

### 5b. The live run inside Herdr (2026-12-10)

After the rehearsal I ran the real setup once on my own machine: `scripts/run-demo.sh` inside Herdr 0.9.5, with Codex (codex-cli 0.156.1, `CODEX_SANDBOX=danger-full-access`) as auditor and reviewer, Claude Code 2.1.341 as coordinator, fixer and reporter, and a Claude single prompt as the baseline. Everything it produced is in `evaluation/live-run-2026-12-10/` (`RUN-INFO.md` has the settings and the grader table).

| | Single prompt (Claude) | Agent team (Codex + Claude in Herdr) |
|---|---|---|
| axe WCAG A/AA violations | 0 | 0 |
| axe best-practice issues | 0 | 0 |
| Hidden manual checks passed (11) | 11 | 11 |
| Normal-use tests still passing (10) | 10 | 10 |
| Tab stops with no visible focus | **1** (the map iframe again) | 0 |
| Order placed with the invalid email `dana@` (checked after the run, see below) | **yes** | no |
| Code review verdicts | n/a | REJECT → APPROVE |
| Report review verdicts | n/a | REJECT → REJECT (hit the 2-round cap) |
| Unqualified "compliant/certified" claims | none | none |

What happened in the review loops:
- **Code review, round 1 (Codex) rejected a real defect:** on the order form, an email address the browser itself flags as invalid could still submit the order. The fixer closed it in round 2 and the reviewer approved, with the scan at 0 and smoke tests 10/10. (`review-round-1.md`, `review-round-2.md`)
- **Report review rejected twice.** Round 2 still found two problems: the summary had five sentences where the reporter role asks for three or four, and one sentence still said the "cursor moves" to the first invalid field. The coordinator stopped at the round limit as designed, so **the client report went out with these two small issues still open**. I closed them by hand afterwards, as the boss, and disclose it here: `client-report-final.md` merges the first two summary sentences (five sentences become four) and replaces "the cursor moves" with "the page takes you straight to" the first problem field. Nothing else changed; `client-report.md` is the report exactly as the team shipped it.
- The single prompt again left the decorative map iframe as an invisible Tab stop (WCAG 2.4.7), the same defect as in the rehearsal. The team did not.
- **The single prompt shipped the same email bug that Codex caught on the team side.** After the run I filled the order form on both final sites with Playwright: name, phone, date and time valid, email `dana@`. The single-prompt site (`baseline/site/`) showed "Thanks! Your order is in."; the team's site (`team/final-site/`) refused it. With a valid email (`dana@example.com`) both accepted the order, so the difference is the email check itself. This is one test on one run, added after seeing the team's review, so it is not one of the 11 pre-registered checks. It does show what the review step bought: a single pass had no second agent to catch this.

What did not work well, honestly:
- **An end-to-end walkthrough after the run found three bugs the whole team missed.** I scripted a visitor's walk through every page, link, button and form by mouse, by keyboard and at phone size (`evaluation/walkthrough.js`, written after the run and never shown to the agents). Both sites pass the keyboard-only order, every link, the filters, search, cart and carousel controls. The team's site still has: (1) on a phone-size screen the opened menu on the home page is drawn behind the slideshow, so its links cannot be tapped, even though the client report says the pages were checked "at desktop and mobile sizes"; (2) the newsletter says "Subscribed!" with an empty email; (3) clicking outside the allergen popup leaves it open and Esc then no longer closes it. (1) and (2) were already in the client's original. The single prompt fixed (1) and shares (2). My grader's mobile check (K4) only reads `aria-expanded`, and the reviewer checked that the menu's visibility toggled (`review-round-2.md`, A-08), not that it was drawn on top of the slideshow, so a "both reviewers approved" result still needs a human click-through. I left the shipped site unchanged.
- **Wall-clock time is not comparable.** The grader reports ~94,000 s (~26 h) for the team against 317 s for the single prompt. Almost all of the team's time was spent waiting on unanswered permission prompts overnight, not working. I did not measure active agent time in this run.
- **Permission prompts stalled the run four times.** The coordinator, the fixer and the reporter each stopped on a Claude Code "Do you want to proceed?" prompt, and both Codex panes stopped on an "Update available" screen. I answered them by hand (switching each Claude seat to auto mode).
- **`dispatch.sh` did not notice a prompt.** Herdr reported the waiting fixer as `idle`, not `blocked`, so the script's blocked-agent check never fired. Three times the coordinator then sat waiting until I typed into its pane that the step was finished. A fix would be to check the pane text for a prompt, not only the agent status.
- One run per condition, as before.

## 6. Prompt engineering techniques used

| Technique | Where |
|---|---|
| Role prompting with a fixed structure (job / inputs / outputs / quality bar) | every file in `studio/roles/` |
| Output contracts: exact file names, required first line `VERDICT: APPROVE/REJECT`, finding template | `reviewer.md`, `auditor.md` |
| One-shot example, deliberately taken from a *different* client so it does not leak this site's answers | `auditor.md` (finding A-03 "Book a table") |
| Checklist prompting mapped to WCAG success criteria, so the model checks what axe cannot | `auditor.md` step 3 |
| Grounding in tools rather than model opinion: axe, keyboard walk and smoke tests must be run, with evidence quoted | auditor, fixer, reviewer |
| Adversarial framing ("assume each fix is incomplete until you have evidence") plus a fake-fix list | `reviewer.md` |
| Explicit decision rule for the verdict, to reduce arbitrary rejections | `reviewer.md` "Verdict rule" |
| Constraints and guardrails: do-not-break hooks, no new libraries, no hiding issues with `aria-hidden`, banned claim words | `CLIENT-BRIEF.md`, `fixer.md`, `reporter.md` |
| Self-verification before handoff | `fixer.md` "Self-check" |
| Fact-checking generated prose against source files (claim tracing) | `reviewer.md` "Second job: report review" |
| Stop conditions: maximum 3 review rounds, then escalate to the boss | `coordinator.md` step 7 |
| Audience-adapted writing for a non-technical reader | `reporter.md` |
| Cross-model review (Claude fixes, Codex reviews) | team design |

### Prompt iteration after the live run

The live report review rejected round 2 partly because the summary had five sentences instead of three or four. That clashed with the reviewer's own verdict rule, which says style preferences are not REJECT items, and it used up the last review round on a formatting slip. I changed `studio/roles/reviewer.md` so the report gate rejects only for wrong numbers, untested or overstated claims, missing findings or a missing section, and lists small format slips as notes. This change was made after the run and has not been re-run, so its effect is untested.

## 7. Limitations (what this does not show)

- **Not a compliance certification.** axe-core finds only part of real accessibility problems. Nothing here was tested with real screen-reader users. The client report says so.
- **One live Herdr run, and it needed a human.** The team ran end to end inside Herdr on my machine (section 5b), but I had to answer tool permission prompts, and `dispatch.sh` missed prompts that Herdr reported as `idle`. Before that run, the Herdr wiring was checked against Herdr 0.9.5's source and with stand-in programs (`tests/plumbing-test.sh`), which test the plumbing, not the AI.
- Small sample: one site, one run per condition.

## 8. Business notes and a future add-on

- **Realistic pricing for a solo studio:** selling direct to tiny shops is hard, because they are price-sensitive and free widgets compete. The more viable route found in research is white-label, human-verified remediation for small web agencies, at roughly $750–1,500 per site. The AI team does the first pass; a human signs off.
- **Future add-on: security hardening.** The same audit → fix → adversarial review → report pipeline fits a security review of small business sites: replaying exploits instead of axe, and regression tests as the "do not break" gate. An earlier pilot (not part of this repo) showed the reviewer correctly rejecting a planted bad security fix. This is a natural second service line.
