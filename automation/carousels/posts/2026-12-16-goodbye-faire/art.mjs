// "Claude replaced FAIRE" (Mercedes's hooks). v2 2026-12-16: v1 (soap box on powder blue and yellow) was "boring design
// and not my brand color", and she pictured mostly video. So every slide is full-screen video in navy, sky and white:
// her recording of sudsyday.com/wholesale edge to edge with camera moves, plus her own soap-making clips.
// Setup once: node posts/2026-12-16-goodbye-faire/setup.mjs
// Usage (from automation/carousels): node posts/2026-12-16-goodbye-faire/art.mjs [1,5] [--stills]
import path from 'node:path';
import { mkdirSync, writeFileSync, readdirSync } from 'node:fs';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { fileUrl, launch, cfg, HERE as ROOT } from '../../lib/common.mjs';

const ID = '2026-12-16-goodbye-faire', FPS = 30;
const HERE = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.join(cfg('media').photosDir, 'scrapbook', ID);
const NAVY = '#0a1930', SKY = '#4da3ff';

const css = `*{margin:0;padding:0;box-sizing:border-box}
.s{position:absolute;left:0;top:0;isolation:isolate;width:1080px;height:1440px;overflow:hidden;font-family:Jost,sans-serif;color:#fff;background:${NAVY};display:none}
.s.on{display:block}.ab{position:absolute}
h1{position:absolute;left:72px;font-family:'Instrument Serif',serif;font-weight:400;letter-spacing:-.015em;line-height:.94;font-size:148px;white-space:nowrap}
h1 b,p b{font-weight:inherit;color:${SKY}}
p{position:absolute;left:76px;font-weight:500;font-size:50px;line-height:1.22}
.full{position:absolute;inset:0;overflow:hidden}.full img{position:absolute;display:block;max-width:none;transform-origin:0 0}
.clip img{left:0;top:0;width:1080px;height:1440px}
.duo{filter:url(#duo)}
.top{position:absolute;left:0;right:0;top:0;background:linear-gradient(${NAVY} 0 80%,rgba(10,25,48,0))}
.bot{position:absolute;left:0;right:0;bottom:0;background:linear-gradient(rgba(10,25,48,0),${NAVY} 22%)}
.tap{position:absolute;left:0;top:0;width:110px;height:110px;margin:-55px;border-radius:50%;background:rgba(77,163,255,.45);border:6px solid ${SKY};opacity:0}
.wall{position:absolute;left:-330px;top:-420px;width:1760px;height:2300px;rotate:-14deg}
.tile{position:absolute;width:400px;height:798px;border-radius:44px;overflow:hidden;border:8px solid #000;background:#fff}.tile img{width:100%;height:100%;display:block}`;

const rec = (id) => `<div class="full"><img data-rec="${id}" style="width:1284px"></div>`;
const clip = (id, extra = '') => `<div class="full clip ${extra}"><img data-rec="${id}"></div>`;
// the moving wall: 4 columns of her wholesale page, each phone at a different moment
const wall = (n) => `<div class="full duo"><div class="wall">${[0, 1, 2, 3].map((c) => [0, 1, 2].map((r) => `<div class="tile" data-c="${c}" data-r="${r}" style="left:${c * 436}px"><img data-rec="w${n}${c}${r}"></div>`).join('')).join('')}</div></div>`;

const slides = [
  { dur: 6, html: `${wall(1)}<div class="bot" style="height:1060px;background:linear-gradient(rgba(10,25,48,0),rgba(10,25,48,.93) 26%,#0a1930 70%)"></div>
    <h1 style="top:476px;font-size:272px;line-height:.88">Claude<br>replaced<br><b>FAIRE</b></h1>
    <p style="top:1222px;font-size:68px;line-height:1.12;font-weight:600">by building a wholesale<br>checkout on my site</p>` },
  { dur: 6.5, html: `${rec('r2')}<div class="top" style="height:740px"></div><div class="bot" style="height:430px"></div>
    <h1 style="top:40px;font-size:200px">Goodbye</h1><h1 id="faire" style="top:246px;font-size:440px;line-height:.9;color:${SKY}">FAIRE</h1>
    <h1 style="top:1150px;font-size:124px">You don’t need it<br>anymore, here’s why...</h1>` },
  { dur: 5, html: `${clip('cut')}<div class="ab" style="inset:0;background:linear-gradient(rgba(10,25,48,.96) 0,rgba(10,25,48,.86) 36%,rgba(10,25,48,.1) 50%,rgba(10,25,48,.1) 66%,rgba(10,25,48,.9) 80%,rgba(10,25,48,.96))"></div>
    <p style="top:72px;font-size:54px">FAIRE’s cut of one $108 order<br>from a new shop</p><h1 id="fee" style="top:222px;left:60px;font-size:400px;line-height:.9;color:${SKY}">$26.20</h1>
    <p style="top:1172px;font-size:52px">15% commission, plus a one-time $10<br>for a new shop. Then 15% again<br>every time they reorder.</p>` },
  { dur: 6, html: `${rec('r4')}<div class="top" style="height:430px"></div><h1 style="top:62px">My wholesale page<br>is <b>one link</b>.</h1><i class="tap" id="t4"></i>` },
  { dur: 6.4, html: `${rec('r5')}<div class="bot" style="height:560px"></div><h1 style="top:1000px">Shops pick their<br>own scents.</h1><p style="top:1300px">In sets of 12, the way I make them.</p><i class="tap" id="t5a"></i><i class="tap" id="t5b"></i>` },
  { dur: 5.8, html: `${rec('r6')}<div class="top" style="height:560px"></div><h1 style="top:62px">The form does the<br>minimum for me.</h1><p style="top:364px">Only one set? It tells them.</p>` },
  { dur: 5.4, html: `${rec('r7')}<div class="bot" style="height:580px"></div><h1 style="top:980px">Got a resale<br>certificate?</h1><p style="top:1284px">They add it, the sales tax comes off.</p><i class="tap" id="t7"></i>` },
  { dur: 6, html: `${rec('r8')}<div class="top" style="height:430px"></div><h1 style="top:62px">Every question is<br>already answered.</h1>` },
  { dur: 5.6, html: `${rec('r9')}<div class="bot" style="height:640px"></div><h1 style="top:904px">They pay right<br>there at checkout.</h1><p style="top:1206px"><b>$9 a bar drops to $4.50 by itself.</b><br>No invoice and no commission.<br>I only pay the card fee.</p>` },
  { dur: 6, html: `${clip('bars')}<div class="ab" style="inset:0;background:linear-gradient(rgba(10,25,48,.97) 0,rgba(10,25,48,.93) 28%,rgba(10,25,48,0) 42%,rgba(10,25,48,0) 58%,rgba(10,25,48,.93) 70%,rgba(10,25,48,.97))"></div>
    <h1 style="top:62px;font-size:132px">FAIRE does one thing<br>your page can’t:<br><b>find you new shops.</b></h1>
    <p style="top:984px;font-size:58px;font-weight:600">So that part is on you.</p><p style="top:1076px;font-size:50px;line-height:1.34">Send the link to 10 shops you love.<br>Tell Airbnb hosts and wedding planners.<br>Put it in your footer, your bio<br>and your email signature.</p>` },
  { dur: 6, html: `${wall(2)}<div class="bot" style="height:1000px;background:linear-gradient(rgba(10,25,48,0),rgba(10,25,48,.93) 26%,#0a1930 70%)"></div><h1 style="top:690px;font-size:200px">Comment</h1><h1 style="top:864px;left:66px;font-size:224px;color:${SKY}">WHOLESALE</h1>
    <p style="top:1140px;font-size:60px;line-height:1.2;font-weight:600">I’ll send you the prompt I’d<br>give Claude to build a<br>wholesale checkout like mine.</p>` },
];

const html = `<!doctype html><meta charset="utf8"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Jost:wght@500;600&family=Instrument+Serif&display=block"><style>${css}</style>
<svg width="0" height="0" style="position:absolute"><filter id="duo" color-interpolation-filters="sRGB"><feColorMatrix values=".3 .59 .11 0 0 .3 .59 .11 0 0 .3 .59 .11 0 0 0 0 0 1 0"/><feComponentTransfer><feFuncR type="table" tableValues=".04 .06 .302"/><feFuncG type="table" tableValues=".1 .22 .64"/><feFuncB type="table" tableValues=".19 .44 1"/></feComponentTransfer></filter></svg>
${slides.map((s, i) => `<div class="s" id="s${i + 1}">${s.html}</div>`).join('')}
<script>
const BASE='${fileUrl(path.join(HERE, 'work'))}/',MAX={rec:1337,small:1337,cut:270,bars:194};
const $=(q,r=document)=>r.querySelector(q),$$=(q,r=document)=>[...r.querySelectorAll(q)];
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),ease=(x)=>(x=cl(x),x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2);
const last={};
async function frame(id,n,dir='rec'){n=Math.round(cl(n,1,MAX[dir]));const im=$('[data-rec="'+id+'"]');if(last[id]!==n){last[id]=n;im.src=BASE+dir+'/'+String(n).padStart(4,'0')+'.jpg';await im.decode();}return im;}
const track=(t,k)=>{if(t<=k[0][0])return k[0][1];for(let i=1;i<k.length;i++)if(t<=k[i][0]){const[a,b]=k[i-1],[c,d]=k[i];return b+(d-b)*(t-a)/(c-a);}return k.at(-1)[1];};
// camera: [t, width drawn in px, source x at screen centre, source y, screen y where that source y sits]; eased between keys
let cam;
const look=(t,k)=>{let v=k[0];for(let i=1;i<k.length;i++){const a=k[i-1],b=k[i];if(t>=b[0])v=b;else if(t>a[0]){const f=ease((t-a[0])/(b[0]-a[0]));v=a.map((x,j)=>x+(b[j]-x)*f);break;}else break;}
  const z=v[1]/1284;cam={z,x:cl(540-v[2]*z,1080-1284*z,0),y:v[4]-v[3]*z};return cam;};
const view=async(id,t,fr,keys)=>{const im=await frame(id,track(t,fr)),c=look(t,keys);im.style.transform='translate('+c.x+'px,'+c.y+'px) scale('+c.z+')';};
const tap=(id,t,at,sx,sy)=>{const e=$('#'+id),d=t-at;e.style.opacity=d<-.35||d>.4?0:d<0?cl((d+.35)/.2):1-d/.4;e.style.translate=(cam.x+sx*cam.z)+'px '+(cam.y+sy*cam.z)+'px';e.style.scale=(d<0?1.2-.35*cl((d+.15)/.15):.85+.8*d);};
const OFF=[[100,330,975],[250,40,560],[1000,150,620],[480,270,90]];
const wallAnim=(t,n,dir)=>Promise.all([0,1,2,3].flatMap((c)=>[0,1,2].map(async(r)=>{const e=$('#s'+(n===1?1:11)+' [data-c="'+c+'"][data-r="'+r+'"]'),up=c%2?1:-1;e.style.top=(r*834-60+(c%2?-250:0)+up*dir*t*36)+'px';await frame('w'+n+c+r,OFF[c][r]+t*28,'small');})));
const anim={
 1:(t)=>wallAnim(t,1,1),
 2:async(t)=>{await view('r2',t,[[0,142],[.8,164],[2,215],[2.6,246],[3.2,262],[4,282],[4.7,303],[6.5,330]],[[0,1080,642,1392,900],[2,1080,642,1392,900],[2.7,1080,642,1450,900],[6.5,1080,642,1500,900]]);
   const f=$('#faire'),a=cl((t-2.2)/.7),b=cl((t-3.1)/.75);f.style.transformOrigin='0 70%';const k=a<1?1-Math.pow(1-a,2)*Math.cos(a*9):1;f.style.transform='translateY('+(b*b*1500)+'px) rotate('+((t<2.2?0:k*13)+b*22)+'deg)';f.style.zIndex=3;},
 3:async(t)=>{const im=await frame('cut',3+t*14.5,'cut');im.style.transformOrigin='50% 60%';im.style.transform='scale('+(1.02+.03*t)+')';const v=cl(t/1.1);$('#fee').textContent='$'+(t<=0||v>=1?26.2:26.2*(1-Math.pow(1-v,3))).toFixed(2);},
 4:async(t)=>{await view('r4',t,t<2.1?[[0,40],[1,41]]:[[2.1,79],[3.4,128],[3.9,141],[6,160]],[[0,1080,642,1200,960],[.5,1080,642,1200,960],[1.5,2000,330,1560,880],[2.05,2000,330,1560,880],[2.5,1080,642,1200,900],[6,1080,642,1200,900]]);tap('t4',t,1.95,160,1590);},
 5:async(t)=>{await view('r5',t,[[.5,146],[1.1,164],[1.9,200],[2.2,219],[3,246],[3.7,262],[4.4,280],[6.4,282]],[[0,1080,642,1392,430],[1,1290,900,1392,430],[1.9,1290,900,1392,430],[2.3,1080,642,1392,430],[3,1080,642,1200,560],[3.6,1290,900,1450,480],[4.6,1290,900,1450,480],[5.4,1080,642,1200,560],[6.4,1080,642,1200,560]]);tap('t5a',t,1.1,1176,1392);tap('t5b',t,3.7,1180,1450);},
 6:async(t)=>{await view('r6',t,[[2.3,247],[2.9,262],[3.5,280]],[[0,1080,642,2470,1185]]);},
 7:async(t)=>{await view('r7',t,[[1.1,484],[1.5,496],[1.9,508],[4.1,536],[4.4,552]],[[0,1080,642,1100,430],[1.2,1300,560,1180,430],[2.6,1300,560,1240,430],[4.2,1300,560,1240,430],[5,1080,642,1100,430]]);tap('t7',t,1.45,260,1208);},
 8:async(t)=>{await view('r8',t,[[.2,556],[1.2,596],[2.7,619],[3.3,636],[6,637]],[[0,1080,642,900,900],[6,1080,642,900,900]]);},
 9:async(t)=>{await view('r9',t,[[.7,968],[.95,978],[5.6,1030]],[[0,1080,642,700,360],[1.1,1080,642,700,360],[2.1,1500,540,745,330],[3.6,1500,540,745,330],[4.5,1080,642,900,420],[5.6,1080,642,900,420]]);},
 10:async(t)=>{const im=await frame('bars',1+t*30,'bars');im.style.transformOrigin='50% 55%';im.style.transform='scale('+(1+.015*t)+')';},
 11:(t)=>wallAnim(t,2,-1),
};
let cur;window.seek=async(i,t)=>{if(cur!==i){$$('.s').forEach((e,j)=>e.classList.toggle('on',j+1===i));cur=i;}await anim[i]?.(t);};
</script>`;
const tmp = path.join(HERE, '.render.html');
writeFileSync(tmp, html); mkdirSync(OUT, { recursive: true });
const args = process.argv.slice(2), stills = args.includes('--stills'), pick = args.find((a) => /^[\d,]+$/.test(a))?.split(',').map(Number);
const bin = path.join(ROOT, '.venv/Lib/site-packages/imageio_ffmpeg/binaries'), FF = path.join(bin, readdirSync(bin).find((f) => /^ffmpeg.*exe$/.test(f)));
const b = await launch(), p = await b.newPage();
await p.setViewport({ width: 1080, height: 1440 });
await p.goto(fileUrl(tmp), { waitUntil: 'networkidle0' });
await p.evaluate(() => Promise.all(["90px 'Instrument Serif'", '500 90px Jost', '600 90px Jost'].map((f) => document.fonts.load(f))));
const shot = (o) => p.screenshot({ clip: { x: 0, y: 0, width: 1080, height: 1440 }, ...o });
for (let i = 1; i <= slides.length; i++) {
  if (pick && !pick.includes(i)) continue;
  const { dur } = slides[i - 1];
  await p.evaluate((i) => window.seek(i, 0), i);
  const over = await p.evaluate((i) => [...document.querySelectorAll(`#s${i} h1,#s${i} p`)].filter((e) => { const r = document.createRange(); r.selectNodeContents(e); const q = r.getBoundingClientRect(); return q.right > 1030 || q.bottom > 1410; }).map((e) => e.textContent.slice(0, 30)), i);
  if (over.length) console.log(`slide ${i} runs wide or low:`, over);
  if (stills) { for (const [k, f] of [0, .25, .5, .75, .98].entries()) { await p.evaluate((i, t) => window.seek(i, t), i, f * dur); await shot({ path: path.join(HERE, 'work', `still-${i}-${k}.png`) }); } continue; }
  await shot({ path: path.join(OUT, `slide-${i}.png`) }); // first frame, for the overview
  const ff = spawn(FF, ['-v', 'error', '-y', '-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', String(FPS), '-i', '-', '-f', 'lavfi', '-i', 'anullsrc=r=44100:cl=stereo', '-shortest', '-vf', 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p', '-c:v', 'libx264', '-preset', 'slow', '-crf', '13', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv', '-c:a', 'aac', '-movflags', '+faststart', path.join(OUT, `slide-${i}.mp4`)], { stdio: ['pipe', 'inherit', 'inherit'] });
  for (let f = 0; f < Math.round(dur * FPS); f++) { await p.evaluate((i, t) => window.seek(i, t), i, f / FPS); const buf = await shot({ type: 'jpeg', quality: 98 }); if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once('drain', r)); }
  ff.stdin.end(); await new Promise((r) => ff.on('close', r)); console.log(`slide ${i}: ${dur}s video`);
}
await b.close();
