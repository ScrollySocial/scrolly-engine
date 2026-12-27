"""Run BEFORE any background work (Mercedes 2026-12-26: a cut clipped the word "customer").
1. Sound: every cut edge must sit in a real pause (near room silence at the edge; a dip inside a word is louder, and the clipped "customer" cut must always fail). Also run find-repeats.py: a transcript hides stutters.
2. Words: makes a sound-only cut, transcribes it, and compares it with the original's words inside the kept ranges.
3. Writes work/listen.m4a: each join with 4 s either side, for Mercedes to hear.
Usage: ../carousels/.venv/Scripts/python.exe check-cuts.py <folder with plan.json> [--sound-only]
"""
import json, os, re, subprocess, sys, wave, difflib
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); FF = os.path.join(HERE, "..", "hyperframes-test", "bin", "ffmpeg.exe")
d = sys.argv[1]; plan = json.load(open(os.path.join(d, "plan.json"), encoding="utf8")); keep = plan["keep"]; work = os.path.join(d, "work"); os.makedirs(work, exist_ok=True)
SR = 16000
def pcm(args): return np.frombuffer(subprocess.run([FF, "-v", "error"] + args + ["-ac", "1", "-ar", str(SR), "-f", "s16le", "-"], stdout=subprocess.PIPE, check=True).stdout, np.int16).astype(np.float32) / 32768
a = pcm(["-i", plan["source"], "-vn"]); total = len(a) / SR
def db(s, e):
    x = a[max(0, int(s * SR)):int(e * SR)]; return -99.0 if not len(x) else 20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-6)
wins = np.array([db(t, t + .03) for t in np.arange(0, total - .03, .03)])
floor, speech = np.percentile(wins, 8), np.percentile(wins, 75); limit = floor + (speech - floor) * .2
print(f"room {floor:.0f} dB, speech {speech:.0f} dB, a pause is under {limit:.0f} dB"); bad = 0
for i, (s, e) in enumerate(keep):
    for name, t, w in (("starts", s, (s - .012, s + .012)), ("ends", e, (e - .012, e + .012))):
        if t <= .05 or t >= total - .05: continue
        if (name == "ends" and i + 1 < len(keep) and abs(keep[i + 1][0] - e) < .01) or (name == "starts" and i and abs(keep[i - 1][1] - s) < .01): continue
        lv = max(db(x, x + .008) for x in np.arange(w[0], w[1] - .0079, .002)); ok = lv < limit; bad += not ok
        print(f"  piece {i+1} {name} at {t:.2f}s: {lv:.0f} dB  {'pause, ok' if ok else '*** ON A WORD ***'}")
if "--sound-only" in sys.argv: sys.exit(bad > 0)
from faster_whisper import WhisperModel
model = WhisperModel("small.en", device="cpu", compute_type="int8", cpu_threads=6)
def words(x): return [(re.sub(r"[^a-z0-9$%']", "", w.word.lower()), w.start, w.end) for s in model.transcribe(x, word_timestamps=True, language="en")[0] for w in s.words]
orig = words(a); cut = np.concatenate([a[int(s * SR):int(e * SR)] for s, e in keep]); got = [w for w, *_ in words(cut)]
want = [w for w, s, e in orig if any(ks - .05 <= (s + e) / 2 <= ke + .05 for ks, ke in keep)]
for op, i1, i2, j1, j2 in difflib.SequenceMatcher(None, want, got, autojunk=False).get_opcodes():
    if op != "equal": print("  words differ:", " ".join(want[max(0, i1 - 3):i1]), "[", " ".join(want[i1:i2]), "->", " ".join(got[j1:j2]), "]")
print(f"{len(want)} words expected, {len(got)} heard; problems at cut edges: {bad}")
print("dropped on purpose:", " ".join(w for w, s, e in orig if not any(ks - .05 <= (s + e) / 2 <= ke + .05 for ks, ke in keep)) or "nothing")
g, at = [], 0
for i in range(len(keep) - 1):
    at += keep[i][1] - keep[i][0]
    if abs(keep[i][1] - keep[i + 1][0]) > .01: g += [cut[int(max(0, at - 4) * SR):int((at + 4) * SR)], np.zeros(SR // 2, np.float32)]
if g:
    x = (np.clip(np.concatenate(g) * 2.5, -1, 1) * 32767).astype(np.int16)
    subprocess.run([FF, "-v", "error", "-y", "-f", "s16le", "-ar", str(SR), "-ac", "1", "-i", "-", "-c:a", "aac", os.path.join(work, "listen.m4a")], input=x.tobytes(), check=True)
