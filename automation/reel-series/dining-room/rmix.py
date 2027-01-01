import json,subprocess,sys,os,math
from concurrent.futures import ThreadPoolExecutor
S=sys.argv[1]; FF="C:/Users/merce/Scrolly Organic Engine/automation/hyperframes-test/bin/ffmpeg.exe"; D=S+"/mix"; os.makedirs(D,exist_ok=True)
Z={"w":"","m":"crop=1662:2954:250:886,","c":"crop=1350:2400:450:1300,"}
TM="scale=720:1280:flags=bilinear,zscale=t=linear:npl=100,format=gbrpf32le,zscale=p=bt709,tonemap=hable:desat=0,zscale=t=bt709:m=bt709:r=tv,format=yuv420p,fps=30,setsar=1"
jobs={};mix={}
for k in ("mix-1-dream-room","mix-2-microscopic","mix-3-envelopes"):
    P=json.load(open(f"{S}/pieces_{k}.json")); rows=[];t=0;after=False;held=False
    for i,(n,s,e) in enumerate(P):
        if n=="2697" and abs(e-184.04)<.02: e=183.87
        rev=(n=="2699" and 297<s<333) or (n=="2697" and 181<s<184)
        if rev: z="w"; after=True
        elif after: z="mc"[(i)%2]
        else: z="wmwc"[i%4]
        d=math.floor((e-s)*30)/30; f=f"{D}/{n}_{int(s*1000)}_{int(e*1000)}_{z}.mkv"; jobs[f]=(n,s,d,z)
        rows.append([n,s,round(s+d,3),round(t,3),z]); t+=d
    mix[k]=rows; json.dump(rows,open(f"{S}/timeline_{k}.json","w"))
def go(x):
    f,(n,s,d,z)=x
    if os.path.exists(f): return
    subprocess.run([FF,"-v","error","-y","-threads","4","-hwaccel","d3d11va","-ss",str(s),"-t",f"{d:.4f}","-i",f"C:/Users/merce/Downloads/IMG_{n}.MOV","-map","0:v:0","-map","0:a:0","-vf",Z[z]+TM,"-af",f"aresample=48000,afade=t=in:d=0.015,afade=t=out:st={d-.03:.3f}:d=0.03","-c:v","libx264","-preset","veryfast","-crf","20","-g","30","-threads","4","-c:a","pcm_s16le","-ac","2",f+".tmp.mkv"],check=True); os.replace(f+".tmp.mkv",f)
with ThreadPoolExecutor(2) as x: list(x.map(go,jobs.items()))
for k,rows in mix.items():
    fs=[f for r in rows for f,v in jobs.items() if v[0]==r[0] and v[1]==r[1] and v[3]==r[4]]; assert len(fs)==len(rows)
    open(f"{D}/{k}.txt","w").write("\n".join(f"file '{f}'" for f in fs))
    a=next(r[3] for r in rows if r[0]=="2697" and 181<r[1]<184); last=[r for r in rows if r[0]=="2699" and 326<r[1]<333][-1]; b=last[3]+last[2]-last[1]
    subprocess.run([FF,"-v","error","-y","-f","concat","-safe","0","-i",f"{D}/{k}.txt","-t",f"{b-a:.3f}","-i",f"{S}/wall.mp4","-filter_complex",f"[1:v]scale=500:-2,setpts=PTS-STARTPTS+{a:.3f}/TB[w];[0:v][w]overlay=200:690:eof_action=pass:enable='between(t,{a:.3f},{b-.01:.3f})'","-c:v","libx264","-preset","veryfast","-crf","22","-pix_fmt","yuv420p","-af","loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000","-c:a","aac","-b:a","160k","-movflags","+faststart","-threads","8",f"{S}/final_{k}.mp4"],check=True)
    print("done",k,round(rows[-1][3]+rows[-1][2]-rows[-1][1],1),f"wallpaper {a:.1f}-{b:.1f}",flush=True)
