import sys,wave,json,numpy as np
from faster_whisper import WhisperModel
S,k=sys.argv[1:3]; C=json.load(open(S+"/cuts.json"))[k]; W={}
def load(n):
    if n not in W:
        with wave.open(f"reels/_work/audio/Dining_Room__IMG_{n}.wav") as w: W[n]=np.frombuffer(w.readframes(w.getnframes()),np.int16).astype(np.float32)/32768
    return W[n]
db=lambda x:20*np.log10(np.sqrt((x**2).mean())+1e-6) if len(x) else -99
P=[]
for n,s,e in C:
    a=load(n); s-=.06; e+=.1
    r=np.array([db(a[i:i+320]) for i in range(int(s*16000),int(e*16000)-320,160)]); cur=s; st=None
    for i,v in enumerate(r):
        if v<-57 and st is None: st=i
        if v>=-57 and st is not None:
            if (i-st)*.01>.4 and st>20: P.append([n,round(cur,3),round(s+st*.01+.12,3)]); cur=s+i*.01-.1
            st=None
    P.append([n,round(cur,3),round(e,3)])
json.dump(P,open(f"{S}/pieces_{k}.json","w"))
m=WhisperModel("small.en",device="cpu",compute_type="int8",cpu_threads=3)
x=np.concatenate([load(n)[int(s*16000):int(e*16000)] for n,s,e in P])
print("=====",k,f"{len(x)/16000:.1f}s {len(P)} pieces; loud edges:",[(n,t) for n,s,e in P for t in (s,e) if db(load(n)[int(t*16000)-130:int(t*16000)+130])>-50])
for q in m.transcribe(x,language="en",beam_size=3,condition_on_previous_text=False)[0]: print(f"{q.start:6.1f} {q.text.strip()}")
