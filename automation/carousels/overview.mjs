// Writes <exports>/<id>/overview.png: every slide of a built post side by side, for quick review.
// Video slides (slide-NN.mp4) are included as a still from 2 s in, marked VIDEO, so they can't be missed.
// Usage: node overview.mjs <post-id> [...more ids]
import path from 'node:path';
import { writeFileSync, readdirSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { cfg, fileUrl, launch, HERE as HERE_ } from './lib/common.mjs';

const ids = process.argv.slice(2);
const browser = await launch();
const pg = await browser.newPage();
for (const id of ids) {
  const dir = path.join(cfg('media').exportsDir, id);
  const pngs = readdirSync(dir).filter((f) => /^slide-\d+\.(png|mp4)$/.test(f)).sort();
  const ff = () => execFileSync(path.join(HERE_, '.venv/Scripts/python.exe'), ['-c', 'import imageio_ffmpeg;print(imageio_ffmpeg.get_ffmpeg_exe())']).toString().trim();
  const tile = (p) => {
    if (p.endsWith('.png')) return `<img src="${p}" style="width:270px;height:360px">`;
    const still = `.${p.replace('.mp4', '')}-still.png`;
    if (!existsSync(path.join(dir, still))) execFileSync(ff(), ['-v', 'error', '-y', '-ss', '2', '-i', path.join(dir, p), '-frames:v', '1', path.join(dir, still)]);
    return `<div style="position:relative;width:270px;height:360px"><img src="${still}" style="width:270px;height:360px"><div style="position:absolute;right:8px;top:8px;background:#e11;color:#fff;font:700 16px sans-serif;padding:3px 8px;border-radius:4px">VIDEO</div></div>`;
  };
  const f = path.join(dir, '.overview.html');
  writeFileSync(f, `<body style="margin:0;background:#ddd;display:flex;gap:12px;padding:12px;width:max-content">${pngs.map(tile).join('')}</body>`);
  await pg.setViewport({ width: 12 + pngs.length * 282, height: 384 });
  await pg.goto(fileUrl(f), { waitUntil: 'load' });
  await pg.screenshot({ path: path.join(dir, 'overview.png') });
  console.log(path.join(dir, 'overview.png'));
}
await browser.close();
