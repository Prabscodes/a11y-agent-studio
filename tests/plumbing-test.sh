#!/usr/bin/env bash
# Plumbing test: runs the real demo scripts end to end with stand-in programs in place of Herdr, Claude Code,
# Codex and OpenCode (tests/stubs/). No AI and no Herdr are involved, so this proves only the wiring:
# pane/agent commands, task-file handoffs, Status: DONE, both review loops, the blocked-agent path,
# the baseline, and the grader hand-off. Usage: tests/plumbing-test.sh      (about 2 minutes)
set -uo pipefail
REPO="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"; cd "$REPO"
BIN=$(mktemp -d); export STUB_REPO="$REPO"
cp tests/stubs/herdr "$BIN/herdr"; for t in claude codex opencode; do cp tests/stubs/agent "$BIN/$t"; done
export PATH="$BIN:$PATH"
pass=0; fail=0
ok() { if eval "$2"; then echo "  PASS $1"; pass=$((pass+1)); else echo "  FAIL $1"; fail=$((fail+1)); fi; }
checks() {  # shared assertions after a full run
  ok "5 kinds of task file were written, all Status: DONE" '[ "$(ls studio/tasks/*.md | wc -l)" -eq 9 ] && ! grep -L "^Status: DONE" studio/tasks/*.md | grep -q .'
  ok "code review: REJECT in round 1, APPROVE in round 2" 'head -1 studio/output/review-round-1.md | grep -q REJECT && head -1 studio/output/review-round-2.md | grep -q APPROVE'
  ok "report review: REJECT in round 1, APPROVE in round 2" 'head -1 studio/output/report-review-round-1.md | grep -q REJECT && head -1 studio/output/report-review-round-2.md | grep -q APPROVE'
  ok "client's original site was not modified" 'git diff --quiet -- studio/client-site'
  ok "comparison table was produced by the grader" 'grep -q "Hidden manual checks" runs/comparison.md'
  ok "table shows the invisible focus stop only for the single prompt" 'grep "Tab stops with no visible focus" runs/comparison.md | grep -q "| 0 | 1 "'
}

echo "== 1. preflight (stand-ins on PATH) =="
export STUB_STATE=$(mktemp -d)
HERDR_ENV=1 scripts/preflight.sh --ai > "$STUB_STATE/preflight.log" 2>&1; ok "preflight --ai passes" "[ $? -eq 0 ]"

echo "== 2. headless run: DEMO_HEADLESS=1 scripts/run-demo.sh =="
export STUB_STATE=$(mktemp -d)
DEMO_HEADLESS=1 scripts/run-demo.sh > "$STUB_STATE/run.log" 2>&1; ok "run-demo.sh exits 0" "[ $? -eq 0 ]"
checks

echo "== 3. Herdr run: scripts/run-demo.sh inside a (stand-in) Herdr pane =="
export STUB_STATE=$(mktemp -d)
HERDR_ENV=1 HERDR_PANE_ID=p-0 HERDR_WORKSPACE_ID=w-1 scripts/run-demo.sh > "$STUB_STATE/run.log" 2>&1; ok "run-demo.sh exits 0" "[ $? -eq 0 ]"
for i in $(seq 60); do [ -f runs/comparison.md ] && break; sleep 3; done   # grader runs in the second tab
checks
ok "4 worker agents started, 2 on codex and 2 on claude" '[ "$(cat $STUB_STATE/agents/auditor $STUB_STATE/agents/reviewer $STUB_STATE/agents/fixer $STUB_STATE/agents/reporter | tr "\n" " ")" = "codex codex claude claude " ]'
ok "4 pane splits for workers + 1 tab + 1 split for baseline/grader" '[ "$(grep -c "^herdr pane split" $STUB_STATE/herdr-calls.log)" -eq 5 ] && [ "$(grep -c "^herdr tab create" $STUB_STATE/herdr-calls.log)" -eq 1 ]'
ok "every handoff went through 'herdr agent prompt <role> … --wait' (9 handoffs)" '[ "$(grep -c "^herdr agent prompt .* --wait" $STUB_STATE/herdr-calls.log)" -eq 9 ]'

HERDR_ENV=1 scripts/save-run.sh plumbing-test > "$STUB_STATE/save.log" 2>&1
ok "save-run.sh archives tasks, outputs, both sites and the table" '[ -f evaluation/live-run-plumbing-test/RUN-INFO.md ] && [ -f evaluation/live-run-plumbing-test/team/final-site/index.html ] && [ -f evaluation/live-run-plumbing-test/baseline/site/index.html ] && grep -q "REJECT → APPROVE" evaluation/live-run-plumbing-test/RUN-INFO.md'
rm -rf evaluation/live-run-plumbing-test

echo "== 4. blocked agent: dispatch must exit 2 =="
cp studio/templates/task-audit.md studio/tasks/99-blocked.md; touch "$STUB_STATE/blocked-auditor"
( cd studio && HERDR_ENV=1 ../scripts/dispatch.sh auditor tasks/99-blocked.md > "$STUB_STATE/blocked.log" 2>&1 ); ok "dispatch exits 2 when the agent waits for a human" "[ $? -eq 2 ]"

echo "== 5. reviewer fallback seat: REVIEWER_TOOL=opencode =="
export STUB_STATE=$(mktemp -d)
REVIEWER_TOOL=opencode HERDR_ENV=1 HERDR_PANE_ID=p-0 HERDR_WORKSPACE_ID=w-1 scripts/start-team.sh > "$STUB_STATE/run.log" 2>&1
ok "reviewer starts as an opencode agent with the model flag" 'grep -q "agent start reviewer --kind opencode .* -- --model" $STUB_STATE/herdr-calls.log'

echo "== 5b. a run with the fallback reviewer is saved with the tools it really used =="
export STUB_STATE=$(mktemp -d)
REVIEWER_TOOL=opencode DEMO_HEADLESS=1 scripts/run-demo.sh > "$STUB_STATE/run.log" 2>&1
scripts/save-run.sh plumbing-test > "$STUB_STATE/save.log" 2>&1     # saved later, without the override
ok "RUN-INFO.md records reviewer=opencode" 'grep -q "reviewer=opencode" evaluation/live-run-plumbing-test/RUN-INFO.md'
rm -rf evaluation/live-run-plumbing-test

echo "== 6. reset =="
scripts/reset.sh >/dev/null; ok "reset leaves no run files behind" '[ ! -e runs ] && [ ! -e studio/work/site ] && [ -z "$(ls studio/tasks/*.md studio/output/* 2>/dev/null)" ]'
echo; echo "Plumbing test: $pass passed, $fail failed."; [ $fail -eq 0 ]
