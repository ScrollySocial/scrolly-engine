"""Background swap for the Chat Manager sales video.
Cuts Mercedes out of every frame (rembg u2net_human_seg, local, nothing uploaded), centres her
(fixed shift, measured from her head on one frame), and puts her on the soft-blurred office photo.
Writes an H.264 master with the original audio.

Usage: ../carousels/.venv/Scripts/python.exe -I bgswap.py <input.mp4> <output.mp4> [--start S] [--dur D] [--threads N]
An output ending in .webm writes her cutout instead: see-through VP9 (alpha), not shifted, no sound
(for the green-screen moments, where she stands in front of the dashboard).
"""
import sys, os, subprocess, time
import numpy as np
from PIL import Image, ImageFilter, ImageOps
import onnxruntime as ort

HERE = os.path.dirname(os.path.abspath(__file__))
FF = os.path.join(HERE, "..", "hyperframes-test", "bin", "ffmpeg.exe")
MODEL = os.path.expanduser("~/.rembg/models/u2net_human_seg/u2net_human_seg.onnx")
BG = os.path.join(HERE, "assets", "office-bg.webp")
SHIFT_X = 116          # px to the right, centres her head (measured 2026-12-18 on frame 0:22)
BG_BLUR = 6            # soft blur = camera depth (approved 2026-12-18)
SMOOTH = 0.35          # weight of previous mask, cuts flicker without ghosting hands

args = sys.argv[1:]
def opt(name, default):
    return args[args.index(name) + 1] if name in args else default
src, out = args[0], args[1]
start, dur, threads = float(opt("--start", 0)), opt("--dur", None), int(opt("--threads", 10))
W, H, FPS = 1920, 1080, 30
MW, MH = 640, 360       # masks are tidied at this size, then scaled up (fast, soft edge)
EVERY = 2               # run the model on every 2nd frame; frames between get the average mask

so = ort.SessionOptions(); so.intra_op_num_threads = threads
sess = ort.InferenceSession(MODEL, so, providers=["CPUExecutionProvider"])
inp = sess.get_inputs()[0].name
MEAN, STD = np.array([0.485, 0.456, 0.406], np.float32), np.array([0.229, 0.224, 0.225], np.float32)

def mask_of(rgb):
    small = np.asarray(Image.fromarray(rgb).resize((320, 320), Image.LANCZOS), np.float32) / 255.0
    x = ((small - MEAN) / STD).transpose(2, 0, 1)[None]
    pred = sess.run(None, {inp: x})[0][0, 0]
    pred = (pred - pred.min()) / (pred.max() - pred.min() + 1e-8)
    return np.asarray(Image.fromarray((pred * 255).astype(np.uint8)).resize((MW, MH), Image.BILINEAR), np.float32) / 255.0

bg = np.asarray(ImageOps.fit(Image.open(BG).convert("RGB"), (W, H)).filter(ImageFilter.GaussianBlur(BG_BLUR)), np.float32)

cut = ["-ss", str(start)] + (["-t", dur] if dur else [])
dec = subprocess.Popen([FF, "-v", "error"] + cut + ["-i", src, "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], stdout=subprocess.PIPE)
ALPHA = out.lower().endswith(".webm")
if ALPHA:
    enc = subprocess.Popen([FF, "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgba", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-",
                            "-c:v", "libvpx-vp9", "-pix_fmt", "yuva420p", "-b:v", "0", "-crf", "28", "-row-mt", "1",
                            "-deadline", "good", "-cpu-used", "4", "-g", "30", "-an", out], stdin=subprocess.PIPE)
else: enc = subprocess.Popen([FF, "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-"]
                       + cut + ["-i", src, "-map", "0:v", "-map", "1:a", "-c:v", "libx264", "-crf", "16", "-preset", "medium",
                       "-pix_fmt", "yuv420p", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709",
                       "-c:a", "aac", "-b:a", "192k", "-shortest", "-movflags", "+faststart", out], stdin=subprocess.PIPE)

def tidy(m):
    a = Image.fromarray((m * 255).astype(np.uint8)).filter(ImageFilter.MinFilter(3)).resize((W, H), Image.BILINEAR)
    return np.asarray(a, np.float32)[..., None] / 255.0

def put(rgb, m):
    a = tidy(m)
    if ALPHA:
        enc.stdin.write(np.dstack([rgb, (a[..., 0] * 255).astype(np.uint8)]).tobytes()); return
    fg = np.zeros((H, W, 3), np.float32); al = np.zeros((H, W, 1), np.float32)
    fg[:, SHIFT_X:] = rgb[:, :W - SHIFT_X]; al[:, SHIFT_X:] = a[:, :W - SHIFT_X]
    enc.stdin.write((bg + (fg - bg) * al).astype(np.uint8).tobytes())

prev, pending, n, t0 = None, [], 0, time.time()
fsize = W * H * 3
while True:
    buf = dec.stdout.read(fsize)
    last = len(buf) < fsize
    if not last:
        rgb = np.frombuffer(buf, np.uint8).reshape(H, W, 3)
        if n % EVERY:
            pending.append(rgb); n += 1; continue
        m = mask_of(rgb)
        if prev is not None: m = (1 - SMOOTH) * m + SMOOTH * prev
    for k, p in enumerate(pending):          # frames between two model runs: blend the masks around them
        t = (k + 1) / EVERY
        put(p, prev if last else (1 - t) * prev + t * m)
    pending = []
    if last: break
    put(rgb, m); prev = m; n += 1
    if n % 300 < EVERY: print(f"{n} frames ({n / FPS:.0f}s of video) in {time.time() - t0:.0f}s", flush=True)
enc.stdin.close(); enc.wait(); dec.wait()
print(f"done {n} frames in {time.time() - t0:.0f}s -> {out}", flush=True)
