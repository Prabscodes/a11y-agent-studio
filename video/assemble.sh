#!/usr/bin/env bash
set -e
cd /tmp/video; mkdir -p out; : > out/list.txt
for n in $(python3 -c "import json;print(' '.join(k for k,_ in json.load(open('narration.json'))))"); do
  D=$(node -e "const d=require('./durations.json');const n='$n';console.log(n==='s04_herdr'?8:n==='s10_after'?7:(d[n]+0.4+0.7).toFixed(2))")
  ffmpeg -y -v error -sseof -$D -i seg/$n.raw.webm -i audio/$n.wav -filter_complex "[0:v]fps=30,scale=1280:720,format=yuv420p[v];[1:a]adelay=400|400,apad,atrim=0:$D,aresample=48000,aformat=channel_layouts=stereo[a]" -map "[v]" -map "[a]" -t $D -c:v libx264 -preset medium -crf 20 -c:a aac -b:a 160k out/$n.mp4
  echo "file '$n.mp4'" >> out/list.txt
done
ffmpeg -y -v error -f concat -safe 0 -i out/list.txt -c copy out/demo.mp4
ffprobe -v error -show_entries format=duration -of csv=p=0 out/demo.mp4
