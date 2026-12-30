# Footer art, round 2026-12-30: only the two torn navy layers, with the gold foil stars from the home hero.
# (from scrolly-site) python mockups/footer-2026-12-30/art.py  -> assets/ftr-layers.webp + assets/ftr-foil.webp (same size, 1672x351)
from PIL import Image
s=Image.open('assets/ftr-strips.webp').convert('RGBA'); T=590; L=s.crop((0,T,1672,941)); a=L.getchannel('A')
edge=[next((y for y in range(a.height) if a.getpixel((x,y))>200),0) for x in range(1672)]
L.save('assets/ftr-layers.webp',quality=90); print('edge',min(edge),max(edge),[edge[x] for x in range(0,1672,150)])
c=Image.new('RGBA',L.size)
# x, how far below the torn edge its centre sits, size, turn, which star
for x,d,w,r,n in [(70,62,92,-14,1),(190,40,44,12,3),(300,50,50,20,2),(430,30,38,-8,4),(545,54,84,10,4),(668,34,40,-18,2),(770,50,62,16,1),(880,44,92,-10,3),(985,28,38,10,2),(1078,50,66,-16,4),(1190,46,42,14,1),(1300,58,98,8,2),(1425,36,42,-12,3),(1520,76,66,18,1),(1622,48,46,-6,4)]:
    i=Image.open(f'assets/hw-star-{n}.webp').convert('RGBA'); i=i.resize((w,round(i.height*w/i.width)),Image.LANCZOS).rotate(r,Image.BICUBIC,expand=True)
    e=max(edge[max(0,x-w//3):x+w//3]); c.alpha_composite(i,(max(0,min(1672-i.width,x-i.width//2)),max(0,e+d-i.height//2)))
c.save('assets/ftr-foil.webp',quality=90)
