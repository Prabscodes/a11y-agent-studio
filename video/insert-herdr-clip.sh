#!/usr/bin/env bash
# Replace the "HERDR CLIP GOES HERE" placeholder with your own screen recording, then rebuild demo.mp4.
# Usage: ./insert-herdr-clip.sh <your-recording> [start-second] [length-of-your-footage-to-use] [slot-seconds]
#   e.g. ./insert-herdr-clip.sh herdr-run.mov 3 120 10
#   -> takes 120 s of your recording from second 3, speeds it up to fit a 10 s slot (12x), adds the narration,
#      the caption bar and a "sped up 12x" label, and rebuilds demo.mp4. Needs ffmpeg.
set -euo pipefail
cd "$(dirname "$0")"
CLIP=${1:?path to your Herdr screen recording}; START=${2:-0}; LEN=${3:-}; SLOT=${4:-8}
[ -n "$LEN" ] || LEN=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$CLIP" | awk -v s="$START" '{printf "%.2f", $1-s}')
SPEED=$(awk -v l="$LEN" -v s="$SLOT" 'BEGIN{printf "%.2f", l/s}')
CAP="One command starts the whole team in Herdr, each agent in its own terminal."
LABEL="Live run on my machine (Herdr + Claude Code + Codex) · sped up ${SPEED}x"
FONT=""; for f in /usr/share/fonts/truetype/dejavu/DejaVuSans.ttf /System/Library/Fonts/Supplemental/Arial.ttf /Library/Fonts/Arial.ttf /System/Library/Fonts/Helvetica.ttc C:/Windows/Fonts/arial.ttf; do [ -f "$f" ] && { FONT=$f; break; }; done
[ -n "$FONT" ] || FONT=$(fc-match -f '%{file}' sans 2>/dev/null || true)
[ -n "$FONT" ] || { echo "No font found; edit FONT= in this script to point at any .ttf file."; exit 1; }
ffmpeg -y -v error -ss "$START" -t "$LEN" -i "$CLIP" -i audio/s04_herdr.wav -filter_complex \
 "[0:v]setpts=PTS/${SPEED},fps=30,scale=1280:720:force_original_aspect_ratio=decrease,pad=1280:720:(ow-iw)/2:(oh-ih)/2:color=0x0f1d17,\
drawbox=y=ih-96:w=iw:h=96:color=black@0.82:t=fill,\
drawtext=fontfile=${FONT}:text='${CAP}':fontcolor=white:fontsize=24:x=(w-tw)/2:y=h-62,\
drawbox=x=16:y=14:w=760:h=32:color=0xe8c27a:t=fill,\
drawtext=fontfile=${FONT}:text='${LABEL}':fontcolor=0x1b1b1b:fontsize=17:x=26:y=21,format=yuv420p[v];\
[1:a]adelay=400|400,apad,atrim=0:${SLOT},aresample=48000,aformat=channel_layouts=stereo[a]" \
 -map "[v]" -map "[a]" -t "$SLOT" -c:v libx264 -preset medium -crf 20 -c:a aac -b:a 160k segments/s04_herdr.mp4
( cd segments && ffmpeg -y -v error -f concat -safe 0 -i list.txt -c copy ../demo.mp4 )
echo "Rebuilt demo.mp4 ($(ffprobe -v error -show_entries format=duration -of csv=p=0 demo.mp4 | cut -d. -f1) s). Keep it under 120 s."
