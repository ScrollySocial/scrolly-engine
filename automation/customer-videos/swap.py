"""Office background for the videos filmed behind the laptop (2026-12-26). Like sales-video-chat-manager/bgswap.py, but
the person tool would erase the laptop, so the laptop (it never moves) is kept with a fixed shape from the plan.
Does the whole cut in one pass: keep ranges, closer crop, her "brighter + warm" look on her only, office behind, sound.
Usage: ../carousels/.venv/Scripts/python.exe swap.py <plan.json> [--still T,T,... <out folder>]   (T = seconds in the source)
Plan: source, out, keep, crops [x,y,w,h], laptop [[x,y] x4 in source pixels: top-left, top-right, bottom-right, bottom-left]
"""
import json, os, subprocess, sys, time
import numpy as np
from PIL import Image, ImageChops, ImageDraw, ImageFilter, ImageOps
import onnxruntime as ort
HERE = os.path.dirname(os.path.abspath(__file__))
FF = os.path.join(HERE, "..", "hyperframes-test", "bin", "ffmpeg.exe")
BG = os.path.join(HERE, "..", "sales-video-chat-manager", "assets", "office-bg.webp")
MODEL = os.path.expanduser("~/.rembg/models/u2net_human_seg/u2net_human_seg.onnx")
LOOK = "curves=master='0/0.04 0.3/0.4 0.6/0.72 1/1',colorbalance=rs=0.06:gs=0.01:bs=-0.05:rm=0.07:gm=-0.02:bm=-0.06:rh=0.03:bh=-0.03,vibrance=intensity=0.15,eq=contrast=1.05"
W, H, FPS, EVERY, SMOOTH = 1920, 1080, 30, 2, 0.35
plan = json.load(open(sys.argv[1], encoding="utf8")); LOOK = plan.get("look", LOOK)
so = ort.SessionOptions(); so.intra_op_num_threads = 8
sess = ort.InferenceSession(MODEL, so, providers=["CPUExecutionProvider"]); inp = sess.get_inputs()[0].name
MEAN, STD = np.array([0.485, 0.456, 0.406], np.float32), np.array([0.229, 0.224, 0.225], np.float32)

def mask_of(rgb):
    x = ((np.asarray(Image.fromarray(rgb).resize((320, 320), Image.LANCZOS), np.float32) / 255 - MEAN) / STD).transpose(2, 0, 1)[None]
    p = sess.run(None, {inp: x})[0][0, 0]
    return (p - p.min()) / (p.max() - p.min() + 1e-8)

def laptop(crop):
    x, y, w, h = crop; k = 2; s = W / w * k
    im = Image.new("L", (W * k, H * k), 0); r = 16 * s
    pts = [((a - x) * s, (b - y) * s) for a, b in plan["laptop"]]
    # shrink by r, then draw with a round brush of radius r = rounded corners
    c = np.mean(pts, 0); inner = [(px + (r if px < c[0] else -r), py + (r if py < c[1] else -r)) for px, py in pts]
    d = ImageDraw.Draw(im); d.polygon(inner, fill=255); d.line(inner + [inner[0]], fill=255, width=int(2 * r))
    for px, py in inner: d.ellipse([px - r, py - r, px + r, py + r], fill=255)
    return im.resize((W, H), Image.LANCZOS).filter(ImageFilter.GaussianBlur(0.8))

office = Image.open(BG).convert("RGB")
def background(crop):
    z = plan["crops"][0][2] / crop[2]                       # the office moves in with her on closer pieces
    im = ImageOps.fit(office, (round(W * z), round(H * z)), Image.LANCZOS).filter(ImageFilter.GaussianBlur(6))
    l, t = (im.width - W) // 2, (im.height - H) // 2
    return im.crop((l, t, l + W, t + H))

def near(lap):   # soft band around the laptop, where a sleeve touches it and the person mask gets shy
    im = lap.resize((W // 4, H // 4)).filter(ImageFilter.MaxFilter(15)).filter(ImageFilter.GaussianBlur(4))
    return im.resize((W // 2, H // 2), Image.BILINEAR)

def steady(m, prev):   # calm the edges over time, but only where nothing moved (else a fast hand goes see-through)
    s = SMOOTH * np.clip((.3 - np.abs(m - prev)) / .2, 0, 1)
    return (1 - s) * m + s * prev

HW, HH = W // 2, H // 2
def compose(rgb, m, lap, band, bg):   # masks are shaped at half size, then PIL blends at full size (fast, looks the same)
    up = lambda lo, span: Image.fromarray((np.clip((m - lo) / span, 0, 1) * 255).astype(np.uint8)).resize((HW, HH), Image.BICUBIC)
    tight = up(.42, .5).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(1))          # no rim of the old wall
    loose = ImageChops.multiply(up(.08, .3).filter(ImageFilter.GaussianBlur(1)), band)                 # sleeves by the laptop
    a = ImageChops.lighter(ImageChops.lighter(tight, loose).resize((W, H), Image.BILINEAR), lap)
    return Image.composite(Image.fromarray(rgb), bg, a)

def frames(a, dur, crop):
    x, y, w, h = crop
    p = subprocess.Popen([FF, "-v", "error", "-ss", str(a), "-t", str(dur), "-i", plan["source"], "-an", "-vf",
        f"crop={w}:{h}:{x}:{y},scale={W}:{H}:flags=lanczos,{LOOK}", "-r", str(FPS), "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], stdout=subprocess.PIPE)
    while len(b := p.stdout.read(W * H * 3)) == W * H * 3: yield np.frombuffer(b, np.uint8).reshape(H, W, 3)
    p.wait()

if "--still" in sys.argv:
    k = sys.argv.index("--still"); out = sys.argv[k + 2]
    for t in map(float, sys.argv[k + 1].split(",")):
        crop = plan["crops"][0]; rgb = next(frames(t, 0.1, crop))
        compose(rgb, mask_of(rgb), laptop(crop), near(laptop(crop)), background(crop)).save(os.path.join(out, f"swap-{t:g}.png"))
    sys.exit()

os.chdir(os.path.dirname(os.path.abspath(sys.argv[1]))); keep = plan["keep"]; n = len(keep)
af = [f"[1:a]atrim={a}:{b},asetpts=PTS-STARTPTS,afade=t=in:d=0.02,afade=t=out:st={b-a-0.03}:d=0.03[a{i}]" for i, (a, b) in enumerate(keep)]
af.append("".join(f"[a{i}]" for i in range(n)) + f"concat=n={n}:v=0:a=1,highpass=f=80,loudnorm=I=-16:TP=-1.5:LRA=7,aresample=48000[ao]")
enc = subprocess.Popen([FF, "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-", "-i", plan["source"],
    "-filter_complex", ";".join(af), "-map", "0:v", "-map", "[ao]", "-c:v", "libx264", "-crf", "16", "-preset", "fast", "-g", "30", "-pix_fmt", "yuv420p",
    "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", plan["out"]], stdin=subprocess.PIPE)
t0, total = time.time(), 0
for i, (a, b) in enumerate(keep):
    crop = plan["crops"][i % len(plan["crops"])]; lap, bg = laptop(crop), background(crop); band = near(lap); prev, wait = None, []
    put = lambda f, m: enc.stdin.write(compose(f, m, lap, band, bg).tobytes())
    for j, f in enumerate(frames(a, round(b - a, 3), crop)):
        total += 1
        if j % EVERY: wait.append(f); continue
        m = mask_of(f); moving = prev is not None and (np.abs(m - prev) > .35).sum() > 60   # a hand moved: cut out every frame
        if moving:
            for g in wait: prev = steady(mask_of(g), prev); put(g, prev)
            wait = []
        if prev is not None: m = steady(m, prev)
        for g in wait: put(g, (prev + m) / 2)
        wait = []; put(f, m); prev = m
        if total % 300 < 2: print(f"{total/FPS:.0f}s of video in {time.time()-t0:.0f}s", flush=True)
    for g in wait: put(g, prev)
enc.stdin.close(); enc.wait(); print("done", total, "frames", round(time.time() - t0), "s", flush=True)
