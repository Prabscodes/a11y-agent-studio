# Running the demo

How to set up and run the full agent team in Herdr. The demo video and how it was made are described in [`video/README.md`](../video/README.md); its narration is in [`video/narration.md`](../video/narration.md).

## 0. One-time setup (about 10 minutes)

```bash
git clone https://github.com/Prabscodes/a11y-agent-studio && cd a11y-agent-studio
npm install
npx playwright install chromium
scripts/preflight.sh          # free checks: node, browser, herdr, claude, codex
scripts/preflight.sh --ai     # optional: one tiny real run per AI tool (a few cents)
tests/plumbing-test.sh        # optional: 2-minute wiring test with stand-in programs (no AI, no Herdr)
```

You need Herdr, Claude Code (signed in) and Codex CLI (signed in). `herdr integration install claude` and `herdr integration install codex` are optional but let Herdr show each agent's status.

`preflight.sh --ai` checks whether Codex can sign in, run commands and launch the test browser inside its sandbox. If the Codex line fails:
1. Run `CODEX_SANDBOX=danger-full-access scripts/preflight.sh --ai`, and only in this folder on a machine you trust. On the Linux machine used for the live run, the test browser crashed inside Codex's default `workspace-write` sandbox, so that run used this setting.
2. If that works, run the demo with the same variable set.
3. If Codex still fails, switch the reviewer to OpenCode with `REVIEWER_TOOL=opencode`. Check the model id with `opencode models` and set `OPENCODE_MODEL` if it differs from `zai-coding-plan/glm-5.4`. The auditor stays on Codex, so the team still uses two AI tools. If Codex does not work at all, also set `AUDITOR_TOOL=opencode`.

## 1. Run the team

```bash
herdr                     # opens Herdr
# inside the Herdr pane, from the repo root:
scripts/run-demo.sh
```

That one command:
1. Clears old output.
2. Starts the auditor and reviewer (Codex) and the fixer and reporter (Claude Code) in four panes.
3. Opens a **"baseline + grading"** tab, where the single-prompt run happens in parallel and the grader waits.
4. Turns your pane into the coordinator, with the boss's request already sent.

The first time, an agent may ask you to trust the folder or approve a command. Answer it in that agent's pane. If the coordinator says an agent is blocked, answer that agent, then tell the coordinator "done". In the live run Herdr sometimes reported a waiting agent as `idle`, so also glance at the worker panes if the coordinator seems stuck.

When the client report is approved, the grading tab prints the comparison table and saves it to `runs/comparison.md`. A full run takes about 15–25 minutes of agent time, plus however long the permission prompts wait for you.

## 2. Save the run

When the table has printed, run `scripts/save-run.sh`, then commit the new `evaluation/live-run-<date>/` folder. It holds the task files, deliverables, both final sites, the run settings and the comparison table. Save before resetting, because a reset deletes them.

To reset between runs: `scripts/reset.sh`. For a dry run without Herdr: `DEMO_HEADLESS=1 scripts/run-demo.sh`.

## 3. Words kept out of the report and the video

"compliant", "ADA compliant", "fully accessible" and "certified" (the client brief's honesty rule), and "the team is better" without the numbers behind it.
