// Sudsy Day Story set (2026-12-19): a PSA to Sudsy Day's followers about Mercedes's business account, @AmbitionDeptHQ.
// SUDSY DAY branding as on her Sudsy Day site (OneDrive/Provincial Goods/brand/homepage-swap.html), never the old
// Provincial Goods blues and never The Ambition Department look:
//   butter #FFF3B0 + white grounds with a wave, sun yellow #FFD23F, the sun badge (brand/sudsy-day-sun-icon.png),
//   caps headings in Sudsy (Sudsy-Day-Custom) #CB7505, script accents in SudsyScript #E5641E, body in Fredoka #222,
//   sticker words = sun yellow with a #CB7505 outline, yellow pills. No blue anywhere.
// Copy is hers, word for word (slide 4 opener "Want to know how I..." per her note). Bars: her real photos (cutout.py).
// Renders slide-N.png (1080x1920) into out/. Usage (from this folder):  node art.mjs [1,5]
//   If Edge won't start, set CHROME to puppeteer's chrome-headless-shell.exe.
import path from 'node:path';
import { mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { fileUrl, launch } from '../../carousels/lib/common.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.join(HERE, 'out');
const FONTS = 'C:/Users/merce/OneDrive/Sudsy Day/Brand';
const PG = 'C:/Users/merce/OneDrive/Provincial Goods/brand';
const C = (f) => fileUrl(path.join(HERE, 'cut', f));
const SUN = fileUrl(PG + '/sudsy-day-sun-icon.png');
const BUTTER = '#FFF3B0', YEL = '#FFD23F', OR = '#CB7505', SCR = '#E5641E', INK = '#222222';

const css = `
@font-face{font-family:Sudsy;src:url('${fileUrl(FONTS + '/Sudsy-Day-Custom.ttf')}')}
@font-face{font-family:SudsyScript;src:url('${fileUrl(FONTS + '/Sudsy-Day-Script.ttf')}')}
*{margin:0;padding:0;box-sizing:border-box}
.s{position:relative;width:1080px;height:1920px;overflow:hidden;background:${BUTTER};color:${INK};font-family:Fredoka,sans-serif;text-align:center}
.s.wt{background:#fff}
.ab{position:absolute}
.cap{position:absolute;left:80px;width:920px;font-family:Sudsy;color:${OR};text-transform:uppercase;letter-spacing:.04em;line-height:1.08}
.scr{position:absolute;left:70px;width:940px;font-family:SudsyScript;color:${SCR};line-height:1.1;font-variant-ligatures:none;font-feature-settings:'liga' 0,'dlig' 0}
.body{position:absolute;left:90px;width:900px;font-weight:500;font-size:64px;line-height:1.3}
.stk{position:absolute;left:0;width:1080px;font-family:SudsyScript;color:${YEL};-webkit-text-stroke:.16em ${OR};paint-order:stroke fill;
  line-height:1;letter-spacing:.01em;font-variant-ligatures:none;font-feature-settings:'liga' 0,'dlig' 0}
.sun{position:absolute;width:250px;height:250px;z-index:3}
.wave{position:absolute;left:0;width:1080px}
.circle{position:absolute;border-radius:50%;background:#fff}
.card{position:absolute;left:80px;width:920px;background:#fff;border:10px solid ${BUTTER};border-radius:48px;padding:40px 46px;
  display:flex;gap:34px;align-items:center;text-align:left;font-weight:500;font-size:56px;line-height:1.24;box-shadow:0 14px 30px rgba(203,117,5,.12)}
.n{flex:none;width:100px;height:100px;border-radius:50%;background:${YEL};color:${OR};font-family:Sudsy;font-size:58px;display:flex;align-items:center;justify-content:center}
.pill{position:absolute;left:50%;translate:-50% 0;background:${YEL};color:${INK};border-radius:999px;font-weight:600;font-size:64px;padding:30px 60px}
.bar{position:absolute;filter:drop-shadow(0 18px 22px rgba(120,80,10,.22))}`;

const bar = (f, x, y, h, rot = 0) => `<img class="bar" src="${C('bar-' + f + '.png')}" style="left:${x}px;top:${y}px;height:${h}px;rotate:${rot}deg">`;
// one sun per slide, fully on screen; it is the only thing that moves (video.mjs spins it over the sun-less background)
let SUNS = [];
const sun = (x, y, size = 250) => { SUNS.push({ x, y, size }); return process.env.NOSUN ? '' : `<img class="sun" src="${SUN}" style="left:${x}px;top:${y}px;width:${size}px;height:${size}px">`; };
// white wave from y down to the bottom (the site's wavy section edge)
const wave = (y, fill = '#fff') => `<svg class="wave" style="top:${y}px" width="1080" height="${1920 - y}" viewBox="0 0 1080 ${1920 - y}" preserveAspectRatio="none"><path d="M0 60 C 180 0, 360 0, 540 50 S 900 110, 1080 40 L1080 ${1920 - y} L0 ${1920 - y} Z" fill="${fill}"/></svg>`;
const arrow = (x, y) => `<svg class="ab" style="left:${x}px;top:${y}px" width="140" height="170" viewBox="0 0 140 170" fill="none" stroke="${SCR}" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"><path d="M70 10 C 58 60, 82 110, 70 150"/><path d="M36 118 L70 156 L104 116"/></svg>`;

const SLIDES = () => (SUNS = [], [
  // 1 PSA
  ['', `${sun(790, 230, 230)}
   <div class="stk" style="top:430px;font-size:380px">PSA</div>
   <div class="cap" style="top:880px;font-size:70px;white-space:nowrap;left:0;width:1080px">to business owners</div>
   <div class="scr" style="top:990px;font-size:110px">and fellow soap makers.</div>
   ${wave(1290)}
   <img class="bar" src="${C('bar-row.png')}" style="left:60px;top:1380px;width:960px">`],
  // 2 the business account
  ['wt', `${sun(810, 210, 210)}
   <div class="cap" style="top:420px;font-size:94px">I made a<br>business<br>account</div>
   <div class="body" style="top:780px">where I share BTS tips &amp; tricks of running my handmade soap store.</div>
   <div class="scr" style="top:1080px;font-size:88px">If that kind of content interests you, give me a follow over there.</div>
   ${wave(1420, BUTTER)}
   ${bar('crimson-cinnamon', 170, 1460, 330, -8)}${bar('amber-glow', 420, 1440, 350, 2)}${bar('sunshine-splash', 680, 1470, 320, 9)}`],
  // 3 copy my homework
  ['', `<div class="body" style="top:300px">I cover all kinds of helpful content and</div>
   <div class="cap" style="top:510px;font-size:112px">directly<br>relevant</div>
   <div class="scr" style="top:770px;font-size:100px">info and you can</div>
   <div class="stk" style="top:930px;font-size:170px;line-height:1.02">"copy my<br>homework"</div>
   ${wave(1330)}
   ${sun(800, 1250, 220)}
   ${bar('indigo-tide', 140, 1450, 330, -9)}${bar('spiced-forest', 430, 1470, 320, 4)}`],
  // 4 want to know how I...
  ['wt', `${sun(840, 1540, 190)}
   <div class="scr" style="top:300px;font-size:112px;white-space:nowrap;left:0;width:1080px">Want to know how I...</div>
   <div class="card" style="top:510px"><span class="n">1</span><span>offer subscriptions and a customized customer account 100% plugin and app FREE</span></div>
   <div class="card" style="top:910px"><span class="n">2</span><span>offer wholesale to my clients directly on my site</span></div>
   <div class="card" style="top:1180px"><span class="n">3</span><span>Oh - and how I replaced Manychat with AI.</span></div>
   <div class="scr" style="top:1400px;font-size:90px">and so much more</div>
   ${wave(1540, BUTTER)}${bar('amber-glow', 260, 1600, 270, -7)}${bar('crimson-cinnamon', 520, 1610, 260, 6)}`],
  // 5 HERE!
  ['', `<div class="body" style="top:280px">Soapy &amp; healthy content stays here but -</div>
   <div class="cap" style="top:500px;font-size:88px">Business tips you won't want to miss out on -</div>
   <div class="stk" style="top:880px;font-size:270px">HERE!</div>
   ${arrow(470, 1160)}
   <div class="pill" style="top:1340px">@AmbitionDeptHQ</div>
   ${sun(430, 1500, 220)}`],
]);

const pick = process.argv[2] ? process.argv[2].split(',').map(Number) : [1, 2, 3, 4, 5];
mkdirSync(OUT, { recursive: true });
const sunPos = {};
const browser = await launch();
const page = await browser.newPage();
await page.setViewport({ width: 1080, height: 1920 });
for (const n of pick) {
  const [cls, html] = SLIDES()[n - 1];
  sunPos[n] = SUNS[n - 1];
  mkdirSync(path.join(OUT, 'html'), { recursive: true });
  const f = path.join(OUT, 'html', `slide-${n}.html`);
  writeFileSync(f, `<!doctype html><html><head><meta charset="utf-8"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Fredoka:wght@400;500;600&display=block"><style>${css}</style></head><body><div class="s ${cls}">${html}</div></body></html>`);
  await page.goto(fileUrl(f), { waitUntil: 'networkidle0' });
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: path.join(OUT, process.env.NOSUN ? `bg-${n}.png` : `slide-${n}.png`) });
  console.log('slide', n);
}
await browser.close();
writeFileSync(path.join(OUT, 'sun.json'), JSON.stringify(sunPos, null, 1));
