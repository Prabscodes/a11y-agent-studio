#!/usr/bin/env bash
# Starts the four worker agents in their own Herdr panes, next to the pane you run this from.
# Run it from INSIDE a Herdr pane, in the studio/ folder:   cd studio && ../scripts/start-team.sh
# Then start the coordinator in this same pane:              claude
# Layout: this pane = coordinator (left). Right half = 2x2 grid: auditor, reviewer (Codex) / fixer, reporter (Claude Code).
set -euo pipefail

if [ "${HERDR_ENV:-}" != "1" ]; then echo "Not inside a Herdr pane. Open Herdr (run: herdr), cd into studio/, and run this again."; exit 1; fi
[ -f roles/coordinator.md ] || { echo "Run this from the studio/ folder."; exit 1; }
command -v claude >/dev/null || { echo "Claude Code (claude) not found on PATH."; exit 1; }
command -v codex  >/dev/null || { echo "Codex (codex) not found on PATH."; exit 1; }

# Native agent flags. Change these if your setup needs different permission modes.
CLAUDE_ARGS=(--permission-mode acceptEdits)
CODEX_ARGS=(--full-auto)

json() { node -e 'let s="";process.stdin.on("data",d=>s+=d).on("end",()=>{const o=JSON.parse(s);console.log(eval("o."+process.argv[1]))})' "$1"; }
# Split a given pane. Herdr's flag for the target pane has changed between versions, so try the known forms.
split() {
  local out
  out=$(herdr pane split --pane "$1" --direction "$2" --cwd "$PWD" --no-focus 2>/dev/null) ||
  out=$(herdr pane split "$1" --direction "$2" --cwd "$PWD" --no-focus 2>/dev/null) ||
  { echo "Could not split pane $1. Run 'herdr pane' to see this version's split syntax and adjust split() in this script." >&2; exit 1; }
  echo "$out" | json 'result.pane.pane_id'
}

ME="$HERDR_PANE_ID"
P_AUD=$(split "$ME" right)      # top-left of the right half
P_FIX=$(split "$P_AUD" down)    # bottom-left
P_REV=$(split "$P_AUD" right)   # top-right
P_REP=$(split "$P_FIX" right)   # bottom-right
echo "Panes: auditor=$P_AUD fixer=$P_FIX reviewer=$P_REV reporter=$P_REP"

start() { # name kind pane args...
  local name=$1 kind=$2 pane=$3; shift 3
  echo "Starting $name ($kind) in $pane ..."
  if ! herdr agent start "$name" --kind "$kind" --pane "$pane" -- "$@"; then
    echo "  '$name' did not report ready. Check its pane (it may be asking to trust the folder or to sign in), answer it, then continue."
  fi
}
start auditor  codex  "$P_AUD" "${CODEX_ARGS[@]}"
start reviewer codex  "$P_REV" "${CODEX_ARGS[@]}"
start fixer    claude "$P_FIX" "${CLAUDE_ARGS[@]}"
start reporter claude "$P_REP" "${CLAUDE_ARGS[@]}"

herdr agent list || true
cat <<'MSG'

Team is up. Now start the coordinator in THIS pane:
    claude
and give it the kickoff prompt from docs/DEMO-SCRIPT.md (step 3).
MSG
