import sys, soundfile as sf
from kokoro_onnx import Kokoro
k = Kokoro("/tmp/voice/kokoro.onnx", "/tmp/voice/voices.bin")
text, out = sys.argv[1], sys.argv[2]
voice = sys.argv[3] if len(sys.argv) > 3 else "am_michael"
samples, sr = k.create(text, voice=voice, speed=1.05, lang="en-us")
sf.write(out, samples, sr)
print(f"{out}: {len(samples)/sr:.2f}s")
