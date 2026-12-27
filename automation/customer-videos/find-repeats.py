"""Finds stutters and repeated phrases that a normal transcript hides ("I want to, I want to set up" came back as one).
Transcribes short overlapping windows of the kept cut separately and lists back-to-back repeats. Run with check-cuts.py.
Usage: ../carousels/.venv/Scripts/python.exe find-repeats.py <folder with plan.json>
"""
import json, os, re, subprocess, sys
import numpy as np
from faster_whisper import WhisperModel
HERE = os.path.dirname(os.path.abspath(__file__)); FF = os.path.join(HERE, "..", "hyperframes-test", "bin", "ffmpeg.exe")
plan = json.load(open(os.path.join(sys.argv[1], "plan.json"), encoding="utf8")); SR = 16000
a = np.frombuffer(subprocess.run([FF, "-v", "error", "-i", plan["source"], "-vn", "-ac", "1", "-ar", str(SR), "-f", "s16le", "-"], stdout=subprocess.PIPE, check=True).stdout, np.int16).astype(np.float32) / 32768
cut = np.concatenate([a[int(s * SR):int(e * SR)] for s, e in plan["keep"]]); model = WhisperModel("base.en", device="cpu", compute_type="int8", cpu_threads=4)
def source(t):
    for s, e in plan["keep"]:
        if t <= e - s: return s + t
        t -= e - s
    return -1
seen = {}
for size, step in ((6, 3), (4, 2)):
    for t0 in np.arange(0, len(cut) / SR - 1, step):
        ws = [(re.sub(r"[^a-z0-9']", "", w.word.lower()), t0 + w.start) for s in model.transcribe(cut[int(t0 * SR):int((t0 + size) * SR)], word_timestamps=True, language="en", condition_on_previous_text=False, beam_size=1)[0] for w in s.words]
        for n in (1, 2, 3, 4, 5):
            for i in range(len(ws) - 2 * n + 1):
                p = [w for w, _ in ws[i:i + n]]
                if p == [w for w, _ in ws[i + n:i + 2 * n]] and all(p): seen.setdefault((" ".join(p), round(ws[i][1])), []).append(ws[i][1])
for (p, _), t in sorted(seen.items(), key=lambda x: x[1][0]): print(f"  '{p}' twice at {np.mean(t):.1f}s in the cut ({source(np.mean(t)):.1f}s in the source), heard in {len(t)} window(s)")
print("done,", len(seen), "possible repeats")
