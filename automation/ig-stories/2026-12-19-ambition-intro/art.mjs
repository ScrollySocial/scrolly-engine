// The Ambition Department intro Story (2026-12-19): 4 slides for @AmbitionDeptHQ's first 46 followers, then she
// reposts her Sudsy Day PSA Story as slide 5 (not built here).
// Copy is hers, word for word (slides 2-4); slide 1 copy she approved. No poll, no DM ask (she said no).
// Look: brand palette (navy #0a1930, sky #4da3ff, off-white #f7f3ec), Jost text, hard edges. Slide 3 uses the
// Small Business Diaries title she locked 2026-12-12 (Amatic SC caps + Sniglet "Diaries" in sky, navy outline).
// Her face: ONLY photo 2 (frames/broll/desk-look-camera.jpg), her pick; never add other frames of her.
// Slide 4 shows only Ambition-branded tools (never the old orange Scrolly guide covers). It leaves the lower area empty for the link sticker she adds on her phone (Buffer drops link stickers).
// Renders slide-N.png (1080x1920) into out/. Usage (from this folder):  node art.mjs [1,3]
import path from 'node:path';
import { mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { fileUrl, launch } from '../../carousels/lib/common.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.join(HERE, 'out');
const PH = 'C:/Users/merce/OneDrive/Scrolly Media/photos';
const SBD = path.join(HERE, '../../reel-series/small-business-diaries-intro/overlays/title-c/assets/fonts');
const BARS = path.join(HERE, '../2026-12-19-sudsy-psa/cut');
const NAVY = '#0a1930', SKY = '#4da3ff', CREAM = '#f7f3ec', MIST = '#dfe4f0';

const css = `
@import url('https://fonts.googleapis.com/css2?family=Jost:wght@500;700;800&display=block');
@font-face{font-family:Amatic;src:url('${fileUrl(SBD + '/AmaticSC-Bold.ttf')}')}
@font-face{font-family:Sniglet;src:url('${fileUrl(SBD + '/Sniglet-ExtraBold.ttf')}')}
*{margin:0;padding:0;box-sizing:border-box}
.s{position:relative;width:1080px;height:1920px;overflow:hidden;background:${CREAM};color:${NAVY};font-family:Jost,sans-serif}
.ab{position:absolute}
.bg{position:absolute;inset:0;width:1080px;height:1920px;object-fit:cover}
.tag{position:absolute;display:inline-block;background:${CREAM};color:${NAVY};border:6px solid ${NAVY};border-radius:28px;
  box-shadow:10px 12px 0 ${NAVY};font-weight:800;line-height:1.12}
.tag.sky{background:${SKY}}
.h{position:absolute;left:80px;width:920px;font-weight:800;line-height:1.08;letter-spacing:-.01em}
.p{position:absolute;left:80px;width:920px;font-weight:500;font-size:62px;line-height:1.28}
.phone{position:absolute;border:16px solid ${NAVY};border-radius:70px;overflow:hidden;background:#fff;box-shadow:16px 18px 0 ${SKY}}
.phone img{display:block;width:100%}
.bar{position:absolute;filter:drop-shadow(0 18px 22px rgba(10,25,48,.25))}
.cover{position:absolute;border:6px solid ${NAVY};border-radius:18px;box-shadow:12px 14px 0 ${SKY};overflow:hidden}
.cover img{display:block;width:100%}
.o4{filter:drop-shadow(4px 0 0 ${NAVY}) drop-shadow(-4px 0 0 ${NAVY}) drop-shadow(0 4px 0 ${NAVY}) drop-shadow(0 -4px 0 ${NAVY}) drop-shadow(0 7px 0 ${NAVY})}
.o6{filter:drop-shadow(7px 0 0 ${NAVY}) drop-shadow(-7px 0 0 ${NAVY}) drop-shadow(0 7px 0 ${NAVY}) drop-shadow(0 -7px 0 ${NAVY}) drop-shadow(0 14px 0 ${NAVY})}
.row{position:absolute;left:0;width:1080px;text-align:center;white-space:nowrap;line-height:1}`;

const bar = (f, x, y, h, rot = 0) => `<img class="bar" src="${fileUrl(BARS + '/bar-' + f + '.png')}" style="left:${x}px;top:${y}px;height:${h}px;rotate:${rot}deg">`;

const SLIDES = [
  // 1 hello (her photo 2; text sits on the wall above her head)
  `<img class="bg" src="${fileUrl(PH + '/frames/broll/desk-look-camera.jpg')}">
   <div class="tag sky" style="left:70px;top:150px;font-size:96px;padding:22px 40px;rotate:-2deg;white-space:nowrap">Hi, new people 👋</div>
   <div class="tag" style="left:70px;top:380px;width:880px;font-size:60px;padding:30px 40px;font-weight:700">I'm Mercedes and this is <b style="font-weight:800">The Ambition Department.</b></div>`,
  // 2 what this is: her handmade soap + a tool she built (live calculators on The Ambition Department)
  `<div class="h" style="top:170px;font-size:70px;font-weight:700;line-height:1.2">Here I share the behind the scenes of running a small handmade business.</div>
   <div class="p" style="top:540px;font-size:58px">The tools I built and what I learned, so they can help you on your journey.</div>
   <div class="phone" style="left:120px;top:900px;width:440px;height:960px"><img src="${fileUrl(PH + '/screens/site/live-calculators-tad.png')}"></div>
   ${bar('sunshine-splash', 600, 1080, 340, 8)}${bar('indigo-tide', 690, 1420, 330, -6)}`,
  // 3 Small Business Diaries
  `<div class="ab" style="inset:0;background:${NAVY}"></div>
   <div class="row o4" style="top:430px;font-family:Amatic;font-size:150px;color:${CREAM};letter-spacing:4px">SMALL BUSINESS</div>
   <div class="row o6" style="top:570px;font-family:Sniglet;font-size:250px;color:${SKY}">Diaries</div>
   <div class="ab" style="left:0;top:1060px;width:1080px;height:860px;background:${CREAM}"></div>
   <div class="h" style="top:1210px;font-size:78px;text-align:center;line-height:1.18">Watch my Small Business Diaries to see what's coming next.</div>`,
  // 4 shop (link sticker goes in the empty band at 1500-1800)
  `<div class="h" style="top:170px;font-size:76px;line-height:1.16">And check out if anything I've already made can help you.</div>
   <div class="phone" style="left:300px;top:560px;width:480px;height:880px;rotate:3deg"><img src="${fileUrl(PH + '/screens/site/live-offer-quiz-tad.png')}"></div>`,
];

const only = process.argv[2] ? process.argv[2].split(',').map(Number) : SLIDES.map((_, i) => i + 1);
mkdirSync(OUT, { recursive: true });
const browser = await launch();
const page = await browser.newPage();
await page.setViewport({ width: 1080, height: 1920 });
for (const n of only) {
  const html = `<!doctype html><html><head><meta charset="utf-8"><style>${css}</style></head><body><div class="s">${SLIDES[n - 1]}</div></body></html>`;
  const f = path.join(OUT, `slide-${n}.html`);
  writeFileSync(f, html);
  await page.goto(fileUrl(f), { waitUntil: 'networkidle0' });
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: path.join(OUT, `slide-${n}.png`) });
  console.log('slide', n);
}
await browser.close();
