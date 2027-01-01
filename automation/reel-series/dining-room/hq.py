# full-quality pieces: every long-mix segment (graded) + the shorts' clean clips (graded and not), 1080x1920
import json,subprocess,sys,os,math
from concurrent.futures import ThreadPoolExecutor
S=sys.argv[1]; FF="C:/Users/merce/Scrolly Organic Engine/automation/hyperframes-test/bin/ffmpeg.exe"; D=S+"/hq"; os.makedirs(D,exist_ok=True)
Z={"w":"","m":"crop=1662:2954:250:886,","c":"crop=1350:2400:450:1300,"}
TM="zscale=t=linear:npl=100,format=gbrpf32le,zscale=p=bt709,tonemap=hable:desat=0,zscale=t=bt709:m=bt709:r=tv,format=yuv420p"
G="curves=master='0/0.02 0.3/0.35 0.6/0.67 1/1',colorbalance=rs=0.02:bs=-0.01:rm=0.02:gm=-0.01:bm=-0.01,vibrance=intensity=0.08,eq=contrast=1.03"
J={}
for k in ("mix-1-dream-room","mix-2-microscopic","mix-3-envelopes","mix-4-if-you-love","mix-5-two-skills"):
    for n,s,e,t,z in json.load(open(f"{S}/timeline_{k}.json")): J[f"{D}/{n}_{round(s*1000)}_{round(e*1000)}_{z}.mp4"]=(n,s,round((e-s)*30),z,1)
for k in ("short-1-dream-room","short-2-microscopic","short-3-envelopes","short-4-500-products","short-5-if-you-love"):
    t=json.load(open(f"{S}/timeline_{k}.json")); n,s=t[0][0],t[0][1]; c=t[1][3]; e=t[1][2]
    if "envelopes" in k: J[f"{D}/{k}_wide.mp4"]=(n,s,round(c*30),"w",1); s+=c; d=e-s
    else: d=e-s
    J[f"{D}/{k}.mp4"]=(n,s,math.ceil(d*30),"m",0)
def go(x):
    f,(n,s,fr,z,g)=x
    if os.path.exists(f): return
    subprocess.run([FF,"-v","error","-y","-hwaccel","d3d11va","-ss",f"{s:.4f}","-t",f"{fr/30+.2:.4f}","-i",f"C:/Users/merce/Downloads/IMG_{n}.MOV","-an","-vf",f"fps=30,{Z[z]}scale=1080:1920:flags=bicubic,setsar=1,{TM}"+(","+G+",format=yuv420p" if g else ""),"-frames:v",str(fr),"-c:v","libx264","-preset","veryfast","-crf","15","-threads","3","-colorspace","bt709","-color_primaries","bt709","-color_trc","bt709",f+".t.mp4"],check=True); os.replace(f+".t.mp4",f)
with ThreadPoolExecutor(3) as p: list(p.map(go,J.items()))
print("done",len(J),"pieces",round(sum(v[2] for v in J.values())/30),"s")
