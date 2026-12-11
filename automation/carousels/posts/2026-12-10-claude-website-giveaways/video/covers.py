"""Reel covers for the shorts (1080x1920; words inside the grid's middle 3:4, y 240 to 1680).
The short's first highlighted giveaway on the site (dim + sky ring), Mercedes cut out bottom-right as in the video,
the hook in white caps on a navy fade, the sign in sky. Reuses build.py's page crop, spotlight and color looks.
Usage (from automation/carousels): .venv/Scripts/python posts/.../video/covers.py [id ...]
Writes <exports>/shorts/<id>-cover.png. COVER_AT = per-short source time for her frame (eyes open, mouth closed-ish).
"""
import json, sys, subprocess, pathlib
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
from rembg import remove, new_session

V = pathlib.Path(__file__).parent
OUT = pathlib.Path('C:/Users/merce/OneDrive/Scrolly Media/exports/carousels/2026-12-10-claude-website-giveaways/shorts')
SRC = (V / 'build.py').read_text(encoding='utf8').split('# ---- her frames')[0]
COVER_AT = {'le-01-eyebrow': 33.5, 'le-02-lines': 84.4, 'le-04-two-buttons': 172.0, 'le-05-em-dashes': 267.8,
            'le-07-boxes': 64.4, 'le-08-over-explaining': 384.4, 'le-09-tall-sections': 113.4}  # picked from a contact sheet: eyes open, at camera
ids = sys.argv[1:] or [s['id'] for s in json.loads((V / 'shorts.json').read_text(encoding='utf8'))['shorts']]
sess = new_session('u2net_human_seg')

for sid in ids:
    g = {'__file__': str(V / 'build.py')}; sys.argv = ['build.py', 'x.mp4', sid]
    exec(SRC, g)
    FW, FH, FF, CAM, CLIPS = g['FW'], g['FH'], g['FF'], g['CAM'], g['CLIPS']
    sh = next(s for s in json.loads((V / 'shorts.json').read_text(encoding='utf8'))['shorts'] if s['id'] == sid)
    # first moment with a spot on screen
    pick = None
    for c, s, e in g['pieces']:
        for st in np.arange(s, e, 0.25):
            site, tgt, spot, tag = g['target'](c, st)
            if spot is not None: pick = (c, st, site, tgt, spot); break
        if pick: break
    c, st, site, tgt, spot = pick
    # room above the page top, so a hero spot can sit under the hook too (page px; the capture is 2x)
    PAD = 1200; pg = g['PAGES'][site]
    if pg.height < 99999 and not getattr(pg, '_padded', False):
        big = Image.new('RGB', (pg.width, pg.height + PAD * 2), pg.getpixel((4, 4))); big.paste(pg, (0, PAD * 2)); big._padded = True
        g['PAGES'][site] = big
    spot = [spot[0], spot[1] + PAD, spot[2], spot[3]]
    cam = tgt.copy(); ww = min(cam[2], g['PAGES'][site].width / 2); wh = ww * FH / FW
    cam[1] = spot[1] + spot[3] / 2 - 1000 * ww / FW + wh * 0.3  # spot centre lands at y 1000, under the hook
    bg, geo = g['frame_bg'](site, cam)
    bg = g['dim'](bg, spot, geo, 1.0)
    # her, cut out, at the same size and place as the video
    at = COVER_AT.get(sid, st)
    raw = subprocess.run([FF, '-v', 'error', '-ss', f'{at:.2f}', '-i', str(CAM / f'{CLIPS[c]}.mp4'), '-frames:v', '1',
                          '-filter_complex', f"crop=720:720:280:0,scale=760:760,{g['CLIP_LOOK'][c]},format=rgb24", '-f', 'rawvideo', '-'],
                         capture_output=True, check=True).stdout
    her = Image.fromarray(np.frombuffer(raw, np.uint8).reshape(760, 760, 3))
    mask = remove(her, session=sess, only_mask=True).filter(ImageFilter.GaussianBlur(1.2))
    # navy fade at the top for the hook
    fade = Image.new('L', (FW, FH), 0); d = ImageDraw.Draw(fade)
    for y in range(1000): d.line([(0, y), (FW, y)], fill=int(240 * min(1, (1000 - y) / 230)))  # solid behind the words, fades out by y 1000
    bg = Image.composite(Image.new('RGB', (FW, FH), g['NAVY']), bg, fade)
    bg.paste(her, (FW - 700, FH - 760), mask)
    d = ImageDraw.Draw(bg); F = str(g['FONT'])
    big, mid = ImageFont.truetype(F, 150), ImageFont.truetype(F, 104)
    y = 270
    for line in ('DID CLAUDE BUILD', 'THIS WEBSITE?'):
        d.text(((FW - d.textlength(line, font=big)) / 2, y), line, font=big, fill='white'); y += 160
    sign = f"#{sh['n']} {sh['name'].upper()}"
    size = 104
    while d.textlength(sign, font=ImageFont.truetype(F, size)) > FW - 100 and size > 72: size -= 2
    mid = ImageFont.truetype(F, size); y += 20
    if d.textlength(sign, font=mid) <= FW - 100: lines = [sign]
    else:  # two balanced lines
        w = sign.split(); k = min(range(1, len(w)), key=lambda i: abs(d.textlength(' '.join(w[:i]), font=mid) - d.textlength(' '.join(w[i:]), font=mid)))
        lines = [' '.join(w[:k]), ' '.join(w[k:])]
    for line in lines:
        d.text(((FW - d.textlength(line, font=mid)) / 2, y), line, font=mid, fill=g['SKY']); y += size + 8
    bg.save(OUT / f'{sid}-cover.png')
    print(sid, f'{c} @ {at:.2f}', flush=True)
