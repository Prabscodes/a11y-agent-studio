#!/usr/bin/env bash
# Save the run you just did (task files, deliverables, final sites, comparison table) into
# evaluation/live-run-<date>/ so it can be committed as evidence. Run from anywhere after the grader has printed
# its table:   scripts/save-run.sh [label]      Then: git add evaluation && git commit && git push
set -euo pipefail
source "$(dirname "${BASH_SOURCE[0]}")/config.sh"
[ -f "$STUDIO/output/findings.md" ] || { echo "Nothing to save: studio/output/ has no findings.md. Run scripts/run-demo.sh first."; exit 1; }
D="$REPO_ROOT/evaluation/live-run-${1:-$(date +%Y-%m-%d)}"
[ -e "$D" ] && { echo "$D already exists. Pass a label, e.g. scripts/save-run.sh $(date +%Y-%m-%d)-take2"; exit 1; }
mkdir -p "$D/team" "$D/baseline"
cp -R "$STUDIO/tasks" "$STUDIO/output" "$D/team/"
cp -R "$STUDIO/work/site" "$D/team/final-site"
rm -f "$D/team/tasks/.gitkeep" "$D/team/output/.gitkeep"
[ -d "$RUNS/baseline/work/site" ] && cp -R "$RUNS/baseline/work/site" "$D/baseline/site"
for f in report.md baseline.log seconds; do [ -f "$RUNS/baseline/output/$f" ] && cp "$RUNS/baseline/output/$f" "$D/baseline/"; done
[ -f "$RUNS/comparison.md" ] && cp "$RUNS/comparison.md" "$D/comparison.md"
[ -f "$RUNS/coordinator.log" ] && cp "$RUNS/coordinator.log" "$D/team/coordinator.log"
v() { command -v "$1" >/dev/null 2>&1 && "$1" --version 2>/dev/null | head -1 || echo "not installed"; }
{
  echo "# Live run saved $(date '+%Y-%m-%d %H:%M %Z')"
  echo
  echo "- Ran inside Herdr: $([ "${HERDR_ENV:-}" = "1" ] && echo yes || echo "no (headless, or saved from a shell outside Herdr)")"
  echo "- Seats: auditor=$AUDITOR_TOOL, fixer=$FIXER_TOOL, reviewer=$REVIEWER_TOOL, reporter=$REPORTER_TOOL, coordinator=$COORDINATOR_TOOL, baseline=$BASELINE_TOOL"
  echo "- Codex sandbox setting: $CODEX_SANDBOX"
  echo "- Versions: herdr: $(v herdr) | claude: $(v claude) | codex: $(v codex) | opencode: $(v opencode)"
  echo "- Code review verdicts: $(for f in "$D"/team/output/review-round-*.md; do [ -f "$f" ] && head -1 "$f" | sed 's/VERDICT: //'; done | paste -sd'>' - | sed 's/>/ → /g')"
  echo "- Report review verdicts: $(for f in "$D"/team/output/report-review-round-*.md; do [ -f "$f" ] && head -1 "$f" | sed 's/VERDICT: //'; done | paste -sd'>' - | sed 's/>/ → /g')"
  echo
  [ -f "$D/comparison.md" ] && sed '1d' "$D/comparison.md" || echo "(No comparison table: the grader had not finished when this was saved.)"
} > "$D/RUN-INFO.md"
echo "Saved to ${D#$REPO_ROOT/}:"; cat "$D/RUN-INFO.md"
echo; echo "Next: git add evaluation && git commit -m 'Add live Herdr run' && git push"
