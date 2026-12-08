# Harbor Access Studio: a one-person accessibility audit-and-fix company

CS4680 Prompt Engineering, Assignment 5 ("Your One-Person Company")

## 1. Scenario and why it is relevant

**The company:** a one-person web accessibility studio. Small businesses send in their website. An AI agent team audits it for accessibility barriers (WCAG 2.2 A/AA), fixes them, has the fixes independently checked, and sends the owner a plain-English report. I act as the boss.

**Why this is a real need:**
- Accessibility barriers stop real customers. In our sample client, a keyboard or screen-reader user cannot reach the "Add to order" buttons, so they cannot buy anything.
- There are thousands of US website accessibility lawsuits a year. Seyfarth Shaw counted 3,117 federal website suits in 2025, and Shopify stores were 45.9% of website suits in January–September 2026 (EcomBack). Cheap "overlay" widgets do not fix the underlying code; the FTC fined one overlay vendor. Sources and caveats are in the project's research file `Accessibility audit agency evidence.md`.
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
| Reviewer (QA) | Codex | `studio/roles/reviewer.md` | Adversarial verification of every finding, hunts for fake fixes, verdict on line 1 | `output/review-round-N.md` (`VERDICT: APPROVE/REJECT`) |
| Reporter | Claude Code | `studio/roles/reporter.md` | Plain-English report for a non-technical owner. Every number traced to a file; no compliance claims | `output/client-report.md` |

Each instruction file has the four required parts: **job, inputs, outputs, quality bar**.

**Two AI tools, on purpose:** the fixer is Claude Code and the reviewer is Codex. A model reviewing its own work tends to agree with itself, so cross-model review is a deliberate design choice, not only a way to meet the requirement.

**Herdr:** `scripts/start-team.sh` (run inside a Herdr pane) splits the window into a coordinator pane plus a 2×2 grid. It starts each worker as a named Herdr agent (`herdr agent start auditor --kind codex …`). The coordinator then hands off work with `herdr agent prompt <name> "Read roles/<role>.md, then do tasks/<file>" --wait` and checks the task file's `Status:` line before moving on. I checked the commands against Herdr's own agent skill file (v0.9.x). I could not run Herdr itself here; see Limitations.

## 3. Task handoff workflow

```
Boss ──request──▶ Coordinator
                    │ writes tasks/01-audit.md ──▶ Auditor ──▶ output/findings.md
                    │ writes tasks/02-fix-round-1.md ──▶ Fixer ──▶ work/site + fix-notes-round-1.md
                    │ writes tasks/03-review-round-1.md ──▶ Reviewer ──▶ review-round-1.md
                    │        └─ VERDICT: REJECT ──▶ tasks/02-fix-round-2.md ──▶ Fixer ──▶ … ──▶ review-round-2.md
                    │        └─ VERDICT: APPROVE ──▶ tasks/04-report.md ──▶ Reporter ──▶ client-report.md
                    └──summary──▶ Boss
```

- Task files are filled from templates in `studio/templates/`. Each has `Status: TODO → DONE`, its inputs, its deliverables and a "done when" line.
- Agents only pass work through files. The coordinator's prompts point to a file and never paste content, so nothing is copied between agents by hand.
- `studio/AGENTS.md` (read by Codex) and `studio/CLAUDE.md` (read by Claude Code) hold shared rules: stay in `studio/`, never edit the original site, never read the grader.

## 4. Review loop: what actually happened in the dress rehearsal

The send-back was **not staged**. The reviewer found a real defect that the fixer had missed:

| Round | Fixer | Reviewer verdict |
|---|---|---|
| 1 | Fixed 19 findings. axe 0, smoke 10/10. The notes call the map iframe's missing focus ring a browser limit ("native frame") | **REJECT, R1:** "Tabbing past the Facebook link moves focus to the map iframe, and nothing on screen shows it… The fix notes call this a 'native frame', but it is fixable." Evidence: keyboard-walk stop 17 `focus-indicator=NO`, plus a Playwright script showing `:focus-visible` never matches the iframe. Two fixes suggested |
| 2 | Added `tabindex="-1"` to the decorative map (the address is already in the footer text). Keyboard walk: 0 invisible stops | **APPROVE.** R1 verified; no new problems |

Files: `evaluation/rehearsal-2026-12-08/team/output/review-round-1.md` and `review-round-2.md`.

This is WCAG 2.4.7 (Focus Visible): a keyboard user lands on an invisible stop. Every single-prompt run left the same defect in place, and so did my own reference fix (checked with `keyboard-walk.js`). My pre-written grader also missed it, because it only tabs through the first few stops of each page. So the reviewer found something that neither the baselines nor my grader caught.

## 5. Demonstration of value: team vs. a single prompt

**Baseline:** the same request in one prompt to one AI, with the same site, the same client brief and the same tools (`evaluation/baseline-prompt.md`). I ran it twice, once with Claude Sonnet (the same model as the team's fixer) and once with Claude Opus.

**Hidden grader** (`evaluation/grade.js`): written before any run and never shown to any agent. Before scoring the runs, I checked it against the original site (scores 0/11) and against a reference fix I wrote by hand (scores 11/11).

| | Original site | Single prompt (Sonnet) | Single prompt (Opus) | Agent team |
|---|---|---|---|---|
| axe WCAG A/AA violations | 73 | 0 | 0 | 0 |
| axe best-practice issues | 39 | 0 | 0 | 0 |
| Hidden manual checks passed (11) | 0 | **10** | 11 | 11 |
| Normal-use tests still passing (10) | 10 | 10 | 10 | 10 |
| Invisible focus stop on the map (found by the reviewer, not in the grader) | yes | **yes** | **yes** | fixed |
| Written audit trail (findings, fix notes, independent review) | n/a | one report | one report | 6 files |
| Agent time | n/a | ~2.7 min | ~4.2 min | ~10.6 min (6 agent runs) |
| Tokens used | n/a | ~71k | ~83k | ~429k |

**What the team did better**
- It fixed one real WCAG failure that both single-prompt runs left in place, and it fixed it *because* the reviewer sent the work back.
- The Sonnet single prompt shipped a broken "Pause slideshow" button. It also auto-paused the carousel whenever anything inside it got focus. Clicking Pause focuses the button, which pauses the slideshow, and then the click toggles it back to playing. So the button never works for mouse users. Its own self-check did not catch this. The team's fixer, on the same model, shipped a working pause button. With one run each, I can't say whether that difference came from the team process or from chance.
- Accountability: every claim in the client report traces to a findings ID, a fix note and a reviewer's verdict with the command that verified it. A single prompt gives one self-graded report.

**What the team did worse**
- It took about 2.5–4× the agent time and 5–6× the tokens.
- On the automated scan and 10 of the 11 hidden manual checks, a single prompt to a strong current model scored the same as the team. The Opus single prompt matched the team on every pre-written check. For a three-page site with textbook problems, one good prompt gets most of the way there.
- More moving parts means more ways to fail. Herdr handoffs, permission prompts and two sign-ins all have to work during the demo.

**Honest bottom line:** on this site, the team's advantage is **verification, not raw fixing ability**. It caught one real defect that a single pass missed, and it produced an auditable trail, at several times the cost. That matches the earlier security pilot, where a single prompt equalled the team on textbook SQL-injection fixes. Where the team is likely to matter more (untested here) is on larger sites, where one context cannot hold every page and a fresh reviewer is more likely to find what the fixer missed.

**Fairness caveats**
- The team's role files include a WCAG manual checklist that the single prompt did not get. That checklist is part of the "company's" process, but it means some of the team's quality comes from better prompts, not from having more agents.
- I wrote both the checklist and the grader, so their topics overlap. The grader accepts several valid implementations for each check (for example a native `<select>` or a correct ARIA combobox).
- One run per condition. Results will vary from run to run.
- In the rehearsal every agent was a Claude model. Opus stood in for Codex as the reviewer, because Codex and Herdr were not available in my environment. The recorded demo uses real Codex inside Herdr, and its results will differ.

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
| Stop conditions: maximum 3 review rounds, then escalate to the boss | `coordinator.md` step 7 |
| Audience-adapted writing for a non-technical reader | `reporter.md` |
| Cross-model review (Claude fixes, Codex reviews) | team design |

## 7. Limitations (what this does not show)

- **Not a compliance certification.** axe-core finds only part of real accessibility problems. Nothing here was tested with real screen-reader users. The client report says so.
- **Herdr was not run in my build environment** (no access). The launch script uses commands from Herdr's documented agent skill, and the split command has a fallback because the flag name has changed between versions. The live Herdr run happens on my own machine for the video.
- Small sample: one site, one run per condition.

## 8. Business notes and a future add-on

- **Realistic pricing for a solo studio:** selling direct to tiny shops is hard, because they are price-sensitive and free widgets compete. The more viable route found in research is white-label, human-verified remediation for small web agencies, at roughly $750–1,500 per site. The AI team does the first pass; a human signs off.
- **Future add-on: security hardening.** The same audit → fix → adversarial review → report pipeline fits a security review of small business sites: replaying exploits instead of axe, and regression tests as the "do not break" gate. An earlier pilot (`research/security-pilot/`) showed the reviewer correctly rejecting a planted bad security fix. This is a natural second service line.
