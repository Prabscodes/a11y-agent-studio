#!/usr/bin/env bash
# Waits for the team (client report DONE) and the baseline to finish, then runs the hidden grader on both
# and prints the comparison table. Writes runs/comparison.md.
set -uo pipefail
source "$(dirname "${BASH_SOURCE[0]}")/config.sh"
echo "[grader] waiting for the team's approved client report and the baseline to finish..."
team_done() {  # the report review approved, or hit its 2-round cap
  grep -qs "^VERDICT: APPROVE" "$STUDIO"/output/report-review-round-*.md || [ -f "$STUDIO/output/report-review-round-2.md" ]
}
until team_done && [ -f "$RUNS/baseline/output/.finished" ]; do sleep 10; done
mkdir -p "$RUNS"
cd "$REPO_ROOT"
node evaluation/compare.js --team studio --baseline runs/baseline --out runs/comparison.md
