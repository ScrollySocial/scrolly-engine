// Hook cards for the shorts (transparent PNGs in work/hook-<id>.png). Usage (from automation/carousels):
// node posts/2026-12-10-claude-website-giveaways/video/hooks.mjs
import path from 'node:path';
import { readFileSync, writeFileSync } from 'node:fs';
import { fileUrl, launch, postDir } from '../../../lib/common.mjs';
const V = path.join(postDir('2026-12-10-claude-website-giveaways'), 'video'), W = path.join(V, 'work');
const { shorts } = JSON.parse(readFileSync(path.join(V, 'shorts.json'), 'utf8'));
const NAVY = '#0a1930', SKY = '#4da3ff';
const fonts = 'https://fonts.googleapis.com/css2?family=Jost:wght@400;600;700&family=Anton&display=block';
const b = await launch(), p = await b.newPage(); await p.setViewport({ width: 1080, height: 800 });
for (const s of shorts) {
  const html = `<div id="x" style="width:940px;background:#fff;border-radius:28px;padding:40px 48px;margin:4px;box-shadow:0 14px 50px rgba(0,0,0,.3)">
    <div style="font-family:Anton;font-size:104px;line-height:1;color:${NAVY};text-transform:uppercase">Did Claude build this website?</div>
    <div style="display:flex;align-items:baseline;gap:18px;margin-top:22px"><span style="font-family:Anton;font-size:84px;line-height:1;color:${SKY}">#${s.n}</span>
    <span style="font-family:Anton;font-size:64px;line-height:1;color:${NAVY};text-transform:uppercase">${s.name}</span></div></div>`;
  const f = path.join(W, 'tmp.html');
  writeFileSync(f, `<!doctype html><html><head><meta charset="utf-8"><link rel="stylesheet" href="${fonts}"><style>*{margin:0;padding:0;box-sizing:border-box}body{background:transparent;font-family:Jost,sans-serif;display:inline-block}</style></head><body>${html}</body></html>`);
  await p.goto(fileUrl(f), { waitUntil: 'networkidle0' }); await p.evaluate(() => document.fonts.ready);
  await (await p.$('#x')).screenshot({ path: path.join(W, `hook-${s.id}.png`), omitBackground: true });
}
await b.close(); console.log(shorts.length, 'hooks');
