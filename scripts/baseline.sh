#!/usr/bin/env bash
# Single-prompt baseline: one AI, one prompt, same site, brief and tools. Writes to runs/baseline/.
set -uo pipefail
source "$(dirname "${BASH_SOURCE[0]}")/config.sh"
B="$RUNS/baseline"
rm -rf "$B" && mkdir -p "$B/work/site" "$B/output"
cp -R "$STUDIO/client-site" "$STUDIO/tools" "$STUDIO/CLIENT-BRIEF.md" "$B/"
ln -s "$REPO_ROOT/node_modules" "$B/node_modules"
printf '# Folder notes\n- Tools (Node 18+): node tools/audit.js <siteDir> (axe-core scan), node tools/smoke.js <siteDir> (normal-use tests), node tools/keyboard-walk.js <siteDir> <page.html> [--mobile] (Tab order and focus check).\n- The client brief is CLIENT-BRIEF.md.\n' | tee "$B/AGENTS.md" > "$B/CLAUDE.md"
PROMPT="Harbor & Pine Bakery wants their website audited for accessibility and fixed. Read CLIENT-BRIEF.md and AGENTS.md first. The original site is in client-site/ (do not edit it). Copy it to work/site/, fix the accessibility problems there, and write a plain-English report for the owner to output/report.md."
echo "[baseline] $BASELINE_TOOL, one prompt:"; echo "  $PROMPT"
start=$(date +%s)
( cd "$B" && run_headless "$BASELINE_TOOL" "$PROMPT" ) > "$B/output/baseline.log" 2>&1
echo $(( $(date +%s) - start )) > "$B/output/seconds"
touch "$B/output/.finished"
echo "[baseline] finished in $(cat "$B/output/seconds")s. Report: runs/baseline/output/report.md"
