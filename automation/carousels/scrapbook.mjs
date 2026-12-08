// Scrapbook-look inside slides for the pinned row (Mercedes 2026-12-08: plain text slides were "way too boring").
// Same language as the pinned-2026-12 covers: light blue ground, sky circles, taped white paper, polaroids, dotted
// lines, hand-drawn stars and underlines, handwriting (Covered By Your Grace) for her own words. Her copy is used
// word for word. Each slide renders to photos/scrapbook/<post>/slide-<n>.png; the post uses it as an "image" slide.
// Usage: node scrapbook.mjs <post id>   then: node scan-media.mjs, and point the post's slides at the new ids.
import path from 'node:path';
import { writeFileSync, mkdirSync } from 'node:fs';
import { fileUrl, launch, cfg } from './lib/common.mjs';
import { handStar, handBox } from './lib/hand.mjs';

const media = cfg('media');
const P = media.photosDir;
const img = (f) => fileUrl(path.join(P, f));
const ME = img('broll/couch-lookup-smile-01.jpg'); // STAND-IN until Mercedes sends real photos
const SOAP = img('cutouts/3a817e4f85.png');
const NAVY = '#0a1930', SKY = '#4da3ff', GROUND = '#ecf1fa', LIGHTSKY = 'color-mix(in srgb,#4da3ff 38%,#fff)';
const fonts = 'https://fonts.googleapis.com/css2?family=Jost:wght@400;500;600;700;800&family=Instrument+Serif&family=Covered+By+Your+Grace&family=Courier+Prime:wght@400;700&display=block';

const base = `*{margin:0;padding:0;box-sizing:border-box}
.s{position:relative;width:1080px;height:1440px;overflow:hidden;background:${GROUND};font-family:Jost,sans-serif;color:${NAVY}}
.serif{font-family:'Instrument Serif',serif;font-weight:400;letter-spacing:-.01em}
.hand{font-family:'Covered By Your Grace',cursive;letter-spacing:.02em}
.paper{position:absolute;background:#fff;box-shadow:0 18px 36px rgba(10,25,48,.22)}
.tape{position:absolute;width:170px;height:52px;background:color-mix(in srgb,${SKY} 55%,transparent);z-index:2}
.wtape{background:color-mix(in srgb,#fff 70%,transparent)}
.layer{position:absolute;inset:0}
.ab{position:absolute}.ab svg{display:block;width:100%;height:100%}
.ul{position:relative;display:inline-block}.ul svg{position:absolute;left:-4px;bottom:-22px;width:calc(100% + 8px);height:34px}
.phone{position:absolute;background:#151515;border-radius:64px;padding:16px;box-shadow:0 28px 56px rgba(10,25,48,.32)}
.notch{position:absolute;top:26px;left:50%;translate:-50% 0;width:110px;height:30px;border-radius:15px;background:#151515;z-index:2}
.dm{width:100%;height:100%;border-radius:50px;background:#fff;padding:84px 24px 0;display:flex;flex-direction:column;gap:16px;font-size:25px;line-height:1.3}
.dm-top{display:flex;align-items:center;gap:12px;font-weight:600;font-size:26px;padding-bottom:14px;border-bottom:2px solid #eee}
.av{width:48px;height:48px;border-radius:50%;background:${SKY}}
.b{max-width:82%;padding:14px 20px;border-radius:28px}.b.them{align-self:flex-start;background:#efefef}.b.me{align-self:flex-end;background:#3797f0;color:#fff}`;

const circle = (cx, cy, r, fill = SKY) => `<svg class="layer" viewBox="0 0 1080 1440"><circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}"/></svg>`;
const dotted = (d, arrow = '') => `<svg class="layer" viewBox="0 0 1080 1440"><path d="${d}" fill="none" stroke="${NAVY}" stroke-width="9" stroke-linecap="round" stroke-dasharray="2 26"/>${arrow ? `<path d="${arrow}" fill="none" stroke="${NAVY}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>` : ''}</svg>`;
const underline = (c = SKY) => `<svg viewBox="0 0 600 40" preserveAspectRatio="none"><path d="M6 24 C 120 10, 260 34, 380 18 S 560 14, 594 22" fill="none" stroke="${c}" stroke-width="9" stroke-linecap="round"/><path d="M40 34 C 200 22, 380 38, 560 28" fill="none" stroke="${c}" stroke-width="5" stroke-linecap="round" opacity=".7"/></svg>`;
const star = (x, y, w, seed, fill = false, c = SKY, rot = 10) => `<div class="ab" style="left:${x}px;top:${y}px;width:${w}px;height:${w}px;rotate:${rot}deg">${handStar(c, { seed, sw: 4, fill })}</div>`;
const dmThread = `<div class="dm"><div class="dm-top"><span class="av"></span>ambitiondepthq</div>
  <div class="b them">CHATTY</div><div class="b me">Want my full guide to replacing ManyChat with Claude? Reply READY and I'll send it over.</div>
  <div class="b them">READY</div><div class="b me">Here you go! Pop in your email and you'll get the guide right away.</div></div>`;

// Slides 2..N of a post are drawn as ONE strip and cut into 1080px slides, so shapes run across the edges and each
// swipe continues the last one (Mercedes 2026-12-08: "I don't like how the slides don't connect"). Words never cross
// an edge. at(k) = left edge of slide k. No dotted arrows inside (she found them off).
const at = (k) => (k - 2) * 1080;
const seamCircle = (k, y, r, fill = SKY) => `<div class="ab" style="left:${at(k) - r}px;top:${y - r}px;width:${r * 2}px;height:${r * 2}px;border-radius:50%;background:${fill}"></div>`;
const seamTape = (k, y, rot) => `<span class="tape" style="left:${at(k) - 85}px;top:${y}px;rotate:${rot}deg;z-index:5"></span>`;

// Look v2 (Mercedes 2026-12-08): pale sky ground, cut-out public-domain objects that match the words (stock/objects/cut,
// credits in stock/objects/credits.json), objects cross the slide edges, words never do. No taped notes, no circles.
const O = path.join(path.dirname(P), 'stock/objects/cut');
const obj = (f, x, y, w, rot = 0, z = 2) => `<img class="ab" src="${fileUrl(path.join(O, f))}" style="left:${x}px;top:${y}px;width:${w}px;rotate:${rot}deg;z-index:${z};filter:drop-shadow(0 14px 18px rgba(10,25,48,.28))">`;
const zig = (n = 28, d = 2.2) => { const t = [], b = []; for (let i = 0; i <= n; i++) { const x = (i / n * 100).toFixed(2); t.push(`${x}% ${i % 2 ? d : 0}%`); b.unshift(`${x}% ${100 - (i % 2 ? d : 0)}%`); } return `polygon(${t.join(',')},${b.join(',')})`; };
const ME_CUT = img('cutouts/couch-lookup-smile-01-top.png'); // STAND-IN until Mercedes sends real photos
const lined = 'background:repeating-linear-gradient(#fff 0 78px,#cfe0f7 78px 80px)';

const STRIPS = {
  '2026-12-08-pinned-chat-manager': {
    n: 7, // slides 2..8
    ground: '#dcebfb',
    body: `
      <div class="ab" style="left:${at(8)}px;top:0;width:1080px;height:1440px;background:${NAVY}"></div>

      <p class="serif ab" style="left:${at(2) + 80}px;top:90px;width:920px;font-size:66px;line-height:1.08">If there's one thing I've learned from starting a small business, it's that everyone wants a little piece of your profit.</p>
      <div class="ab" style="left:${at(2) + 520}px;top:470px;width:470px;rotate:3.5deg;z-index:3;filter:drop-shadow(0 16px 20px rgba(10,25,48,.25))">
        <div style="background:#fbf9f3;clip-path:${zig()};padding:60px 44px 70px;font:400 42px/1.3 'Courier Prime',monospace;color:#2a2f3a">
          <p>$15 here.</p><p style="margin-top:14px">$30 there.</p><p style="margin-top:14px">Another monthly subscription.</p>
          <p style="border-top:4px dashed #2a2f3a;margin-top:30px;padding-top:26px">It adds up</p>
          <p style="font:700 74px/1 'Courier Prime',monospace;color:${NAVY}">QUICKLY.</p></div></div>
      ${obj('piggy.png', at(2) + 110, 660, 330, -6)}
      ${obj('dollar.png', at(2) + 860, 1120, 460, -9)}
      ${obj('coin.png', at(2) + 380, 1080, 170, 12, 4)}${obj('coin.png', at(2) + 200, 1230, 140, -20)}
      ${obj('coin.png', at(2) + 640, 1250, 120, 40, 3)}${obj('coin.png', at(2) + 1030, 930, 110, 25, 3)}

      <p class="ab" style="left:${at(3) + 80}px;top:100px;width:900px;font-weight:800;font-size:112px;line-height:.95;text-transform:uppercase">My stubborn streak?</p>
      <p class="serif ab" style="left:${at(3) + 80}px;top:345px;width:880px;font-size:64px;line-height:1.08">Thinking I can figure out how to do everything myself.</p>
      <p class="hand ab" style="left:${at(3) + 90}px;top:560px;width:560px;font-size:66px;line-height:1.05;color:${SKY};rotate:-2deg">Fortunately for you, sometimes I actually can.</p>
      ${obj('calculator.png', at(3) + 120, 930, 540, -8)}
      <img class="ab" src="${ME_CUT}" style="left:${at(3) + 540}px;top:740px;width:520px;z-index:1;filter:drop-shadow(0 20px 30px rgba(10,25,48,.3))">
      ${obj('apple.png', at(4) - 110, 1250, 220, 8, 4)}

      <div class="paper" style="left:${at(4) + 70}px;top:120px;width:600px;padding:40px 44px 46px;rotate:-3deg;${lined}">
        <p class="hand" style="font-size:52px;line-height:1.1">Homework assignment</p><p class="serif" style="font-size:180px;line-height:.9">#001</p></div>
      ${obj('paperclip.png', at(4) + 470, 86, 190, -12, 3)}
      <p class="ab" style="left:${at(4) + 80}px;top:560px;width:560px;font-weight:800;font-size:64px;line-height:1.05;text-transform:uppercase;letter-spacing:.02em">Instagram DM Automation</p>
      <p class="ab" style="left:${at(4) + 80}px;top:780px;width:520px;font-weight:500;font-size:46px;line-height:1.2">I wanted the functionality of ManyChat without another expensive subscription.</p>
      <p class="hand ab" style="left:${at(4) + 80}px;top:1080px;width:520px;font-size:72px;line-height:1.05"><span class="ul">So I built my own${underline()}</span> alternative.</p>
      <div class="phone" style="left:${at(4) + 640}px;top:440px;width:390px;height:800px;rotate:5deg"><div class="notch"></div>${dmThread}</div>
      ${obj('mug.png', at(5) - 120, 1230, 270, -6, 3)}

      <p class="serif ab" style="left:${at(5) + 80}px;top:110px;width:920px;font-size:96px;line-height:1.1">Hours of research.<br>Hours of building.<br>Hours of troubleshooting.</p>
      ${obj('clock.png', at(5) + 610, 420, 430, 10, 3)}
      <p class="serif ab" style="left:${at(5) + 80}px;top:930px;width:620px;font-size:112px;line-height:.98">All so you don't have to.</p>

      <p class="serif ab" style="left:${at(6) + 80}px;top:100px;width:900px;font-size:120px;line-height:.98">Want to copy this assignment?</p>
      <div class="paper" style="left:${at(6) + 230}px;top:470px;width:770px;height:720px;rotate:-2deg;${lined};padding:70px 50px 0 110px">
        <span style="position:absolute;left:78px;top:0;bottom:0;width:3px;background:${SKY}"></span>
        <p class="hand" style="font-size:54px;line-height:80px">December introductory price:</p>
        <p style="position:relative;font-family:'Instrument Serif',serif;font-size:210px;line-height:1;margin:10px 0 20px">$49<svg style="position:absolute;left:-40px;top:-10px;width:340px;height:230px" viewBox="0 0 340 230"><path d="M170 12 C 60 8, 10 70, 20 120 C 32 190, 150 222, 250 205 C 330 190, 336 100, 300 60 C 262 20, 190 12, 120 22" fill="none" stroke="${SKY}" stroke-width="9" stroke-linecap="round"/></svg></p>
        <p class="hand" style="font-size:54px;line-height:80px">Regular price starting</p><p class="hand" style="font-size:54px;line-height:80px">January 1: $75</p></div>
      ${obj('paperclip.png', at(6) + 760, 430, 190, 14, 3)}
      <img class="ab" src="${SOAP}" style="left:${at(7) - 170}px;top:470px;width:560px;rotate:8deg;z-index:3;filter:drop-shadow(0 26px 40px rgba(10,25,48,.3))">

      <p class="serif ab" style="left:${at(7) + 80}px;top:100px;width:920px;font-size:120px;line-height:.98">And this is just the first assignment.</p>
      <p class="ab" style="left:${at(7) + 440}px;top:960px;width:580px;font-weight:500;font-size:54px;line-height:1.22">As I build Sudsy Day, I'll continue sharing the tools, resources and shortcuts I create along the way.</p>

      <p class="serif ab" style="left:${at(8) + 80}px;top:150px;width:920px;font-size:130px;line-height:.98;color:#fff">Keep your ambition high and your overhead low.</p>
      <p class="hand ab" style="left:${at(8) + 90}px;top:780px;font-size:92px;line-height:1.1;color:#fff">The homework is done.<br><span class="ul">Come copy mine.${underline()}</span></p>
      ${star(at(8) + 820, 640, 120, 53)}${star(at(8) + 120, 1150, 80, 61, true, '#fff', -12)}`,
  },
};

const id = process.argv[2];
const strip = STRIPS[id];
if (!strip) throw new Error(`no scrapbook strip for ${id}`);
const W = strip.n * 1080;
const out = path.join(P, 'scrapbook', id);
mkdirSync(out, { recursive: true });
const f = path.join(out, '.strip.html');
writeFileSync(f, `<!doctype html><html><head><meta charset="utf-8"><link rel="stylesheet" href="${fonts}"><style>${base}
body{width:${W}px}.strip{position:relative;width:${W}px;height:1440px;overflow:hidden;background:${strip.ground || GROUND};font-family:Jost,sans-serif;color:${NAVY}}</style></head><body><div class="strip">${strip.body}</div></body></html>`);
const browser = await launch();
const pg = await browser.newPage();
await pg.setViewport({ width: W, height: 1440 });
await pg.goto(fileUrl(f), { waitUntil: 'networkidle0' });
await pg.evaluate(() => document.fonts.ready);
await pg.screenshot({ path: path.join(out, 'strip.png') });
for (let i = 0; i < strip.n; i++) await pg.screenshot({ path: path.join(out, `slide-${i + 2}.png`), clip: { x: i * 1080, y: 0, width: 1080, height: 1440 } });
await browser.close();
console.log(out);
