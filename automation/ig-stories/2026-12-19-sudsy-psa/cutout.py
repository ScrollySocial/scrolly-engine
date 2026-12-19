# Cut Sudsy Day's real bar photos (white backgrounds) out to transparent PNGs for the Story slides.
# Usage: python -I cutout.py   (writes cut/*.png)
import sys, os
from PIL import Image, ImageDraw, ImageFilter
HERE = os.path.dirname(os.path.abspath(__file__))
SUB = os.path.join(HERE, '..', '..', 'carousels', 'posts', '2026-12-17-own-subscription-plugin', 'shots')
ROW = r'C:/Users/merce/OneDrive/Sudsy Day/Social Media & Videos/Color Instagram Post.png'

def cut(src, dst, crop=None, thr=236):
    im = Image.open(src).convert('RGB')
    if crop: im = im.crop(crop)
    w, h = im.size
    mark = im.copy()
    for xy in [(0, 0), (w - 1, 0), (0, h - 1), (w - 1, h - 1), (w // 2, 0), (w // 2, h - 1), (0, h // 2), (w - 1, h // 2)]:
        if min(mark.getpixel(xy)) >= thr:
            ImageDraw.floodfill(mark, xy, (255, 0, 255), thresh=255 - thr)
    mask = Image.new('L', (w, h), 255)
    px, mp = mark.load(), mask.load()
    for y in range(h):
        for x in range(w):
            if px[x, y] == (255, 0, 255): mp[x, y] = 0
    mask = mask.filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(1.2))
    out = im.convert('RGBA'); out.putalpha(mask)
    out = out.crop(out.getbbox())
    out.save(os.path.join(HERE, 'cut', dst))
    print(dst, out.size)

for n in ['crimson-cinnamon', 'amber-glow', 'indigo-tide', 'sunshine-splash', 'spiced-forest', 'unscented']:
    cut(os.path.join(SUB, f'bar-{n}.jpg'), f'bar-{n}.png')
cut(ROW, 'bar-row.png', crop=(0, 580, 1080, 1060))
