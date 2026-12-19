// The Ambition Department intro Story (2026-12-19): 4 slides for @AmbitionDeptHQ's first 46 followers, then she
// reposts her Sudsy Day PSA Story as slide 5 (not built here).
// Copy is hers, word for word (slides 2-4); slide 1 copy she approved. No poll, no DM ask (she said no).
// Look: brand palette (navy #0a1930, sky #4da3ff, off-white #f7f3ec), hard edges.
// Fonts (v2, her ask): the Ambition social set from carousels/lib/carousel-fonts.mjs: Magic Seventies headlines with
// swash letters, Chocolate cursive accent, Quicksand text. NOT the Amatic/Sniglet Diaries title (she dropped it).
// Magic Seventies + Chocolate are personal-use demos: she buys the licences before posting.
// Her face: ONLY photo 2 (frames/broll/desk-look-camera.jpg), her pick; never add other frames of her.
// Slide 4 shows only Ambition-branded tools (never the old orange Scrolly guide covers). It leaves the lower area
// empty for the link sticker she adds on her phone (Buffer drops link stickers).
// Renders slide-N.png (1080x1920) into out/. Usage (from this folder):  node art.mjs [1,3]
//   If Edge won't start, set CHROME to puppeteer's chrome-headless-shell.exe.
import path from 'node:path';
import { mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { fileUrl, launch } from '../../carousels/lib/common.mjs';
import { fontCss, sw } from '../../carousels/lib/carousel-fonts.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.join(HERE, 'out');
const PH = 'C:/Users/merce/OneDrive/Scrolly Media/photos';
const BARS = path.join(HERE, '../2026-12-19-sudsy-psa/cut');
const NAVY = '#0a1930', SKY = '#4da3ff', CREAM = '#f7f3ec';

const css = `
*{margin:0;padding:0;box-sizing:border-box}
.s{position:relative;width:1080px;height:1920px;overflow:hidden;background:${CREAM};color:${NAVY};font-family:Quicksand,sans-serif;font-weight:600}
.ab{position:absolute}
.c{position:absolute;left:60px;width:960px;text-align:center}
.h{position:absolute;left:80px;width:920px;font-weight:700;line-height:1.2}
.p{position:absolute;left:80px;width:920px;font-weight:600;line-height:1.32}
.phone{position:absolute;border:16px solid ${NAVY};border-radius:70px;overflow:hidden;background:#fff;box-shadow:16px 18px 0 ${SKY}}
.phone img{display:block;width:100%}
.bar{position:absolute;filter:drop-shadow(0 18px 22px rgba(10,25,48,.25))}`;

const bar = (f, x, y, h, rot = 0) => `<img class="bar" src="${fileUrl(BARS + '/bar-' + f + '.png')}" style="left:${x}px;top:${y}px;height:${h}px;rotate:${rot}deg">`;

const SLIDES = [
  // 1 hello: poster-style headline on a cream band (hard edge), her photo 2 below with her face clear of the text
  `<div class="ab" style="left:0;top:720px;width:1080px;height:1200px;overflow:hidden;border-top:12px solid ${NAVY}">
     <img src="${fileUrl(PH + '/frames/broll/desk-look-camera.jpg')}" style="width:1080px;height:1920px;object-fit:cover;margin-top:-420px"></div>
   <div class="c cf-headline" style="top:150px;font-size:124px;white-space:nowrap">${sw('{H.curl}i, new people')} 👋</div>
   <div class="c" style="top:390px;font-size:52px">I'm Mercedes and this is</div>
   <div class="c cf-cursive" style="top:470px;font-size:84px;color:${SKY};white-space:nowrap">The Ambition Department.</div>`,
  // 2 what this is: her handmade soap + a tool she built (live calculators on The Ambition Department)
  `<div class="h" style="top:170px;font-size:72px">Here I share the behind the scenes of running a small handmade business.</div>
   <div class="p" style="top:560px;font-size:56px">The tools I built and what I learned, so they can help you on your journey.</div>
   <div class="phone" style="left:120px;top:900px;width:440px;height:960px"><img src="${fileUrl(PH + '/screens/site/live-calculators-tad.png')}"></div>
   ${bar('sunshine-splash', 600, 1080, 340, 8)}${bar('indigo-tide', 690, 1420, 330, -6)}`,
  // 3 Small Business Diaries, in the Ambition fonts
  `<div class="ab" style="left:0;top:0;width:1080px;height:1060px;background:${NAVY}"></div>
   <div class="c cf-cursive" style="top:300px;font-size:130px;color:${CREAM}">Small Business</div>
   <div class="c cf-headline" style="top:470px;font-size:300px;color:${SKY}">${sw('{D.curl}iarie{s.end}')}</div>
   <div class="h" style="top:1210px;font-size:80px;text-align:center">Watch my Small Business Diaries to see what's coming next.</div>`,
  // 4 shop (link sticker goes in the empty band at 1500-1800)
  `<div class="h" style="top:170px;font-size:78px;line-height:1.18">And check out if anything I've already made can help you.</div>
   <div class="phone" style="left:300px;top:560px;width:480px;height:880px;rotate:3deg"><img src="${fileUrl(PH + '/screens/site/live-offer-quiz-tad.png')}"></div>`,
];

const only = process.argv[2] ? process.argv[2].split(',').map(Number) : SLIDES.map((_, i) => i + 1);
mkdirSync(OUT, { recursive: true });
const browser = await launch();
const page = await browser.newPage();
await page.setViewport({ width: 1080, height: 1920 });
for (const n of only) {
  const html = `<!doctype html><html><head><meta charset="utf-8">${fontCss()}<style>${css}</style></head><body><div class="s">${SLIDES[n - 1]}</div></body></html>`;
  const f = path.join(OUT, `slide-${n}.html`);
  writeFileSync(f, html);
  await page.goto(fileUrl(f), { waitUntil: 'networkidle0' });
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: path.join(OUT, `slide-${n}.png`) });
  console.log('slide', n);
}
await browser.close();
