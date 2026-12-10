"""Contact sheets of the scanner's leads, one per giveaway, so every example is checked by eye before it goes in the deck.
Usage (from automation/carousels): python posts/2026-12-10-claude-website-giveaways/deck/sheets.py [key ...]
Writes deck/sheets/<key>-<n>.png: numbered crops (site name + lead index) with the found box outlined in red.
"""
import json, sys, pathlib
from PIL import Image, ImageDraw, ImageFont

Image.MAX_IMAGE_PIXELS = None
D = pathlib.Path(__file__).parent
OUT = D / 'sheets'; OUT.mkdir(exist_ok=True)
KEYS = sys.argv[1:] or ['eyebrow', 'lines', 'word', 'heroButtons', 'dashes', 'arrows', 'boxes', 'over', 'tall', 'checks']
LIMIT = {'eyebrow': 3, 'lines': 3, 'dashes': 3, 'arrows': 3, 'over': 3, 'boxes': 2, 'tall': 2, 'word': 2, 'heroButtons': 1, 'checks': 2}
try: font = ImageFont.truetype('arial.ttf', 22)
except OSError: font = ImageFont.load_default()

finds = {p.stem: json.loads(p.read_text(encoding='utf8')) for p in sorted((D / 'finds').glob('*.json'))}
shots = {}
def shot(name):
    if name not in shots: shots[name] = Image.open(D / 'shots' / f'{name}.png').convert('RGB')
    return shots[name]

TW, TH = 560, 360
for key in KEYS:
    tiles = []
    for name, d in finds.items():
        leads = d['finds'].get(key) or []
        # skip near-duplicates (same y band) so one site doesn't fill the sheet
        seen = []
        for i, f in enumerate(leads):
            x, y, w, h = f['box']
            if any(abs(y - s) < 150 for s in seen): continue
            seen.append(y)
            if len(seen) > LIMIT[key]: break
            im = shot(name)
            if y + 50 >= im.height: continue
            if key == 'tall':
                crop = im.crop((0, y, 1440, min(im.height, y + h)))
                crop.thumbnail((TW, TH))
            else:
                pad = 260 if key in ('dashes', 'arrows', 'heroButtons', 'checks', 'word', 'lines', 'eyebrow') else 120
                cx, cy = x + w / 2, y + h / 2
                cw = max(w + pad * 2, 700); ch = cw * TH / TW
                if h + 80 > ch: ch = h + 80; cw = ch * TW / TH
                l, t = max(0, cx - cw / 2), max(0, cy - ch / 2)
                crop = im.crop((int(l), int(t), int(l + cw), int(t + ch))).copy()
                dr = ImageDraw.Draw(crop)
                dr.rectangle([x - l - 6, y - t - 6, x - l + w + 6, y - t + h + 6], outline=(230, 30, 30), width=5)
                crop = crop.resize((TW, int(TW * crop.height / crop.width)))
            tiles.append((f'{name} #{i}  {(f.get("text") or f.get("hit") or f.get("note") or "")[:40]}', crop))
    for s in range(0, len(tiles), 12):
        part = tiles[s:s + 12]
        sheet = Image.new('RGB', (3 * (TW + 10) + 10, 4 * (TH + 40) + 10), 'white')
        dr = ImageDraw.Draw(sheet)
        for j, (label, crop) in enumerate(part):
            X, Y = 10 + (j % 3) * (TW + 10), 10 + (j // 3) * (TH + 40)
            sheet.paste(crop.crop((0, 0, TW, min(TH, crop.height))), (X, Y + 30))
            dr.text((X, Y + 2), label, fill='black', font=font)
        sheet.save(OUT / f'{key}-{s // 12 + 1}.png')
    print(key, len(tiles), 'leads')
