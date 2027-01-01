import json,subprocess,sys,math
S=sys.argv[1]; FF="C:/Users/merce/Scrolly Organic Engine/automation/hyperframes-test/bin/ffmpeg.exe"
HDR="zscale=t=linear:npl=100,format=gbrpf32le,zscale=p=bt709,tonemap=hable:desat=0,zscale=t=bt709:m=bt709:r=tv,format=yuv420p"
def cut(n,s,d,z,o): subprocess.run([FF,"-v","error","-y","-hwaccel","d3d11va","-ss",f"{s:.4f}","-t",f"{d:.4f}","-i",f"C:/Users/merce/Downloads/IMG_{n}.MOV","-an","-vf",f"fps=30,{z}scale=720:1280:flags=bilinear,setsar=1,{HDR}","-c:v","libx264","-preset","veryfast","-crf","14","-t",f"{d:.4f}",o],check=True)
for k in ("short-1-dream-room","short-2-microscopic","short-3-envelopes","short-4-500-products","short-5-if-you-love"):
    t=json.load(open(f"{S}/timeline_{k}.json")); n,s=t[0][0],t[0][1]; c=t[1][3]; e=t[1][2]; m="crop=1662:2954:250:886,"
    if "envelopes" in k: cut(n,s,c,"",f"{S}/sh/{k}_wide.mp4"); cut(n,s+c,e-s-c,m,f"{S}/sh/{k}.mp4")
    else: cut(n,s,e-s,m,f"{S}/sh/{k}.mp4")
