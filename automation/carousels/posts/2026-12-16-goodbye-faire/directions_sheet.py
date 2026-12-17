import pathlib
from PIL import Image, ImageDraw, ImageFont
W = pathlib.Path(__file__).parent / 'work'
F = pathlib.Path(__file__).parents[3] / 'reel-series/soap-9-posts/fonts/anton.ttf'
names = ['1  YOUR VIDEO + YOUR COVER LETTERING', '2  THE BREAKUP TEXT', '3  YOU CLIMB OUT OF THE PHONE']
out = Image.new('RGB', (3 * 620 + 20, 3 * 900 + 20), '#ffffff'); d = ImageDraw.Draw(out)
for r, k in enumerate('abc'):
    d.text((20, 14 + r * 900), names[r], font=ImageFont.truetype(str(F), 44), fill='#0a1930')
    for c in range(3):
        out.paste(Image.open(W / f'dir-{k}{c+1}.png').convert('RGB').resize((600, 800), Image.LANCZOS), (20 + c * 620, 84 + r * 900))
out.save(W / 'directions.png')
