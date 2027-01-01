# lighter dark background: her cut-out over a blurred wall (her pixels left out of the blur, so no halo) + 58% navy + the words
import sys,subprocess,os,numpy as np
from PIL import Image,ImageFilter
S,k=sys.argv[1:3]; B="C:/Users/merce/Scrolly Organic Engine/automation/hyperframes-test/bin/ffmpeg.exe"; W,H=720,1280
def rd(args,c): return subprocess.Popen([B,"-v","error"]+args+["-f","rawvideo","-"],stdout=subprocess.PIPE,bufsize=W*H*c)
col=rd(["-i",f"{S}/sh/{k}.mp4","-pix_fmt","rgb24"],3); mat=rd(["-c:v","libvpx-vp9","-i",f"{S}/sh/{k}-cut.webm","-vf","alphaextract,format=gray","-pix_fmt","gray"],1)
out=f"{S}/sh/{k}-comp.mp4"; enc=subprocess.Popen([B,"-v","error","-y","-f","rawvideo","-pix_fmt","rgb24","-s","720x1280","-r","30","-i","-","-vf","scale=out_color_matrix=bt709:out_range=tv,format=yuv420p","-colorspace","bt709","-color_primaries","bt709","-color_trc","bt709","-c:v","libx264","-preset","veryfast","-crf","18","-threads","3",out],stdin=subprocess.PIPE)
wd=np.asarray(Image.open(S+"/words.png").convert("RGBA")).astype(np.float32); wa=wd[...,3:]/255; navy=np.array([10,25,48],np.float32); n=0; cov=[]; before=0; left=0
def bl(x,r): return np.asarray(Image.fromarray(x.clip(0,255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(r))).astype(np.float32)
while True:
    c=col.stdout.read(W*H*3); m=mat.stdout.read(W*H)
    if len(c)<W*H*3 or len(m)<W*H: break
    x=np.frombuffer(c,np.uint8).reshape(H,W,3).astype(np.float32); ai=Image.frombytes("L",(W,H),m)
    z=x[430:552,:372]; cd=((z.mean(2)>118)&((z[...,0]-z[...,2])<48)).astype(np.uint8)*255
    cd=np.asarray(Image.fromarray(np.pad(cd,8)).filter(ImageFilter.MaxFilter(13)).filter(ImageFilter.MinFilter(9)))[8:-8,8:-8]
    ma=np.asarray(ai).copy(); before+=int(((ma[430:552,:372]>128)&(cd>0)).sum()>40); ma[430:552,:372][cd>0]=0; ai=Image.fromarray(ma)
    a=np.asarray(ai.filter(ImageFilter.MinFilter(5)).filter(ImageFilter.GaussianBlur(1.3))).astype(np.float32)[...,None]/255
    big=np.asarray(ai.resize((W//4,H//4)).filter(ImageFilter.MaxFilter(9))).astype(np.float32)/255; keep=1-big
    sm=np.asarray(Image.fromarray(x.astype(np.uint8)).resize((W//4,H//4),Image.BOX)).astype(np.float32)
    num=bl(sm*keep[...,None],4); den=bl(keep*255,4)/255; far=(sm*keep[...,None]).sum((0,1))/keep.sum()
    w=np.clip(den*3,0,1)[...,None]; bg=w*num/np.maximum(den,.02)[...,None]+(1-w)*far
    bg=np.asarray(Image.fromarray(bg.clip(0,255).astype(np.uint8)).resize((W,H),Image.BICUBIC)).astype(np.float32)*.42+navy*.58
    f=x.copy(); f[...,1]=np.minimum(x[...,1],np.maximum(x[...,2],x[...,0]*.55+x[...,2]*.45))
    zz=f[430:552,:372]; left+=int(((a[430:552,:372,0]>.5)&(zz.mean(2)>125)&((zz[...,0]-zz[...,2])<40)).sum()>25)
    o=f*a+bg*(1-a); o=o*(1-wa)+wd[...,:3]*wa; enc.stdin.write(o.clip(0,255).astype(np.uint8).tobytes()); n+=1; cov.append(float(a.mean()))
enc.stdin.close(); enc.wait()
j=max((abs(cov[i]-cov[i-1]),i) for i in range(1,n)); print(k,n,"frames; cut-out covers",f"{min(cov):.2f}-{max(cov):.2f}, biggest jump {j[0]:.3f} at frame {j[1]}; frames with card showing: {before} before, {left} after",flush=True)
parts=([f"{S}/sh/{k}_wide.mp4"] if os.path.exists(f"{S}/sh/{k}_wide.mp4") else [])+[out]
I=sum([["-i",p] for p in parts],[]); fc="".join(f"[{i}:v]setsar=1,format=yuv420p[v{i}];" for i in range(len(parts)))+"".join(f"[v{i}]" for i in range(len(parts)))+f"concat=n={len(parts)}:v=1[v]"
subprocess.run([B,"-v","error","-y"]+I+["-i",f"{S}/final_{k}.mp4","-filter_complex",fc,"-map","[v]","-map",f"{len(parts)}:a","-c:v","libx264","-preset","veryfast","-crf","20","-c:a","copy","-movflags","+faststart","-threads","4",f"{S}/new_{k}.mp4"],check=True)
