# Demo runbook and 1–2 minute video script

The full team run takes about 10–20 minutes. Record the whole thing, then cut it down to the moments below (or speed it up). Say in the video that it is sped up.

## 0. One-time setup (about 15 minutes)

```bash
git clone <your repo> a11y-studio && cd a11y-studio
npm install
npx playwright install chromium        # browser for axe and the tests
node studio/tools/smoke.js studio/client-site      # expect 10/10
node studio/tools/audit.js studio/client-site      # expect 73 WCAG violations
```

You need: Herdr (`herdr --version`), Claude Code (`claude`, signed in), and Codex (`codex`, signed in). Optional but useful: `herdr integration install claude` and `herdr integration install codex`, which improve agent status detection.

**Do a full practice run before recording.** Then reset with:
```bash
rm -rf studio/work/site studio/tasks/*.md studio/output/*.md studio/output/*.json
```

**If Codex cannot launch the browser** (its sandbox can block local ports or Chromium), first try `A11Y_FILE_MODE=1` (the agents already know this flag from `AGENTS.md`). If it still fails, change `CODEX_ARGS` in `scripts/start-team.sh` to a less restrictive sandbox mode, and say so in the write-up.

## 1. Start Herdr and the team

```bash
cd a11y-studio/studio
herdr                       # opens the Herdr workspace
# inside the Herdr pane:
../scripts/start-team.sh    # splits panes, starts auditor/reviewer (Codex) and fixer/reporter (Claude Code)
claude                      # this pane becomes the coordinator
```

If an agent asks to trust the folder or to approve something on first start, answer it in that pane before continuing.

## 2. Kickoff prompt to the coordinator (the only agent you talk to)

> You are the coordinator. Read roles/coordinator.md and CLIENT-BRIEF.md. New client: Harbor & Pine Bakery. A customer couldn't place an order with her keyboard and screen reader. Audit their site for accessibility barriers, get them fixed and independently reviewed, and give me the client report. Run the whole workflow through the team in Herdr.

## 3. While it runs: what to capture

- The coordinator writing `tasks/01-audit.md` and running `herdr agent prompt auditor …`.
- The auditor pane (Codex) running `audit.js` and `keyboard-walk.js`.
- `output/findings.md` opening, with the summary table.
- The fixer pane (Claude Code) editing `work/site`.
- **The key moment:** `output/review-round-1.md` with `VERDICT: REJECT` and an R item. Then `tasks/02-fix-round-2.md` appearing, and the fixer addressing it.
- `review-round-2.md` with `VERDICT: APPROVE`, and the coordinator's summary.

If round 1 is approved and nothing is sent back, keep it honest. Show the APPROVE, and say in the video that in the rehearsal the reviewer rejected round 1 for an invisible focus stop (show `evaluation/rehearsal-2026-12-08/team/output/review-round-1.md`). Do **not** plant a bad fix without saying so.

## 4. Baseline (record separately, a few seconds in the video)

Follow `evaluation/baseline-prompt.md`. Then grade both:
```bash
node evaluation/grade.js studio/work/site
node evaluation/grade.js /tmp/baseline/work/site
```

## 5. Video shot list (target 1:45)

| Time | Show | Say (roughly) |
|---|---|---|
| 0:00–0:12 | Bakery site; Tab key skips the "Add to order" buttons | "I run a one-person accessibility studio. My client's bakery site can't be used with a keyboard: you can't even reach Add to order." |
| 0:12–0:30 | Herdr: coordinator plus 4 panes, labels visible | "My team runs in Herdr: a coordinator I talk to, a Codex auditor and reviewer, and a Claude Code fixer and report writer. Each has its own instruction file." |
| 0:30–0:45 | Kickoff prompt; task file created; `herdr agent prompt auditor` | "I give one request. The coordinator writes a task file per role and hands them off. Nobody copies work by hand." |
| 0:45–1:00 | findings.md table; fixer editing | "The auditor finds 19 barriers with evidence, including ones automated scanners miss. The fixer patches them." |
| 1:00–1:20 | review-round-1: `VERDICT: REJECT` R1; fixer round 2; APPROVE | "The reviewer, a different AI, re-tests everything and sends it back: a keyboard focus stop you can't see. Round 2 fixes it and gets approved." |
| 1:20–1:40 | Comparison table from WRITEUP section 5 | "Against a single prompt: both got the scanner to zero. The team fixed one real defect the single prompts missed, and a single Sonnet prompt shipped a broken pause button. But the team took several times longer, so its value is verification, not raw fixing." |
| 1:40–1:50 | client-report.md | "The owner gets a plain-English report: what changed, how it was checked, and what still needs a human. No compliance claims." |

## Phrases to avoid on camera
"compliant", "ADA compliant", "fully accessible", "certified", "the team is better" (without the numbers).
