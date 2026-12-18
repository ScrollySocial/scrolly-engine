// Specimen sheet for every font file in automation/carousels/fonts/ (Mercedes's own downloads, 2026-12-18).
// Each font is shown three ways on her pale blue, so she can say which job it suits: headline, cursive line, side note.
// Usage (from automation/carousels):  node _samples/font-specimen.mjs   → _samples/font-specimen/sheet.jpg
import path from 'node:path';
import { mkdirSync, writeFileSync, readdirSync } from 'node:fs';
import { fileUrl, launch, HERE } from '../lib/common.mjs';

const NAVY = '#1b335a', DENIM = '#3f93f2', PALE = '#d9ebff';
const FONTS = path.join(HERE, 'fonts'), OUT = path.join(HERE, '_samples', 'font-specimen');
mkdirSync(OUT, { recursive: true });
// one entry per family (prefer .otf), display name from the file name
const files = readdirSync(FONTS).filter((f) => /\.(otf|ttf)$/i.test(f)).sort();
const seen = new Set();
const list = files.filter((f) => { const k = f.replace(/\.(otf|ttf)$/i, '').toLowerCase(); if (seen.has(k)) return false; seen.add(k); return true; })
  .map((f, i) => ({ fam: `F${i}`, file: f, name: f.replace(/\.(otf|ttf)$/i, '').replace(/ otf$|-Regular$| Personal Use Only$/i, '') }));
const faces = list.map((x) => `@font-face{font-family:'${x.fam}';src:url('${fileUrl(path.join(FONTS, x.file))}')}`).join('');
const tile = (x, i) => `<div class="c"><div class="l"><span class="n">${i + 1}</span>${x.name}</div>
  <div class="tile" style="font-family:'${x.fam}'">
    <div class="big">What you actually get</div>
    <div class="mid">ManyChat alternative</div>
    <div class="note">need those DMs? stay on ManyChat</div>
    <div class="abc">Aa Bb Gg Rr 123 $6</div>
  </div></div>`;
const html = `<!doctype html><meta charset="utf8"><style>${faces}*{margin:0;padding:0;box-sizing:border-box}body{width:1800px;background:#eef3f9;font-family:Arial,sans-serif;color:${NAVY}}
.top{padding:26px 30px 0;font:700 30px Arial}.top span{display:block;font:400 17px Arial;color:#4a5f7f;margin-top:6px}
.g{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:22px;padding:22px 30px 30px}.c{background:#fff;border-radius:20px;padding:16px}
.l{display:flex;align-items:center;gap:12px;margin-bottom:12px;font:700 24px Arial}.n{flex:none;width:48px;height:48px;border-radius:50%;background:${NAVY};color:#fff;display:flex;align-items:center;justify-content:center;font-size:24px}
.tile{background:${PALE};border-radius:14px;padding:26px 30px;overflow:hidden}.tile>div{white-space:nowrap;line-height:1.25}
.big{font-size:60px;color:${NAVY}}.mid{font-size:56px;color:${DENIM}}.note{font-size:40px;color:${NAVY};margin-top:8px}.abc{font-size:34px;color:#5d7392;margin-top:8px}</style>
<div class="top">Your downloaded fonts<span>Each one as a headline, a blue accent line and a side note. All are personal-use demos: buy the licence before posting.</span></div>
<div class="g">${list.map(tile).join('')}</div>`;
const tmp = path.join(OUT, '.render.html');
writeFileSync(tmp, html);
const br = await launch(); const p = await br.newPage();
await p.setViewport({ width: 1800, height: 900 });
await p.goto(fileUrl(tmp), { waitUntil: 'networkidle0' }); await p.evaluate(() => document.fonts.ready);
// shrink lines that run past their tile; report fonts that failed to load
await p.evaluate(() => document.querySelectorAll('.tile').forEach((t) => t.querySelectorAll('div').forEach((e) => { let fs = parseFloat(getComputedStyle(e).fontSize); while (e.scrollWidth > t.clientWidth - 60 && fs > 16) e.style.fontSize = (fs -= 2) + 'px'; })));
console.log(JSON.stringify(await p.evaluate(() => [...document.fonts].filter((f) => f.status !== 'loaded').map((f) => f.family))));
await p.screenshot({ path: path.join(OUT, 'sheet.jpg'), fullPage: true, type: 'jpeg', quality: 88 });
await br.close();
console.log(list.map((x, i) => `${i + 1} ${x.name}`).join(' | '));
