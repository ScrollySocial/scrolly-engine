# lighter dark background: her cut-out over a blurred wall (her pixels left out of the blur, so no halo) + 58% navy + the words
import sys,subprocess,os,numpy as np
from PIL import Image,ImageFilter
S,k=sys.argv[1:3]; B="C:/Users/merce/Scrolly Organic Engine/automation/hyperframes-test/bin/ffmpeg.exe"; W,H=1080,1920
G="curves=master='0/0.02 0.3/0.35 0.6/0.67 1/1',colorbalance=rs=0.02:bs=-0.01:rm=0.02:gm=-0.01:bm=-0.01,vibrance=intensity=0.08,eq=contrast=1.03"
def rd(args,c): return subprocess.Popen([B,"-v","error"]+args+["-f","rawvideo","-"],stdout=subprocess.PIPE,bufsize=W*H*c)
col=rd(["-i",f"{S}/hq/{k}.mp4","-pix_fmt","rgb24"],3); mat=rd(["-c:v","libvpx-vp9","-i",f"{S}/sh/{k}-cut.webm","-vf","alphaextract,format=gray,scale=1080:1920:flags=bicubic","-pix_fmt","gray"],1); gr=rd(["-i",f"{S}/hq/{k}.mp4","-vf",G,"-pix_fmt","rgb24"],3)
out=f"{S}/hq/{k}-comp.mp4"; enc=subprocess.Popen([B,"-v","error","-y","-f","rawvideo","-pix_fmt","rgb24","-s","1080x1920","-r","30","-i","-","-vf","scale=out_color_matrix=bt709:out_range=tv,format=yuv420p","-colorspace","bt709","-color_primaries","bt709","-color_trc","bt709","-c:v","libx264","-preset","veryfast","-crf","12","-threads","3",out],stdin=subprocess.PIPE)
wd=np.asarray(Image.open(S+"/words_hq.png").convert("RGBA")).astype(np.float32); wa=wd[...,3:]/255; navy=np.array([10,25,48],np.float32); n=0; cov=[]; before=0; left=0
def bl(x,r): return np.asarray(Image.fromarray(x.clip(0,255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(r))).astype(np.float32)
while True:
    c=col.stdout.read(W*H*3); m=mat.stdout.read(W*H); g=gr.stdout.read(W*H*3)
    if len(c)<W*H*3 or len(m)<W*H: break
    x=np.frombuffer(c,np.uint8).reshape(H,W,3).astype(np.float32); ai=Image.frombytes("L",(W,H),m)
    z=x[645:828,:558]; cd=((z.mean(2)>118)&((z[...,0]-z[...,2])<48)).astype(np.uint8)*255
    cd=np.asarray(Image.fromarray(np.pad(cd,12)).filter(ImageFilter.MaxFilter(19)).filter(ImageFilter.MinFilter(13)))[12:-12,12:-12]
    ma=np.asarray(ai).copy(); before+=int(((ma[645:828,:558]>128)&(cd>0)).sum()>90); ma[645:828,:558][cd>0]=0; ai=Image.fromarray(ma)
    a=np.asarray(ai.filter(ImageFilter.MinFilter(7)).filter(ImageFilter.GaussianBlur(1.9))).astype(np.float32)[...,None]/255
    big=np.asarray(ai.resize((W//6,H//6)).filter(ImageFilter.MaxFilter(9))).astype(np.float32)/255; keep=1-big
    sm=np.asarray(Image.fromarray(x.astype(np.uint8)).resize((W//6,H//6),Image.BOX)).astype(np.float32)
    num=bl(sm*keep[...,None],4); den=bl(keep*255,4)/255; far=(sm*keep[...,None]).sum((0,1))/keep.sum()
    w=np.clip(den*3,0,1)[...,None]; bg=w*num/np.maximum(den,.02)[...,None]+(1-w)*far
    bg=np.asarray(Image.fromarray(bg.clip(0,255).astype(np.uint8)).resize((W,H),Image.BICUBIC)).astype(np.float32)*.42+navy*.58
    y=np.frombuffer(g,np.uint8).reshape(H,W,3).astype(np.float32); f=y.copy(); f[...,1]=np.minimum(y[...,1],np.maximum(y[...,2],y[...,0]*.55+y[...,2]*.45))
    zz=f[645:828,:558]; left+=int(((a[645:828,:558,0]>.5)&(zz.mean(2)>125)&((zz[...,0]-zz[...,2])<40)).sum()>56)
    o=f*a+bg*(1-a); o=o*(1-wa)+wd[...,:3]*wa; enc.stdin.write(o.clip(0,255).astype(np.uint8).tobytes()); n+=1; cov.append(float(a.mean()))
enc.stdin.close(); enc.wait()
j=max((abs(cov[i]-cov[i-1]),i) for i in range(1,n)); print(k,n,"frames; cut-out covers",f"{min(cov):.2f}-{max(cov):.2f}, biggest jump {j[0]:.3f} at frame {j[1]}; frames with card showing: {before} before, {left} after",flush=True)
parts=([f"{S}/hq/{k}_wide.mp4"] if os.path.exists(f"{S}/hq/{k}_wide.mp4") else [])+[out]
I=sum([["-i",p] for p in parts],[]); fc="".join(f"[{i}:v]setsar=1,format=yuv420p[v{i}];" for i in range(len(parts)))+"".join(f"[v{i}]" for i in range(len(parts)))+f"concat=n={len(parts)}:v=1[v]"
subprocess.run([B,"-v","error","-y"]+I+["-i",f"{S}/final_{k}.mp4","-filter_complex",fc,"-map","[v]","-map",f"{len(parts)}:a","-c:v","libx264","-preset","veryfast","-crf","17","-colorspace","bt709","-color_primaries","bt709","-color_trc","bt709","-color_range","tv","-c:a","copy","-movflags","+faststart","-threads","4",f"{S}/hq_{k}.mp4"],check=True)
