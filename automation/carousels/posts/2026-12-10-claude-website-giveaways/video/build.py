"""Walkthrough video: Mercedes (cut out of her webcam take, no green screen) over the websites she talks about.
1080x1920, 30 fps. Cuts pauses/restarts using the word timings, pans a zoomed desktop screenshot to each spot,
dims the rest of the page around the giveaway, small corner tag, DESIGN card at the CTA.
Usage (from automation/carousels):
  .venv/Scripts/python posts/.../video/build.py <out.mp4> [from_s to_s [hook.png]]   (window = preview or a short;
  with hook.png it's a short: hook card for the first 3.5 s, DESIGN card for the last 3 s)
Needs: work/landearly.png, work/wda.png (capture.mjs), work/tag-*.png + cta.png (tags.mjs), the transcripts.
"""
import json, sys, math, subprocess, pathlib
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
import imageio_ffmpeg
from rembg import remove, new_session

Image.MAX_IMAGE_PIXELS = None
FF = imageio_ffmpeg.get_ffmpeg_exe()
V = pathlib.Path(__file__).parent; WK = V / 'work'
CAM = pathlib.Path('C:/Users/merce/OneDrive/Pictures/Camera Roll')
AUD = pathlib.Path(__file__).parents[3] / 'reels/_work/audio'
CLIPS = {'I': 'WIN_20261210_13_12_57_Pro', 'W': 'WIN_20261210_13_15_43_Pro', 'P': 'WIN_20261210_13_57_13_Pro'}  # P = pickup for 7 and 9
ORDER = ['I', 'W', 'P']  # ffmpeg input order for the audio
FW, FH, FPS = 1080, 1920, 30

# ---- what stays (source seconds); gaps over 0.6 s inside these are cut too
SEQ = [('I', 2.2, 98.7),
       ('W', 1.9, 5.5), ('W', 7.7, 101.5), ('W', 105.3, 137.7), ('W', 141.7, 144.8), ('W', 148.0, 206.8), ('W', 247.2, 262.5),
       ('W', 264.9, 280.5), ('W', 286.6, 319.6),
       ('P', 1.6, 72.9),                                   # 7 a box around everything ("the next one is a little more subtle")
       ('W', 322.1, 389.0), ('W', 392.0, 431.0),
       ('P', 74.4, 118.6),                                 # 9 sections taller than your screen ("the last feature")
       ('W', 431.0, 444.5), ('W', 451.0, 533.4)]
# ---- what's on screen (source seconds): site, focus x/y (page px), window width (page px), scroll-to y, spot box, tag
LE, WDA = 'landearly', 'wda'
HERO_P, QUAL = [849, 80, 479, 152], [849, 324, 479, 42]  # measured on the captured page
CUES = {'I': [(0, 57.96, WDA, 720, 450, 1440, 2400, None, None), (57.96, 85.9, WDA, 720, 300, 1440, None, None, None),
              (85.9, 99, WDA, 720, 1124, 1100, None, [116, 1082, 1208, 84], None)],
        'W': [(0, 7.72, LE, 720, 300, 1440, None, None, None),
              (7.72, 21.94, LE, 450, 1225, 800, None, [195, 1212, 147, 22], 1),
              (21.94, 26.0, LE, 720, 260, 1200, None, None, 1),
              (26.0, 31.28, LE, 450, 1225, 800, None, [195, 1212, 147, 22], 1),
              (31.28, 49.0, LE, 720, 1900, 1200, 4300, None, 1),
              (49.0, 61.64, LE, 720, 2112, 1300, None, [112, 2098, 1216, 28], 2),
              (61.64, 66.38, LE, 720, 260, 1200, None, None, 2),
              (66.38, 77.98, LE, 720, 2112, 1300, None, [112, 2098, 1216, 28], 2),
              (77.98, 80.87, LE, 720, 3000, 1300, 4400, None, 2),
              (80.87, 102, LE, 560, 4420, 1000, None, [112, 4503, 690, 14], 2),
              (102, 134.0, LE, 450, 230, 900, None, None, 3),
              (134.0, 147, LE, 720, 230, 1440, 2600, None, 3),
              (147, 182.95, LE, 730, 290, 1240, None, [849, 260, 317, 48], 4),
              (182.95, 198.0, LE, 720, 300, 1440, 6200, None, 4),
              (198.0, 203.0, LE, 730, 290, 1240, None, [849, 260, 317, 48], 4),
              (203.0, 247.0, LE, 720, 300, 1440, None, None, 5),
              (247.0, 264.9, LE, 700, 6360, 1100, None, None, 5),
              (264.9, 271.46, LE, 600, 6350, 850, None, [432, 6337, 16, 22], 5),
              (271.46, 286.0, LE, 840, 6350, 850, None, [832, 6337, 16, 22], 5),
              (286.0, 315.0, LE, 720, 300, 1440, 8500, None, 6),
              (315.0, 322.0, LE, 720, 8500, 1440, None, None, 6),
              (322.0, 328.48, LE, 730, 290, 1240, None, None, 8),
              (328.48, 340.44, LE, 730, 260, 1240, None, HERO_P, 8),
              (340.44, 344.0, LE, 730, 330, 1240, None, QUAL, 8),
              (344.0, 369.5, LE, 730, 260, 1240, None, HERO_P, 8),
              (369.5, 377.0, LE, 720, 300, 1300, 2300, None, 8),
              (377.0, 397.5, LE, 560, 2350, 1000, None, [313, 2427, 345, 26], 8),
              (397.5, 414.2, LE, 560, 6830, 1000, None, [112, 6868, 791, 74], 8),
              (414.2, 431.0, LE, 730, 330, 1240, None, QUAL, 10),
              (431.0, 999, WDA, 720, 1100, 1440, 2700, None, None)],
        'P': [(0, 30, LE, 980, 2860, 1000, None, [645, 2688, 683, 362], 7),
              (30, 55, LE, 930, 3550, 1000, None, [539, 3275, 789, 568], 7),
              (55, 74, LE, 720, 2600, 1440, 3900, None, 7),
              (74, 999, LE, 720, 7054, 1440, 7300, [0, 7054, 1440, 900], 9)]}  # bright = one laptop screen; the section runs on below it
CTA = ('W', 489.5, 508.0)

# ---- pieces from the word timings
def words(c):
    d = json.loads((AUD / f'..__..__Pictures__Camera_Roll__{CLIPS[c]}.json').read_text(encoding='utf8'))
    return [w for s in d for w in s['words']]
pieces, WS = [], {c: words(c) for c in CLIPS}
for c, a, b in SEQ:
    inn = [w for w in WS[c] if w['s'] >= a - 0.05 and w['e'] <= b + 0.3]
    grp = []
    for w in inn:
        if grp and w['s'] - grp[-1]['e'] > 0.6: pieces.append((c, max(a, grp[0]['s'] - 0.1), min(b, grp[-1]['e'] + 0.18))); grp = []
        grp.append(w)
    if grp: pieces.append((c, max(a, grp[0]['s'] - 0.1), min(b, grp[-1]['e'] + 0.18)))
starts, t = [], 0.0
for p in pieces: starts.append(t); t += p[2] - p[1]
TOTAL = t
print(f'{len(pieces)} pieces, {TOTAL/60:.1f} min')

def cue_at(c, st):
    for q in CUES[c]:
        if q[0] <= st < q[1]: return q
    return CUES[c][-1]

PAGES = {n: Image.open(WK / f'{n}.png').convert('RGB') for n in (LE, WDA)}
TAGS = {n: Image.open(WK / f'tag-{n}.png') for n in range(1, 11)}
CTAI = Image.open(WK / 'cta.png')

def target(c, st):
    q = cue_at(c, st); a, b, site, cx, cy, ww, y1, spot, tag = q
    if y1 is not None: cy = cy + (y1 - cy) * min(1, max(0, (st - a) / max(0.1, b - a)))
    return site, np.array([cx, cy, ww], float), spot, tag

def frame_bg(site, cam):
    img = PAGES[site]; pw, ph = img.width / 2, img.height / 2
    cx, cy, ww = cam; ww = min(ww, pw); wh = ww * FH / FW
    x0 = min(max(0, cx - ww / 2), pw - ww); y0 = min(max(0, cy - wh * 0.3), ph - wh)
    crop = img.crop((int(x0 * 2), int(y0 * 2), int((x0 + ww) * 2), int((y0 + wh) * 2))).resize((FW, FH), Image.BILINEAR)
    return crop, (x0, y0, FW / ww)

def dim(base, box, geo, a):
    x0, y0, k = geo; bx, by, bw, bh = box
    m = Image.new('L', (FW, FH), int(255 * 0.40 * a)); d = ImageDraw.Draw(m)
    d.rounded_rectangle(((bx - x0) * k - 14, (by - y0) * k - 12, (bx + bw - x0) * k + 14, (by + bh - y0) * k + 12), radius=16, fill=0)
    navy = Image.new('RGB', (FW, FH), (10, 25, 48))
    return Image.composite(navy, base, m)

# ---- her frames, piece by piece
SESS = new_session('u2net_human_seg')
SIZE, PX, PY = 760, FW - 700, FH - 760
class HerFrames:
    """Streams one piece of her take frame by frame (whole pieces don't fit in memory)."""
    def __init__(self, c, s, e):
        n = int(math.ceil((e - s) * FPS)) + 2
        self.p = subprocess.Popen([FF, '-v', 'error', '-ss', f'{s:.3f}', '-i', str(CAM / f'{CLIPS[c]}.mp4'), '-frames:v', str(n),
                                   '-vf', f'crop=720:720:280:0,scale={SIZE}:{SIZE},fps={FPS}', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'],
                                  stdout=subprocess.PIPE, stderr=subprocess.DEVNULL)
        self.k, self.last = -1, None
    def get(self, k):
        while self.k < k:
            raw = self.p.stdout.read(SIZE * SIZE * 3)
            if len(raw) < SIZE * SIZE * 3: break
            self.last, self.k = np.frombuffer(raw, np.uint8).reshape(SIZE, SIZE, 3), self.k + 1
        return self.last
    def close(self):
        self.p.stdout.close(); self.p.kill()

lo, hi = (float(sys.argv[2]), float(sys.argv[3])) if len(sys.argv) > 3 else (0, TOTAL)
out = sys.argv[1]
HOOK = Image.open(sys.argv[4]) if len(sys.argv) > 4 else None
f0, f1 = int(lo * FPS), int(min(hi, TOTAL) * FPS)
vid = pathlib.Path(out).with_suffix('.video.mp4')
enc = subprocess.Popen([FF, '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{FW}x{FH}', '-r', str(FPS), '-i', '-',
                        '-c:v', 'libx264', '-preset', 'medium', '-crf', '20', '-pix_fmt', 'yuv420p', str(vid)], stdin=subprocess.PIPE)
cam = None; spot_a = 0.0; cur_spot = None; cache = (None, None); mask = None
for f in range(f0, f1):
    t = f / FPS
    i = max(j for j in range(len(pieces)) if starts[j] <= t)
    c, s, e = pieces[i]; st = s + (t - starts[i])
    site, tgt, spot, tag = target(c, st)
    if cam is None or cam[0] != site: cam = [site, tgt.copy()]
    else: cam[1] += (tgt - cam[1]) * 0.12
    bg, geo = frame_bg(site, cam[1])
    if spot != cur_spot: spot_a = 0.0 if spot else spot_a; cur_spot = spot or cur_spot
    spot_a = min(1.0, spot_a + 0.12) if spot else max(0.0, spot_a - 0.12)
    if cur_spot and spot_a > 0: bg = dim(bg, cur_spot, geo, spot_a)
    if tag: bg.paste(TAGS[tag], (32, 40), TAGS[tag])
    if c == CTA[0] and CTA[1] <= st < CTA[2]: bg.paste(CTAI, ((FW - CTAI.width) // 2, 260), CTAI)
    if HOOK and t - lo < 3.5: bg.paste(HOOK, ((FW - HOOK.width) // 2, 200), HOOK)
    if HOOK and hi - t < 3.0: bg.paste(CTAI, ((FW - CTAI.width) // 2, 260), CTAI)
    # her: decode the piece once, new mask every 2nd frame
    if cache[0] != i:
        if cache[1]: cache[1].close()
        cache = (i, HerFrames(c, s, e))
    k = int((t - starts[i]) * FPS)
    hf = Image.fromarray(cache[1].get(k))
    # her cut-out mask: one per 3 source frames, saved to work/masks so shorts and the long video share them
    key = int(st * FPS); key -= key % 3
    mp = WK / 'masks' / c / f'{key:06d}.png'
    if mp.exists(): mask = Image.open(mp)
    else:
        mask = remove(hf, session=SESS, only_mask=True).filter(ImageFilter.GaussianBlur(1.2))
        mp.parent.mkdir(parents=True, exist_ok=True); mask.save(mp)
    bg.paste(hf, (PX, PY), mask)
    enc.stdin.write(bg.tobytes())
    if f % 300 == 0: print(f'{t:.0f}s / {min(hi, TOTAL):.0f}s', flush=True)
enc.stdin.close(); enc.wait()

# ---- audio for the same window, then mux
filt, labels, n = [], [], 0
for j, (c, s, e) in enumerate(pieces):
    a, b = starts[j], starts[j] + (e - s)
    if b <= lo or a >= hi: continue
    s2 = s + max(0, lo - a); e2 = e - max(0, b - hi); d = e2 - s2
    src = ORDER.index(c)
    filt.append(f'[{src}:a]atrim={s2:.3f}:{e2:.3f},asetpts=PTS-STARTPTS,afade=t=in:d=0.015,afade=t=out:st={max(0, d - 0.03):.3f}:d=0.03[a{n}]')
    labels.append(f'[a{n}]'); n += 1
filt.append(''.join(labels) + f'concat=n={n}:v=0:a=1,loudnorm=I=-16:TP=-1.5[aout]')
fs = pathlib.Path(out).with_suffix('.filter.txt'); fs.write_text(';\n'.join(filt), encoding='utf8')
ins = [x for c in ORDER for x in ('-i', str(CAM / f'{CLIPS[c]}.mp4'))]
subprocess.run([FF, '-v', 'error', '-y', *ins, '-i', str(vid), '-filter_complex_script', str(fs), '-map', f'{len(ORDER)}:v', '-map', '[aout]',
                '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-shortest', out], check=True)
vid.unlink(); fs.unlink()
print('done', out)
