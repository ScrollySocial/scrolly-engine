// Round 4 of the carousel font search (Mercedes 2026-12-18). Rounds 1-3 hated ("none of these are fun").
// She sent a reference: a "cute & playful Canva font combinations" sheet (10 two-word lockups: a script word stacked
// tight against a heavy or contrasting word). Canva fonts can't be loaded here, so each lockup is the closest free
// Google Fonts match, in her navy / denim / powder blues, laid out like her reference.
// Usage (from automation/carousels):  node _samples/font-lockups.mjs
// Output: _samples/font-lockups/sheet.png (numbered).
import path from 'node:path';
import { mkdirSync, writeFileSync } from 'node:fs';
import { fileUrl, launch, HERE } from '../lib/common.mjs';

const NAVY = '#1b335a', DENIM = '#3f93f2', POWDER = '#7fb8f5';
const OUT = path.join(HERE, '_samples', process.env.SET === 'awesome' ? 'font-lockups-awesome' : 'font-lockups');
mkdirSync(OUT, { recursive: true });

// each line: [text, family, weight, size, color, extra css]; [name in her reference, google families, lines]
const L = [
  ['Whimsy crush', 'Josefin+Sans:wght@300|Norican', [['MANYCHAT', 'Josefin Sans', 300, 74, DENIM, 'letter-spacing:.08em'], ['alternative', 'Norican', 400, 92, NAVY, 'margin-top:-14px']]],
  ['Cherry & Lemons', 'Cookie|Comfortaa:wght@600', [['Replace', 'Cookie', 400, 120, DENIM], ['MANYCHAT', 'Comfortaa', 600, 82, NAVY, 'margin-top:-26px;letter-spacing:.02em']]],
  ['Rainbow sugar', 'Poppins:wght@900|Pangolin', [['manychat', 'Poppins', 900, 104, NAVY, 'letter-spacing:-.03em'], ['alternative', 'Pangolin', 400, 80, DENIM, 'margin-top:-26px;rotate:-3deg']]],
  ['Awesome adventures', 'Poiret+One|Allura', [['MANYCHAT', 'Poiret One', 400, 98, DENIM, 'letter-spacing:.02em'], ['Alternative', 'Allura', 400, 100, NAVY, 'margin-top:-38px']]],
  ['Glitter sparkle', 'Great+Vibes|Archivo+Black', [['Replace', 'Great Vibes', 400, 118, DENIM], ['MANYCHAT', 'Archivo Black', 400, 90, NAVY, 'margin-top:-34px;letter-spacing:.01em']]],
  ['Ginger blossom', 'Bungee|Quicksand:wght@500', [['MANYCHAT', 'Bungee', 400, 100, NAVY], ['alternative', 'Quicksand', 500, 64, DENIM, 'margin-top:-6px']]],
  ['Blossom loveglow', 'Quicksand:wght@500|Fraunces:opsz,wght,SOFT@144,900,100', [['replace', 'Quicksand', 500, 58, DENIM], ['manychat', 'Fraunces', 900, 118, NAVY, "margin-top:-18px;font-variation-settings:'SOFT' 100,'opsz' 144;letter-spacing:-.02em"]]],
  ['Joyful voyage', 'Parisienne|Abril+Fatface', [['replace', 'Parisienne', 400, 116, DENIM], ['manychat', 'Abril Fatface', 400, 116, NAVY, 'margin-top:-46px']]],
  ['Coffee break', 'Allison|Playfair+Display:wght@400', [['Replace', 'Allison', 400, 170, DENIM], ['MANYCHAT', 'Playfair Display', 400, 92, NAVY, 'margin-top:-48px;letter-spacing:.02em']]],
  ['Vintage strawberry', 'Young+Serif|Sacramento', [['manychat', 'Young Serif', 400, 108, NAVY, 'letter-spacing:-.01em'], ['alternative', 'Sacramento', 400, 86, DENIM, 'margin-top:-28px']]],
];
// SET=awesome: she liked #4 (Awesome adventures) most but found the caps too thin (2026-12-18). Same Allura script, bolder caps.
const AW = (name, g, fam, w, size = 98, ls = '.03em') => [name, g + '|Allura', [['MANYCHAT', fam, w, size, DENIM, `letter-spacing:${ls}`], ['Alternative', 'Allura', 400, 104, NAVY, 'margin-top:-22px']]];
const AWESOME = [
  AW('as sent (thin)', 'Poiret+One', 'Poiret One', 400),
  AW('Josefin Sans semibold', 'Josefin+Sans:wght@600', 'Josefin Sans', 600),
  AW('Josefin Sans bold', 'Josefin+Sans:wght@700', 'Josefin Sans', 700),
  AW('Raleway bold', 'Raleway:wght@700', 'Raleway', 700),
  AW('Montserrat semibold', 'Montserrat:wght@600', 'Montserrat', 600),
  AW('Quicksand bold', 'Quicksand:wght@700', 'Quicksand', 700),
  AW('Comfortaa bold', 'Comfortaa:wght@700', 'Comfortaa', 700),
  AW('Cinzel bold', 'Cinzel:wght@700', 'Cinzel', 700),
  AW('Marcellus', 'Marcellus', 'Marcellus', 400),
  AW('Limelight', 'Limelight', 'Limelight', 400),
];
const SET = process.env.SET === 'awesome' ? AWESOME : L;
const fams = [...new Set(SET.flatMap(([, g]) => g.split('|')))];
const line = ([t, fam, w, size, color, extra = '']) => `<div class="ln" style="font-family:'${fam}';font-weight:${w};font-size:${size}px;color:${color};${extra}">${t}</div>`;
const html = `<!doctype html><meta charset="utf8"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?${fams.map((f) => 'family=' + f).join('&')}&display=block">
<style>*{margin:0;padding:0;box-sizing:border-box}body{width:1200px;background:#fff;color:${NAVY};font-family:Arial,sans-serif}
.top{background:#d9ebff;text-align:center;padding:34px 0 30px;font:700 34px Arial;letter-spacing:.12em;color:${NAVY}}
.g{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:18px 30px;padding:40px 40px 50px}
.c{position:relative;height:300px;display:flex;flex-direction:column;align-items:center;justify-content:center;border-radius:20px;background:#f6f9fd}
.ln{line-height:1.15;white-space:nowrap;width:max-content}.n{position:absolute;left:16px;top:16px;width:52px;height:52px;border-radius:50%;background:${NAVY};color:#fff;display:flex;align-items:center;justify-content:center;font:700 28px Arial}
.nm{position:absolute;right:18px;bottom:12px;font:15px Arial;color:#6b7f9c}</style>
<div class="top">${process.env.SET === 'awesome' ? '#4 WITH BOLDER CAPS' : '10 PLAYFUL PAIRS · FREE GOOGLE FONTS'}</div>
<div class="g">${SET.map(([name, g, lines], i) => `<div class="c"><span class="n">${i + 1}</span>${lines.map(line).join('')}<span class="nm">${process.env.SET === 'awesome' ? name : lines.map((l) => l[1]).join(' + ')}</span></div>`).join('')}</div>`;
const tmp = path.join(OUT, '.render.html');
writeFileSync(tmp, html);
const br = await launch(); const p = await br.newPage();
await p.setViewport({ width: 1200, height: 800, deviceScaleFactor: 1.5 });
await p.goto(fileUrl(tmp), { waitUntil: 'networkidle0', timeout: 120000 }); await p.evaluate(() => document.fonts.ready);
// shrink any word wider than its tile
await p.evaluate(() => document.querySelectorAll('.c').forEach((c) => c.querySelectorAll('.ln').forEach((e) => { let fs = parseFloat(e.style.fontSize); while (e.getBoundingClientRect().width > c.getBoundingClientRect().width - 90 && fs > 30) e.style.fontSize = (fs -= 2) + 'px'; })));
console.log(JSON.stringify(await p.evaluate((L) => {
  const loaded = new Set([...document.fonts].filter((f) => f.status === 'loaded').map((f) => f.family.replace(/"/g, '')));
  const missing = [...new Set(L.flatMap(([, , ls]) => ls.map((l) => l[1])))].filter((f) => !loaded.has(f));
  const wide = [...document.querySelectorAll('.c')].flatMap((c, i) => [...c.querySelectorAll('.ln')].filter((e) => e.getBoundingClientRect().width > c.getBoundingClientRect().width - 60).map((e) => `${i + 1}: ${e.textContent}`));
  return { missing, wide };
}, SET)));
await p.screenshot({ path: path.join(OUT, 'sheet.png'), fullPage: true });
await br.close();
console.log(OUT);
