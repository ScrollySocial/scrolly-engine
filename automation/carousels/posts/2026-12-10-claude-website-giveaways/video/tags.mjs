// Renders the overlay PNGs for the walkthrough video (transparent): corner tags 1-10 and the DESIGN card.
// Usage (from automation/carousels): node posts/2026-12-10-claude-website-giveaways/video/tags.mjs
import path from 'node:path';
import { writeFileSync } from 'node:fs';
import { fileUrl, launch, postDir } from '../../../lib/common.mjs';
const W = path.join(postDir('2026-12-10-claude-website-giveaways'), 'video', 'work');
const NAVY = '#0a1930', SKY = '#4da3ff';
const T = { 1: 'Eyebrow text', 2: 'Decorative lines', 3: 'One word set apart', 4: 'Two buttons in the hero', 5: 'Em dashes', 6: 'An arrow on every button', 7: 'A box around everything', 8: 'Over-explaining', 9: 'Sections taller than your screen', 10: 'Checkmark promises' };
const fonts = 'https://fonts.googleapis.com/css2?family=Jost:wght@400;600;700&family=Anton&display=block';
const page = (body) => `<!doctype html><html><head><meta charset="utf-8"><link rel="stylesheet" href="${fonts}"><style>*{margin:0;padding:0;box-sizing:border-box}body{background:transparent;font-family:Jost,sans-serif;display:inline-block}</style></head><body>${body}</body></html>`;
const items = Object.entries(T).map(([n, t]) => [`tag-${n}`, `<div id="x" style="display:inline-flex;align-items:baseline;gap:16px;background:${NAVY};border-radius:16px;padding:12px 26px 14px 22px;margin:4px">
  <span style="font-family:Anton;font-size:56px;line-height:1;color:${SKY}">${n}</span><span style="font-family:Anton;font-size:48px;line-height:1;color:#fff;text-transform:uppercase">${t}</span></div>`]);
items.push(['cta', `<div id="x" style="width:900px;background:#d9ebff;border-radius:28px;padding:44px 52px;margin:4px;box-shadow:0 14px 50px rgba(0,0,0,.3)">
  <div style="font-family:Anton;font-size:120px;line-height:1;color:${NAVY};text-transform:uppercase">Comment <span style="color:#1a6fe0">DESIGN</span></div>
  <div style="font-weight:600;font-size:44px;color:${NAVY};margin-top:18px">and I'll send you my<br>rules file for Claude</div></div>`]);
const b = await launch(), p = await b.newPage(); await p.setViewport({ width: 1080, height: 600 });
for (const [name, html] of items) {
  const f = path.join(W, 'tmp.html'); writeFileSync(f, page(html));
  await p.goto(fileUrl(f), { waitUntil: 'networkidle0' }); await p.evaluate(() => document.fonts.ready);
  const el = await p.$('#x'); await el.screenshot({ path: path.join(W, `${name}.png`), omitBackground: true });
}
await b.close(); console.log('overlays done');
