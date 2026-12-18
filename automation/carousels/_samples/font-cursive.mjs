// Round 3 of the carousel font search (Mercedes 2026-12-18): rounds 1-2 hated; "We need 1 font that is cursive".
// One decision at a time: 8 bold, legible Google cursive fonts on the same cover, everything else held still
// (Lilita One headline from her closest round-1 set, Delicious Handrawn note from her handwriting shortlist).
// Usage (from automation/carousels):  node _samples/font-cursive.mjs
// Output: _samples/font-cursive/cursive-N.png and sheet.jpg (numbered).
import path from 'node:path';
import { mkdirSync, writeFileSync } from 'node:fs';
import { fileUrl, launch, HERE } from '../lib/common.mjs';

const NAVY = '#1b335a', DENIM = '#3f93f2', PALE = '#d9ebff';
const OUT = path.join(HERE, '_samples', 'font-cursive');
mkdirSync(OUT, { recursive: true });
// [family, weight, google spec, size so all read at a similar visual size]
const CURSIVE = [
  ['Pacifico', 400, 'Pacifico', 200],
  ['Yellowtail', 400, 'Yellowtail', 250],
  ['Kaushan Script', 400, 'Kaushan+Script', 215],
  ['Dancing Script', 700, 'Dancing+Script:wght@700', 250],
  ['Grand Hotel', 400, 'Grand+Hotel', 255],
  ['Damion', 400, 'Damion', 240],
  ['Leckerli One', 400, 'Leckerli+One', 200],
  ['Satisfy', 400, 'Satisfy', 245],
];
const arrow = `<svg style="flex:none;rotate:-10deg" width="150" height="90" viewBox="0 0 100 60"><path d="M4 44 C 30 54, 62 46, 88 18" fill="none" stroke="${DENIM}" stroke-width="5" stroke-linecap="round"/><path d="M70 16 L90 15 L86 34" fill="none" stroke="${DENIM}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const slide = ([fam, w, , size]) => `<div class="s"><div class="col">
  <div class="t" style="font-family:'Lilita One';font-size:118px;line-height:1.02">What you actually get with my</div>
  <div><div class="t fit" style="display:inline-block;font-family:'${fam}',cursive;font-weight:${w};font-size:${size}px;line-height:1.05;color:${DENIM};white-space:nowrap;rotate:-4deg;transform-origin:left center;margin:10px 0 0 6px;-webkit-text-stroke:16px #fff;paint-order:stroke fill">ManyChat<br>&nbsp;&nbsp;alternative</div></div>
  <div><div class="t" style="display:inline-block;background:${NAVY};color:#fff;border-radius:40px;padding:26px 48px 32px;font-family:'Lilita One';font-size:96px;line-height:1;rotate:-2deg">$6 a month</div></div>
  <div class="t hand" style="display:flex;align-items:center;gap:22px;font-family:'Delicious Handrawn';font-size:76px;color:${DENIM}"><span style="white-space:nowrap">all in one download</span>${arrow}</div>
</div></div>`;
const css = `*{margin:0;padding:0;box-sizing:border-box}.s{position:relative;width:1080px;height:1440px;overflow:hidden;background:${PALE};color:${NAVY}}
.col{position:absolute;inset:110px 80px 90px;display:flex;flex-direction:column;gap:54px}`;
const fams = ['Lilita+One', 'Delicious+Handrawn', ...CURSIVE.map((c) => c[2])];
const tmp = path.join(OUT, '.render.html');
writeFileSync(tmp, `<!doctype html><meta charset="utf8"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?${fams.map((f) => 'family=' + f).join('&')}&display=block"><style>${css}</style>${CURSIVE.map(slide).join('')}`);

const br = await launch(); const p = await br.newPage();
await p.setViewport({ width: 1080, height: 1440 });
await p.goto(fileUrl(tmp), { waitUntil: 'networkidle0', timeout: 120000 }); await p.evaluate(() => document.fonts.ready);
// shrink any cursive line wider than the slide, then check fonts loaded, nothing overlaps, nothing runs off
await p.evaluate(() => document.querySelectorAll('.fit').forEach((e) => { let fs = parseFloat(e.style.fontSize); while (e.getBoundingClientRect().width > 920 && fs > 80) e.style.fontSize = (fs -= 4) + 'px'; }));
console.log(JSON.stringify(await p.evaluate((list) => {
  const loaded = new Set([...document.fonts].filter((f) => f.status === 'loaded').map((f) => f.family.replace(/"/g, '')));
  const problems = list.filter((c) => !loaded.has(c[0])).map((c) => `not loaded: ${c[0]}`);
  document.querySelectorAll('.s').forEach((sl, k) => {
    const R = sl.getBoundingClientRect(), ts = [...sl.querySelectorAll('.t')].map((e) => [e, e.getBoundingClientRect()]);
    ts.forEach(([e, r], i) => {
      if (r.right > R.right - 30 || r.bottom > R.bottom - 30 || r.left < R.left + 30) problems.push(`${k + 1}: off-slide ${e.textContent.slice(0, 20)}`);
      ts.slice(i + 1).forEach(([o, q]) => { if (r.left < q.right && q.left < r.right && r.top < q.bottom - 6 && q.top < r.bottom - 6) problems.push(`${k + 1}: overlap "${e.textContent.slice(0, 15)}" / "${o.textContent.slice(0, 15)}"`); });
    });
  });
  return problems;
}, CURSIVE)));
const els = await p.$$('.s');
for (let i = 0; i < els.length; i++) await els[i].screenshot({ path: path.join(OUT, `cursive-${i + 1}.png`) });
const sheet = path.join(OUT, '.sheet.html');
writeFileSync(sheet, `<!doctype html><meta charset="utf8"><style>*{margin:0;box-sizing:border-box}body{background:#eef3f9;font-family:Arial,sans-serif;color:${NAVY}}
.g{display:grid;grid-template-columns:repeat(4,1fr);gap:24px;padding:30px}.c{background:#fff;border-radius:20px;padding:18px}.c img{display:block;width:100%;border-radius:10px}
.l{display:flex;align-items:center;gap:14px;margin-bottom:14px;font:700 32px Arial}.n{width:58px;height:58px;border-radius:50%;background:${NAVY};color:#fff;display:flex;align-items:center;justify-content:center}</style>
<div class="g">${CURSIVE.map((c, i) => `<div class="c"><div class="l"><span class="n">${i + 1}</span>${c[0]}</div><img src="${fileUrl(path.join(OUT, `cursive-${i + 1}.png`))}"></div>`).join('')}</div>`);
await p.setViewport({ width: 2000, height: 800 }); await p.goto(fileUrl(sheet), { waitUntil: 'load' });
await p.screenshot({ path: path.join(OUT, 'sheet.jpg'), fullPage: true, type: 'jpeg', quality: 88 });
await br.close();
console.log(OUT);
