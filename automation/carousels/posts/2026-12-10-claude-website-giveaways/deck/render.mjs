// Phone-size (1080x1920) slides for the example deck, in the carousel's approved zine look.
// Reads deck/picks.json (hand-checked examples) + deck/finds + deck/shots; writes deck/slides/NN.png.
// Usage (from automation/carousels): node posts/2026-12-10-claude-website-giveaways/deck/render.mjs
import path from 'node:path';
import { readFileSync, writeFileSync, mkdirSync, rmSync, existsSync } from 'node:fs';
import { fileUrl, launch, postDir } from '../../../lib/common.mjs';

const DIR = path.join(postDir('2026-12-10-claude-website-giveaways'), 'deck');
const NAVY = '#0a1930', SKY = '#4da3ff', PAPER = '#f1efea';
const T = {
  paper: { bg: PAPER, num: SKY, title: NAVY, barBg: NAVY, barC: '#fff', line: NAVY, shad: SKY, ring: SKY },
  navy: { bg: NAVY, num: SKY, title: '#fff', barBg: SKY, barC: NAVY, line: '#fff', shad: SKY, ring: SKY },
  sky: { bg: SKY, num: NAVY, title: NAVY, barBg: NAVY, barC: '#fff', line: NAVY, shad: NAVY, ring: NAVY },
};
export const G = {
  eyebrow: { n: 1, title: 'Eyebrow<br>text', sub: 'Tiny spaced-out capitals on top of a heading.', t: 'paper' },
  lines: { n: 2, title: 'Decorative<br>lines', sub: "Little dividers that don't separate anything.", t: 'navy' },
  word: { n: 3, title: 'One word<br>set apart', sub: 'In italics, in a new colour, or both.', t: 'sky' },
  heroButtons: { n: 4, title: 'Two buttons<br>in the hero', sub: 'Side by side: one filled, one outlined.', t: 'paper' },
  dashes: { n: 5, title: 'Em<br>dashes', sub: 'Long dashes in sentence after sentence.', t: 'navy' },
  arrows: { n: 6, title: 'An arrow on<br>every button', sub: 'Even when it goes nowhere new.', t: 'sky' },
  boxes: { n: 7, title: 'A box around<br>everything', sub: 'Every point gets its own card.', t: 'paper' },
  over: { n: 8, title: 'Over-<br>explaining', sub: 'A little reassurance tucked into every sentence.', t: 'navy' },
  tall: { n: 9, title: 'Sections taller<br>than your screen', sub: 'You keep scrolling and it still hasn’t ended.', t: 'sky' },
  checks: { n: 10, title: 'Checkmark<br>promises', sub: 'A row of tiny reassurances under the buttons.', t: 'paper' },
};
const fonts = 'https://fonts.googleapis.com/css2?family=Jost:wght@400;600;700;800&family=Anton&display=block';
const AN = 'font-family:Anton,sans-serif;line-height:.9;text-transform:uppercase';
const css = `*{margin:0;padding:0;box-sizing:border-box}.s{position:relative;width:1080px;height:1920px;overflow:hidden;font-family:Jost,sans-serif}.ab{position:absolute}`;
const finds = (site) => JSON.parse(readFileSync(path.join(DIR, 'finds', `${site}.json`), 'utf8'));
const SHOT = (site) => fileUrl(path.join(DIR, 'shots', `${site}.png`));
const domain = (u) => u.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '').replace('/uploads/examples/', ' / ').replace('.html', '');
const bar = (t, text, x, y, fs = 44) => `<div class="ab" style="left:${x}px;top:${y}px;background:${t.barBg};color:${t.barC};font-weight:600;font-size:${fs}px;line-height:1.2;padding:14px 28px;max-width:960px">${text}</div>`;
const head = (g, t, y = 150) => `<div class="ab" style="left:60px;top:${y}px;width:960px;display:flex;gap:34px;align-items:flex-start">
  <div style="${AN};font-size:330px;line-height:.8;color:${t.num}">${g.n}</div>
  <div style="${AN};font-size:112px;line-height:.95;color:${t.title};padding-top:6px">${g.title}</div></div>`;

// A window of the page (page pixels [wx, wy, ww, wh]) shown dw wide, with outlines around the boxes.
const screen = (site, [wx, wy, ww, wh], boxes, t, { x = 60, y = 700, dw = 960 } = {}) => {
  const k = dw / ww, dh = Math.round(wh * k);
  const rings = boxes.map(([bx, by, bw, bh]) => `<div style="position:absolute;left:${(bx - wx) * k - 14}px;top:${(by - wy) * k - 10}px;width:${bw * k + 28}px;height:${bh * k + 20}px;border:6px solid ${t.ring === NAVY && t.bg === SKY ? NAVY : SKY};border-radius:16px;box-shadow:0 0 0 3px #fff"></div>`).join('');
  return `<div class="ab" style="left:${x}px;top:${y}px;width:${dw + 12}px;height:${dh + 12}px;border:6px solid ${t.line};box-shadow:14px 14px 0 ${t.shad};background:#fff">
    <div style="position:absolute;inset:0;overflow:hidden"><img src="${SHOT(site)}" style="position:absolute;left:${-wx * k}px;top:${-wy * k}px;width:${1440 * k}px">${rings}</div></div>`;
};
// Window around a box: full width (or zoomed for tiny things), clamped to the page.
const windowFor = (box, pageH, zoom = 1, force = 0) => {
  const [x, y, w, h] = box;
  // zoom in around the giveaway so it reads on a phone: the window is ~1.5x the giveaway, never narrower than 520px
  const ww = force || Math.round(Math.max(520, Math.min(1440, w * 1.5 + 240))), wh = Math.round(ww * 1.15);
  const wx = Math.max(0, Math.min(1440 - ww, Math.round(x + w / 2 - ww / 2)));
  const wy = Math.max(0, Math.min(pageH - wh, Math.round(y + h / 2 - wh / 2)));
  return [wx, wy, ww, wh];
};

const slides = [], notes = [];
const add = (html, note = '') => { slides.push(html); notes.push(note); };
const picks = JSON.parse(readFileSync(path.join(DIR, 'picks.json'), 'utf8'));
let total = 0;
for (const sec of picks.sections) total += sec.examples.length;

// Cover
add(`<div class="s" style="background:${PAPER}">
  <div class="ab" style="left:60px;top:260px;${AN};font-size:300px;color:${SKY}">10 signs</div>
  <div class="ab" style="left:62px;top:560px;${AN};font-size:190px;color:${NAVY}">Claude built<br>your website</div>
  ${bar(T.paper, `Real examples from ${picks.siteCount} Claude-built sites`, 60, 1000, 46)}
  <div class="ab" style="left:560px;top:1250px;width:760px;height:760px;border-radius:50%;background:${SKY}"></div></div>`);

// Tours: one site, every giveaway it has
for (const tour of picks.tours) {
  const fd = finds(tour.site), t = T.navy;
  add(`<div class="s" style="background:${NAVY}">
    <div class="ab" style="left:60px;top:200px;${AN};font-size:150px;color:#fff">One site.<br>Count the<br>giveaways.</div>
    ${bar(t, domain(fd.url), 60, 720, 46)}
    ${screen(tour.site, [0, 0, 1440, 1440], [], t, { y: 860 })}</div>`, fd.url);
  for (const it of tour.items) {
    const g = G[it.key], th = T[g.t], f = fd.finds[it.key][it.i];
    const box = it.box || f.box;
    const win = it.window || windowFor(box, fd.pageH, it.zoom || 1, it.ww);
    add(`<div class="s" style="background:${th.bg}">${head(g, th)}${bar(th, domain(fd.url), 60, 560)}
      ${screen(tour.site, win, [box, ...(it.extra || [])], th)}</div>`, `${g.n} ${it.key}: ${fd.url}`);
  }
}

// Sections: title slide + examples
for (const sec of picks.sections) {
  const g = G[sec.key], th = T[g.t];
  add(`<div class="s" style="background:${th.bg}">${head(g, th, 420)}${bar(th, g.sub, 60, 840, 48)}
    <div class="ab" style="left:60px;top:1000px;font-weight:600;font-size:44px;color:${th.title}">${sec.examples.length} real examples &rarr;</div></div>`);
  for (const ex of sec.examples) {
    const fd = finds(ex.site);
    const f = ex.box ? { box: ex.box } : fd.finds[sec.key][ex.i];
    let body;
    if (sec.key === 'tall') {
      // whole section squeezed into the slide, with a bracket the height of one laptop screen
      const [x, y, w, h] = f.box, maxH = 1060, k = Math.min(760 / 1440, maxH / h), dw = Math.round(1440 * k);
      const left = 60 + (960 - dw) / 2;
      body = `${screen(ex.site, [0, y, 1440, h], [], th, { x: left, y: 700, dw })}
        <div class="ab" style="left:${left - 46}px;top:706px;width:26px;height:${900 * k}px;border:6px solid ${th.title};border-right:none"></div>
        <div class="ab" style="left:${left - 118}px;top:${706 + 900 * k / 2}px;width:0;height:0"><div style="position:absolute;left:0;top:0;transform:translate(-50%,-50%) rotate(-90deg);white-space:nowrap;font-weight:700;font-size:36px;color:${th.title}">ONE SCREEN</div></div>
        ${bar(th, `This section is ${f.screens || (h / 900).toFixed(1)} screens tall`, 60, 1790, 40)}`;
    } else {
      const win = ex.window || windowFor(f.box, fd.pageH, ex.zoom || 1, ex.ww);
      body = screen(ex.site, win, [f.box, ...(ex.extra || [])], th);
    }
    add(`<div class="s" style="background:${th.bg}">${head(g, th)}${bar(th, domain(fd.url), 60, 560)}${body}</div>`, `${g.n} ${sec.key}: ${fd.url}`);
  }
}

const out = path.join(DIR, 'slides');
if (existsSync(out)) rmSync(out, { recursive: true });
mkdirSync(out);
const browser = await launch();
const page = await browser.newPage();
await page.setViewport({ width: 1080, height: 1920 });
for (let i = 0; i < slides.length; i++) {
  const f = path.join(out, 'tmp.html');
  writeFileSync(f, `<!doctype html><html><head><meta charset="utf-8"><link rel="stylesheet" href="${fonts}"><style>${css}</style></head><body>${slides[i]}</body></html>`);
  await page.goto(fileUrl(f), { waitUntil: 'networkidle0' });
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: path.join(out, `${String(i + 1).padStart(2, '0')}.png`), clip: { x: 0, y: 0, width: 1080, height: 1920 } });
}
rmSync(path.join(out, 'tmp.html'));
writeFileSync(path.join(out, 'notes.json'), JSON.stringify(notes, null, 1));
await browser.close();
console.log(slides.length, 'slides ->', out);
