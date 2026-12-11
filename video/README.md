# Demo video (1:59)

The final video is about 2 minutes, 1280×720, with my own voice and captions of exactly what I say. The rendered file is not committed (it is uploaded separately, link in the top-level README). Narration: `narration.md`.

## What is on screen
- **Live Herdr run:** the start of the run (command typed, agent panes opening, sped up 2×) and the coordinator pane writing a task file and handing it to the reviewer (10×), from a screen recording of the real run.
- **Live-run files, shown as slides:** the 22 findings, the reviewer's real role file (`studio/roles/reviewer.md`), both REJECT verdicts, and the grader results, condensed onto one screen and labelled as such.
- **The real site:** before the fixes (Tab skips every "Add to order" button) and after (adding bread, filling in the form and placing the order by keyboard only).
- The title, problem and team segments come from the earlier rehearsal video, with their old captions covered.

## How it is built
1. `node video/live-slides.js <rehearsal-video.mp4> <herdr-recording.mkv> video/demo.mp4` builds the silent picture track and writes the segment timings and script to `voiceover/segments.json`.
2. `video/voiceover/record.sh` opens a local recorder (http://localhost:8765): it plays the picture muted, shows each line like a teleprompter, and records the mic for exactly that segment (re-takes allowed).
3. "Build video with my voice" writes `voiceover/demo-my-voice.mp4`: the takes are loudness-normalised and the captions are drawn from each take's transcript (or the script line if a take has no transcript).

Voice takes (`voiceover/takes*/`) and rendered videos are git-ignored. Older files here (`build.js`, `assemble.sh`, `tts.py`, `insert-herdr-clip.sh`) built the first version with a synthetic voice and are kept for reference.
