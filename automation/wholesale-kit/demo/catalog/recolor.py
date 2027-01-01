# Soap pictures for the demo shop: the real Sudsy Day bars, plus recolored copies. python demo/catalog/recolor.py <folder with the real photos>
import json, os, re, sys
from PIL import Image
import numpy as np
here = os.path.dirname(os.path.abspath(__file__)); out = os.path.join(here, 'img')
slug = lambda s: re.sub('[^a-z0-9]+', '-', s.lower()).strip('-')
for name, how, _ in json.load(open(os.path.join(here, 'products.json'), encoding='utf8'))['categories'][0]['items']:
    im = Image.open(os.path.join(sys.argv[1], (how[0] if how else slug(name)) + '.jpg')).convert('RGB').resize((500, 500), Image.LANCZOS)
    if how:
        src = np.asarray(im).astype(float); h = np.asarray(im.convert('HSV')).astype(float)
        mask = np.clip((238 - src.min(axis=2, keepdims=True)) / 30, 0, 1)  # the bar, not the white around it
        h[..., 0] = (h[..., 0] + how[1] * 255 / 360) % 256; h[..., 1] *= how[2]; h[..., 2] = np.clip(h[..., 2] * how[3], 0, 250)
        new = np.asarray(Image.fromarray(h.astype('uint8'), 'HSV').convert('RGB')).astype(float)
        im = Image.fromarray((src * (1 - mask) + new * mask).astype('uint8'))
    im.save(os.path.join(out, slug(name) + '.jpg'), quality=90)
web = os.path.join(here, '../../../../website/scrolly-site/demo-wholesale/img'); os.makedirs(web, exist_ok=True)
for f in os.listdir(out):  # smaller copies for the web
    Image.open(os.path.join(out, f)).resize((420, 420), Image.LANCZOS).save(os.path.join(web, f[:-4] + '.webp'), quality=80)
