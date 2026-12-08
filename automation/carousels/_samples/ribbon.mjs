// Direction C sample (2026-12-08): one vintage-collage scene across slides 2-3 of the Chat Manager post, her lines
// riding on a winding ribbon, sticker-style headline words, her cut-out on the landscape. Words never cross the seam.
import path from 'node:path';
import { writeFileSync, mkdirSync } from 'node:fs';
import { fileUrl, launch, cfg } from '../lib/common.mjs';
import { handStar } from '../lib/hand.mjs';

const media = cfg('media'); const P = media.photosDir; const S = path.join(path.dirname(P), 'stock/openverse');
const u = (f) => fileUrl(f);
const NAVY = '#0a1930', SKY = '#4da3ff', CREAM = '#f7f3ec';
let seed = 7; const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
// torn edge polygon: top edge jagged (for strips) or all sides
const torn = (w, h, sides = 'tb', j = 14) => {
  const pts = []; const step = 22;
  for (let x = 0; x <= w; x += step) pts.push([x, sides.includes('t') ? rnd() * j : 0]);
  for (let y = 0; y <= h; y += step) pts.push([w - (sides.includes('r') ? rnd() * j : 0), y]);
  for (let x = w; x >= 0; x -= step) pts.push([x, h - (sides.includes('b') ? rnd() * j : 0)]);
  for (let y = h; y >= 0; y -= step) pts.push([sides.includes('l') ? rnd() * j : 0, y]);
  return `polygon(${pts.map(([x, y]) => `${(x / w * 100).toFixed(2)}% ${(y / h * 100).toFixed(2)}%`).join(',')})`;
};
const scrap = (x, y, w, h, img, pos, sides, rot = 0, extra = '') => `<div style="position:absolute;left:${x}px;top:${y}px;width:${w}px;height:${h}px;rotate:${rot}deg;clip-path:${torn(w, h, sides)};background:url('${img}') ${pos}/cover;${extra}"></div>`;
const star = (x, y, w, c, s, fill = true) => `<div style="position:absolute;left:${x}px;top:${y}px;width:${w}px;height:${w}px">${handStar(c, { seed: s, sw: 4, fill })}</div>`;
const sticker = (txt, size, c = '#fff', bg = NAVY) => `<span style="display:inline-block;font:800 ${size}px/1 Jost,sans-serif;text-transform:uppercase;letter-spacing:-.01em;color:${c};background:${bg};padding:.08em .22em .12em;margin:.04em;box-shadow:0 8px 0 rgba(10,25,48,.25);border:6px solid #fff">${txt}</span>`;

const ribbonA = 'M -40 760 C 200 640, 420 900, 640 780 S 940 640, 1040 720';
const ribbonB = 'M 1120 740 C 1260 820, 1440 620, 1660 700 S 1980 880, 2200 760';
const ribbon = 'M -40 760 C 200 640, 420 900, 640 780 S 940 640, 1040 720 C 1070 735, 1095 740, 1120 740 C 1260 820, 1440 620, 1660 700 S 1980 880, 2200 760';

const body = `
<div style="position:absolute;inset:0;background:url('${u(path.join(S, 'clouds-blue-sky-meadow-0.jpg'))}') 50% 0/1100px auto no-repeat"></div>
${scrap(1000, 0, 1160, 1000, u(path.join(S, 'pink-sunset-clouds-1.jpg')), '50% 30%', 'l')}
${scrap(-20, 980, 1300, 480, u(path.join(S, 'poppy-field-2.jpg')), '50% 60%', 't', -1.5)}
${scrap(900, 1030, 1300, 440, u(path.join(S, 'sunflower-field-2.jpg')), '50% 70%', 't', 1.5)}
${star(880, 120, 90, '#fff', 3)}${star(130, 600, 60, CREAM, 9)}${star(1960, 160, 110, '#fff', 15)}${star(1250, 520, 60, SKY, 21)}
<svg style="position:absolute;inset:0" viewBox="0 0 2160 1440">
  <defs><path id="ra" d="${ribbonA}"/><path id="rb" d="${ribbonB}"/></defs>
  <path d="${ribbon}" fill="none" stroke="rgba(10,25,48,.25)" stroke-width="118" transform="translate(0 10)"/>
  <path d="${ribbon}" fill="none" stroke="${CREAM}" stroke-width="110"/>
  <path d="${ribbon}" fill="none" stroke="${SKY}" stroke-width="4" stroke-dasharray="0" transform="translate(0 -52)" opacity=".0"/>
  <text font-family="Covered By Your Grace" font-size="52" fill="${NAVY}" dy="18"><textPath href="#ra" startOffset="70">$15 here. $30 there. Another monthly subscription.</textPath></text>
  <text font-family="Covered By Your Grace" font-size="50" fill="${NAVY}" dy="17"><textPath href="#rb" startOffset="20">Thinking I can figure out how to do everything myself.</textPath></text>
</svg>
<div style="position:absolute;left:70px;top:80px;width:840px;background:${CREAM};clip-path:${torn(840, 330, 'tblr', 12)};padding:44px 50px"><p style="font:400 58px/1.1 'Instrument Serif',serif;color:${NAVY}">If there's one thing I've learned from starting a small business, it's that everyone wants a little piece of your profit.</p></div>
<div style="position:absolute;left:60px;top:1130px;rotate:-3deg">${sticker('It adds up', 76)}<br>${sticker('QUICKLY.', 120, NAVY, SKY)}</div>
<div style="position:absolute;left:1160px;top:90px;rotate:-2deg">${sticker('My stubborn', 96, NAVY, '#fff')}<br>${sticker('streak?', 130, '#fff', NAVY)}</div>
<img src="${u(path.join(P, 'cutouts/couch-lookup-smile-01-top.png'))}" style="position:absolute;left:1620px;top:820px;width:470px;filter:drop-shadow(0 20px 30px rgba(10,25,48,.35))">
<div style="position:absolute;left:1160px;top:1160px;width:520px;background:${CREAM};clip-path:${torn(520, 210, 'tblr', 10)};padding:34px 40px"><p style="font:600 44px/1.15 Jost,sans-serif;color:${NAVY}">Fortunately for you, sometimes I actually can.</p></div>
`;
const out = path.join(media.exportsDir, '_style-samples'); mkdirSync(out, { recursive: true });
const f = path.join(out, '.ribbon.html');
writeFileSync(f, `<!doctype html><html><head><meta charset="utf-8"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Jost:wght@400;600;800&family=Instrument+Serif&family=Covered+By+Your+Grace&display=block"><style>*{margin:0;padding:0;box-sizing:border-box}body{width:2160px}.c{position:relative;width:2160px;height:1440px;overflow:hidden;background:${CREAM}}</style></head><body><div class="c">${body}</div></body></html>`);
const b = await launch(); const pg = await b.newPage(); await pg.setViewport({ width: 2160, height: 1440 });
await pg.goto(fileUrl(f), { waitUntil: 'networkidle0' }); await pg.evaluate(() => document.fonts.ready);
await pg.screenshot({ path: path.join(out, 'ribbon-sample.png') }); await b.close(); console.log('ok');
