// The Ambition Department intro Story (2026-12-19): 4 slides for @AmbitionDeptHQ's first 46 followers, then she
// reposts her Sudsy Day PSA Story as slide 5 (not built here).
// v3 = her pick from concepts.mjs: B "magazine cover" (navy stripes, giant Ambition, her cut-out), with her fixes:
//   "The Ambition Department" stays together (never split off "Department"); "I'm Mercedes" on slide 1 (she asked for it back 2026-12-19; earlier no-"I'm" note was about concept A; slide 1 reads
//   "Mercedes and this is The Ambition Department"); her cut-out sits flush on the left and bottom edges, where the
//   source photo cuts her off, so she isn't visibly cut.
// v4 (her notes): grounds vary per slide (stripes, cream, sky dots, mist), not all navy stripes; fun font on slide 2;
// hand-drawn stars and arrows; slides 3 and 4 never phones (4 = browser window, 3 = her Episode 1 cover in a plain frame, no TV).
// Slide 2 has NO arrow (she disliked both versions). Slide 4 was 'boring' on plain mist: sky stripes + sticker type + two windows.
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
import { handStar, handCircle } from '../../carousels/lib/hand.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.join(HERE, 'out');
const PH = 'C:/Users/merce/OneDrive/Scrolly Media/photos';
const CUT = fileUrl(path.join(HERE, 'cut/her-desk.png'));
const NAVY = '#0a1930', SKY = '#4da3ff', CREAM = '#f7f3ec', MIST = '#dfe4f0';
const CUTF = (f) => fileUrl(path.join(HERE, 'cut', f));
// hand-drawn marker star (carousels/lib/hand.mjs), placed clear of all text
const star = (x, y, w, c, seed, rot = 0, fill = true) => `<div class="ab" style="left:${x}px;top:${y}px;width:${w}px;height:${w}px;rotate:${rot}deg">${handStar(c, { seed, sw: 5, fill })}</div>`;
const arrow = (x, y, c, rot = 0, flip = false) => `<svg class="ab" style="left:${x}px;top:${y}px;rotate:${rot}deg;${flip ? 'scale:-1 1' : ''}" width="230" height="170" viewBox="0 0 220 160"><path d="M14 20 C 70 30, 150 50, 176 132" fill="none" stroke="${c}" stroke-width="9" stroke-linecap="round"/><path d="M140 112 L 178 138 L 200 96" fill="none" stroke="${c}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const arrowRight = (x, y, c, rot = 0) => `<svg class="ab" style="left:${x}px;top:${y}px;rotate:${rot}deg" width="250" height="150" viewBox="0 0 250 150"><path d="M12 110 C 70 20, 160 20, 226 70" fill="none" stroke="${c}" stroke-width="9" stroke-linecap="round"/><path d="M186 44 L 228 72 L 190 106" fill="none" stroke="${c}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
// Diaries Episode 1: her own cover image (she sent it 2026-12-19) as a still in a plain hard-edged frame.
// She rejected the TV (both the clip-art ones and the real vintage photo): no TVs.
const framed = (x, y, w, rot = 0) => `<div class="ab" style="left:${x}px;top:${y}px;width:${w}px;padding:18px;background:#fff;border:6px solid ${NAVY};box-shadow:18px 20px 0 ${NAVY};rotate:${rot}deg">
  <img src="${CUTF('ep1-cover.webp')}" style="display:block;width:100%;aspect-ratio:9/16;object-fit:cover"></div>`;
const GROUND = {
  stripes: `background:repeating-linear-gradient(90deg,${NAVY} 0 72px,#1d335a 72px 144px)`,
  cream: `background:${CREAM};color:${NAVY}`,
  dots: `background-color:${SKY};color:${NAVY};background-image:radial-gradient(color-mix(in srgb,#fff 38%,${SKY}) 13px,transparent 14px);background-size:104px 104px`,
  mist: `background:${MIST};color:${NAVY}`,
  skystripes: `background:repeating-linear-gradient(90deg,${SKY} 0 72px,#7dbcff 72px 144px);color:${NAVY}`,
};

const css = `*{margin:0;padding:0;box-sizing:border-box}
.s{position:relative;width:1080px;height:1920px;overflow:hidden;color:${CREAM};font-family:Quicksand,sans-serif;font-weight:700}
.stk{-webkit-text-stroke:26px #fff;paint-order:stroke fill}
.win{position:absolute;background:#fff;border:6px solid ${NAVY};border-radius:26px;overflow:hidden;box-shadow:18px 20px 0 ${NAVY}}
.win .bar{height:64px;background:${CREAM};border-bottom:6px solid ${NAVY};display:flex;gap:16px;align-items:center;padding:0 26px}
.win .bar i{width:22px;height:22px;border-radius:50%;border:4px solid ${NAVY}}
.win img{display:block;width:100%}
.ab{position:absolute}
.c{position:absolute;left:0;width:1080px;text-align:center;white-space:nowrap}
.t{position:absolute;left:80px;width:920px;line-height:1.28}
.phone{position:absolute;border:16px solid ${CREAM};border-radius:70px;overflow:hidden;background:#fff;box-shadow:16px 18px 0 ${SKY}}
.phone img{display:block;width:100%}`;

const SLIDES = [
  // 1 navy stripes (her pick B): Mercedes + the full name, giant, stacked above her; she stands flush bottom-left
  ['stripes', `<div class="c cf-cursive" style="top:50px;font-size:120px">I'm Mercedes</div>
   <div class="c" style="top:205px;font-size:50px">and this is The</div>
   <div class="c cf-headline" style="top:290px;font-size:260px;color:${SKY}">${sw('{A.tail}mbitio{n.end}')}</div>
   <div class="c cf-headline" style="top:560px;font-size:185px;color:${SKY}">${sw('{D.curl}epartmen{t.end}')}</div>
   ${star(70, 90, 110, SKY, 4, -10)}${star(900, 60, 90, CREAM, 7, 12, false)}${star(820, 1000, 150, SKY, 11, 8)}${star(700, 1320, 90, CREAM, 3, -6, false)}${star(900, 1560, 110, SKY, 9, 14, false)}
   <img class="ab" src="${CUT}" style="left:0;bottom:0;height:1160px;filter:drop-shadow(14px 0 30px rgba(0,0,0,.45))">`],
  // 2 cream: her first sentence in Magic Seventies, then her second line, a tool she built on a phone
  ['cream', `<div class="t cf-headline" style="top:120px;font-size:104px;line-height:1.02">Here I share the behind the scenes of running a small handmade business.</div>
   <div class="t" style="top:700px;font-size:54px;font-weight:600;width:900px">The tools I built and what I learned, so they can help you on your journey.</div>
   <div class="phone" style="left:420px;top:1010px;width:460px;height:900px;rotate:4deg;border-color:${NAVY}"><img src="${fileUrl(PH + '/screens/site/live-calculators-tad.png')}"></div>
   ${star(110, 1380, 150, SKY, 5, -8)}${star(250, 1640, 90, NAVY, 8, 10, false)}${star(930, 960, 100, SKY, 12, 6)}`],
  // 3 sky polka dots: Small Business Diaries title, her Episode 1 cover framed as a still, her line on a card
  ['dots', `<div class="c cf-cursive stk" style="top:60px;font-size:120px">Small Business</div>
   <div class="c cf-headline stk" style="top:190px;font-size:230px;color:${NAVY}">${sw('{D.curl}iarie{s.end}')}</div>
   ${framed(270, 500, 540, -3)}
   ${star(60, 440, 110, NAVY, 6, -12)}${star(890, 560, 110, '#fff', 2, 10, false)}${star(80, 820, 140, NAVY, 10, -6)}${star(900, 1180, 100, NAVY, 13, 4)}${star(120, 1250, 80, '#fff', 17, 8, false)}
   <div class="t" style="top:1530px;font-size:66px;text-align:center;line-height:1.2;background:${CREAM};border:6px solid ${NAVY};border-radius:30px;padding:34px 50px;box-shadow:14px 16px 0 ${NAVY};rotate:-2deg">Watch my Small Business Diaries to see what's coming next.</div>`],
  // 4 sky stripes: sticker headline, two of her live tools in browser windows; link sticker goes at 1560-1820
  ['skystripes', `<div class="t cf-headline" style="top:110px;font-size:112px;line-height:1.06;letter-spacing:.01em;-webkit-text-stroke:16px #fff;paint-order:stroke fill">And check out if anything I've already made can help you.</div>
   <div class="win" style="left:130px;top:640px;width:840px;rotate:4deg"><div class="bar"><i></i><i></i><i></i></div>
     <div style="height:520px;overflow:hidden"><img src="${CUTF('next-move-desktop.png')}" style="width:1300px;max-width:none;margin:-120px 0 0 -170px"></div></div>
   <div class="win" style="left:60px;top:960px;width:860px;rotate:-3deg"><div class="bar"><i></i><i></i><i></i></div>
     <div style="height:500px;overflow:hidden"><img src="${CUTF('quiz-desktop.png')}" style="width:1400px;max-width:none;margin:-150px 0 0 -90px"></div></div>
   ${star(900, 560, 130, NAVY, 14, 10)}${star(60, 1540, 100, '#fff', 15, -8, false)}${star(930, 1520, 90, NAVY, 16, 6)}`],
];

const only = process.argv[2] ? process.argv[2].split(',').map(Number) : SLIDES.map((_, i) => i + 1);
mkdirSync(OUT, { recursive: true });
const browser = await launch();
const page = await browser.newPage();
await page.setViewport({ width: 1080, height: 1920 });
for (const n of only) {
  const [g, body] = SLIDES[n - 1];
  const html = `<!doctype html><html><head><meta charset="utf-8">${fontCss()}<style>${css}</style></head><body><div class="s" style="${GROUND[g]}">${body}</div></body></html>`;
  const f = path.join(OUT, `slide-${n}.html`);
  writeFileSync(f, html);
  await page.goto(fileUrl(f), { waitUntil: 'networkidle0' });
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: path.join(OUT, `slide-${n}.png`) });
  console.log('slide', n);
}
await browser.close();
