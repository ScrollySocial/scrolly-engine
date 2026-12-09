// Collage cover + slide 2 for the first-200-followers carousel (Mercedes 2026-12-09: photo covers rejected; her
// references = scrapbook collage, chunky stickered headline, pill label, handwriting, clipped paper note on stripes).
// Brand colours only (navy, sky, off-white). Renders to photos/scrapbook/<id>/slide-1.png and slide-2.png.
// Usage (from automation/carousels): node posts/2026-12-09-first-200-followers/art.mjs, then node scan-media.mjs
import path from 'node:path';
import { writeFileSync, mkdirSync } from 'node:fs';
import { fileUrl, launch, cfg } from '../../lib/common.mjs';
import { handStar } from '../../lib/hand.mjs';

const ID = '2026-12-09-first-200-followers';
const P = cfg('media').photosDir;
const img = (f) => fileUrl(path.join(P, f));
const OBJ = (f) => fileUrl(path.join(path.dirname(P), 'stock/objects/cut', f));
const NAVY = '#0a1930', SKY = '#4da3ff', OFF = '#f7f3ec';
const fonts = 'https://fonts.googleapis.com/css2?family=Jost:wght@400;500;600;700;800;900&family=Covered+By+Your+Grace&display=block';

const css = `*{margin:0;padding:0;box-sizing:border-box}
body{background:#fff}
.s{position:relative;width:1080px;height:1440px;overflow:hidden;font-family:Jost,sans-serif;color:${NAVY}}
.ab{position:absolute}
.hand{font-family:'Covered By Your Grace',cursive}
.sticker{font-weight:900;line-height:1.02;letter-spacing:.015em;word-spacing:.1em;color:${NAVY};-webkit-text-stroke:26px #fff;paint-order:stroke fill;text-shadow:0 8px 0 rgba(10,25,48,.18)}
.pill{display:inline-block;background:${NAVY};color:#fff;font-weight:600;border-radius:999px;padding:14px 34px;font-size:40px;letter-spacing:.01em}
.shadow{filter:drop-shadow(0 18px 22px rgba(10,25,48,.3))}
.phone{background:#151515;border-radius:70px;padding:16px;box-shadow:0 30px 60px rgba(10,25,48,.35)}
.scr{width:100%;height:100%;border-radius:56px;background:#fff;overflow:hidden;padding:90px 34px 0}
.notch{position:absolute;top:28px;left:50%;translate:-50% 0;width:120px;height:32px;border-radius:16px;background:#151515}
.row{display:flex;align-items:center;gap:26px}
.av{width:120px;height:120px;border-radius:50%;flex:none;background:${OFF};border:5px solid ${SKY};overflow:hidden}
.av img{width:100%;height:100%;object-fit:cover}
.stat{flex:1;text-align:center;font-size:24px;color:#555}.stat b{display:block;font-size:40px;color:#111;font-weight:700}
.stat i{display:block;height:34px;width:60%;margin:0 auto 6px;border-radius:8px;background:#eee}
.btns{display:flex;gap:12px;margin-top:28px}.btns span{flex:1;text-align:center;border-radius:14px;padding:14px 0;font-weight:600;font-size:26px;background:#eee}
.btns .f{background:#3797f0;color:#fff}
.grid{display:grid;grid-template-columns:repeat(3,1fr);gap:4px;margin:30px -34px 0}.grid i{aspect-ratio:3/4;background:#e8edf5}`;

const dots = `background-color:${SKY};background-image:radial-gradient(color-mix(in srgb,#fff 38%,${SKY}) 11px,transparent 12px);background-size:92px 92px;background-position:0 0`;
const stripes = `background:repeating-linear-gradient(90deg,${NAVY} 0 64px,#1d335a 64px 128px)`;
const circleHand = `<svg viewBox="0 0 300 160"><path d="M150 18 C 60 14, 12 60, 22 96 C 34 140, 150 150, 236 132 C 300 116, 296 52, 232 30 C 196 18, 140 16, 98 26" fill="none" stroke="${NAVY}" stroke-width="9" stroke-linecap="round"/></svg>`;
const arrow = `<svg viewBox="0 0 220 160"><path d="M14 20 C 70 30, 150 50, 176 132" fill="none" stroke="${NAVY}" stroke-width="9" stroke-linecap="round"/><path d="M140 112 L 178 138 L 200 96" fill="none" stroke="${NAVY}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const star = (x, y, w, seed, c, rot = 0) => `<div class="ab" style="left:${x}px;top:${y}px;width:${w}px;height:${w}px;rotate:${rot}deg">${handStar(c, { seed, sw: 5, fill: true })}</div>`;

const slide1 = `<div class="s" style="${dots}">
  <div class="ab" style="left:76px;top:96px"><span class="pill" style="rotate:-3deg;display:inline-block">how I grew my soap shop</span></div>
  <div class="ab sticker" style="left:70px;top:200px;font-size:118px;width:960px">How to get<br>your first<br>200 followers</div>
  <div class="ab phone" style="left:480px;top:720px;width:520px;height:900px;rotate:6deg"><div class="notch"></div><div class="scr">
    <div class="row"><div class="av"><img src="${img('cutouts/3a817e4f85.png')}"></div>
      <div class="stat"><i></i>posts</div><div class="stat" style="position:relative"><b>200</b>followers<div class="ab" style="left:-26px;top:-30px;width:190px;height:130px">${circleHand}</div></div><div class="stat"><i></i>following</div></div>
    <div style="font-weight:700;font-size:30px;margin-top:22px">sudsyday</div>
    <div style="font-size:24px;color:#555;margin-top:4px">Handmade soap + clean beauty</div>
    <div class="btns"><span class="f">Follow</span><span>Message</span></div>
    <div class="grid">${'<i></i>'.repeat(6)}</div></div></div>
  <img class="ab shadow" src="${img('products/sudsy-all-bars-circle-black.png')}" style="left:-230px;top:900px;width:780px;rotate:-12deg">
  <div class="ab hand" style="left:90px;top:690px;font-size:70px;rotate:-5deg;line-height:1">my exact steps</div>
  <div class="ab" style="left:200px;top:770px;width:200px;height:140px;rotate:-20deg">${arrow}</div>
  ${star(920, 560, 90, 7, NAVY, 12)}
</div>`;

const slide2 = `<div class="s" style="${stripes}">
  <div class="ab" style="left:110px;top:230px;width:860px;height:920px;background:${OFF};rotate:-2deg;box-shadow:0 26px 50px rgba(0,0,0,.4);padding:120px 80px 0">
    <span class="pill" style="font-size:36px;background:${SKY};color:${NAVY}">real talk</span>
    <div style="font-weight:800;font-size:90px;line-height:1.02;letter-spacing:-.02em;margin-top:44px">Don't spend months posting beautiful content no one sees.</div>
    <div class="hand" style="font-size:58px;margin-top:36px;white-space:nowrap;color:${NAVY}">here's how I worked around it &rarr;</div>
  </div>
  <img class="ab" src="${OBJ('paperclip.png')}" style="left:430px;top:150px;width:210px;rotate:84deg;filter:drop-shadow(0 8px 10px rgba(0,0,0,.35))">
  <img class="ab shadow" src="${img('cutouts/3a817e4f85.png')}" style="left:700px;top:1130px;width:460px;rotate:14deg">
  ${star(90, 1180, 110, 3, SKY, -8)}${star(900, 120, 80, 11, SKY, 10)}
</div>`;

const out = path.join(P, 'scrapbook', ID);
mkdirSync(out, { recursive: true });
const browser = await launch();
const page = await browser.newPage();
await page.setViewport({ width: 1080, height: 1440 });
for (const [n, body] of [[1, slide1], [2, slide2]]) {
  const f = path.join(out, `slide-${n}.html`);
  writeFileSync(f, `<!doctype html><html><head><meta charset="utf-8"><link rel="stylesheet" href="${fonts}"><style>${css}</style></head><body>${body}</body></html>`);
  await page.goto(fileUrl(f), { waitUntil: 'networkidle0' });
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: path.join(out, `slide-${n}.png`), clip: { x: 0, y: 0, width: 1080, height: 1440 } });
  console.log(path.join(out, `slide-${n}.png`));
}
await browser.close();
