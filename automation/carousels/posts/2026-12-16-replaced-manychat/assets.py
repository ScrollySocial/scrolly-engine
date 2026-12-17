# Art for the v2 look (painted sky + the Great Wave, soft blues). Public-domain Met paintings already in stock/met,
# plus the envelope photo from the reel template props. Writes shots/*.jpg|png (not in git).
# Usage (from automation/carousels): python posts/2026-12-16-replaced-manychat/assets.py
import os, numpy as np
from PIL import Image, ImageOps, ImageFilter
H = os.path.dirname(os.path.abspath(__file__)); O = os.path.join(H, 'shots')
M = os.path.expanduser('~/OneDrive/Scrolly Media/stock/')
P = os.path.join(H, '../../../reel-template-pack/assets/props/envelope.png')

def duo(im, stops):  # brightness -> soft blue ramp
    g = np.asarray(ImageOps.autocontrast(im.convert('L'), cutoff=1), float)
    xs = [s[0] for s in stops]
    return Image.fromarray(np.stack([np.interp(g, xs, [int(s[1][i:i+2], 16) for s in stops]) for i in (0, 2, 4)], -1).astype('uint8'))

def sky(name, f, box, flip=False):
    im = Image.open(M + 'met/' + f).convert('RGB').crop(box)
    if flip: im = ImageOps.mirror(im)
    im = ImageOps.fit(im, (1080, 1440), Image.LANCZOS)
    im = im.filter(ImageFilter.GaussianBlur(.8))
    duo(im, [(0, '8fbce2'), (95, 'a3caea'), (150, 'c3def3'), (205, 'eaf4fc'), (255, 'ffffff')]).save(f'{O}/{name}.jpg', quality=93)

sky('sky-a', 'met-901617.jpg', (1560, 50, 2360, 1117))
sky('sky-b', 'met-437680.jpg', (2000, 110, 2420, 670))
sky('sky-c', 'met-437299.jpg', (1900, 60, 2560, 940))
sky('sky-d', 'met-901617.jpg', (700, 60, 1380, 967))

w = ImageOps.mirror(Image.open(M + 'met/met-45434.jpg').convert('RGB'))
wave = duo(w, [(0, '1f3f6e'), (70, '3f6da3'), (140, '9fc0de'), (205, 'dcebf8'), (255, 'f7fbff')])
wave.save(f'{O}/wave.jpg', quality=93); print('wave', wave.size)
# deeper version to fill the $6, so the number stays readable on white
duo(w, [(0, '1b335a'), (90, '2f5c92'), (200, '5f96c8'), (255, '8dbbe2')]).save(f'{O}/wave-deep.jpg', quality=93)

e = Image.open(P).convert('RGBA'); a = e.getchannel('A')
for n, st in {'env-white': [(0, '8fb0d2'), (120, 'c9dcef'), (200, 'eef5fc'), (255, 'ffffff')], 'env-blue': [(0, '4d7cae'), (120, '86aed6'), (200, 'b4d0ec'), (255, 'cfe2f5')]}.items():
    c = duo(e.convert('RGB'), st).convert('RGBA'); c.putalpha(a); c.save(f'{O}/{n}.png')
W = Image.new('RGB', (2600, 720), '#888')
for i, n in enumerate(['sky-a.jpg', 'sky-b.jpg', 'sky-c.jpg', 'sky-d.jpg', 'wave.jpg', 'env-white.png']):
    im = Image.open(f'{O}/{n}').convert('RGBA'); im.thumbnail((430, 700)); W.paste(im, (i * 433, 0), im)
W.save(os.environ.get('SHEET', f'{O}/sheet.png'))
