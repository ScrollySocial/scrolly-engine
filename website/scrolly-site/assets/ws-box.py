# Packs Mercedes's own soap photos into the CC0 open box (OneDrive/Scrolly Media/stock/objects). Writes assets/ws-box.webp
from PIL import Image,ImageFilter,ImageDraw,ImageChops
import random
def bar(n):
    i=Image.open(f'assets/hw-bar-{n}.webp').convert('RGB'); i=i.resize((i.width*2,i.height*2),Image.LANCZOS); w,h=i.size
    p=Image.new('RGB',(w+20,h+20),'white');p.paste(i,(10,10)); k=p.copy()
    ImageDraw.floodfill(k,(0,0),(255,0,255),thresh=60)
    m=Image.new('L',k.size); m.putdata([0 if q==(255,0,255) else 255 for q in k.getdata()])
    m=m.filter(ImageFilter.MedianFilter(9)).filter(ImageFilter.MinFilter(9)).filter(ImageFilter.GaussianBlur(1.5))
    p.putalpha(m); return p.crop(m.getbbox())
X=2; box=Image.open('C:/Users/merce/OneDrive/Scrolly Media/stock/objects/cut/box.png').convert('RGBA').resize((970*X,970*X),Image.LANCZOS)
m=Image.new('L',box.size); ImageDraw.Draw(m).polygon([(x*X,y*X) for x,y in[(207,8),(790,27),(757,226),(767,229),(957,201),(941,789),(763,762),(758,768),(787,941),(200,938),(215,767),(209,763),(28,786),(27,197),(214,230),(223,226)]],fill=255)
box.putalpha(m.filter(ImageFilter.GaussianBlur(1.2)))
rows=['crimson-cinnamon','amber-glow','indigo-tide']; random.seed(4); B={n:bar(n) for n in rows}
bw,bh=124*X,170*X; x0,y0=(489-2*130)*X,(497-int(1.5*176))*X
d=Image.new('L',box.size);ImageDraw.Draw(d).rectangle([218*X,230*X,760*X,764*X],fill=105); d=d.filter(ImageFilter.GaussianBlur(9*X)); box=Image.composite(Image.new('RGBA',box.size,(60,38,18,255)),box,ImageChops.multiply(d,m))
for r,n in enumerate(rows):
    for c in range(4):
        b=B[n].resize((bw,bh),Image.LANCZOS)
        if n!='indigo-tide' and (r+c)%2: b=b.rotate(180)
        b=b.rotate(random.uniform(-1.6,1.6),expand=True,resample=Image.BICUBIC); x=x0+c*130*X+random.randint(-3,3); y=y0+r*176*X+random.randint(-3,3)
        sh=Image.new('RGBA',box.size); sh.paste((40,22,8,150),(x+5*X,y+7*X),b.split()[3]); box=Image.alpha_composite(box,sh.filter(ImageFilter.GaussianBlur(5*X))); box.alpha_composite(b,(x,y))
box=box.crop(box.getbbox()); box.thumbnail((1200,1200)); box.save('assets/ws-box.webp',quality=86); print(box.size)
