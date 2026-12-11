#!/usr/bin/env python3
"""Voice-over helper: record your own narration over demo.mp4, one segment at a time.

    python3 video/voiceover/server.py [path/to/demo.mp4]
    then open http://localhost:8765 in Chrome or Firefox.

Takes are saved in video/voiceover/takes/<segment>.webm (re-recording replaces the take).
"Build video" writes video/voiceover/demo-my-voice.mp4: the same picture and captions, with your
takes in place of the AI voice. Segments you have not recorded keep the AI voice. Needs ffmpeg.
"""
import json, subprocess, sys
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

HERE = Path(__file__).resolve().parent
VIDEO = Path(sys.argv[1]).resolve() if len(sys.argv) > 1 else HERE.parent / "demo.mp4"
TAKES = HERE / "takes"
OUT = HERE / "demo-my-voice.mp4"
SEGS = json.loads((HERE / "segments.json").read_text())


def build():
    """Replace each recorded segment's audio with the take; keep the original audio elsewhere."""
    inputs, parts, n = ["-i", str(VIDEO)], [], 1
    for i, s in enumerate(SEGS):
        take = TAKES / f"{s['id']}.webm"
        if take.exists():
            inputs += ["-i", str(take)]
            parts.append(f"[{n}:a]aresample=48000,aformat=channel_layouts=stereo,"
                         f"highpass=f=80,loudnorm=I=-18:TP=-1.5,apad,atrim=0:{s['dur']},asetpts=PTS-STARTPTS[a{i}]")
            n += 1
        else:
            parts.append(f"[0:a]atrim={s['start']}:{s['start'] + s['dur']},asetpts=PTS-STARTPTS,"
                         f"aresample=48000,aformat=channel_layouts=stereo[a{i}]")
    graph = ";".join(parts) + ";" + "".join(f"[a{i}]" for i in range(len(SEGS))) + f"concat=n={len(SEGS)}:v=0:a=1[a]"
    cmd = ["ffmpeg", "-y", "-v", "error", *inputs, "-filter_complex", graph,
           "-map", "0:v", "-map", "[a]", "-c:v", "copy", "-c:a", "aac", "-b:a", "160k", "-shortest", str(OUT)]
    r = subprocess.run(cmd, capture_output=True, text=True)
    return r.returncode == 0, r.stderr[-2000:]


class Handler(SimpleHTTPRequestHandler):
    def __init__(self, *a, **k):
        super().__init__(*a, directory=str(HERE), **k)

    def do_GET(self):
        if self.path == "/demo.mp4":
            data = VIDEO.read_bytes()
            self.send_response(200); self.send_header("Content-Type", "video/mp4")
            self.send_header("Content-Length", str(len(data))); self.end_headers(); self.wfile.write(data); return
        if self.path == "/takes.json":
            return self._json({s["id"]: (TAKES / f"{s['id']}.webm").exists() for s in SEGS})
        return super().do_GET()

    def do_POST(self):
        body = self.rfile.read(int(self.headers.get("Content-Length", 0)))
        if self.path.startswith("/take/"):
            seg = self.path.split("/")[-1]
            if seg not in {s["id"] for s in SEGS}:
                return self._json({"ok": False, "error": "unknown segment"}, 400)
            TAKES.mkdir(exist_ok=True)
            (TAKES / f"{seg}.webm").write_bytes(body)
            return self._json({"ok": True})
        if self.path == "/build":
            ok, err = build()
            return self._json({"ok": ok, "out": str(OUT), "error": err})
        self.send_error(404)

    def _json(self, obj, code=200):
        data = json.dumps(obj).encode()
        self.send_response(code); self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(data))); self.end_headers(); self.wfile.write(data)

    def log_message(self, *a):
        pass


if __name__ == "__main__":
    if not VIDEO.exists():
        sys.exit(f"Video not found: {VIDEO}\nPass the path: python3 {sys.argv[0]} path/to/demo.mp4")
    print(f"Voice-over helper for {VIDEO}\nOpen http://localhost:8765 in your browser. Ctrl+C to stop.")
    ThreadingHTTPServer(("127.0.0.1", 8765), Handler).serve_forever()
