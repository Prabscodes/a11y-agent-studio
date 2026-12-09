#!/usr/bin/env bash
# Start the four worker agents in their own Herdr panes, beside the pane you run this from.
# Run from INSIDE a Herdr pane. Usually you run scripts/run-demo.sh instead, which calls this.
# Layout: this pane = coordinator (left); right half = 2x2 grid of auditor, reviewer / fixer, reporter.
set -euo pipefail
source "$(dirname "${BASH_SOURCE[0]}")/config.sh"

[ "${HERDR_ENV:-}" = "1" ] || { echo "Not inside a Herdr pane. Run 'herdr', then run this again inside it."; exit 1; }
for t in "$AUDITOR_TOOL" "$FIXER_TOOL" "$REVIEWER_TOOL" "$REPORTER_TOOL"; do
  command -v "$t" >/dev/null || { echo "'$t' is not installed or not on PATH."; exit 1; }
done

# herdr pane split <target-pane> --direction D --cwd PATH --no-focus   (prints JSON; new id at result.pane.pane_id)
split() { herdr pane split "$1" --direction "$2" --cwd "$STUDIO" --no-focus | json_get result.pane.pane_id; }

ME="$HERDR_PANE_ID"
P_AUD=$(split "$ME" right)
P_FIX=$(split "$P_AUD" down)
P_REV=$(split "$P_AUD" right)
P_REP=$(split "$P_FIX" right)
echo "Panes: coordinator=$ME auditor=$P_AUD reviewer=$P_REV fixer=$P_FIX reporter=$P_REP"

start() { # role pane
  local role=$1 pane=$2 tool kind; tool=$(tool_for_role "$role"); kind=$(herdr_kind "$tool")
  local args=() a; while IFS= read -r a; do args+=("$a"); done < <(interactive_args "$tool")   # (no mapfile: macOS ships bash 3.2)
  echo "Starting $role ($tool) in $pane: herdr agent start $role --kind $kind --pane $pane -- ${args[*]}"
  herdr agent start "$role" --kind "$kind" --pane "$pane" -- "${args[@]}" >/dev/null ||
    echo "  $role did not report ready. Look at its pane: it may want you to trust the folder or sign in. Answer it there."
}
start auditor  "$P_AUD"
start reviewer "$P_REV"
start fixer    "$P_FIX"
start reporter "$P_REP"
herdr agent list >/dev/null && echo "Team started."
