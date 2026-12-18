// Mercedes's own font picks (2026-12-18, after 4 rounds): bold = Modak, Sniglet ExtraBold or Awesome Lathusca;
// cursive = Rumba; paragraph = Quicksand; handwriting still open (her shortlist: Gaegu, Delicious Handrawn,
// Covered By Your Grace). Grid: one row per bold font, one column per handwriting font, all on the same slide.
// Awesome Lathusca and Rumba aren't Google Fonts: drop their licensed .otf/.ttf/.woff2 files into
// automation/carousels/fonts/ (file name containing "lathusca" / "rumba") and they load automatically.
// Until the Rumba file is there, Allura stands in and the tile says so.
// Usage (from automation/carousels):  node _samples/font-picks.mjs   → _samples/font-picks/sheet.jpg
import path from 'node:path';
import { mkdirSync, writeFileSync, existsSync, readdirSync } from 'node:fs';
import { fileUrl, launch, HERE } from '../lib/common.mjs';

const NAVY = '#1b335a', DENIM = '#3f93f2', PALE = '#d9ebff';
const OUT = path.join(HERE, '_samples', process.env.MODE === 'cursive' ? 'font-picks-cursive' : process.env.MODE === 'retro' ? 'font-picks-retro' : process.env.MODE === 'seventies' ? 'font-picks-seventies' : 'font-picks');
const FONTS = path.join(HERE, 'fonts');
mkdirSync(OUT, { recursive: true });
const local = (needle) => existsSync(FONTS) && readdirSync(FONTS).find((f) => f.toLowerCase().includes(needle) && /\.(otf|ttf|woff2?)$/i.test(f));
const LATHUSCA = local('lathusca'), RUMBA = local('rumba');
// every font file in fonts/ is also available by its file name (e.g. 'Magic Seventies', 'Chocolate otf')
const LOCAL = existsSync(FONTS) ? readdirSync(FONTS).filter((f) => /\.(otf|ttf)$/i.test(f)).map((f) => [f.replace(/\.(otf|ttf)$/i, ''), f]) : [];
const face = (fam, file) => file ? `@font-face{font-family:'${fam}';src:url('${fileUrl(path.join(FONTS, file))}')}` : '';

const BOLD = [['Modak', 400, 104], ['Sniglet', 800, 104], ...(LATHUSCA ? [['Awesome Lathusca', 400, 110]] : [])];
const CURSIVE = RUMBA ? ['Rumba', 'Rumba'] : ['Allura', 'Allura (stand-in for Rumba)'];
// handwriting spacing (2026-12-18 "those handwritten fonts do NOT look right"): Delicious Handrawn's word space is
// so narrow "need those" read as one word, and Gaegu's letters sat far apart; each font gets its own spacing fix.
const HAND = [['Gaegu', 700, 76, 'letter-spacing:-.03em;word-spacing:.05em'], ['Delicious Handrawn', 400, 80, 'word-spacing:.32em;letter-spacing:.01em'], ['Covered By Your Grace', 400, 76, 'word-spacing:.12em']];
// MODE=retro: she loves Magic Seventies (HansCo Studio, paid on Etsy): free Google fonts with the same 70s swash-serif feel.
const RETRO = [['Grandiflora One', 400, 112], ['Fraunces', 800, 112, "font-variation-settings:'SOFT' 100,'WONK' 1,'opsz' 144"], ['Shrikhand', 400, 100], ['Cherry Swash', 700, 108], ['Yeseva One', 400, 108], ['Gloock', 400, 112]];

const slide = ([bf, bw, bs, bx = ''], [hf, hw, hs, hx = ''], cur = CURSIVE[0]) => `<div class="s"><div class="col">
  <div class="t" style="font-family:'${bf}';font-weight:${bw};font-size:${bs}px;line-height:1.05;${bx}">What you actually get with my</div>
  <div class="t" style="font-family:'${cur}';font-size:150px;line-height:1;color:${DENIM};margin-top:-30px">ManyChat alternative</div>
  <div class="t" style="font-family:Quicksand;font-weight:600;font-size:48px;line-height:1.34">One download. Claude follows the steps and builds a comment-to-DM bot that’s yours, for $6 a month.</div>
  <div style="margin-top:auto;background:#fff;border-radius:34px;padding:40px 50px;box-shadow:0 18px 40px rgba(27,51,90,.12)">
    <div class="t hand" style="font-family:'${hf}';font-weight:${hw};font-size:${hs}px;line-height:1.15;${hx}">need those DMs?<br>stay on ManyChat</div></div>
</div></div>`;
// MODE=cursive: no Rumba file yet (2026-12-18), so pick a free stand-in: Lathusca headline, Delicious Handrawn note, 6 scripts.
const MODE = process.env.MODE || 'grid';
const SCRIPTS = ['Allura', 'Great Vibes', 'Parisienne', 'Alex Brush', 'Dancing Script', 'Sacramento'];
// MODE=seventies: she found Magic Seventies (2026-12-18). Its headline with the cursive fonts from her downloads.
const SEVENTIES = ['Magic Seventies', 400, 118];
const SEV_CURSIVE = [['Chocolate otf', 'Chocolate'], ['bromello-Regular', 'bromello'], ['Baby Aletha', 'Baby Aletha'], ['Christmas', 'Christmas'], ['Allura', 'Allura (free)'], ['Dancing Script', 'Dancing Script (free)']];
const TILES = MODE === 'seventies'
  ? SEV_CURSIVE.map(([c, label]) => [SEVENTIES, HAND[2], c, `Magic Seventies + ${label}`])
  : MODE === 'retro'
  ? RETRO.map((b) => [b, HAND[2], 'Allura', b[0]])
  : MODE === 'cursive'
  ? SCRIPTS.map((c) => [BOLD.at(-1), HAND[1], c, `${c}`])
  : BOLD.flatMap((b) => HAND.map((h) => [b, h, CURSIVE[0], `${b[0]}${b[1] === 800 ? ' ExtraBold' : ''} + ${h[0]}`]));
const google = ['Grandiflora+One', 'Fraunces:opsz,wght,SOFT,WONK@9..144,800,100,1', 'Shrikhand', 'Cherry+Swash:wght@700', 'Yeseva+One', 'Gloock', 'Modak', 'Sniglet:wght@800', 'Allura', 'Great+Vibes', 'Parisienne', 'Alex+Brush', 'Dancing+Script:wght@600', 'Sacramento', 'Quicksand:wght@500;600', 'Gaegu:wght@700', 'Delicious+Handrawn', 'Covered+By+Your+Grace'];
const tmp = path.join(OUT, '.render.html');
writeFileSync(tmp, `<!doctype html><meta charset="utf8"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?${google.map((f) => 'family=' + f).join('&')}&display=block">
<style>${LOCAL.map(([fam, file]) => face(fam, file)).join('')}${face('Awesome Lathusca', LATHUSCA)}${face('Rumba', RUMBA)}*{margin:0;padding:0;box-sizing:border-box}
.s{position:relative;width:1080px;height:1440px;overflow:hidden;background:${PALE};color:${NAVY}}.col{position:absolute;inset:100px 80px 90px;display:flex;flex-direction:column;gap:50px}
.t{width:fit-content;max-width:100%}</style>${TILES.map(([b, h, c]) => slide(b, h, c)).join('')}`);

const br = await launch(); const p = await br.newPage();
await p.setViewport({ width: 1080, height: 1440 });
await p.goto(fileUrl(tmp), { waitUntil: 'networkidle0', timeout: 120000 }); await p.evaluate(() => document.fonts.ready);
// shrink the cursive line if it's wider than the slide; then check fonts loaded, no overlaps, nothing off-slide
await p.evaluate(() => document.querySelectorAll('.s').forEach((s) => { const e = s.querySelectorAll('.t')[1]; let fs = 150; e.style.whiteSpace = 'nowrap'; while (e.scrollWidth > 920 && fs > 70) e.style.fontSize = (fs -= 4) + 'px'; }));
console.log(JSON.stringify(await p.evaluate(() => {
  const loaded = new Set([...document.fonts].filter((f) => f.status === 'loaded').map((f) => f.family.replace(/"/g, '')));
  const problems = [];
  document.querySelectorAll('.s').forEach((sl, k) => {
    const R = sl.getBoundingClientRect(), ts = [...sl.querySelectorAll('.t')].map((e) => [e, e.getBoundingClientRect()]);
    ts.forEach(([e, r], i) => {
      if (!loaded.has(getComputedStyle(e).fontFamily.split(',')[0].replace(/"/g, '').trim())) problems.push(`${k + 1}: font not loaded ${getComputedStyle(e).fontFamily}`);
      if (r.right > R.right - 30 || r.bottom > R.bottom - 30) problems.push(`${k + 1}: off-slide ${e.textContent.slice(0, 20)}`);
      ts.slice(i + 1).forEach(([o, q]) => { if (r.left < q.right && q.left < r.right && r.top < q.bottom - 8 && q.top < r.bottom - 8) problems.push(`${k + 1}: overlap "${e.textContent.slice(0, 15)}" / "${o.textContent.slice(0, 15)}"`); });
    });
  });
  return problems;
})));
const els = await p.$$('.s');
for (let i = 0; i < els.length; i++) await els[i].screenshot({ path: path.join(OUT, `pick-${i + 1}.png`) });
const sheet = path.join(OUT, '.sheet.html');
let n = 0;
writeFileSync(sheet, `<!doctype html><meta charset="utf8"><style>*{margin:0;box-sizing:border-box}body{background:#eef3f9;font-family:Arial,sans-serif;color:${NAVY}}
.top{padding:26px 30px 0;font:16px Arial;color:#4a5f7f}.top b{font-size:30px;color:${NAVY};display:block;margin-bottom:6px}
.g{display:grid;grid-template-columns:repeat(3,1fr);gap:22px;padding:24px 30px 30px}.c{background:#fff;border-radius:20px;padding:16px}.c img{display:block;width:100%;border-radius:10px}
.l{display:flex;align-items:center;gap:12px;margin-bottom:12px;font:700 24px Arial}.n{flex:none;width:50px;height:50px;border-radius:50%;background:${NAVY};color:#fff;display:flex;align-items:center;justify-content:center;font-size:26px}</style>
<div class="top">${MODE === 'seventies' ? `<b>Magic Seventies headline + cursive options</b>Paragraph: Quicksand · Notes: Covered By Your Grace (handwriting still open)` : MODE === 'retro' ? `<b>Free fonts with the Magic Seventies feel</b>Cursive: Allura · Paragraph: Quicksand · Notes: Covered By Your Grace` : MODE === 'cursive' ? `<b>Free stand-ins for Rumba</b>Headline: ${BOLD.at(-1)[0]} · Paragraph: Quicksand · Notes: Delicious Handrawn` : `<b>Your picks: bold × handwriting</b>Paragraph: Quicksand · Cursive: ${CURSIVE[1]}${LATHUSCA ? '' : ' · Awesome Lathusca: waiting for the font file'}`}</div>
<div class="g">${TILES.map(([, , , label]) => { n++; return `<div class="c"><div class="l"><span class="n">${n}</span>${label}</div><img src="${fileUrl(path.join(OUT, `pick-${n}.png`))}"></div>`; }).join('')}</div>`);
await p.setViewport({ width: 1800, height: 800 }); await p.goto(fileUrl(sheet), { waitUntil: 'load' });
await p.screenshot({ path: path.join(OUT, 'sheet.jpg'), fullPage: true, type: 'jpeg', quality: 88 });
await br.close();
console.log(OUT);
