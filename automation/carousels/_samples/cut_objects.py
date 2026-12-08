# Cuts objects (not people) out of stock photos with rembg's general model. Usage: python cut_objects.py <in> <out.png> ...
import sys
from PIL import Image, ImageOps
from rembg import remove, new_session
s = new_session("isnet-general-use")
a = sys.argv[1:]
for i in range(0, len(a), 2):
    im = ImageOps.exif_transpose(Image.open(a[i])).convert("RGB"); im.thumbnail((1600, 1600))
    out = remove(im, session=s); out = out.crop(out.getbbox()); out.save(a[i+1]); print(a[i+1], out.size)
