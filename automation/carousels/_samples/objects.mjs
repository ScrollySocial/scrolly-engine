// Sample 2 (2026-12-08): slides 2-3 of the Chat Manager post on one calm paper ground, cut-out public-domain objects
// that match the words (receipt, coins, dollar, piggy bank, toolbox). Objects cross the seam, words never do.
import path from 'node:path';
import { writeFileSync, mkdirSync } from 'node:fs';
import { fileUrl, launch, cfg } from '../lib/common.mjs';

const media = cfg('media'); const P = media.photosDir; const O = path.join(path.dirname(P), 'stock/objects/cut');
const o = (f) => fileUrl(path.join(O, f));
const NAVY = '#0a1930', SKY = '#4da3ff';
const zig = (n = 28, d = 2.2) => { const t = [], b = []; for (let i = 0; i <= n; i++) { const x = (i / n * 100).toFixed(2); t.push(`${x}% ${i % 2 ? d : 0}%`); b.unshift(`${x}% ${100 - (i % 2 ? d : 0)}%`); } return `polygon(${t.join(',')},${b.join(',')})`; };
const img = (f, x, y, w, rot = 0, z = 1) => `<img src="${o(f)}" style="position:absolute;left:${x}px;top:${y}px;width:${w}px;rotate:${rot}deg;z-index:${z};filter:drop-shadow(0 14px 18px rgba(10,25,48,.28))">`;

const body = `
<p style="position:absolute;left:80px;top:90px;width:920px;font:400 66px/1.08 'Instrument Serif',serif;color:${NAVY}">If there's one thing I've learned from starting a small business, it's that everyone wants a little piece of your profit.</p>
<div style="position:absolute;left:520px;top:470px;width:470px;rotate:3.5deg;z-index:3;filter:drop-shadow(0 16px 20px rgba(10,25,48,.25))">
  <div style="background:#fbf9f3;clip-path:${zig()};padding:60px 44px 70px;font:400 42px/1.3 'Courier Prime',monospace;color:#2a2f3a">
    <p>$15 here.</p><p style="margin-top:14px">$30 there.</p><p style="margin-top:14px">Another monthly subscription.</p>
    <p style="border-top:4px dashed #2a2f3a;margin-top:30px;padding-top:26px">It adds up</p>
    <p style="font:700 74px/1 'Courier Prime',monospace;color:${NAVY}">QUICKLY.</p>
  </div>
</div>
${img('piggy.png', 110, 660, 330, -6, 2)}
${img('dollar.png', 860, 1120, 460, -9, 2)}
${img('coin.png', 380, 1080, 170, 12, 4)}
${img('coin.png', 200, 1230, 140, -20, 2)}
${img('coin.png', 640, 1250, 120, 40, 3)}
${img('coin.png', 1330, 1210, 130, -10, 3)}
${img('coin.png', 1030, 930, 110, 25, 3)}

<p style="position:absolute;left:1160px;top:100px;width:900px;font:800 112px/.95 Jost,sans-serif;text-transform:uppercase;color:${NAVY}">My stubborn streak?</p>
<p style="position:absolute;left:1160px;top:345px;width:880px;font:400 64px/1.08 'Instrument Serif',serif;color:${NAVY}">Thinking I can figure out how to do everything myself.</p>
<p style="position:absolute;left:1170px;top:560px;width:560px;font:400 66px/1.05 'Covered By Your Grace',cursive;color:${SKY};rotate:-2deg">Fortunately for you, sometimes I actually can.</p>
${img('calculator.png', 1230, 930, 560, -8, 2)}
<img src="${fileUrl(path.join(P, 'cutouts/couch-lookup-smile-01-top.png'))}" style="position:absolute;left:1720px;top:740px;width:520px;z-index:1;filter:drop-shadow(0 20px 30px rgba(10,25,48,.3))">
`;
const out = path.join(media.exportsDir, '_style-samples'); mkdirSync(out, { recursive: true });
const f = path.join(out, '.objects.html');
writeFileSync(f, `<!doctype html><html><head><meta charset="utf-8"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Jost:wght@400;600;800&family=Instrument+Serif&family=Covered+By+Your+Grace&family=Courier+Prime:wght@400;700&display=block"><style>*{margin:0;padding:0;box-sizing:border-box}.c{position:relative;width:2160px;height:1440px;overflow:hidden;background:${process.env.BG||'#fbf9f4'}}</style></head><body><div class="c">${body}</div></body></html>`);
const b = await launch(); const pg = await b.newPage(); await pg.setViewport({ width: 2160, height: 1440 });
await pg.goto(fileUrl(f), { waitUntil: 'networkidle0' }); await pg.evaluate(() => document.fonts.ready);
await pg.screenshot({ path: path.join(out, (process.env.OUT||'objects-sample.png')) }); await b.close(); console.log('ok');
