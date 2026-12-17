import pathlib
from PIL import Image, ImageDraw, ImageFont
W = pathlib.Path(__file__).parent / 'work'
F = ImageFont.truetype(str(pathlib.Path(__file__).parents[3] / 'reel-series/soap-9-posts/fonts/anton.ttf'), 70)
out = Image.new('RGB', (3 * 620 + 20, 2 * 820 + 20), '#ffffff'); d = ImageDraw.Draw(out)
for i in range(6):
    x, y = 20 + i % 3 * 620, 20 + i // 3 * 820
    out.paste(Image.open(W / f'dir-f{i+1}.png').convert('RGB').resize((600, 800), Image.LANCZOS), (x, y))
    d.ellipse((x + 16, y + 16, x + 116, y + 116), fill='#ffffff'); d.text((x + 66, y + 64), str(i + 1), font=F, fill='#0a1930', anchor='mm')
out.save(W / 'faces.png')
