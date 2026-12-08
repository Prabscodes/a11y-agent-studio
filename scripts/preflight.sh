#!/usr/bin/env bash
# Checks your machine before the demo.  scripts/preflight.sh        (free, no AI calls)
#                                        scripts/preflight.sh --ai   (also asks each AI tool for one tiny test run)
set -uo pipefail
source "$(dirname "${BASH_SOURCE[0]}")/config.sh"
ok=0; bad=0
pass() { echo "  OK    $1"; ok=$((ok+1)); }
fail() { echo "  FIX   $1"; bad=$((bad+1)); }
echo "Preflight for the accessibility studio demo"
command -v node >/dev/null && pass "node $(node -v)" || fail "Node.js 18+ is not installed"
[ -d "$REPO_ROOT/node_modules/playwright" ] && pass "npm packages installed" || fail "run: npm install"
( cd "$STUDIO" && node tools/smoke.js client-site >/tmp/a11y-preflight.log 2>&1 ) && pass "test browser runs (smoke 10/10 on the original site)" || fail "browser tests failed: run 'npx playwright install chromium' (details in /tmp/a11y-preflight.log)"
command -v herdr >/dev/null && pass "herdr $(herdr --version 2>/dev/null | head -1)" || fail "Herdr not installed"
[ "${HERDR_ENV:-}" = "1" ] && pass "running inside a Herdr pane" || echo "  NOTE  not inside Herdr right now (fine for this check; run-demo.sh must run inside Herdr)"
for role in auditor fixer reviewer reporter; do
  t=$(tool_for_role $role); command -v "$t" >/dev/null && pass "$role seat: $t found" || fail "$role seat needs '$t' on PATH (or change it in scripts/config.sh)"
done
command -v claude >/dev/null && pass "coordinator: claude found" || fail "Claude Code (claude) not installed"
if [ "${1:-}" = "--ai" ]; then
  echo "AI checks (each uses a few cents of tokens):"
  for t in $(printf '%s\n' "$AUDITOR_TOOL" "$FIXER_TOOL" "$REVIEWER_TOOL" "$REPORTER_TOOL" | sort -u); do
    out=$(cd "$STUDIO" && run_headless "$t" "Run exactly this command and reply with only its last line of output: node tools/smoke.js client-site" 2>&1 | tail -5)
    echo "$out" | grep -q "10/10" && pass "$t can sign in, run commands and launch the test browser" || { fail "$t test did not report 10/10. Output:"; echo "$out" | sed 's/^/        /'; }
  done
fi
echo "Result: $ok OK, $bad to fix."
[ $bad -eq 0 ]
