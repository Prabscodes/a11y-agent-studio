#!/usr/bin/env bash
# Hand a task file to a worker agent and wait until the task is DONE.
# Usage (run by the coordinator from studio/):  ../scripts/dispatch.sh <role> <task-file>
#   Inside Herdr: sends the prompt to the live agent with `herdr agent prompt <role> ... --wait`.
#   Outside Herdr (or DEMO_HEADLESS=1): runs the role's AI tool non-interactively.
# Exit codes: 0 task DONE, 1 not done, 2 agent is blocked waiting for a human answer.
set -uo pipefail
source "$(dirname "${BASH_SOURCE[0]}")/config.sh"
role=${1:?role}; task=${2:?task file}
cd "$STUDIO"
[ -f "$task" ] || { echo "dispatch: no such task file: $task"; exit 1; }
prompt="You are the $role. Read roles/$role.md, then do $task. Set its Status to DONE when finished."
tool=$(tool_for_role "$role") || exit 1
mkdir -p output/logs
log="output/logs/$(basename "$task" .md)-$role.log"

if [ "${HERDR_ENV:-}" = "1" ] && [ "${DEMO_HEADLESS:-}" != "1" ] && herdr agent get "$role" >/dev/null 2>&1; then
  echo "[dispatch] herdr agent prompt $role \"$prompt\" --wait"
  herdr agent prompt "$role" "$prompt" --wait --timeout "$TASK_TIMEOUT_MS" >>"$log" 2>&1
  # The agent can settle (idle) between steps before the task is finished; wait a few more times.
  for i in 1 2 3 4 5 6; do
    [ "$(task_status "$task")" = "DONE" ] && break
    state=$(herdr agent get "$role" 2>/dev/null | json_get result.agent.agent_status 2>/dev/null || echo unknown)
    if [ "$state" = "blocked" ]; then
      echo "[dispatch] $role is BLOCKED (asking for approval or input). Last lines of its pane:"
      herdr agent read "$role" --source recent-unwrapped --lines 25 2>/dev/null | tail -25
      exit 2
    fi
    sleep 5
    herdr agent wait "$role" --timeout 300000 >>"$log" 2>&1 || true
  done
else
  echo "[dispatch] headless: $tool <- \"$prompt\"  (log: studio/$log)"
  run_headless "$tool" "$prompt" >>"$log" 2>&1
fi

st=$(task_status "$task")
echo "[dispatch] $task -> Status: ${st:-missing}"
[ "$st" = "DONE" ] && exit 0
echo "[dispatch] Not done. Last lines of the log:"; tail -15 "$log"
exit 1
