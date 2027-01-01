# caption chunks: cleans the transcriber's spellings, 2-4 words at a time, key phrases yellow; draws each as 1080x230 RGBA
import json,re,sys
from PIL import Image,ImageDraw,ImageFont
FONT="C:/Users/merce/Scrolly Organic Engine/automation/reel-series/dining-room/cg.woff2"
def words(S,k):
    W=json.load(open(f"{S}/cap_{k}.json")); o=[]
    for w,s,e in W:
        if w.startswith(",") and o and o[-1][0].startswith("$"): o[-1][0]+=w; o[-1][2]=e; continue
        o.append([w,s,e])
    i=0; r=[]
    def nx(j): return re.sub(r"[^\w$']","",o[j][0]).lower() if j<len(o) else ""
    while i<len(o):
        a,b,c,d=nx(i),nx(i+1),nx(i+2),nx(i+3); tail=lambda j: re.findall(r"[,.!?]?$",o[j][0])[0]
        def put(t,n): r.append([t+tail(i+n-1),o[i][1],o[i+n-1][2]])
        if (a,b,c)==("as","many","chat"): put("ManyChat",3); i+=3
        elif a in("many","money") and b=="chat": put("ManyChat",2); i+=2
        elif (a,b)==("the","manychat") : put("ManyChat",2); i+=2
        elif a=="manychats": put("ManyChat's",1); i+=1
        elif (a,b)==("grass","cloth"): put("grasscloth",2); i+=2
        elif (a,b)==("this","url"): put("this Reel",2); i+=2
        elif a=="and" and b=="and": i+=1
        else: r.append(o[i]); i+=1
    for j in range(1,len(r)):
        if r[j][0].lower().startswith("wallpaper") and r[j][0][-1].isalpha(): r[j][0]+="."
    return r
WEAK=set("a an the my your their that this to of on in with for and but so if i i'm i'll you you're we they or is are am was be at as by who because when all our it's second first very no own next handmade small slightly secret design dream dining 500 30 $2,200 digital different could can have actually want wanted sell make save see show did uses using comment sparkly up over day business them not do many know i've".split())
START=set("and but so if because when who that to for in on with or using as".split())
GLUE=[("a","microscopic"),("with","a"),("microscopic","following"),("manychat","subscription"),("comment","chatty"),("500","sales"),("500","copies"),("500","digital"),("digital","product"),("digital","products"),("30","days"),("dining","room"),("dream","dining"),("sparkly","teal"),("sparkly","grasscloth"),("grasscloth","wallpaper"),("day","one"),("sudsy","day"),("using","ai"),("using","claude"),("with","claude"),("with","ai"),("design","plan"),("design","feature"),("design","features"),("design","detail"),("secret","design"),("2,200","this"),("$2,200","a"),("$2,200","this"),("a","year"),("this","year"),("soap","business"),("day","number"),("number","two's"),("two's","details"),("business","owner"),("i","succeed"),("paying","for"),("pull","this"),("surprise","off"),("way","to"),("pay","for"),("do","it"),("do","that"),("used","to"),("follow","along"),("they","love"),("parents","love"),("this","color"),("making","over"),("make","over"),("come","up"),("send","this"),("send","them"),("send","it"),("straight","over"),("below","and")]
GL=set(GLUE)-{("below","and")}
n0=lambda w: re.sub(r"[^\w$',]","",w).strip(",").lower()
def chunks(S,k):
    cuts=[t[3] for t in json.load(open(f"{S}/timeline_{k}.json"))][1:]; W=words(S,k); P=[]; cur=[]
    for w in W:
        if cur and (w[1]-cur[-1][2]>.35 or re.search(r"[,.!?]$",cur[-1][0]) or any(cur[-1][2]-.12<=c<=w[1]+.12 for c in cuts)): P.append(cur); cur=[]
        cur.append(w)
    P.append(cur); C=[]
    for q in P:
        N=len(q); best=[(0,None)]+[(1e9,None)]*N
        for j in range(1,N+1):
            for i in range(max(0,j-6),j):
                t=" ".join(w for w,_,_ in q[i:j]); L=len(t); dur=q[j-1][2]-q[i][1]
                if L>25: continue
                c=3+abs(L-17)*.25+(6 if dur<.45 else 0)+(5 if j-i==1 and N>1 else 0)
                if j<N:
                    x,y=n0(q[j-1][0]),n0(q[j][0])
                    if x in WEAK: c+=6
                    if (x,y) in GL or (x=="my" and y[:6]=="parent"): c+=14
                    if y in START: c-=2.5
                if best[i][0]+c<best[j][0]: best[j]=(best[i][0]+c,i)
        o=[]; j=N
        while j: i=best[j][1]; o.append(q[i:j]); j=i
        C+=o[::-1]
    i=0
    while i<len(C)-1:   # one little word on its own joins the next line when there's no cut between
        q=C[i]
        if len(q)==1 and len(q[0][0])<5 and C[i+1][0][1]-q[0][2]<.6 and len(" ".join(w for w,_,_ in q+C[i+1]))<=25 and not any(q[0][2]-.12<=c<=C[i+1][0][1]+.12 for c in cuts): C[i+1]=q+C[i+1]; C.pop(i); continue
        i+=1
    R=[]
    for i,q in enumerate(C):
        st=q[0][1]; nxt=C[i+1][0][1] if i+1<len(C) else 1e9; e=min(nxt,q[-1][2]+.35); inside=[x for x in cuts if st<x<e]
        for x in inside:
            if x<=q[0][2]+.05: st=x; e=max(e,min(nxt,x+.5))   # word timed early: it belongs to the new shot
            else: e=min(e,x)
        t=re.sub(r"[,.]$","",re.sub(r"[,.] "," "," ".join(w for w,_,_ in q))).upper().replace("PARENTS DINING","PARENTS' DINING"); R.append([t,round(st,2),round(e,2)])
    i=1
    while i<len(R):   # a line on screen for a blink joins the one before it
        if R[i][2]-R[i][1]<.27 and len(R[i-1][0]+R[i][0])<=25: R[i-1]=[R[i-1][0]+" "+R[i][0],R[i-1][1],R[i][2]]; R.pop(i)
        else: i+=1
    return R
KEY=re.compile(r"500|30 DAYS|CHATTY|\$2,200|THOUSANDS|TEAL|WALLPAPER|DREAM DINING|MAKING OVER|DAY ONE")
def draw(t):
    im=Image.new("RGBA",(1080,230)); d=ImageDraw.Draw(im); z=132
    while True:
        f=ImageFont.truetype(FONT,z); b=d.textbbox((0,0),t,font=f,stroke_width=13)
        if b[2]-b[0]<=920: break
        z-=3
    d.text(((1080-(b[2]-b[0]))/2-b[0],115),t,font=f,anchor="lm",fill="#ffe27a" if KEY.search(t) else "#ffffff",stroke_width=13,stroke_fill="#0a1930"); return im
if __name__=="__main__":
    S=sys.argv[1]; n=0
    for k in ("mix-1-dream-room","mix-2-microscopic","mix-3-envelopes","mix-4-if-you-love","mix-5-two-skills"):
        R=chunks(S,k); print("==",k,len(R),"min",round(min(e-s for _,s,e in R),2)); print(" | ".join(t for t,_,_ in R))
    sh=Image.new("RGB",(2160,690),"#4f9a2a")
    for i,t in enumerate(("DREAM DINING ROOM","I RUN MY OWN SMALL","SAVE $2,200 THIS YEAR","COMMENT CHATTY","MANYCHAT'S TIERS","IN THE NEXT 30 DAYS")): q=draw(t); sh.paste(q,(1080*(i%2),230*(i//2)),q)
    sh.resize((1080,345)).save(S+"/sh/capfont.png")
