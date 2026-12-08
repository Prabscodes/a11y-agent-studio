#!/usr/bin/env bash
# Clear everything a previous run produced (keeps the client site, roles, tools and the rehearsal record).
set -euo pipefail
source "$(dirname "${BASH_SOURCE[0]}")/config.sh"
rm -rf "$STUDIO/work/site" "$STUDIO/output/logs" "$RUNS"
find "$STUDIO/tasks" -name '*.md' -delete
find "$STUDIO/output" -maxdepth 1 -type f ! -name .gitkeep -delete
mkdir -p "$STUDIO/work"
echo "Reset done."
