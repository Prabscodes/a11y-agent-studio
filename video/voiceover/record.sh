#!/usr/bin/env bash
# Record your own voice over the demo video. Usage: video/voiceover/record.sh [path/to/demo.mp4]
cd "$(dirname "$0")"
VID=${1:-../demo.mp4}
[ -f "$VID" ] || VID=$HOME/Videos/a11y-demo/final/demo.mp4
( sleep 1; xdg-open http://localhost:8765 >/dev/null 2>&1 ) &
exec python3 server.py "$VID"
