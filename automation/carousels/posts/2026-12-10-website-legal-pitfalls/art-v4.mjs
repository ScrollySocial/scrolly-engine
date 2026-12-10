// v4 sample, grid-1 direction (cowboypanini-style dense collage, in brand blue): one real object holds the headline,
// many topic cut-outs around it, texture/scene grounds (denim, sky photo). Photos: OneDrive stock/legal (CC0/PD,
// credits.json) + stock/openverse/clouds-blue-sky-meadow-0.jpg.
// Usage (from automation/carousels): node posts/2026-12-10-website-legal-pitfalls/art-v4.mjs  -> slide-v4-N.png
import path from 'node:path';
import { writeFileSync, mkdirSync } from 'node:fs';
import { fileUrl, launch, cfg } from '../../lib/common.mjs';
import { handStar } from '../../lib/hand.mjs';

const ID = '2026-12-10-website-legal-pitfalls';
const P = cfg('media').photosDir;
const L = (f) => fileUrl(path.join(path.dirname(P), 'stock/legal', f));
const OV = (f) => fileUrl(path.join(path.dirname(P), 'stock/openverse', f));
const NAVY = '#0a1930', SKY = '#4da3ff', OFF = '#f7f3ec';
const fonts = 'https://fonts.googleapis.com/css2?family=Jost:wght@400;500;600;700;800;900&family=Covered+By+Your+Grace&family=Courier+Prime:wght@400;700&display=block';

const css = `*{margin:0;padding:0;box-sizing:border-box}
.s{position:relative;width:1080px;height:1440px;overflow:hidden;font-family:Jost,sans-serif;color:${NAVY}}
.ab{position:absolute}
.hand{font-family:'Covered By Your Grace',cursive;line-height:.95;white-space:nowrap}
.type{font-family:'Courier Prime',monospace}
.chunk{font-weight:900;line-height:.95;letter-spacing:-.02em;-webkit-text-stroke:18px #fff;paint-order:stroke fill}
.hl{background:${SKY};color:#fff;-webkit-text-stroke:0;padding:0 18px;box-decoration-break:clone;-webkit-box-decoration-break:clone}
.cut{filter:drop-shadow(0 16px 18px rgba(10,25,48,.35))}`;
const cut = (f, x, y, w, rot = 0, z = 3) => `<img class="ab cut" src="${L(f)}" style="left:${x}px;top:${y}px;width:${w}px;rotate:${rot}deg;z-index:${z}">`;
const star = (x, y, w, seed, c, rot = 0) => `<div class="ab" style="left:${x}px;top:${y}px;width:${w}px;height:${w}px;rotate:${rot}deg;z-index:6">${handStar(c, { seed, sw: 5, fill: true })}</div>`;
const ring = (x, y, w, h, c, rot = 0) => `<svg class="ab" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px;rotate:${rot}deg;z-index:9" viewBox="0 0 300 160" preserveAspectRatio="none"><path d="M150 18 C 60 14, 12 60, 22 96 C 34 140, 150 150, 236 132 C 300 116, 296 52, 232 30 C 196 18, 140 16, 98 26" fill="none" stroke="${c}" stroke-width="9" stroke-linecap="round"/></svg>`;

const slides = [
  // cover: denim ground, the airmail letter holds her title (word for word), legal + website cut-outs all around
  `<div class="s" style="background:url('${L('denim.jpg')}') center/cover">
    ${cut('cut/padlock-teal.png', 40, 40, 230, -12)}
    ${cut('cut/gavel.png', 610, 30, 480, 10)}
    ${cut('cut/scales.png', -60, 950, 480, -6)}
    ${cut('cut/camera-brownie.png', 680, 970, 420, 12)}
    ${cut('cut/swatches.png', 300, 1140, 500, -4, 3)}
    <div class="ab" style="left:20px;top:400px;width:1040px;rotate:-4deg;z-index:4">
      <img src="${L('envelope-airmail.jpg')}" style="width:100%;display:block;filter:drop-shadow(0 26px 30px rgba(0,0,0,.45))">
      <div class="ab" style="left:40px;top:34px;width:950px;height:392px;background:#fbf8f1"></div>
      <div class="ab type" style="left:70px;top:58px;font-size:38px;font-weight:700;letter-spacing:.1em;color:${NAVY}">SMALL BUSINESS</div>
      <div class="ab" style="left:62px;top:112px;font-weight:900;font-size:112px;line-height:.98;letter-spacing:-.025em">Website <span class="hl">Legal</span><br>Pitfalls</div>
      <div class="ab hand" style="left:470px;top:262px;font-size:74px;color:${SKY};rotate:-4deg">you Need to Know!</div>
    </div>
    ${cut('cut/bandaid.png', 800, 350, 300, 38, 6)}
    ${cut('cut/bandaid.png', -40, 800, 280, 32, 6)}
    ${cut('cut/mailbox-teal.png', 430, 960, 200, 6, 2)}
    ${star(560, 300, 90, 7, '#fff', 12)}${star(80, 1330, 70, 3, '#fff', -10)}
  </div>`,
  // tab order: sky-photo ground, the real keyboard as a tilted print, Tab circled
  `<div class="s" style="background:linear-gradient(rgba(10,25,48,.55),rgba(10,25,48,.55)),url('${L('denim.jpg')}') center/cover">
    <div class="ab chunk" style="left:60px;top:70px;font-size:170px">press <span class="hl">tab</span></div>
    <div class="ab type" style="left:70px;top:290px;width:760px;font-size:40px;line-height:1.3;background:#fff;padding:20px 26px;rotate:-1.5deg;box-shadow:0 10px 20px rgba(10,25,48,.25);z-index:5">Put your mouse away. You should reach every link and button, in an order that makes sense.</div>
    <div class="ab" style="left:110px;top:560px;width:900px;background:#fff;padding:22px 22px 110px;rotate:3deg;box-shadow:0 30px 50px rgba(10,25,48,.4);z-index:3">
      <img src="${L('keyboard-finger.jpg')}" style="width:100%;display:block">
      <div class="hand" style="font-size:70px;margin-top:14px;color:${NAVY}">try it on your site right now</div></div>
    ${ring(392, 572, 260, 150, SKY, 3)}
    <div class="ab hand" style="left:780px;top:440px;font-size:78px;color:${SKY};rotate:-6deg;z-index:9">this one!</div>
    
    ${star(60, 1250, 100, 5, SKY, -8)}${star(940, 300, 80, 9, '#fff', 14)}
  </div>`,
];

const out = path.join(P, 'scrapbook', ID);
mkdirSync(out, { recursive: true });
const b = await launch(); const pg = await b.newPage();
await pg.setViewport({ width: 1080, height: 1440 });
for (const [i, body] of slides.entries()) {
  const f = path.join(out, `slide-v4-${i + 1}.html`);
  writeFileSync(f, `<!doctype html><html><head><meta charset="utf-8"><link rel="stylesheet" href="${fonts}"><style>${css}</style></head><body>${body}</body></html>`);
  await pg.goto(fileUrl(f), { waitUntil: 'networkidle0' });
  await pg.evaluate(() => document.fonts.ready);
  await pg.screenshot({ path: path.join(out, `slide-v4-${i + 1}.png`), clip: { x: 0, y: 0, width: 1080, height: 1440 } });
  console.log(`slide-v4-${i + 1}.png`);
}
await b.close();
