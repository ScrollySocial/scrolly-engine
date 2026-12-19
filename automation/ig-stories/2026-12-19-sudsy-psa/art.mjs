// Sudsy Day Story set (2026-12-19): a PSA to Sudsy Day's followers about Mercedes's business account, @AmbitionDeptHQ.
// SUDSY DAY branding, not The Ambition Department look: her baby blue (#9dd3ff, from her Sudsy Day posts), white text,
// her Sudsy-Day-Script font, the retro yellow sticker lettering (Brand/Retro Sudsy Day Typography Stickers.png) and her
// real bar photos (cut out by cutout.py). Copy is hers, word for word (slide 4 opener "Want to know how I..." per her note).
// Renders slide-N.png (1080x1920) into out/. Usage (from this folder):  node art.mjs [1,5]
import path from 'node:path';
import { mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { fileUrl, launch } from '../../carousels/lib/common.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.join(HERE, 'out');
const BRAND = 'C:/Users/merce/OneDrive/Sudsy Day/Brand';
const C = (f) => fileUrl(path.join(HERE, 'cut', f));
const BLUE = '#9dd3ff', DEEP = '#2f6fb5', YEL = '#ffd84a', RUST = '#c4630f';

const css = `
@font-face{font-family:SDScript;src:url('${fileUrl(BRAND + '/Sudsy-Day-Script.ttf')}')}
@font-face{font-family:SDCustom;src:url('${fileUrl(BRAND + '/Sudsy-Day-Custom.ttf')}')}
*{margin:0;padding:0;box-sizing:border-box}
.s{position:relative;width:1080px;height:1920px;overflow:hidden;background:${BLUE};color:#fff;font-family:SDScript,cursive;text-align:center;font-variant-ligatures:none;font-feature-settings:'liga' 0,'dlig' 0,'clig' 0}
.ab{position:absolute}
.w{position:absolute;left:90px;width:900px;font-size:92px;line-height:1.12;text-shadow:0 4px 0 rgba(47,111,181,.35)}
.stk{position:absolute;left:0;width:1080px;color:${YEL};-webkit-text-stroke:22px ${RUST};paint-order:stroke fill;
  filter:drop-shadow(0 12px 0 ${RUST});line-height:1}
.card{position:absolute;left:80px;width:920px;background:#fff;color:${DEEP};border-radius:48px;padding:44px 54px;
  font-size:70px;line-height:1.16;box-shadow:0 18px 0 rgba(47,111,181,.28)}
.li{display:flex;gap:34px;align-items:flex-start;text-align:left}
.n{flex:none;width:96px;height:96px;border-radius:50%;background:${YEL};color:${RUST};font-family:SDCustom;font-size:58px;
  display:flex;align-items:center;justify-content:center;margin-top:4px}
.bar{position:absolute;filter:drop-shadow(0 16px 18px rgba(30,70,120,.28))}
.pill{position:absolute;background:#fff;color:${DEEP};border-radius:999px;font-family:SDCustom;font-size:62px;padding:30px 54px}`;

const bar = (f, x, y, h, rot = 0) => `<img class="bar" src="${C('bar-' + f + '.png')}" style="left:${x}px;top:${y}px;height:${h}px;rotate:${rot}deg">`;
const arrow = (x, y, w, h, d, head) => `<svg class="ab" style="left:${x}px;top:${y}px" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" fill="none" stroke="#fff" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/><path d="${head}"/></svg>`;

const slides = [
  // 1 PSA
  `<div class="stk" style="top:330px;font-size:400px">PSA</div>
   <div class="w" style="top:820px;font-size:110px">to business owners and fellow soap makers.</div>
   <img class="bar" src="${C('bar-row.png')}" style="left:60px;top:1290px;width:960px">`,
  // 2 the business account
  `<div class="card" style="top:300px;padding:56px 60px">I made a business account where I share BTS tips &amp; tricks of running my handmade soap store.</div>
   <div class="w" style="top:930px;font-size:100px">If that kind of content interests you, give me a follow over there.</div>
   ${bar('crimson-cinnamon', -40, 1430, 400, -12)}${bar('amber-glow', 790, 1450, 380, 10)}`,
  // 3 copy my homework
  `<div class="w" style="top:300px;font-size:96px">I cover all kinds of helpful content and</div>
   <div class="card" style="top:560px;text-align:center;font-family:SDCustom;font-size:92px;line-height:1.1">DIRECTLY RELEVANT info</div>
   <div class="w" style="top:880px;font-size:96px">and you can</div>
   <div class="stk" style="top:1030px;font-size:170px;line-height:1.02">"copy my<br>homework"</div>
   ${bar('indigo-tide', 70, 1500, 330, -9)}${bar('sunshine-splash', 760, 1490, 340, 8)}`,
  // 4 want to know how I...
  `<div class="stk" style="top:290px;font-size:132px;line-height:1.05">Want to know<br>how I...</div>
   <div class="card" style="top:660px;font-size:62px;padding:50px 50px">
     <div class="li"><span class="n">1</span><span>offer subscriptions and a customized customer account 100% plugin and app FREE</span></div></div>
   <div class="card" style="top:1010px;font-size:62px;padding:50px 50px">
     <div class="li"><span class="n">2</span><span>offer wholesale to my clients directly on my site</span></div></div>
   <div class="card" style="top:1280px;font-size:62px;padding:50px 50px">
     <div class="li"><span class="n">3</span><span>Oh - and how I replaced Manychat with AI.</span></div></div>
   ${bar('amber-glow', 380, 1560, 300, -6)}`,
  // 5 HERE!
  `<div class="w" style="top:260px;font-size:96px">Soapy &amp; healthy content stays here but -</div>
   <div class="w" style="top:560px;font-size:96px">Business tips you won't want to miss out on -</div>
   <div class="stk" style="top:860px;font-size:290px">HERE!</div>
   ${arrow(470, 1160, 140, 170, 'M70 10 C 60 60, 80 110, 70 150', 'M36 118 L70 156 L104 116')}
   <div class="pill" style="left:50%;translate:-50% 0;top:1350px">@AmbitionDeptHQ</div>
   ${bar('spiced-forest', -50, 1520, 360, -10)}${bar('unscented', 800, 1540, 340, 9)}`,
];

const pick = process.argv[2] ? process.argv[2].split(',').map(Number) : slides.map((_, i) => i + 1);
mkdirSync(OUT, { recursive: true });
const browser = await launch();
const page = await browser.newPage();
await page.setViewport({ width: 1080, height: 1920 });
for (const n of pick) {
  const f = path.join(OUT, `.slide-${n}.html`);
  writeFileSync(f, `<!doctype html><html><head><meta charset="utf-8"><style>${css}</style></head><body><div class="s">${slides[n - 1]}</div></body></html>`);
  await page.goto(fileUrl(f), { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: path.join(OUT, `slide-${n}.png`) });
  console.log('slide', n);
}
await browser.close();
