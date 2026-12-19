// The Ambition Department intro Story (2026-12-19): 4 slides for @AmbitionDeptHQ's first 46 followers, then she
// reposts her Sudsy Day PSA Story as slide 5 (not built here).
// v3 = her pick from concepts.mjs: B "magazine cover" (navy stripes, giant Ambition, her cut-out), with her fixes:
//   "The Ambition Department" stays together (never split off "Department"); no "I'm" (slide 1 reads
//   "Mercedes and this is The Ambition Department"); her cut-out sits flush on the left and bottom edges, where the
//   source photo cuts her off, so she isn't visibly cut.
// Rejected for this Story: "Hi, new people", soap bars on slide 1, handwritten captions under photos, tape the
// colour of the ground, the painted-sky/paperclip/phone look (C), Jost/Instrument boxed labels (v1), the plain
// cream band layout (v2, "far too boring").
// Copy on slides 2-4 is hers, word for word. Fonts: Ambition social set (carousels/lib/carousel-fonts.mjs).
// Magic Seventies + Chocolate are personal-use demos: she buys the licences before posting.
// Her face: ONLY photo 2 (frames/broll/desk-look-camera.jpg) and its cut-out cut/her-desk.png (rembg, gitignored).
// Slide 4 leaves the lower area empty for the link sticker she adds on her phone (Buffer drops link stickers).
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
const CUT = fileUrl(path.join(HERE, 'cut/her-desk.png'));
const NAVY = '#0a1930', SKY = '#4da3ff', CREAM = '#f7f3ec';

const css = `*{margin:0;padding:0;box-sizing:border-box}
.s{position:relative;width:1080px;height:1920px;overflow:hidden;color:${CREAM};font-family:Quicksand,sans-serif;font-weight:700;
  background:repeating-linear-gradient(90deg,${NAVY} 0 72px,#1d335a 72px 144px)}
.ab{position:absolute}
.c{position:absolute;left:0;width:1080px;text-align:center;white-space:nowrap}
.t{position:absolute;left:80px;width:920px;line-height:1.28}
.phone{position:absolute;border:16px solid ${CREAM};border-radius:70px;overflow:hidden;background:#fff;box-shadow:16px 18px 0 ${SKY}}
.phone img{display:block;width:100%}`;

const SLIDES = [
  // 1 Mercedes + the full name, giant, stacked above her; she stands flush bottom-left
  `<div class="c cf-cursive" style="top:50px;font-size:120px">Mercedes</div>
   <div class="c" style="top:215px;font-size:52px">and this is The</div>
   <div class="c cf-headline" style="top:270px;font-size:270px;color:${SKY}">${sw('{A.tail}mbitio{n.end}')}</div>
   <div class="c cf-headline" style="top:545px;font-size:190px;color:${SKY}">${sw('{D.curl}epartmen{t.end}')}</div>
   <img class="ab" src="${CUT}" style="left:0;bottom:0;height:1160px;filter:drop-shadow(14px 0 30px rgba(0,0,0,.45))">`,
  // 2 what this is: her copy + a tool she built
  `<div class="t" style="top:150px;font-size:70px">Here I share the behind the scenes of running a small handmade business.</div>
   <div class="t" style="top:560px;font-size:56px;font-weight:600">The tools I built and what I learned, so they can help you on your journey.</div>
   <div class="phone" style="left:290px;top:900px;width:500px;height:960px;rotate:-3deg"><img src="${fileUrl(PH + '/screens/site/live-calculators-tad.png')}"></div>`,
  // 3 Small Business Diaries
  `<div class="c cf-cursive" style="top:380px;font-size:140px">Small Business</div>
   <div class="c cf-headline" style="top:560px;font-size:310px;color:${SKY}">${sw('{D.curl}iarie{s.end}')}</div>
   <div class="t" style="top:1220px;font-size:78px;text-align:center;line-height:1.2">Watch my Small Business Diaries to see what's coming next.</div>`,
  // 4 shop (link sticker goes in the empty band at 1500-1800)
  `<div class="t" style="top:150px;font-size:76px;line-height:1.18">And check out if anything I've already made can help you.</div>
   <div class="phone" style="left:300px;top:540px;width:480px;height:900px;rotate:3deg"><img src="${fileUrl(PH + '/screens/site/live-offer-quiz-tad.png')}"></div>`,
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
