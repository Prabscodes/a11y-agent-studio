# Demo video (1:54)

`demo.mp4` is a 1280×720 video with a neural-voice narration (Kokoro TTS) and burned-in captions.

## What is real and what is a placeholder
- **Real:** the bakery site before and after (recorded live in a browser), the rehearsal's own files (findings, both REJECT reviews, both APPROVE reviews, the corrected report), and the grader results (from `evaluation/grade.js` and `keyboard-walk.js`, condensed onto one screen and labelled as such).
- **Labelled on screen:** the rehearsal ran with Claude models only, with Opus standing in for Codex.
- **Placeholder:** segment 4 (0:34–0:42) is a slot marked **"HERDR CLIP GOES HERE"**. The live Herdr + Codex run has to be recorded on your machine.

## Dropping in your Herdr clip (one command, needs ffmpeg)
1. Inside Herdr, screen-record `scripts/run-demo.sh` (QuickTime or OBS). The first minute or two, while the panes fill up and agents start working, is enough.
2. Run:
   ```bash
   ./insert-herdr-clip.sh ~/Desktop/herdr-run.mov 3 120 10
   ```
   The arguments are: your file, the second to start from, how many seconds of it to use, and how long the slot should be. This example squeezes 120 s of footage into a 10 s slot (12× speed). The script adds the narration, the caption bar and a "sped up 12×" label, then rebuilds `demo.mp4`.
3. Keep the slot at 8–12 s so the video stays under 2 minutes. The script prints the final length.

If you also capture a real `VERDICT: REJECT` in your own run, you can replace `segments/s06_reject.mp4` the same way, or just mention it in the voice-over.

## Narration script
See `narration.md`.

## Rebuilding from source (this folder)
`build.js` records each segment with Playwright (slides are HTML; the site clips drive the real site). `tts.py` and the inline Kokoro call made the narration (model files from the kokoro-onnx GitHub releases). `assemble.sh` cuts and joins the segments with ffmpeg. The paths in these scripts point to the build machine (`/tmp/video`), so adjust them before rerunning. The rendered `demo.mp4` and segments are not committed; they are in the project files.
