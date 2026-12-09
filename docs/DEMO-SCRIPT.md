# Demo runbook and 1–2 minute video script

A finished 1:54 video with narration and captions already exists. It uses the real rehearsal files and real grader results, plus one marked slot for a live Herdr clip; see `video/README.md`. This runbook is for recording that Herdr clip, or for re-recording the whole demo yourself.

## 0. One-time setup (about 10 minutes)

```bash
git clone <your repo> a11y-studio && cd a11y-studio
npm install
npx playwright install chromium
scripts/preflight.sh          # free checks: node, browser, herdr, claude, codex
scripts/preflight.sh --ai     # optional: one tiny real run per AI tool (a few cents)
tests/plumbing-test.sh        # optional: 2-minute wiring test with stand-in programs (no AI, no Herdr)
```

You need Herdr, Claude Code (signed in) and Codex CLI (signed in). These are optional but help Herdr show agent status: `herdr integration install claude` and `herdr integration install codex`.

`preflight.sh --ai` answers the main open question: can Codex sign in, run commands and launch the test browser inside its sandbox? If the Codex line fails:
1. If the error is `model_not_found`, your `~/.codex/config.toml` names a model your account cannot use. List yours with `codex debug models` and set `CODEX_MODEL=<one of them>` for the preflight and the demo.
1. Run `CODEX_SANDBOX=danger-full-access scripts/preflight.sh --ai`. Only do this in this demo folder on your own machine. On Linux this is usually needed: the test browser cannot start inside Codex's default sandbox.
2. If that works, run the demo with the same variable set, and mention it in the write-up.
3. If Codex won't cooperate at all, switch the reviewer to OpenCode: `REVIEWER_TOOL=opencode`. Check the model id with `opencode models` and set `OPENCODE_MODEL` if it differs from `zai-coding-plan/glm-5.4`. You still have two AI tools, because the auditor stays on Codex. If Codex fails completely, also set `AUDITOR_TOOL=opencode`.

## 1. Practice run (do this once before recording)

```bash
herdr                     # opens Herdr
# inside the Herdr pane, from the repo root:
scripts/run-demo.sh
```

That single command:
1. Clears old output.
2. Starts the auditor and reviewer (Codex) and the fixer and reporter (Claude Code) in 4 panes.
3. Opens a **"baseline + grading"** tab, where the single-prompt run happens in parallel and the grader waits.
4. Turns your pane into the coordinator, with the boss's request already sent.

The first time, an agent may ask you to trust the folder or approve a command. Answer it in that agent's pane. If the coordinator says an agent is blocked, answer that agent, then tell the coordinator "done".

When the client report is approved, the grading tab prints the comparison table and saves it to `runs/comparison.md`.

**Save the run as evidence:** when the table has printed, run `scripts/save-run.sh`, then `git add evaluation && git commit -m "Add live Herdr run" && git push`. This copies the task files, deliverables, both final sites and the comparison table into `evaluation/live-run-<date>/`. Do this before resetting, because a reset deletes them.

To reset between runs: `scripts/reset.sh`. To do a dry run without Herdr: `DEMO_HEADLESS=1 scripts/run-demo.sh`.

## 2. Recording

A full run takes about 15–25 minutes. Record the whole screen, then cut it down to the moments in the shot list, or speed it up and say so in the video.

What to capture:
- The 5-pane Herdr layout, with agent names visible in the sidebar.
- The coordinator writing `tasks/01-audit.md`, then the `[dispatch] herdr agent prompt auditor …` line.
- The auditor running `audit.js` and `keyboard-walk.js`, then the summary table in `output/findings.md`.
- The fixer editing `work/site`.
- **Send-back moments:** `output/review-round-1.md` or `output/report-review-round-1.md` showing `VERDICT: REJECT`, the new round's task file appearing, and the fix.
- The final APPROVE, the coordinator's summary, and the comparison table in the grading tab.

**If nothing gets sent back on the take you record,** keep it honest. Show the APPROVE, then show the rehearsal's real rejections (`evaluation/rehearsal-2026-12-08/team/output/review-round-1.md` and `report-review-round-1.md`), and say that's what they are. Don't plant a bad fix without disclosing it.

## 3. Shot list (target 1:45)

| Time | Show | Say (roughly) |
|---|---|---|
| 0:00–0:12 | Bakery site; pressing Tab skips "Add to order" | "I run a one-person accessibility studio. My client's bakery site can't be used with a keyboard: you can't even reach Add to order." |
| 0:12–0:28 | Type `scripts/run-demo.sh`; Herdr fills with 5 agents | "One command starts my team in Herdr. A coordinator I talk to, a Codex auditor and reviewer, and a Claude Code fixer and report writer. Each has its own instruction file." |
| 0:28–0:42 | Task file created; `herdr agent prompt auditor` | "The coordinator turns my request into a task file per role and hands them off through Herdr. Nobody copies work by hand." |
| 0:42–0:55 | findings.md table; fixer editing | "The auditor finds 19 barriers with evidence, including ones scanners can't see. The fixer patches them." |
| 0:55–1:15 | `VERDICT: REJECT`, then round 2, then APPROVE | "A different AI reviews everything and sends work back: a keyboard focus stop you can't see, and a report that claimed screen-reader testing we never did. Both get fixed and approved." |
| 1:15–1:38 | Comparison table in the grading tab | "Against one prompt to one AI: both got the scanner to zero. The team fixed a real defect the single prompt missed and caught its own overclaim, but it took several times longer. Its value is verification, not raw fixing." |
| 1:38–1:50 | client-report.md | "The owner gets a plain-English report: what changed, how we checked it, and what still needs a human. No compliance claims." |

## Phrases to avoid on camera
"compliant", "ADA compliant", "fully accessible", "certified", and "the team is better" without the numbers.
