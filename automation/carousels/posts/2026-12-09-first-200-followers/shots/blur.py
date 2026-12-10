# Blur other people's names and profile photos in Mercedes's IG screenshots (her OK 2026-12-09), then crop.
# Usage: python blur.py <src dir> <out dir>
import sys, os
from PIL import Image, ImageFilter, ImageDraw
SRC, OUT = sys.argv[1], sys.argv[2]
os.makedirs(OUT, exist_ok=True)
# name: (source file, crop box, [blur boxes in source coords]); circles are avatars
J = {
 'trial':    ('6.webp', (0, 1180, 924, 1560), []),
 'followback': ('7.webp', (0, 640, 924, 1630), [
    ('c', 35, 675, 155, 795), ('r', 180, 698, 505, 740),
    ('c', 35, 840, 160, 962), ('r', 180, 862, 725, 905),
    ('c', 35, 1003, 160, 1127), ('r', 180, 1027, 745, 1070),
    ('c', 35, 1167, 160, 1291), ('r', 180, 1192, 520, 1235),
    ('c', 35, 1330, 160, 1452), ('r', 180, 1355, 720, 1398),
    ('c', 35, 1495, 155, 1617), ('r', 180, 1518, 520, 1560)]),
 'discover': ('8.webp', (0, 220, 924, 730), [
    ('c', 98, 318, 292, 512), ('r', 45, 530, 345, 610),
    ('c', 460, 318, 654, 512), ('r', 405, 530, 712, 610),
    ('c', 820, 318, 924, 512), ('r', 765, 530, 924, 610)]),
 'likes':    ('10.webp', (0, 600, 924, 2000), [
    *[b for y in (1100, 1257, 1412, 1567, 1722, 1877) for b in (('c', 30, y - 5, 162, y + 127), ('r', 178, y + 20, 520, y + 105))]]),
 'comment':  ('4.webp', (0, 840, 924, 1560), [
    ('c', 25, 1020, 97, 1094), ('r', 110, 1020, 330, 1060),
    ('c', 100, 1166, 172, 1240), ('r', 178, 1166, 305, 1208),
    ('c', 15, 1313, 102, 1402), ('r', 110, 1313, 250, 1353),
    ('c', 100, 1463, 172, 1537), ('r', 178, 1463, 305, 1505), ('r', 178, 1505, 355, 1548)]),
 'soapmakers': ('5.webp', (0, 1200, 924, 2000), [
    ('c', 22, 1196, 168, 1342), ('r', 180, 1232, 505, 1272),
    ('c', 22, 1360, 168, 1506), ('r', 180, 1368, 535, 1408), ('r', 360, 1404, 610, 1444), ('r', 800, 1370, 892, 1495),
    ('c', 22, 1568, 168, 1712), ('r', 180, 1603, 485, 1643), ('r', 800, 1578, 892, 1702),
    ('c', 32, 1743, 158, 1868), ('r', 180, 1768, 462, 1808),
    ('c', 32, 1907, 158, 2000), ('r', 180, 1932, 475, 1972)]),
 'replies':  ('3.webp', (0, 855, 924, 1530), [
    ('c', 110, 1020, 167, 1077), ('r', 178, 1020, 388, 1058),
    ('c', 23, 1200, 97, 1274), ('r', 110, 1200, 298, 1236),
    ('c', 110, 1413, 167, 1470), ('r', 178, 1413, 388, 1450), ('r', 180, 1453, 405, 1492)]),
}
for name, (f, crop, boxes) in J.items():
    im = Image.open(os.path.join(SRC, f)).convert('RGB')
    for kind, x0, y0, x1, y1 in boxes:
        x1, y1 = min(x1, im.width), min(y1, im.height)
        region = im.crop((x0, y0, x1, y1)).filter(ImageFilter.GaussianBlur(16 if kind == "c" else 15))
        mask = Image.new('L', region.size, 0)
        d = ImageDraw.Draw(mask)
        (d.ellipse if kind == 'c' else d.rounded_rectangle)((0, 0, region.width - 1, region.height - 1), fill=255, **({} if kind == 'c' else {'radius': 10}))
        im.paste(region, (x0, y0), mask)
    im.crop(crop).save(os.path.join(OUT, name + '.png'))
    print(name)
