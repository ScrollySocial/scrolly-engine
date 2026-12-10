// v3 sample for "Small business website legal pitfalls" (Mercedes 2026-12-09: new backgrounds, images that show the
// topic, nothing reused from earlier posts). Real CC0/PD photos from Openverse in OneDrive stock/legal/ (credits.json).
// Plain paper grounds in brand colours, one real object per slide.
// Usage (from automation/carousels): node posts/2026-12-10-website-legal-pitfalls/art-v3.mjs  -> slide-v3-N.png
import path from 'node:path';
import { writeFileSync, mkdirSync } from 'node:fs';
import { fileUrl, launch, cfg } from '../../lib/common.mjs';

const ID = '2026-12-10-website-legal-pitfalls';
const P = cfg('media').photosDir;
const L = (f) => fileUrl(path.join(path.dirname(P), 'stock/legal', f));
const NAVY = '#0a1930', SKY = '#4da3ff', OFF = '#f7f3ec';
const fonts = 'https://fonts.googleapis.com/css2?family=Jost:wght@400;500;600;700;800;900&family=Covered+By+Your+Grace&display=block';

// paper grain: fine SVG noise over a flat brand colour (no pattern)
const grain = `url(data:image/svg+xml,%3Csvg%20xmlns=%27http://www.w3.org/2000/svg%27%20width=%27300%27%20height=%27300%27%3E%3Cfilter%20id=%27n%27%3E%3CfeTurbulence%20type=%27fractalNoise%27%20baseFrequency=%27.9%27%20numOctaves=%272%27/%3E%3CfeColorMatrix%20values=%270%200%200%200%200%200%200%200%200%200%200%200%200%200%200%200%200%200%20.09%200%27/%3E%3C/filter%3E%3Crect%20width=%27300%27%20height=%27300%27%20filter=%27url%28%23n%29%27/%3E%3C/svg%3E)`;
const ground = (c) => `background-color:${c};background-image:${grain}`;

const css = `*{margin:0;padding:0;box-sizing:border-box}
.s{position:relative;width:1080px;height:1440px;overflow:hidden;font-family:Jost,sans-serif;color:${NAVY}}
.ab{position:absolute}
.hand{font-family:'Covered By Your Grace',cursive;line-height:.95;white-space:nowrap}
.chunk{font-weight:900;line-height:.92;letter-spacing:-.025em}
.label{background:#fff;box-shadow:0 3px 8px rgba(0,0,0,.18);padding:18px 26px}
.shadow{filter:drop-shadow(0 22px 24px rgba(10,25,48,.35))}
.body{font-weight:600;font-size:44px;line-height:1.22}`;
const ring = (x, y, w, h, c, rot = 0) => `<svg class="ab" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px;rotate:${rot}deg;z-index:9" viewBox="0 0 300 160" preserveAspectRatio="none"><path d="M150 18 C 60 14, 12 60, 22 96 C 34 140, 150 150, 236 132 C 300 116, 296 52, 232 30 C 196 18, 140 16, 98 26" fill="none" stroke="${c}" stroke-width="8" stroke-linecap="round"/></svg>`;

const slides = [
  // 1 cover: her title word for word; the gavel and a real (old) letter in the mail
  `<div class="s" style="${ground(OFF)}">
    <div class="ab chunk" style="left:70px;top:90px;font-size:64px;letter-spacing:.02em;text-transform:uppercase">Small Business</div>
    <div class="ab chunk" style="left:62px;top:170px;font-size:150px;width:1000px">Website<br>Legal<br>Pitfalls</div>
    <div class="ab hand" style="left:330px;top:560px;font-size:92px;color:${SKY};rotate:-4deg">you Need to Know!</div>
    <div class="ab" style="left:-60px;top:820px;width:860px;rotate:-8deg;z-index:2">
      <img src="${L('envelope-airmail.jpg')}" style="width:100%;display:block;box-shadow:0 24px 40px rgba(10,25,48,.3)">
      <div class="ab label" style="left:30px;top:30px;width:270px;height:96px"></div>
      <div class="ab label hand" style="left:230px;top:200px;width:440px;font-size:54px;color:${NAVY};padding:26px 26px">To: your small business</div>
    </div>
    <img class="ab shadow" src="${L('cut/gavel.png')}" style="left:690px;top:640px;width:520px;rotate:8deg;z-index:3">
  </div>`,
  // 5 tab order: a real keyboard, the Tab key circled
  `<div class="s" style="${ground(NAVY)}">
    <div class="ab chunk" style="left:70px;top:90px;font-size:150px;color:#fff">Press Tab</div>
    <div class="ab body" style="left:72px;top:270px;width:900px;color:#fff">Put your mouse away. You should reach every link and button, in an order that makes sense.</div>
    <div class="ab" style="left:90px;top:560px;width:900px;background:#fff;padding:20px 20px 20px;rotate:2.5deg;box-shadow:0 30px 50px rgba(0,0,0,.45)">
      <img src="${L('keyboard-finger.jpg')}" style="width:100%;display:block"></div>
    ${ring(372, 572, 260, 150, SKY, 2)}
    <div class="ab hand" style="left:690px;top:470px;font-size:84px;color:${SKY};rotate:-6deg">this one</div>
    <div class="ab hand" style="left:80px;top:1300px;font-size:76px;color:#fff;rotate:-3deg">try it on your site right now</div>
  </div>`,
  // 6 widgets: the band-aid is the point
  `<div class="s" style="${ground(SKY)}">
    <div class="ab chunk" style="left:70px;top:100px;font-size:132px;width:960px">Widgets are<br>a band-aid</div>
    <img class="ab shadow" src="${L('cut/bandaid.png')}" style="left:60px;top:470px;width:980px;rotate:-14deg">
    <div class="ab body" style="left:80px;top:960px;width:900px;background:${OFF};padding:44px 50px;rotate:1.5deg;box-shadow:0 20px 36px rgba(10,25,48,.25)">In 2025 the FTC made accessiBe pay $1 million over claims its AI tool could make any site compliant.</div>
    <div class="ab hand" style="left:100px;top:1300px;font-size:76px;color:${NAVY};rotate:-3deg">fix the site itself</div>
  </div>`,
];

const out = path.join(P, 'scrapbook', ID);
mkdirSync(out, { recursive: true });
const b = await launch(); const pg = await b.newPage();
await pg.setViewport({ width: 1080, height: 1440 });
for (const [i, body] of slides.entries()) {
  const f = path.join(out, `slide-v3-${i + 1}.html`);
  writeFileSync(f, `<!doctype html><html><head><meta charset="utf-8"><link rel="stylesheet" href="${fonts}"><style>${css}</style></head><body>${body}</body></html>`);
  await pg.goto(fileUrl(f), { waitUntil: 'networkidle0' });
  await pg.evaluate(() => document.fonts.ready);
  await pg.screenshot({ path: path.join(out, `slide-v3-${i + 1}.png`), clip: { x: 0, y: 0, width: 1080, height: 1440 } });
  console.log(`slide-v3-${i + 1}.png`);
}
await b.close();
