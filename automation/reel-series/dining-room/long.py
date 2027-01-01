# one long Reel in full quality: pieces + wallpaper clip + captions + the approved sound
import json,sys,subprocess,os
sys.path.insert(0,sys.argv[1]); import caps
S,k=sys.argv[1:3]; FF="C:/Users/merce/Scrolly Organic Engine/automation/hyperframes-test/bin/ffmpeg.exe"
T=json.load(open(f"{S}/timeline_{k}.json")); fs=[f"{S}/hq/{n}_{round(s*1000)}_{round(e*1000)}_{z}.mp4" for n,s,e,t,z in T]
N=sum(round((e-s)*30) for _,s,e,_,_ in T); open(f"{S}/hq/{k}.txt","w").write("\n".join(f"file '{f}'" for f in fs))
a=next(r[3] for r in T if r[0]=="2697" and 181<r[1]<184); l=[r for r in T if r[0]=="2699" and 326<r[1]<333][-1]; b=l[3]+l[2]-l[1]
C=caps.chunks(S,k); blank=bytes(1080*230*4); im=[caps.draw(t).tobytes() for t,_,_ in C]
p=subprocess.Popen([FF,"-v","error","-y","-f","concat","-safe","0","-i",f"{S}/hq/{k}.txt","-t",f"{b-a:.3f}","-i",f"{S}/wall_hq.mp4","-f","rawvideo","-pix_fmt","rgba","-s","1080x230","-r","30","-i","-","-i",f"{S}/final_{k}.mp4","-filter_complex",
 f"[1:v]setpts=PTS-STARTPTS+{a:.3f}/TB[w];[0:v][w]overlay=300:1035:eof_action=pass:enable='between(t,{a:.3f},{b-.01:.3f})'[v];[v][2:v]overlay=0:1385:eof_action=pass,format=yuv420p[o]","-map","[o]","-map","3:a","-frames:v",str(N),
 "-c:v","libx264","-preset","veryfast","-crf","18","-maxrate","14M","-bufsize","28M","-colorspace","bt709","-color_primaries","bt709","-color_trc","bt709","-color_range","tv","-c:a","copy","-movflags","+faststart","-threads","5",f"{S}/hq_{k}.mp4"],stdin=subprocess.PIPE)
j=0
for n in range(N):
    t=n/30
    while j<len(C) and C[j][2]<=t: j+=1
    p.stdin.write(im[j] if j<len(C) and C[j][1]<=t else blank)
p.stdin.close(); assert p.wait()==0; print(k,"ok",round(N/30,1),"s",flush=True)
