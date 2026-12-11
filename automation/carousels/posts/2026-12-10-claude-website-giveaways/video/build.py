"""Walkthrough video: Mercedes (cut out of her webcam take, no green screen) over the websites she talks about.
1080x1920, 30 fps. Pans a zoomed desktop screenshot to each spot, dims the page around the giveaway with a sky ring,
small corner tag, burned-in captions, flattering filter on her, DESIGN card at the end.
Cuts: the edit list (seq) is hand-picked source spans; inside them only real audio stays (voice energy from the wav,
not Whisper's word ends, which run early and clipped words), each cut snapped to the quietest moment nearby.
Usage (from automation/carousels):
  .venv/Scripts/python posts/.../video/build.py <out.mp4> <short-id | long> [--max seconds]
  short: opens on her full screen with the hook card for 3.5 s, DESIGN card for the last 3 s.
Needs: work/landearly.png, work/wda.png (capture.mjs), work/tag-*.png + cta.png (tags.mjs), work/hook-*.png (hooks.mjs),
work/tx/<clip>.wav + .json (small.en transcript with word timings).
"""
import json, sys, math, re, subprocess, pathlib, wave
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont
import imageio_ffmpeg
from rembg import remove, new_session

Image.MAX_IMAGE_PIXELS = None
FF = imageio_ffmpeg.get_ffmpeg_exe()
V = pathlib.Path(__file__).parent; WK = V / 'work'; TX = WK / 'tx'
CAM = pathlib.Path('C:/Users/merce/OneDrive/Pictures/Camera Roll')
FONT = pathlib.Path(__file__).parents[4] / 'reel-series/soap-9-posts/fonts/anton.ttf'
CLIPS = {'I': 'WIN_20261210_13_12_57_Pro', 'W': 'WIN_20261210_13_15_43_Pro', 'P': 'WIN_20261210_13_57_13_Pro'}  # P = pickup for 7 and 9
ORDER = ['I', 'W', 'P']  # ffmpeg input order for the audio
FW, FH, FPS = 1080, 1920, 30
NAVY, SKY = (10, 25, 48), (77, 163, 255)

# her look, color only (Mercedes picks from exports/.../color-options.png: A brighter, B brighter + warm, C brighter + cool)
LIFT = "curves=master='0/0.04 0.3/0.4 0.6/0.72 1/1'"
LOOKS = {'A': f'{LIFT},eq=contrast=1.05:saturation=1.05',
         'B': f'{LIFT},colorbalance=rs=0.06:gs=0.01:bs=-0.05:rm=0.07:gm=-0.02:bm=-0.06:rh=0.03:bh=-0.03,vibrance=intensity=0.15,eq=contrast=1.05',
         'C': "curves=master='0/0.04 0.3/0.42 0.6/0.74 1/1',colorbalance=rs=-0.03:gs=-0.02:bs=0.05:rm=-0.02:gm=-0.03:bm=0.05,vibrance=intensity=0.2,eq=contrast=1.1"}
LOOK = LOOKS[sys.argv[sys.argv.index('--look') + 1] if '--look' in sys.argv else 'B']
# her three takes came out at different exposures: B is tuned on W; I is brighter (less lift), P is overexposed (pull down)
CLIP_LOOK = {'W': LOOK,
             'I': "curves=master='0/0.02 0.5/0.53 1/1',colorbalance=rs=0.06:gs=0.01:bs=-0.05:rm=0.07:gm=-0.02:bm=-0.06:rh=0.03:bh=-0.03,vibrance=intensity=0.15,eq=contrast=1.05",
             'P': "curves=master='0/0 0.4/0.24 0.8/0.6 1/0.82',colorbalance=rs=0.04:gs=-0.02:bs=-0.03:rm=0.06:gm=-0.03:bm=-0.04:rh=0.02:gh=-0.02:bh=-0.01,eq=contrast=1.15:saturation=1.25"}

# the long version's edit list (source seconds)
LONG = [('I', 2.2, 95.6),
        ('W', 7.0, 24.74), ('W', 24.92, 49.3), ('W', 49.5, 75.7), ('W', 81.0, 102.1), ('W', 104.3, 145.3), ('W', 148.2, 190.1),
        ('W', 200.5, 206.62), ('W', 247.5, 264.2), ('W', 265.4, 270.9), ('W', 273.36, 274.7), ('W', 275.9, 280.7),
        ('W', 286.1, 310.0),
        ('P', 2.0, 73.3),                                   # 7 a box around everything
        ('W', 322.35, 323.45), ('W', 324.8, 325.7), ('W', 328.8, 366.7), ('W', 369.1, 375.0), ('W', 377.75, 386.8),
        ('W', 394.4, 406.0), ('W', 421.8, 427.5), ('W', 429.1, 431.0),
        ('P', 74.0, 85.7), ('P', 86.44, 118.9),             # 9 sections taller than your screen
        ('W', 431.2, 443.4), ('W', 446.3, 447.4), ('W', 451.7, 454.5), ('W', 456.9, 533.8)]

# ---- what's on screen (source seconds): site, focus x/y (page px), window width (page px), scroll-to y, spot box, tag
LE, WDA = 'landearly', 'wda'
HERO_P, QUAL = [849, 80, 479, 152], [849, 324, 479, 42]  # measured on the captured page
EYEBROW = [195, 1212, 147, 22]
CUES = {'I': [(0, 57.96, WDA, 720, 450, 1440, 2400, None, None), (57.96, 85.9, WDA, 720, 300, 1440, None, None, None),
              (85.9, 99, WDA, 720, 1124, 1100, None, [116, 1082, 1208, 84], None)],
        'W': [(0, 7.72, LE, 720, 300, 1440, None, None, None),
              (7.72, 21.94, LE, 300, 1222, 520, None, EYEBROW, 1),
              (21.94, 26.0, LE, 720, 260, 1200, None, None, 1),
              (26.0, 31.28, LE, 300, 1222, 520, None, EYEBROW, 1),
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
CTA_LONG = ('W', 489.5, 508.0)

# ---- which video
out = sys.argv[1]; which = sys.argv[2] if len(sys.argv) > 2 else 'long'
MAXS = float(sys.argv[sys.argv.index('--max') + 1]) if '--max' in sys.argv else None
if which == 'long': SEQ, HOOK = LONG, None
else:
    sh = next(s for s in json.loads((V / 'shorts.json').read_text(encoding='utf8'))['shorts'] if s['id'] == which)
    SEQ, HOOK = [tuple(x) for x in sh['seq']], Image.open(WK / f'hook-{which}.png')
FULL_S = 3.5 if HOOK else 0
HOOK_S = HOOK.resize((int(HOOK.width * 0.7), int(HOOK.height * 0.7)), Image.LANCZOS) if HOOK else None  # short: her full screen first, with the hook card
if which == 'long': FULL_S = None  # long: full screen through the intro clip (until the site is named)

# ---- audio energy + words per clip
def load(c):
    with wave.open(str(TX / f'{CLIPS[c]}.wav')) as w: x = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768
    rms = np.sqrt(np.convolve(x ** 2, np.ones(400) / 400, 'same')[::160])  # 10 ms steps
    db = 20 * np.log10(rms + 1e-6)
    words = [w for s in json.loads((TX / f'{CLIPS[c]}.json').read_text(encoding='utf8')) for w in s['words']]
    return db, words
AUDIO = {c: load(c) for c in CLIPS}

def snap(c, t, r=0.15):
    db = AUDIO[c][0]; i0, i1 = max(0, int((t - r) * 100)), min(len(db), int((t + r) * 100) + 1)
    return (i0 + int(np.argmin(db[i0:i1]))) / 100

def voiced(c, a, b):
    """Spans of real voice inside [a, b]; blips with no words (coughs, clicks, breaths) dropped."""
    db, words = AUDIO[c]; thr = np.percentile(db, 10) + 12
    v = db > thr; out_, i, n = [], int(a * 100), min(len(db), int(b * 100))
    while i < n:
        if v[i]:
            j = i
            while j < n and (v[j] or v[j:j + 25].any()): j += 1  # bridge dips under 0.25 s
            s, e = i / 100, j / 100
            if any(w['e'] > s and w['s'] < e for w in words): out_.append([max(a, s - 0.07), min(b, e + 0.12)])
            i = j
        else: i += 1
    return out_

pieces = []
for c, a, b in SEQ:
    a2, b2 = snap(c, a), snap(c, b)
    for s, e in voiced(c, a2, b2):
        if pieces and pieces[-1][0] == c and s - pieces[-1][2] < 0.3 and s >= pieces[-1][1]: pieces[-1][2] = e
        else: pieces.append([c, s, e])
starts, t = [], 0.0
for p in pieces: starts.append(t); t += p[2] - p[1]
TOTAL = t if MAXS is None else min(t, MAXS)
print(f'{which}: {len(pieces)} pieces, {t:.1f}s')
if which == 'long':  # full screen until the site is first shown
    FULL_S = next(starts[i] + max(0, 56.0 - p[1]) for i, p in enumerate(pieces) if p[0] == 'I' and p[2] >= 56.0)  # "there's a website, it's called Web Design Awards"

# ---- captions: words mapped onto the output timeline, in short chunks
FIX = {'cloud': 'Claude', 'clod': 'Claude', 'quad': 'Claude', 'claw': 'Claude', 'c1': 'one', '2': 'two', 'm': 'em',
       'landearly': 'LandEarly'}
cw = []
for i, (c, s, e) in enumerate(pieces):
    for w in AUDIO[c][1]:
        mid = (w['s'] + w['e']) / 2
        if s <= mid < e:
            txt = w['w'].strip(); key = re.sub(r'[^\w]', '', txt).lower()
            if key in FIX: txt = re.sub(re.escape(re.sub(r'[^\w]', '', txt)), FIX[key], txt, flags=re.I)
            txt = txt.replace(' -', '-').replace('-dashes', ' dashes')
            if txt in ('-', ''): continue
            cw.append([starts[i] + max(0, w['s'] - s), starts[i] + min(e, w['e']) - s, txt])
for a_, b_ in zip(cw, cw[1:]): a_[1] = max(a_[1], min(b_[0], a_[0] + 0.6))
chunks, cur = [], []
for w in cw:
    if cur and (len(cur) >= 4 or w[0] - cur[-1][1] > 0.45 or re.search(r'[.,?!]$', cur[-1][2])): chunks.append(cur); cur = []
    cur.append(w)
if cur: chunks.append(cur)
CF = ImageFont.truetype(str(FONT), 76)
def caption(img, t, y):
    ch = next((k for k in chunks if k[0][0] - 0.05 <= t < k[-1][1] + 0.25), None)
    if not ch: return
    words = [w[2].upper() for w in ch]; d = ImageDraw.Draw(img)
    cur = max([j for j, w in enumerate(ch) if w[0] <= t] or [-1])  # the word being said
    sp = d.textlength(' ', font=CF); ws = [d.textlength(x, font=CF) for x in words]
    lines, ln = [], []
    for k, wd in enumerate(ws):
        if ln and sum(ws[j] for j in ln) + sp * len(ln) + wd > FW - 120: lines.append(ln); ln = []
        ln.append(k)
    lines.append(ln)
    for li, ln in enumerate(lines):
        x = (FW - (sum(ws[j] for j in ln) + sp * (len(ln) - 1))) / 2; yy = y + li * 88
        for j in ln:
            on = j == cur
            d.text((x, yy), words[j], font=CF, fill=SKY if on else (255, 255, 255), stroke_width=7, stroke_fill=NAVY)
            x += ws[j] + sp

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
    r = ((bx - x0) * k - 16, (by - y0) * k - 14, (bx + bw - x0) * k + 16, (by + bh - y0) * k + 14)
    m = Image.new('L', (FW, FH), int(255 * 0.55 * a)); d = ImageDraw.Draw(m)
    d.rounded_rectangle(r, radius=18, fill=0)
    out_ = Image.composite(Image.new('RGB', (FW, FH), NAVY), base, m)
    if bw < 1200:  # sky ring around the giveaway
        ring = Image.new('L', (FW, FH), 0); ImageDraw.Draw(ring).rounded_rectangle(r, radius=18, outline=int(255 * a), width=7)
        out_ = Image.composite(Image.new('RGB', (FW, FH), SKY), out_, ring)
    return out_

# ---- her frames, piece by piece (corner cut-out, or full screen)
SESS = new_session('u2net_human_seg')
SIZE, PX, PY = 760, FW - 700, FH - 760
class HerFrames:
    """Streams one piece of her take frame by frame (whole pieces don't fit in memory)."""
    def __init__(self, c, s, e, full):
        n = int(math.ceil((e - s) * FPS)) + 2
        self.w, self.h = (FW, FH) if full else (SIZE, SIZE)
        geo = f'crop=405:720:438:0,scale={FW}:{FH}:flags=lanczos' if full else f'crop=720:720:280:0,scale={SIZE}:{SIZE}'
        self.p = subprocess.Popen([FF, '-v', 'error', '-ss', f'{s:.3f}', '-i', str(CAM / f'{CLIPS[c]}.mp4'), '-frames:v', str(n),
                                   '-filter_complex', f'{geo},{CLIP_LOOK[c]},fps={FPS},format=rgb24', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'],
                                  stdout=subprocess.PIPE, stderr=subprocess.DEVNULL)
        self.k, self.last = -1, None
    def get(self, k):
        while self.k < k:
            raw = self.p.stdout.read(self.w * self.h * 3)
            if len(raw) < self.w * self.h * 3: break
            self.last, self.k = np.frombuffer(raw, np.uint8).reshape(self.h, self.w, 3), self.k + 1
        return self.last
    def close(self):
        self.p.stdout.close(); self.p.kill()

vid = pathlib.Path(out).with_suffix('.video.mp4')
enc = subprocess.Popen([FF, '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{FW}x{FH}', '-r', str(FPS), '-i', '-',
                        '-c:v', 'libx264', '-preset', 'medium', '-crf', '20', '-pix_fmt', 'yuv420p', str(vid)], stdin=subprocess.PIPE)
cam = None; spot_a = 0.0; cur_spot = None; cache = (None, None); mask = None
for f in range(int(TOTAL * FPS)):
    t = f / FPS
    i = max(j for j in range(len(pieces)) if starts[j] <= t)
    c, s, e = pieces[i]; st = s + (t - starts[i]); full = t < FULL_S
    k = int((t - starts[i]) * FPS)
    if cache[0] != (i, full):
        if cache[1]: cache[1].close()
        cache = ((i, full), HerFrames(c, s + k / FPS, e, full)); base_k = k
    hf = Image.fromarray(cache[1].get(k - base_k))
    if full:
        bg = hf
        if HOOK and t < 3.5: bg.paste(HOOK_S, ((FW - HOOK_S.width) // 2, 24), HOOK_S)  # above her head
        caption(bg, t, 1490)  # below her chin, above Instagram's bottom bar
    else:
        site, tgt, spot, tag = target(c, st)
        if cam is None or cam[0] != site: cam = [site, tgt.copy()]
        else: cam[1] += (tgt - cam[1]) * 0.12
        bg, geo = frame_bg(site, cam[1])
        if spot != cur_spot: spot_a = 0.0 if spot else spot_a; cur_spot = spot or cur_spot
        spot_a = min(1.0, spot_a + 0.12) if spot else max(0.0, spot_a - 0.12)
        if cur_spot and spot_a > 0: bg = dim(bg, cur_spot, geo, spot_a)
        if tag: bg.paste(TAGS[tag], (32, 40), TAGS[tag])
        cta = (HOOK and TOTAL - t < 3.0) or (not HOOK and c == CTA_LONG[0] and CTA_LONG[1] <= st < CTA_LONG[2])
        if cta: bg.paste(CTAI, ((FW - CTAI.width) // 2, 260), CTAI)
        # her cut-out mask: one per 3 source frames, saved to work/masks so shorts and the long video share them
        key = int(st * FPS); key -= key % 3
        mp = WK / 'masks' / c / f'{key:06d}.png'
        if mp.exists(): mask = Image.open(mp)
        else:
            mask = remove(hf, session=SESS, only_mask=True).filter(ImageFilter.GaussianBlur(1.2))
            mp.parent.mkdir(parents=True, exist_ok=True); mask.save(mp)
        bg.paste(hf, (PX, PY), mask)
        caption(bg, t, 1030)
    enc.stdin.write(bg.tobytes())
    if f % 300 == 0: print(f'{t:.0f}s / {TOTAL:.0f}s', flush=True)
enc.stdin.close(); enc.wait()

# ---- audio for the same timeline, then mux
filt, labels, n = [], [], 0
for j, (c, s, e) in enumerate(pieces):
    a = starts[j]
    if a >= TOTAL: break
    e2 = min(e, s + TOTAL - a); d = e2 - s
    filt.append(f'[{ORDER.index(c)}:a]atrim={s:.3f}:{e2:.3f},asetpts=PTS-STARTPTS,afade=t=in:d=0.02,afade=t=out:st={max(0, d - 0.04):.3f}:d=0.04[a{n}]')
    labels.append(f'[a{n}]'); n += 1
filt.append(''.join(labels) + f'concat=n={n}:v=0:a=1,loudnorm=I=-16:TP=-1.5[aout]')
fs = pathlib.Path(out).with_suffix('.filter.txt'); fs.write_text(';\n'.join(filt), encoding='utf8')
ins = [x for c in ORDER for x in ('-i', str(CAM / f'{CLIPS[c]}.mp4'))]
subprocess.run([FF, '-v', 'error', '-y', *ins, '-i', str(vid), '-filter_complex_script', str(fs), '-map', f'{len(ORDER)}:v', '-map', '[aout]',
                '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-shortest', out], check=True)
vid.unlink(); fs.unlink()
print('done', out)
