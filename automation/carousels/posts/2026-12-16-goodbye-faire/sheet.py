# Contact sheet of work/still-*.png: python sheet.py out.png 1,2,3
import sys,glob,os
from PIL import Image
H=os.path.dirname(os.path.abspath(__file__)); ns=sys.argv[2].split(',')
W=Image.new('RGB',(5*330,len(ns)*440),'#777')
for r,n in enumerate(ns):
    for k in range(5):
        p=f'{H}/work/still-{n}-{k}.png'
        if os.path.exists(p): W.paste(Image.open(p).convert('RGB').resize((320,427)),(k*330,r*440))
W.save(sys.argv[1])
