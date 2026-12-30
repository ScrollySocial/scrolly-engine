# Footer art, round 2026-12-30: only the two torn navy layers, with the gold foil stars from the home hero.
# (from scrolly-site) python mockups/footer-2026-12-30/art.py  -> assets/ftr-layers.webp + assets/ftr-foil.webp (same size, 1672x351)
from PIL import Image
s=Image.open('assets/ftr-strips.webp').convert('RGBA'); T=590; L=s.crop((0,T,1672,941)); a=L.getchannel('A')
edge=[next((y for y in range(a.height) if a.getpixel((x,y))>200),0) for x in range(1672)]
L.save('assets/ftr-layers.webp',quality=90); print('edge',min(edge),max(edge),[edge[x] for x in range(0,1672,150)])
c=Image.new('RGBA',L.size)
# x, how far below the torn edge its centre sits, size, turn, which star
for x,d,w,r,n in [(150,62,84,-14,1),(236,34,38,12,3),(690,52,64,10,4),(1010,46,42,-12,2),(1330,60,92,8,2),(1450,38,40,-10,3)]:
    i=Image.open(f'assets/hw-star-{n}.webp').convert('RGBA'); i=i.resize((w,round(i.height*w/i.width)),Image.LANCZOS).rotate(r,Image.BICUBIC,expand=True)
    e=max(edge[max(0,x-w//3):x+w//3]); c.alpha_composite(i,(max(0,min(1672-i.width,x-i.width//2)),max(0,e+d-i.height//2)))
c.save('assets/ftr-foil.webp',quality=90)
