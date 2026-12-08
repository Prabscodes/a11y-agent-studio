#!/usr/bin/env bash
# ONE COMMAND DEMO. Run inside a Herdr pane, from the repo root:   scripts/run-demo.sh
#  1. resets old output   2. starts auditor/fixer/reviewer/reporter in Herdr panes
#  3. opens a second Herdr tab that runs the single-prompt baseline and, when both are done, the hidden grader
#  4. turns this pane into the coordinator with the boss's request already typed in.
# Without Herdr: DEMO_HEADLESS=1 scripts/run-demo.sh   (same pipeline, no panes; good for a dry run)
set -euo pipefail
source "$(dirname "${BASH_SOURCE[0]}")/config.sh"
KICKOFF="You are the coordinator. Read roles/coordinator.md and CLIENT-BRIEF.md. New client: Harbor & Pine Bakery. A customer couldn't place an order with her keyboard and screen reader. Audit their site for accessibility barriers, get them fixed and independently reviewed, and give me the client report. Run the whole workflow through the team."

[ -d "$REPO_ROOT/node_modules/playwright" ] || { echo "Run 'npm install && npx playwright install chromium' first."; exit 1; }
"$REPO_ROOT/scripts/reset.sh"
mkdir -p "$RUNS" && date +%s > "$RUNS/team-start"

if [ "${DEMO_HEADLESS:-}" = "1" ] || [ "${HERDR_ENV:-}" != "1" ]; then
  [ "${HERDR_ENV:-}" = "1" ] || echo "(Herdr not detected: running headless. Inside Herdr you get one pane per agent.)"
  export DEMO_HEADLESS=1
  "$REPO_ROOT/scripts/baseline.sh" &
  BPID=$!
  ( cd "$STUDIO" && run_headless claude "$KICKOFF" ) | tee "$RUNS/coordinator.log"
  wait $BPID
  "$REPO_ROOT/scripts/watch-and-grade.sh"
  exit 0
fi

"$REPO_ROOT/scripts/start-team.sh"
TAB_PANE=$(herdr tab create --workspace "$HERDR_WORKSPACE_ID" --label "baseline + grading" --cwd "$REPO_ROOT" --no-focus | json_get result.root_pane.pane_id)
G_PANE=$(herdr pane split "$TAB_PANE" --direction down --cwd "$REPO_ROOT" --no-focus | json_get result.pane.pane_id)
herdr pane run "$TAB_PANE" "scripts/baseline.sh"
herdr pane run "$G_PANE" "scripts/watch-and-grade.sh"
echo "Baseline and grader are running in the 'baseline + grading' tab."
cd "$STUDIO"
exec claude --permission-mode acceptEdits "$KICKOFF"
