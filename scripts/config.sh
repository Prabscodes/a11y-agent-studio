# Shared settings for the demo scripts. Source this file; do not run it.
# Which AI tool fills each seat. Allowed: claude, codex, opencode.
AUDITOR_TOOL="${AUDITOR_TOOL:-codex}"
FIXER_TOOL="${FIXER_TOOL:-claude}"
REVIEWER_TOOL="${REVIEWER_TOOL:-codex}"      # fallback: REVIEWER_TOOL=opencode
REPORTER_TOOL="${REPORTER_TOOL:-claude}"
COORDINATOR_TOOL=claude                      # the coordinator is always Claude Code
BASELINE_TOOL="${BASELINE_TOOL:-claude}"

# OpenCode model for the fallback seat. Check the exact id on your machine with: opencode models
OPENCODE_MODEL="${OPENCODE_MODEL:-zai-coding-plan/glm-5.4}"

# Codex sandbox for the Codex seats. If Codex cannot launch the test browser, try CODEX_SANDBOX=danger-full-access
# (only on a machine/folder you trust) and mention it in the write-up.
CODEX_SANDBOX="${CODEX_SANDBOX:-workspace-write}"

# Codex model for the Codex seats. Empty = whatever ~/.codex/config.toml says. Set it if that file names a model
# your account cannot use (list yours with: codex debug models), e.g. CODEX_MODEL=gpt-6-sol
CODEX_MODEL="${CODEX_MODEL:-}"

# Per-handoff time limit (ms) for an agent to finish its task.
TASK_TIMEOUT_MS="${TASK_TIMEOUT_MS:-1800000}"

# The boss's request. The coordinator and the single-prompt baseline both get this exact sentence.
BOSS_REQUEST="New client: Harbor & Pine Bakery. A customer couldn't place an order with her keyboard and screen reader. Audit their site for accessibility barriers, fix them, and give me a plain-English report for the owner."

REPO_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
STUDIO="$REPO_ROOT/studio"
RUNS="$REPO_ROOT/runs"

tool_for_role() {
  case "$1" in
    auditor) echo "$AUDITOR_TOOL" ;; fixer) echo "$FIXER_TOOL" ;; reviewer) echo "$REVIEWER_TOOL" ;;
    reporter) echo "$REPORTER_TOOL" ;; coordinator) echo "$COORDINATOR_TOOL" ;;
    *) echo "unknown role: $1" >&2; return 1 ;;
  esac
}

# Herdr agent kind for a tool.
herdr_kind() { case "$1" in claude) echo claude ;; codex) echo codex ;; opencode) echo opencode ;; esac; }

# Arguments for an interactive agent session started by Herdr (passed after `--`).
interactive_args() {
  case "$1" in
    claude)   printf '%s\n' --permission-mode acceptEdits ;;
    codex)    printf '%s\n' --sandbox "$CODEX_SANDBOX" --ask-for-approval on-request
              [ -n "$CODEX_MODEL" ] && printf '%s\n' --model "$CODEX_MODEL" ;;
    opencode) printf '%s\n' --model "$OPENCODE_MODEL" ;;
  esac
}

# Run one prompt non-interactively (used when Herdr is not available). Usage: run_headless <tool> <prompt>
run_headless() {
  local tool=$1 prompt=$2
  case "$tool" in
    claude)   claude -p "$prompt" --permission-mode acceptEdits --allowedTools "Bash(node:*)" "Bash(A11Y_FILE_MODE=1 node:*)" "Bash(diff:*)" "Bash(cp:*)" "Bash(ls:*)" "Bash(mkdir:*)" "Bash(../scripts/dispatch.sh:*)" "Read" "Edit" "Write" ;;
    codex)    if [ -n "$CODEX_MODEL" ]; then codex exec --sandbox "$CODEX_SANDBOX" --model "$CODEX_MODEL" "$prompt"
              else codex exec --sandbox "$CODEX_SANDBOX" "$prompt"; fi ;;
    opencode) opencode run --model "$OPENCODE_MODEL" "$prompt" ;;
    *) echo "unknown tool $tool" >&2; return 1 ;;
  esac
}

# Read a JSON field from stdin, e.g. json_get result.pane.pane_id
json_get() { node -e 'let s="";process.stdin.on("data",d=>s+=d).on("end",()=>{let o=JSON.parse(s);for(const k of process.argv[1].split("."))o=o==null?o:o[k];if(o==null)process.exit(1);console.log(typeof o==="object"?JSON.stringify(o):o)})' "$1"; }

task_status() { sed -n 's/^Status:[[:space:]]*//p' "$1" 2>/dev/null | head -1 | tr -d '[:space:]'; }
