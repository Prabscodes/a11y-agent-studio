#!/usr/bin/env bash
# Assemble the GitHub Pages site into _site/ (used by .github/workflows/pages.yml; also works locally).
set -euo pipefail
cd "$(dirname "$0")/.."
RUN=evaluation/live-run-2026-12-10
rm -rf _site && mkdir -p _site/run _site/studio
cp pages/index.html pages/app.css pages/app.js _site/
cp -r studio/client-site _site/original
cp -r "$RUN/team/final-site" _site/team
cp -r "$RUN/baseline/site" _site/single-prompt
cp -r "$RUN/team/tasks" "$RUN/team/output" _site/run/
cp "$RUN/baseline/report.md" _site/run/baseline-report.md
cp "$RUN/RUN-INFO.md" "$RUN/comparison.md" _site/run/
cp studio/CLIENT-BRIEF.md _site/studio/
cp -r studio/roles _site/studio/
rm -rf _site/run/output/logs _site/run/output/*.json
echo "Built _site/"
