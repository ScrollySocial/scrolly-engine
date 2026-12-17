# Overview of the exported videos' first frames: python overview.py <export folder>
import sys
from PIL import Image
d = sys.argv[1]; src = d.replace('exports/carousels', 'photos/scrapbook')
W = Image.new('RGB', (4 * 500 + 20, 3 * 660 + 20), '#ffffff')
for i in range(11): W.paste(Image.open(f'{src}/slide-{i+1}.png').convert('RGB').resize((480, 640), Image.LANCZOS), (20 + i % 4 * 500, 20 + i // 4 * 660))
W.save(d + '/overview.png')
