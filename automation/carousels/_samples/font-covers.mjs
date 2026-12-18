// Carousel covers in the style of the "The Magic Seventies" poster (Mercedes 2026-12-18: "I LOVE how this looks,
// 100% OK to do the font like this esp on the cover"). Big centered stacked Magic Seventies with its swash letters:
// curly capitals, curled word endings and one big loop under a middle letter, like the loop under "Seventies".
// Set: Magic Seventies (headline) + Chocolate (cursive) + Quicksand (text) + Covered By Your Grace in capitals (notes).
// Glyph code points read from fonts/Magic Seventies.ttf with fontTools (private-use alternates, see scratch alts chart).
// Usage (from automation/carousels):  node _samples/font-covers.mjs → _samples/font-covers/cover-N.png + sheet.jpg
import path from 'node:path';
import { mkdirSync, writeFileSync, readdirSync } from 'node:fs';
import { fileUrl, launch, HERE } from '../lib/common.mjs';
import { sw } from '../lib/carousel-fonts.mjs';

const NAVY = '#1b335a', DENIM = '#3f93f2', POWDER = '#a6cffc', PALE = '#d9ebff', WHITE = '#ffffff';
const OUT = path.join(HERE, '_samples', process.env.ROUND ? 'font-covers-' + process.env.ROUND : 'font-covers'), FONTS = path.join(HERE, 'fonts');
const SHOT = (f) => fileUrl(path.join(HERE, 'posts', '2026-12-17-what-you-get-chat-manager', 'shots', f));
mkdirSync(OUT, { recursive: true });


const MS = (t, px, extra = '') => `<div class="fit ms" style="font-size:${px}px;${extra}">${sw(t)}</div>`;
const CH = (t, px, color = DENIM, extra = '') => `<div class="fit" style="font-family:'Chocolate otf';font-size:${px}px;line-height:1.05;color:${color};${extra}">${t}</div>`;
const NOTE = (t, px, color = DENIM, extra = '') => `<div class="fit" style="font-family:'Covered By Your Grace';font-size:${px}px;line-height:1.15;text-transform:uppercase;letter-spacing:.02em;word-spacing:-.02em;color:${color};${extra}">${t}</div>`;
const Q = (t, px, extra = '') => `<div class="para" style="font-family:Quicksand;font-weight:600;font-size:${px}px;line-height:1.35;${extra}">${t}</div>`;
const star = (x, y, s, c, r = 0) => `<svg style="position:absolute;left:${x}px;top:${y}px;rotate:${r}deg" width="${s}" height="${s}" viewBox="0 0 40 40"><path d="M20 3 L24 15 L37 16 L27 24 L30 37 L20 30 L10 37 L13 24 L3 16 L16 15 Z" fill="none" stroke="${c}" stroke-width="2.6" stroke-linejoin="round"/></svg>`;
const stars = (c) => star(44, 44, 42, c, -12) + star(990, 52, 38, c, 10) + star(46, 1356, 36, c, 8) + star(994, 1350, 40, c, -6);
// headline stack sits in the middle of the slide, note pinned to the bottom
const mid = (inner) => `<div style="margin:auto 0;display:flex;flex-direction:column;align-items:center">${inner}</div>`;
const arrow = (c, rot) => `<svg style="rotate:${rot}deg;flex:none" width="120" height="72" viewBox="0 0 100 60"><path d="M4 44 C 30 54, 62 46, 88 18" fill="none" stroke="${c}" stroke-width="5" stroke-linecap="round"/><path d="M70 16 L90 15 L86 34" fill="none" stroke="${c}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const slide = (bg, ink, inner, deco = '') => `<div class="s" style="background:${bg};color:${ink}">${deco}<div class="col">${inner}</div></div>`;

const COVERS = [
  ['Poster, all Magic Seventies', slide(PALE, NAVY, `${mid(`
    ${MS('{W.curl}hat you actuall{y.end}', 96)}${MS('get with m{y.end}', 96)}
    ${MS('{M.curl}any{C.curl}ha{t.end}', 230, 'margin-top:26px')}
    ${MS('{A.tail}l{t.loop}ernativ{e.end}', 205, 'color:' + DENIM + ';padding-bottom:70px')}
    `)}<div style="display:flex;align-items:center;gap:18px">${NOTE('all in one download', 72, NAVY)}${arrow(NAVY, 20)}</div>`, stars(DENIM))],
  ['Poster + Chocolate', slide(PALE, NAVY, `${mid(`
    ${MS('{W.curl}hat you actuall{y.end}', 96)}${MS('get with m{y.end}', 96)}
    ${MS('{M.curl}any{C.curl}ha{t.end}', 240, 'margin-top:30px')}
    ${CH('alternative', 210, DENIM, 'margin-top:-8px')}
    `)}<div>${NOTE('all in one download', 72, NAVY)}</div>`, stars(DENIM))],
  ['Poster + photo', slide(WHITE, NAVY, `${mid(`
    ${MS('{W.curl}hat you ge{t.end}', 120)}${MS('with my', 96)}
    ${MS('{M.curl}any{C.curl}ha{t.end}', 210, 'margin-top:14px')}
    ${CH('alternative', 180, DENIM, 'margin-top:-8px')}
    `)}<div style="display:flex;align-items:center;gap:40px;justify-content:center">
      <img src="${SHOT('watch.jpg')}" style="width:400px;height:420px;object-fit:cover;border-radius:26px;box-shadow:0 20px 40px rgba(27,51,90,.2);rotate:-3deg">
      <div style="display:flex;flex-direction:column;align-items:flex-start">${NOTE('all in one<br>download', 70, NAVY)}${arrow(NAVY, 150)}</div></div>`)],
  ['Navy poster', slide(NAVY, WHITE, `${mid(`
    ${MS('{W.curl}hat you actuall{y.end}', 96)}${MS('get with m{y.end}', 96)}
    ${MS('{M.curl}any{C.curl}ha{t.end}', 230, 'margin-top:26px')}
    ${MS('{A.tail}l{t.loop}ernativ{e.end}', 205, 'color:' + POWDER + ';padding-bottom:70px')}
    `)}<div>${NOTE('all in one download', 72, POWDER)}</div>`, stars(POWDER))],
  ['Second hook, poster', slide(WHITE, NAVY, `${mid(`
    ${Q('Tired of ManyChat’s price going up every time you grow?', 46, 'max-width:820px;margin:0 auto 40px')}
    ${MS('{R.tail}eplac{e.end}', 230)}
    ${MS('{M.curl}any{C.curl}ha{t.end}', 200, 'color:' + DENIM)}
    ${MS('for $6 a mo{n.loop}t{h.end}', 150, 'padding-bottom:70px')}
    `)}<div>${NOTE('swipe, I’ll show you', 68, DENIM)}</div>`, stars(POWDER))],
  ['Last slide, poster', slide(PALE, NAVY, `${mid(`
    ${CH('want the full guide?', 130, DENIM)}
    ${MS('{C.curl}ommen{t.end}', 220, 'margin-top:20px')}
    ${MS('{C.curl}HATTY', 230, 'color:' + DENIM)}
    ${Q('I’ll DM you my guide to replacing ManyChat: what it does, what it costs and the setup traps.', 46, 'max-width:820px;margin:30px auto 0')}
    `)}<div>${NOTE('price goes up January first', 66, NAVY)}</div>`, stars(DENIM))],
];

// ROUND=2 (Mercedes 2026-12-18): 1-3 not loved, 5 had too many curls for a non-title line and mixed two messages,
// and "ManyChat alternative" didn't read as one title: rows too far apart. So: tight lockups where the rows nest like
// the font's poster (.lk lines may touch each other), swashes only on the main title (3-4 letters), cover = what it is,
// slide 2 = the price, in plain letters.
const LK = (t, px, extra = '') => `<div class="fit ms lk" style="font-size:${px}px;line-height:.8;${extra}">${sw(t)}</div>`;
const lockup = (color, alt = 'ms') => `<div style="display:flex;flex-direction:column;align-items:center">
    ${LK('{M.curl}anyCha{t.end}', 250)}
    ${alt === 'ms' ? LK('{A.tail}l{t.loop}ernative', 220, 'color:' + color + ';margin-top:-18px;padding-bottom:40px') : `<div class="fit lk" style="font-family:'Chocolate otf';font-size:220px;line-height:.8;color:${color};margin-top:-46px">alternative</div>`}</div>`;
const COVERS2 = [
  ['Lockup, pale', slide(PALE, NAVY, `${mid(`${MS('What you actually', 104)}${MS('get with my', 104, 'margin-bottom:40px')}${lockup(DENIM)}<div style="margin-top:70px">${NOTE('all in one download', 76, NAVY)}</div>`)}`)],
  ['Lockup, navy', slide(NAVY, WHITE, `${mid(`${MS('What you actually', 104)}${MS('get with my', 104, 'margin-bottom:40px')}${lockup(POWDER)}<div style="margin-top:70px">${NOTE('all in one download', 76, POWDER)}</div>`)}`)],
  ['Lockup, white + Chocolate', slide(WHITE, NAVY, `${mid(`${MS('What you actually', 104)}${MS('get with my', 104, 'margin-bottom:40px')}${lockup(DENIM, 'ch')}<div style="margin-top:70px">${NOTE('all in one download', 76, DENIM)}</div>`)}`)],
  ['Slide 2: price first', slide(WHITE, NAVY, `${mid(`
    ${Q('Tired of ManyChat’s price going up every time you grow?', 48, 'max-width:820px;margin:0 auto 50px')}
    ${MS('Replace it for', 120)}
    ${MS('$6', 420, 'color:' + DENIM + ';line-height:1;margin-top:56px')}
    ${MS('a month', 170, 'line-height:.9;margin-top:-80px')}`)}<div>${NOTE('swipe, I’ll show you', 68, DENIM)}</div>`)],
  ['Slide 2: price lockup', slide(PALE, NAVY, `${mid(`
    ${MS('Replace ManyChat for', 104, 'margin-bottom:10px')}
    ${MS('$6', 420, 'color:' + DENIM + ';line-height:1;margin-top:56px')}
    <div class="fit lk" style="font-family:'Chocolate otf';font-size:180px;line-height:.9;color:${NAVY};margin-top:-50px">a month</div>
    ${Q('instead of paying more every time you grow', 48, 'margin-top:50px;max-width:760px')}`)}<div>${NOTE('swipe, I’ll show you', 68, DENIM)}</div>`)],
];
// ROUND=3 (Mercedes 2026-12-18): slides 4/5/6 approved. Two colours colliding in the nested rows is "visually
// disruptive": both title rows one colour. Try a thick white outline (sticker look). Try Chocolate on "ManyChat"
// with Magic Seventies on "Alternative".
const OL = (w) => `-webkit-text-stroke:${w}px #fff;paint-order:stroke fill;`;
const msRow = (t, px, c, extra = '') => `<div class="fit ms lk" style="font-size:${px}px;line-height:.8;color:${c};${extra}">${sw(t)}</div>`;
const chRow = (t, px, c, extra = '') => `<div class="fit lk" style="font-family:'Chocolate otf';font-size:${px}px;line-height:.85;color:${c};${extra}">${t}</div>`;
function title3({ top, c, outline = 0, swap = false }) {
  const o = outline ? OL(outline) : '';
  const rows = swap
    ? chRow('ManyChat', 205, c, o + 'margin-right:70px') + msRow('{A.tail}l{t.loop}ernative', 220, c, o + (outline ? 'margin-top:-20px' : 'margin-top:34px') + ';padding-bottom:40px')
    : msRow('{M.curl}anyCha{t.end}', 250, c, o) + msRow('{A.tail}l{t.loop}ernative', 220, c, o + 'margin-top:-18px;padding-bottom:40px');
  return `${MS('What you actually', 104, 'color:' + top + ';' + (outline ? OL(outline * 0.6) : ''))}${MS('get with my', 104, 'color:' + top + ';margin-bottom:40px;' + (outline ? OL(outline * 0.6) : ''))}<div style="display:flex;flex-direction:column;align-items:center">${rows}</div>`;
}
const note3 = (c, outline) => `<div style="margin-top:70px">${NOTE('all in one download', 76, c, outline ? OL(10) : '')}</div>`;
const COVERS3 = [
  ['One colour, sky', slide(PALE, NAVY, `${mid(title3({ top: NAVY, c: DENIM }) + note3(NAVY))}`)],
  ['One colour, navy ground', slide(NAVY, WHITE, `${mid(title3({ top: WHITE, c: POWDER }) + note3(POWDER))}`)],
  ['White outline, navy', slide(PALE, NAVY, `${mid(title3({ top: NAVY, c: NAVY, outline: 20 }) + note3(NAVY, true))}`)],
  ['White outline, sky', slide(PALE, NAVY, `${mid(title3({ top: NAVY, c: DENIM, outline: 20 }) + note3(NAVY, true))}`)],
  ['Swapped: Chocolate ManyChat', slide(WHITE, NAVY, `${mid(title3({ top: NAVY, c: NAVY, swap: true }) + note3(DENIM))}`)],
  ['Swapped + white outline', slide(PALE, NAVY, `${mid(title3({ top: NAVY, c: DENIM, swap: true, outline: 20 }) + note3(NAVY, true))}`)],
];
if (process.env.ROUND === '2') COVERS.splice(0, COVERS.length, ...COVERS2);
if (process.env.ROUND === '3') COVERS.splice(0, COVERS.length, ...COVERS3);
const local = readdirSync(FONTS).filter((f) => /\.(otf|ttf)$/i.test(f)).map((f) => `@font-face{font-family:'${f.replace(/\.(otf|ttf)$/i, '')}';src:url('${fileUrl(path.join(FONTS, f))}')}`).join('');
const tmp = path.join(OUT, '.render.html');
writeFileSync(tmp, `<!doctype html><meta charset="utf8"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Quicksand:wght@600;700&family=Covered+By+Your+Grace&display=block">
<style>${local}*{margin:0;padding:0;box-sizing:border-box}.s{position:relative;width:1080px;height:1440px;overflow:hidden}
.col{position:absolute;inset:110px 80px 96px;display:flex;flex-direction:column;align-items:center;text-align:center}
.fit{width:fit-content;max-width:100%}.para{max-width:100%}.ms{font-family:'Magic Seventies';line-height:1.02}</style>${COVERS.map((c) => c[1]).join('')}`);

const br = await launch(); const p = await br.newPage();
await p.setViewport({ width: 1080, height: 1440 });
await p.goto(fileUrl(tmp), { waitUntil: 'networkidle0', timeout: 120000 }); await p.evaluate(() => document.fonts.ready);
await p.evaluate(() => document.querySelectorAll('.fit').forEach((e) => { let fs = parseFloat(getComputedStyle(e).fontSize); e.style.whiteSpace = 'nowrap'; while (e.scrollWidth > 920 && fs > 30) e.style.fontSize = (fs -= 3) + 'px'; e.style.whiteSpace = ''; }));
console.log(JSON.stringify(await p.evaluate(() => {
  const loaded = new Set([...document.fonts].filter((f) => f.status === 'loaded').map((f) => f.family.replace(/"/g, '')));
  const out = [];
  document.querySelectorAll('.s').forEach((sl, k) => {
    const R = sl.getBoundingClientRect(), els = [...sl.querySelectorAll('.fit, .para, img')].map((e) => [e, e.getBoundingClientRect()]);
    els.forEach(([e, r], i) => {
      const fam = getComputedStyle(e).fontFamily.split(',')[0].replace(/"/g, '').trim();
      if (e.tagName !== 'IMG' && !loaded.has(fam)) out.push(`cover ${k + 1}: font ${fam}`);
      if (r.right > R.right - 20 || r.left < R.left + 20 || r.bottom > R.bottom - 20) out.push(`cover ${k + 1}: off-slide ${e.textContent.slice(0, 16)}`);
      els.slice(i + 1).forEach(([o, q]) => { if (!e.contains(o) && !o.contains(e) && !(e.classList.contains('lk') && o.classList.contains('lk')) && r.left < q.right && q.left < r.right && r.top < q.bottom - 12 && q.top < r.bottom - 12) out.push(`cover ${k + 1}: overlap ${e.textContent.slice(0, 12)} / ${o.textContent.slice(0, 12)}`); });
    });
  });
  return out;
})));
const els = await p.$$('.s');
for (let k = 0; k < els.length; k++) await els[k].screenshot({ path: path.join(OUT, `cover-${k + 1}.png`) });
const sheet = path.join(OUT, '.sheet.html');
writeFileSync(sheet, `<!doctype html><meta charset="utf8"><style>*{margin:0;box-sizing:border-box}body{background:#eef3f9;font-family:Arial,sans-serif;color:${NAVY};padding:24px;display:grid;grid-template-columns:repeat(${COVERS.length > 4 && COVERS.length !== 5 ? 3 : COVERS.length},1fr);gap:24px;width:${COVERS.length === 5 ? 2600 : 1700}px}
.c{background:#fff;border-radius:20px;padding:16px}.l{display:flex;align-items:center;gap:12px;font:700 26px Arial;margin-bottom:12px}.n{width:46px;height:46px;border-radius:50%;background:${NAVY};color:#fff;display:flex;align-items:center;justify-content:center}img{width:100%;border-radius:10px;display:block}</style>
${COVERS.map(([name], i) => `<div class="c"><div class="l"><span class="n">${i + 1}</span>${name}</div><img src="${fileUrl(path.join(OUT, `cover-${i + 1}.png`))}"></div>`).join('')}`);
await p.setViewport({ width: COVERS.length === 5 ? 2600 : 1700, height: 900 }); await p.goto(fileUrl(sheet), { waitUntil: 'load' });
await p.screenshot({ path: path.join(OUT, 'sheet.jpg'), fullPage: true, type: 'jpeg', quality: 86 });
await br.close();
console.log(OUT);
