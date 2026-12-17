// "Claude replaced FAIRE" (Mercedes's hooks). v3 2026-12-16: v2 (navy fades over the recording, serif type) was "kind of
// boring" and she didn't love the glow. She picked direction 1: her own video + her Reel-cover lettering, with face 1 on
// the cover, then 5, then 6. Her recording fills the demo slides with her reacting in a circle. Hard edges, no fades.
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
const MAX = Object.fromEntries(['rec', 'me1', 'me2', 'me3', 'me10', 'me11', 'b1', 'b2', 'b3', 'b4'].map((d) => [d, readdirSync(path.join(HERE, 'work', d)).length]));
const loop = (dir, times = 1) => (times * 2 * (MAX[dir] - 1)) / FPS; // forwards + backwards = one clean loop

const css = `*{margin:0;padding:0;box-sizing:border-box}
.s{position:absolute;left:0;top:0;isolation:isolate;width:1080px;height:1440px;overflow:hidden;font-family:Jost,sans-serif;color:#fff;background:${NAVY};display:none}
.s.on{display:block}
.full{position:absolute;inset:0;overflow:hidden}.full img{position:absolute;left:0;top:0;display:block;max-width:none;transform-origin:0 0}
.band{position:absolute;left:0;right:0;background:${NAVY}}.hd{top:0;height:430px;padding:48px 56px}
h2{font:400 84px/1.12 Anton;white-space:nowrap}h2 b{display:block;font-weight:400;color:${SKY}}
p{font-weight:500;font-size:44px;line-height:1.22}p b{color:${SKY};font-weight:600}.hd p{margin-top:16px;width:670px}
.low{position:absolute;left:64px;font-size:52px}
.bub{position:absolute;right:44px;top:62px;width:306px;height:306px;border-radius:50%;overflow:hidden;border:10px solid #fff}.bub img{width:100%;display:block}
.st{position:absolute;font-family:Anton;line-height:1;white-space:nowrap}.st>*{font-style:normal;font-weight:400;text-decoration:none;stroke-linejoin:round}
.st i{position:absolute;inset:0;color:#fff;-webkit-text-stroke:var(--w) #fff}.st b{position:absolute;inset:0;color:${NAVY};-webkit-text-stroke:var(--n) ${NAVY}}.st u{position:relative}
.dot{position:absolute;width:30px;height:30px;border-radius:50%}
.tap{position:absolute;left:0;top:0;width:110px;height:110px;margin:-55px;border-radius:50%;background:rgba(77,163,255,.45);border:6px solid ${SKY};opacity:0}`;

const rec = (id) => `<div class="full"><img data-rec="${id}" style="width:1284px"></div>`;
const me = (id) => `<div class="full"><img data-rec="${id}" style="width:1080px"></div>`;
// her Reel-cover lettering: fill, navy edge, optional white edge
const st = (t, size, x, y, { c = '#fff', n = 26, w = 0, r = -3, id = '' } = {}) => `<div class="st" id="${id}" style="left:${x}px;top:${y}px;font-size:${size}px;color:${c};rotate:${r}deg;--n:${n}px;--w:${w}px">${w ? `<i>${t}</i>` : ''}<b>${t}</b><u>${t}</u></div>`;
const big = (t, size, x, y, o = {}) => st(t, size, x, y, { c: SKY, n: 30, w: 58, ...o });
const dots = (a) => a.map(([x, y, c]) => `<span class="dot" style="left:${x}px;top:${y}px;background:${c}"></span>`).join('');
const demo = (n, l1, l2, sub) => `${rec('r' + n)}<div class="band hd"><h2>${l1}<b>${l2}</b></h2><p>${sub}</p></div><div class="bub"><img data-rec="b${n}"></div>`;

const slides = [
  { dur: loop('me1'), html: `${me('m1')}${dots([[70, 90, SKY], [960, 130, '#fff'], [60, 420, '#fff'], [1000, 560, SKY], [50, 720, NAVY], [1000, 800, '#fff']])}
    ${st('CLAUDE REPLACED', 138, 100, 866)}${big('FAIRE', 360, 170, 1020)}` },
  { dur: loop('me2'), html: `${me('m2')}${st('GOODBYE', 150, 60, 66)}${big('FAIRE', 210, 560, 44, { id: 'faire', w: 48 })}
    ${st('YOU DON’T NEED IT ANYMORE', 90, 92, 1094, { n: 22, r: -2 })}${big('HERE’S WHY...', 170, 140, 1216, { n: 22, w: 38, r: -2 })}` },
  { dur: loop('me3'), html: `${me('m3')}${st('FAIRE’S CUT OF ONE $108 ORDER', 80, 64, 50, { n: 20, r: 0 })}<div class="band" style="top:1010px;bottom:0"></div>${big('$26.20', 330, 130, 790, { id: 'fee' })}
    <p class="low" style="top:1180px">That’s from a new shop: 15% commission<br>plus a one-time $10. Then 15% again<br>every time they reorder.</p>` },
  { dur: 6, html: `${demo(4, 'MY WHOLESALE', 'PAGE IS ONE LINK', 'No app. No marketplace.')}<i class="tap" id="t4"></i>` },
  { dur: 6.4, html: `${demo(5, 'SHOPS PICK', 'THEIR OWN SCENTS', 'In sets of 12, the way I make them.')}<i class="tap" id="t5a"></i><i class="tap" id="t5b"></i>` },
  { dur: 5.8, html: demo(6, 'THE FORM HANDLES', 'MY MINIMUM', 'Only one set? It tells them.') },
  { dur: 5.4, html: `${demo(7, 'GOT A RESALE', 'CERTIFICATE?', 'They add it and skip sales tax.')}<i class="tap" id="t7"></i>` },
  { dur: 6, html: demo(8, 'EVERY QUESTION IS', 'ALREADY ANSWERED', 'Right there on the page.') },
  { dur: 5.6, html: demo(9, 'THEY PAY RIGHT', 'THERE AT CHECKOUT', '<b>$9 a bar drops to $4.50.</b><br>No commission, only the card fee.') },
  { dur: loop('me10'), html: `${me('m10')}<div class="band" style="top:860px;bottom:0"></div>${st('YOUR PAGE CAN’T FIND', 112, 60, 776, { r: -2 })}${big('NEW SHOPS', 190, 60, 906, { w: 44, r: -2 })}
    <p class="low" style="top:1130px;font-size:49px;line-height:1.27"><b>FAIRE does that part. Without it, you do:</b><br>Send the link to 10 shops you love.<br>Tell Airbnb hosts and wedding planners.<br>Put it in your footer, bio and packages.</p>` },
  { dur: loop('me11'), html: `${me('m11')}${st('COMMENT', 170, 90, 770)}<div class="band" style="top:1226px;bottom:0"></div>${big('WHOLESALE', 212, 70, 946, { w: 48 })}
    <p class="low" style="top:1262px;font-weight:600">I’ll send you the prompt I’d give Claude<br>to build a wholesale checkout like mine.</p>` },
];

const html = `<!doctype html><meta charset="utf8"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Jost:wght@500;600&family=Anton&display=block"><style>${css}</style>
${slides.map((s, i) => `<div class="s" id="s${i + 1}">${s.html}</div>`).join('')}
<script>
const BASE='${fileUrl(path.join(HERE, 'work'))}/',MAX=${JSON.stringify(MAX)};
const $=(q,r=document)=>r.querySelector(q),$$=(q,r=document)=>[...r.querySelectorAll(q)];
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),ease=(x)=>(x=cl(x),x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2);
const last={};
async function frame(id,n,dir='rec'){n=Math.round(cl(n,1,MAX[dir]));const im=$('[data-rec="'+id+'"]');if(last[id]!==n){last[id]=n;im.src=BASE+dir+'/'+String(n).padStart(4,'0')+'.jpg';await im.decode();}return im;}
// plays a clip of her forwards then backwards, so it loops without a jump
const me=(id,t,dir)=>{const n=MAX[dir]-1,k=Math.round(t*30)%(2*n);return frame(id,1+(k<=n?k:2*n-k),dir);};
const track=(t,k)=>{if(t<=k[0][0])return k[0][1];for(let i=1;i<k.length;i++)if(t<=k[i][0]){const[a,b]=k[i-1],[c,d]=k[i];return b+(d-b)*(t-a)/(c-a);}return k.at(-1)[1];};
// camera: [t, width drawn in px, source x at screen centre, source y, screen y where that source y sits]; eased between keys
let cam;
const look=(t,k)=>{let v=k[0];for(let i=1;i<k.length;i++){const a=k[i-1],b=k[i];if(t>=b[0])v=b;else if(t>a[0]){const f=ease((t-a[0])/(b[0]-a[0]));v=a.map((x,j)=>x+(b[j]-x)*f);break;}else break;}
  const z=v[1]/1284;cam={z,x:cl(540-v[2]*z,1080-1284*z,0),y:v[4]-v[3]*z};return cam;};
const view=async(id,t,fr,keys)=>{const im=await frame(id,track(t,fr)),c=look(t,keys);im.style.transform='translate('+c.x+'px,'+c.y+'px) scale('+c.z+')';};
const tap=(id,t,at,sx,sy)=>{const e=$('#'+id),d=t-at;e.style.opacity=d<-.35||d>.4?0:d<0?cl((d+.35)/.2):1-d/.4;e.style.translate=(cam.x+sx*cam.z)+'px '+(cam.y+sy*cam.z)+'px';e.style.scale=(d<0?1.2-.35*cl((d+.15)/.15):.85+.8*d);};
const anim={
 1:async(t)=>{await me('m1',t,'me1');$$('#s1 .dot').forEach((e,i)=>e.style.translate='0 '+(14*Math.sin(t/${loop('me1')}*2*Math.PI*(1+i%2)+i*1.3))+'px');},
 2:async(t)=>{await me('m2',t+.8,'me2');const f=$('#faire'),a=cl((t-1.5)/.7),b=cl((t-2.4)/.7),k=a<1?1-Math.pow(1-a,2)*Math.cos(a*9):1;f.style.transformOrigin='0 70%';f.style.transform='translateY('+(b*b*1700)+'px) rotate('+((t<1.5?0:k*13)+b*22)+'deg)';f.style.zIndex=3;},
 3:async(t)=>{await me('m3',t,'me3');const v=cl(t/1.1),x='$'+(t<=0||v>=1?26.2:26.2*(1-Math.pow(1-v,3))).toFixed(2);$$('#fee>*').forEach((e)=>e.textContent=x);},
 4:async(t)=>{await me('b4',t,'b1');await view('r4',t,t<2.1?[[0,40],[1,41]]:[[2.1,79],[3.4,128],[3.9,141],[6,160]],[[0,1080,642,1200,960],[.5,1080,642,1200,960],[1.5,2000,330,1560,880],[2.05,2000,330,1560,880],[2.5,1080,642,1200,900],[6,1080,642,1200,900]]);tap('t4',t,1.95,160,1590);},
 5:async(t)=>{await me('b5',t,'b4');await view('r5',t,[[.5,146],[1.1,164],[1.9,200],[2.2,219],[3,246],[3.7,262],[4.4,280],[6.4,282]],[[0,1080,642,1392,860],[1,1290,900,1392,860],[1.9,1290,900,1392,860],[2.3,1080,642,1392,860],[3,1080,642,1200,990],[3.6,1290,900,1450,910],[4.6,1290,900,1450,910],[5.4,1080,642,1200,990],[6.4,1080,642,1200,990]]);tap('t5a',t,1.1,1176,1392);tap('t5b',t,3.7,1180,1450);},
 6:async(t)=>{await me('b6',t,'b2');await view('r6',t,[[2.3,247],[2.9,262],[3.5,280]],[[0,1080,642,2470,1185]]);},
 7:async(t)=>{await me('b7',t,'b3');await view('r7',t,[[1.1,484],[1.5,496],[1.9,508],[4.1,536],[4.4,552]],[[0,1080,642,1100,860],[1.2,1300,560,1180,860],[2.6,1300,560,1240,860],[4.2,1300,560,1240,860],[5,1080,642,1100,860]]);tap('t7',t,1.45,260,1208);},
 8:async(t)=>{await me('b8',t,'b1');await view('r8',t,[[.2,556],[1.2,596],[2.7,619],[3.3,636],[6,637]],[[0,1080,642,900,900],[6,1080,642,900,900]]);},
 9:async(t)=>{await me('b9',t,'b3');await view('r9',t,[[.7,968],[.95,978],[5.6,1030]],[[0,1080,642,700,790],[1.1,1080,642,700,790],[2.1,1500,540,745,760],[3.6,1500,540,745,760],[4.5,1080,642,900,850],[5.6,1080,642,900,850]]);},
 10:(t)=>me('m10',t,'me10'),
 11:(t)=>me('m11',t,'me11'),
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
await p.evaluate(() => Promise.all(['90px Anton', '500 90px Jost', '600 90px Jost'].map((f) => document.fonts.load(f))));
const shot = (o) => p.screenshot({ clip: { x: 0, y: 0, width: 1080, height: 1440 }, ...o });
for (let i = 1; i <= slides.length; i++) {
  if (pick && !pick.includes(i)) continue;
  const { dur } = slides[i - 1];
  await p.evaluate((i) => window.seek(i, 0), i);
  const over = await p.evaluate((i) => [...document.querySelectorAll(`#s${i} .st u,#s${i} h2 b,#s${i} p`)].filter((e) => { const r = document.createRange(); r.selectNodeContents(e.firstChild.nodeType === 3 ? e.firstChild : e); const q = r.getBoundingClientRect(); return q.right > (e.closest('.hd') ? 726 : 1040) || q.bottom > 1412; }).map((e) => e.textContent.slice(0, 30)), i);
  if (over.length) console.log(`slide ${i} runs wide or low:`, over);
  if (stills) { for (const [k, f] of [0, .25, .5, .75, .98].entries()) { await p.evaluate((i, t) => window.seek(i, t), i, f * dur); await shot({ path: path.join(HERE, 'work', `still-${i}-${k}.png`) }); } continue; }
  await shot({ path: path.join(OUT, `slide-${i}.png`) }); // first frame, for the overview
  const ff = spawn(FF, ['-v', 'error', '-y', '-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', String(FPS), '-i', '-', '-f', 'lavfi', '-i', 'anullsrc=r=44100:cl=stereo', '-shortest', '-vf', 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p', '-c:v', 'libx264', '-preset', 'slow', '-crf', '13', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv', '-c:a', 'aac', '-movflags', '+faststart', path.join(OUT, `slide-${i}.mp4`)], { stdio: ['pipe', 'inherit', 'inherit'] });
  for (let f = 0; f < Math.round(dur * FPS); f++) { await p.evaluate((i, t) => window.seek(i, t), i, f / FPS); const buf = await shot({ type: 'jpeg', quality: 98 }); if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once('drain', r)); }
  ff.stdin.end(); await new Promise((r) => ff.on('close', r)); console.log(`slide ${i}: ${dur.toFixed(1)}s video`);
}
await b.close();
