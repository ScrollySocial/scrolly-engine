// "10 signs Claude built your website" carousel, collage look (first-200-followers art.mjs, approved 2026-12-09).
// Real screenshots of public Claude-built sites (shots/ from capture.mjs; no blur, Mercedes 2026-12-09).
// Slides 9 and 11 are videos (Mercedes: "they can be videos"): scrolling screenshots, rendered frame by frame + ffmpeg.
// This post must not commit the sins it lists: no eyebrow/pill over headings, no em dashes, no italic accent words.
// Usage (from automation/carousels): node posts/2026-12-10-claude-website-giveaways/art.mjs [slide numbers, e.g. 1,9]
import path from 'node:path';
import { writeFileSync, mkdirSync, rmSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileUrl, launch, cfg, postDir } from '../../lib/common.mjs';
import { handStar } from '../../lib/hand.mjs';

const ID = '2026-12-10-claude-website-giveaways';
const P = cfg('media').photosDir;
const PAPER = (f) => fileUrl(path.join(path.dirname(P), 'stock/paper', f));
const SHOT = (n) => fileUrl(path.join(postDir(ID), 'shots', n + '.png'));
const FFMPEG = process.env.FFMPEG || 'C:/Users/merce/AppData/Local/Programs/Python/Python313/Lib/site-packages/imageio_ffmpeg/binaries/ffmpeg-win-x86_64-v9.0.2.exe';
const NAVY = '#0a1930', SKY = '#4da3ff', OFF = '#f7f3ec';
const LIGHTSKY = 'color-mix(in srgb,#fff 38%,#4da3ff)';
const fonts = 'https://fonts.googleapis.com/css2?family=Jost:wght@400;500;600;700;800;900&family=Covered+By+Your+Grace&family=Instrument+Serif&family=Anton&family=Fraunces:opsz,wght@9..144,600&family=Playfair+Display:wght@600;800;900&family=Libre+Caslon+Text:wght@700&display=block';

const css = `*{margin:0;padding:0;box-sizing:border-box}
body{background:#fff}
.s{position:relative;width:1080px;height:1440px;overflow:hidden;font-family:Jost,sans-serif;color:${NAVY}}
.ab{position:absolute}
.hand{font-family:'Covered By Your Grace',cursive}
.sticker{font-weight:900;line-height:1.02;letter-spacing:.015em;word-spacing:.1em;color:${NAVY};-webkit-text-stroke:26px #fff;paint-order:stroke fill;text-shadow:0 8px 0 rgba(10,25,48,.18)}
.shadow{filter:drop-shadow(0 18px 22px rgba(10,25,48,.3))}
.serif{font-family:var(--serif,'Instrument Serif'),serif;font-weight:var(--sw,400);line-height:.85;letter-spacing:-.02em}`;

const G = {
  dots: `background-color:${SKY};background-image:radial-gradient(color-mix(in srgb,#fff 38%,${SKY}) 11px,transparent 12px);background-size:92px 92px`,
  stripes: `background:repeating-linear-gradient(90deg,${NAVY} 0 64px,#1d335a 64px 128px)`,
  cream: `background-color:${OFF};background-image:radial-gradient(color-mix(in srgb,${SKY} 30%,${OFF}) 10px,transparent 11px);background-size:92px 92px`,
  navydots: `background-color:${NAVY};background-image:radial-gradient(#1d335a 11px,transparent 12px);background-size:92px 92px`,
  skystripes: `background:repeating-linear-gradient(90deg,${SKY} 0 64px,${LIGHTSKY} 64px 128px)`,
  gingham: `background-color:#fff;background-image:linear-gradient(90deg,color-mix(in srgb,${SKY} 55%,transparent) 50%,transparent 50%),linear-gradient(color-mix(in srgb,${SKY} 55%,transparent) 50%,transparent 50%);background-size:120px 120px`,
  navygingham: `background-color:${NAVY};background-image:linear-gradient(90deg,rgba(77,163,255,.35) 50%,transparent 50%),linear-gradient(rgba(77,163,255,.35) 50%,transparent 50%);background-size:120px 120px`,
  plainsky: `background:${SKY}`,
  plainoff: `background:${OFF}`,
  plainnavy: `background:${NAVY}`,
};
const COVER_BG = process.env.COVER_BG || 'gingham';

const circleHand = `<svg viewBox="0 0 300 160"><path d="M150 18 C 60 14, 12 60, 22 96 C 34 140, 150 150, 236 132 C 300 116, 296 52, 232 30 C 196 18, 140 16, 98 26" fill="none" stroke="${NAVY}" stroke-width="9" stroke-linecap="round"/></svg>`;
const arrow = `<svg viewBox="0 0 220 160"><path d="M14 20 C 70 30, 150 50, 176 132" fill="none" stroke="${NAVY}" stroke-width="9" stroke-linecap="round"/><path d="M140 112 L 178 138 L 200 96" fill="none" stroke="${NAVY}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const star = (x, y, w, seed, c, rot = 0) => `<div class="ab" style="left:${x}px;top:${y}px;width:${w}px;height:${w}px;rotate:${rot}deg;z-index:6">${handStar(c, { seed, sw: 5, fill: true })}</div>`;
const card = (x, y, w, html, { rot = -1.5, pad = '50px 60px', fs = 60, bg = '#fff' } = {}) =>
  `<div class="ab" style="left:${x}px;top:${y}px;width:${w}px;background:${bg};rotate:${rot}deg;box-shadow:0 20px 40px rgba(10,25,48,.25);padding:${pad};font-weight:600;font-size:${fs}px;line-height:1.18;letter-spacing:-.005em;z-index:4">${html}</div>`;
const tape = (x, y, rot = -6, w = 190) => `<span class="ab" style="left:${x}px;top:${y}px;width:${w}px;height:56px;rotate:${rot}deg;background:color-mix(in srgb,${SKY} 60%,transparent);z-index:8"></span>`;
const pin = (x, y, n = 1, w = 110) => `<img class="ab" src="${PAPER(`push-pin-${n}.png`)}" style="left:${x}px;top:${y}px;width:${w}px;z-index:9;filter:drop-shadow(0 8px 8px rgba(0,0,0,.3))">`;
const big = (x, y, fs, html, rot = 0, extra = '') => `<div class="ab sticker" style="left:${x}px;top:${y}px;font-size:${fs}px;rotate:${rot}deg;z-index:5;${extra}">${html}</div>`;
const hand = (x, y, fs, t, rot = -4, c = NAVY) => `<div class="ab hand" style="left:${x}px;top:${y}px;font-size:${fs}px;rotate:${rot}deg;line-height:1;color:${c};white-space:nowrap;z-index:9">${t}</div>`;
const arr = (x, y, w, rot, c = NAVY) => `<div class="ab" style="left:${x}px;top:${y}px;width:${w}px;height:${w * 0.73}px;rotate:${rot}deg;z-index:9">${arrow.replaceAll(NAVY, c)}</div>`;
const ringSvg = (c) => circleHand.replace(/stroke="[^"]+"/, `stroke="${c}"`).replace('<svg ', '<svg preserveAspectRatio="none" style="position:absolute;width:100%;height:100%;overflow:visible" ');

// A crop of a full-page screenshot: src = [sx, sy, sw, sh] in page pixels (pages are 1440 wide), shown w wide.
// rings = page-pixel boxes [px, py, pw, ph] to circle by hand; they ride inside the crop so they rotate with it.
const crop = (name, [sx, sy, sw, sh], x, y, w, { rot = 0, rings = [], ringColor = SKY, z = 3, line = NAVY, shad = SKY } = {}) => {
  const k = w / sw, h = Math.round(sh * k);
  const r = rings.map(([px, py, pw, ph]) => `<div style="position:absolute;left:${(px - sx) * k - 24}px;top:${(py - sy) * k - 20}px;width:${pw * k + 48}px;height:${ph * k + 40}px">${ringSvg(ringColor)}</div>`).join('');
  return `<div class="ab" style="left:${x}px;top:${y}px;width:${w + 16}px;height:${h + 16}px;rotate:${rot}deg;z-index:${z};border:6px solid ${line};box-shadow:14px 14px 0 ${shad};background:#fff">
    <div style="position:absolute;inset:0;overflow:hidden"><img src="${SHOT(name)}" style="position:absolute;left:${-sx * k}px;top:${-sy * k}px;width:${1440 * k}px"></div>${r}</div>`;
};
// Heading for a content slide: big number sticker + the name of the giveaway on a taped card.
const head = (n, title, sub, { x = 70, y = 70, w = 940, rot = -1.5, bg = '#fff', numX = null } = {}) => {
  const off = n >= 10 ? 290 : 170;
  return `${big(numX ?? x - 10, y - 40, 230, String(n), -6, 'line-height:1')}
   ${card(x + off, y + 20, w - off, `<div style="font-weight:800;font-size:70px;line-height:1.02">${title}</div><div style="font-weight:500;font-size:44px;margin-top:18px;line-height:1.2">${sub}</div>`, { rot, bg, pad: '44px 50px' })}
   ${tape(x + 470, y, rot > 0 ? 5 : -4)}`;
};

// ---------- crops (page pixels, from shots/*.png at 1440 wide) ----------
const C = {
  restHero: ['restaurant', [180, 160, 1080, 720]],
  saasHero: ['saas', [180, 100, 1080, 600]],
  verdaHero: ['verdacert', [90, 150, 720, 700]],
  guestsTop: ['restaurant', [470, 3500, 500, 140]],
  guestsLines: ['restaurant', [200, 3500, 1040, 300]],
  slowEvenings: ['restaurant', [330, 300, 780, 210]],
  directory: ['abarank', [60, 170, 680, 230]],
  fourWeeks: ['casework', [140, 390, 800, 95]],
  restButtons: ['restaurant', [440, 730, 560, 110]],
  migaruButtons: ['migaru', [880, 320, 560, 80]],
  saasButtons: ['saas', [440, 570, 560, 90]],
  museumText: ['museum', [580, 1880, 560, 100]],
  verdaArrows: ['verdacert', [110, 730, 460, 90]],
  abaArrows: ['abarank', [80, 675, 580, 80]],
  hireArrows: ['hireaiscore', [40, 600, 640, 240]],
  stepA: ['landearly', [100, 2255, 400, 125]],
  stepB: ['landearly', [940, 2255, 400, 125]],
  stepC: ['landearly', [100, 2475, 580, 70]],
  migaruChecks: ['migaru', [880, 390, 560, 50]],
  caseChecks: ['casework', [140, 720, 600, 90]],
  landChecks: ['landearly', [835, 370, 560, 80]],
  saasDash: ['saas', [320, 230, 820, 220]],
};
const c = (key, ...rest) => crop(C[key][0], C[key][1], ...rest);

const slides = {};

// 1 Cover
slides[1] = `<div class="s" style="${G[COVER_BG]}">
  ${big(60, 70, 128, '10 signs<br>Claude built<br>your website', -2, 'width:980px')}
  ${c('saasHero', 520, 640, 520, { rot: 6, z: 2 })}
  ${c('verdaHero', 40, 760, 470, { rot: -5, z: 3 })}
  ${c('restHero', 300, 1000, 560, { rot: 2, z: 4 })}
  ${hand(640, 545, 70, 'real sites!', -6, /navy/.test(COVER_BG) ? SKY : NAVY)}
  ${star(930, 470, 100, 7, /navy/.test(COVER_BG) ? SKY : NAVY, 12)}
</div>`;

// Cover variants (Mercedes 2026-12-10: plain was boring, patterns busy; "10 signs" in a different font; one screenshot, not three)
const heroRings = [[520, 196, 400, 92], [905, 312, 190, 75], [345, 400, 360, 95], [488, 750, 464, 66]];
const COVERS = {
  // 1: off-white, giant sky serif 10, one big circled screenshot
  serif10: `<div class="s" style="background:${OFF}">
    <div class="ab serif" style="left:40px;top:10px;font-size:560px;color:${SKY}">10</div>
    <div class="ab serif" style="left:470px;top:150px;font-size:210px;color:${NAVY}">signs</div>
    ${big(60, 470, 104, 'Claude built<br>your website', -2, 'width:980px')}
    ${crop('restaurant', [180, 160, 1080, 720], 60, 790, 960, { rot: 2, rings: heroRings, ringColor: NAVY })}
    ${hand(640, 735, 64, 'spot them all?', -5)}
  </div>`,
  // 2: navy top block / sky bottom, white serif title, dark SaaS hero circled
  split: `<div class="s" style="background:linear-gradient(${NAVY} 0 58%,${SKY} 58% 100%)">
    <div class="ab serif" style="left:60px;top:40px;font-size:330px;color:#fff">10 signs</div>
    ${big(60, 360, 104, 'Claude built<br>your website', -2, 'width:980px;color:${NAVY}')}
    ${crop('saas', [180, 120, 1080, 640], 70, 690, 940, { rot: -2, rings: [[450, 290, 270, 60], [705, 318, 100, 36], [450, 575, 520, 70]], ringColor: SKY })}
    ${hand(420, 1340, 64, 'how many can you spot?', -4)}
  </div>`,
  // 3: sky, giant navy serif 10 behind the screenshot
  behind: `<div class="s" style="background:${SKY}">
    <div class="ab serif" style="left:-20px;top:240px;font-size:900px;color:${NAVY}">10</div>
    ${big(60, 70, 104, 'signs Claude built<br>your website', -2, 'width:990px')}
    ${crop('restaurant', [180, 160, 1080, 720], 400, 820, 640, { rot: 4, rings: heroRings, ringColor: SKY })}
    ${hand(520, 1340, 64, 'spot them all?', -4, '#fff')}
  </div>`,
};
// Rebuilt from her refs (posts/<id>/ref/5-8.webp, 2026-12-10): blue + white clouds, label boxes with white serif text,
// cut-out person with a white sticker edge, taped paper, handwriting, sparkles, paper grain.
const CUT = (f) => fileUrl(path.join(P, 'cutouts', f));
const grain = `<svg class="ab" style="inset:0;width:100%;height:100%;z-index:20;pointer-events:none;mix-blend-mode:multiply;opacity:.22"><filter id="g"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="3" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 .5  0 0 0 0 .45  0 0 0 0 .4  0 0 0 .6 0"/></filter><rect width="100%" height="100%" filter="url(#g)"/></svg>`;
const label = (x, y, fs, t, rot = -1.5, bg = NAVY, c = '#fff') => `<div class="ab serif" style="left:${x}px;top:${y}px;font-size:${fs}px;line-height:1;color:${c};background:${bg};padding:10px 26px 16px;rotate:${rot}deg;white-space:nowrap;z-index:6;box-shadow:0 10px 20px rgba(10,25,48,.25)">${t}</div>`;
const sticker = 'filter:drop-shadow(7px 0 0 #fff) drop-shadow(-7px 0 0 #fff) drop-shadow(0 7px 0 #fff) drop-shadow(0 -7px 0 #fff) drop-shadow(0 18px 20px rgba(10,25,48,.35))';
const sparkle = (x, y, w, c = '#fff', rot = 0) => `<svg class="ab" viewBox="0 0 100 100" style="left:${x}px;top:${y}px;width:${w}px;rotate:${rot}deg;z-index:7"><path d="M50 0 C54 36 64 46 100 50 C64 54 54 64 50 100 C46 64 36 54 0 50 C36 46 46 36 50 0Z" fill="${c}"/></svg>`;
const FONTS = { instrument: ["'Instrument Serif'", 400, 1], fraunces: ['Fraunces', 600, 0.82], playfair: ["'Playfair Display'", 600, 0.8], caslon: ["'Libre Caslon Text'", 700, 0.72], jost: ['Jost', 800, 0.72] };
const [FF, FW, FS] = FONTS[process.env.FONT || 'fraunces'];
const fs = (n) => Math.round(n * FS);
COVERS.refs = `<div class="s" style="background:${SKY};--serif:${FF};--sw:${FW}">
  <img class="ab" src="${PAPER('cloud-top-layered.png')}" style="left:-120px;top:-40px;width:1320px;z-index:1">
  <img class="ab" src="${PAPER('cloud-bottom.png')}" style="left:-100px;bottom:-10px;width:1300px;z-index:8">
  <div class="ab" style="left:70px;top:170px;width:330px;height:330px;background:#fff;rotate:-4deg;box-shadow:0 18px 30px rgba(10,25,48,.25);z-index:5;display:flex;align-items:center;justify-content:center">
    <div class="serif" style="font-size:${fs(330)}px;color:${NAVY};margin-top:${FS < 1 ? 0 : 30}px">10</div></div>
  ${tape(150, 150, -8, 170)}
  <div class="ab hand" style="left:430px;top:210px;font-size:150px;line-height:1;color:#fff;rotate:-6deg;z-index:6;text-shadow:0 6px 0 rgba(10,25,48,.25)">signs</div>
  ${label(430, 380, fs(104), 'Claude built', -2)}
  ${label(300, 510, fs(104), 'your website', 1.5)}
  ${crop('restaurant', [180, 160, 1080, 720], 140, 700, 800, { rot: 3, rings: heroRings, ringColor: SKY, z: 4 })}
  ${tape(480, 698, 5, 200)}
  ${label(270, 1290, 58, 'How many can you spot?', -3, '#fff', NAVY).replace('z-index:6', 'z-index:12')}
  ${sparkle(930, 110, 70)}${sparkle(980, 210, 40)}${sparkle(60, 600, 50)}${sparkle(860, 640, 46)}
  ${grain}
</div>`;
// Start-over cover (2026-12-10), from her ref 6 (cut-out ransom-note words, big star shape, collage scraps, paper grain):
// each title word on its own paper scrap; the "evidence" = small circled scraps of real Claude-built pages.
const scrap = (x, y, html, { rot = 0, bg = '#fff', c = NAVY, font = 'Jost', w = 800, fs = 120, pad = '6px 24px 12px', z = 6, seed = 1 } = {}) => {
  const j = (i) => ((Math.sin(seed * 9.7 + i * 3.1) + 1) * 2.2).toFixed(1);
  const clip = `polygon(0 ${j(1)}%,${30 + +j(2)}% 0,${70 - +j(3)}% ${j(4)}%,100% 0,${100 - +j(5)}% ${50 + +j(6)}%,100% 100%,${60 + +j(7)}% ${100 - +j(8)}%,${20 + +j(9)}% 100%,0 100%,${j(10)}% 50%)`;
  return `<div class="ab" style="left:${x}px;top:${y}px;rotate:${rot}deg;z-index:${z};filter:drop-shadow(0 10px 14px rgba(10,25,48,.28))"><div style="background:${bg};color:${c};font-family:${font};font-weight:${w};font-size:${fs}px;line-height:1;padding:${pad};clip-path:${clip};white-space:nowrap">${html}</div></div>`;
};
const bigStar = (x, y, w, c, rot = 0) => `<svg class="ab" viewBox="0 0 100 100" style="left:${x}px;top:${y}px;width:${w}px;rotate:${rot}deg;z-index:1"><path d="M50 2 L61 38 L98 38 L68 60 L79 96 L50 74 L21 96 L32 60 L2 38 L39 38 Z" fill="${c}"/></svg>`;
COVERS.ransom = `<div class="s" style="background:${OFF}">
  ${bigStar(120, 420, 900, LIGHTSKY, 8)}
  ${scrap(70, 120, '10', { rot: -6, bg: NAVY, c: '#fff', w: 900, fs: 250, seed: 1 })}
  ${scrap(440, 170, 'signs', { rot: 4, font: "'Fraunces'", w: 600, fs: 160, seed: 2 })}
  ${scrap(60, 440, 'CLAUDE', { rot: 3, bg: SKY, c: NAVY, w: 900, fs: 150, seed: 3 })}
  ${scrap(700, 470, 'built', { rot: -5, font: "'Covered By Your Grace'", w: 400, fs: 160, pad: '0 30px 8px', seed: 4 })}
  ${scrap(110, 690, 'your', { rot: -3, font: "'Fraunces'", w: 600, fs: 140, seed: 5 })}
  ${scrap(430, 670, 'website', { rot: 2, bg: NAVY, c: '#fff', w: 900, fs: 150, seed: 6 })}
  ${c('slowEvenings', 120, 1030, 840, { rot: -4, rings: [[905, 312, 190, 75], [345, 400, 360, 95]], ringColor: NAVY, z: 5 })}
  ${tape(450, 1005, -6, 180)}
  ${grain}
</div>`;
// Copy of her picked tile (ref/9-picked-tile.webp, first tile: "meu Plano de Ação EM 2026" + arrow to a tilted label +
// a paper held at the bottom corner). Pink swapped for sky (hot pink = Mercedes only). Lots of empty space, little text.
const PF = "font-family:'Playfair Display',serif;color:" + NAVY + ";line-height:.95;letter-spacing:-.01em";
const curl = `<svg viewBox="0 0 200 200" style="width:100%;height:100%"><path d="M30 10 C 0 80, 40 150, 150 160" fill="none" stroke="${NAVY}" stroke-width="7" stroke-linecap="round"/><path d="M118 132 L 156 160 L 116 182" fill="none" stroke="${NAVY}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
COVERS.tile = `<div class="s" style="background:${SKY}">
  <div class="ab" style="left:80px;top:150px;${PF};font-weight:900;font-size:230px;-webkit-text-stroke:22px #fff;paint-order:stroke fill">10 signs</div>
  <div class="ab" style="left:84px;top:390px;${PF};font-weight:800;font-size:116px">Claude built</div>
  <div class="ab" style="left:84px;top:520px;${PF};font-weight:900;font-size:116px">YOUR WEBSITE</div>
  <div class="ab" style="left:110px;top:680px;width:190px;height:190px">${curl}</div>
  <div class="ab" style="left:320px;top:800px;rotate:-6deg;background:#fff;padding:20px 36px 26px;${PF};font-weight:800;font-size:66px;line-height:1.05;box-shadow:0 14px 24px rgba(10,25,48,.25)">Does your site<br>have these?</div>
  ${c('restHero', 470, 1010, 700, { rot: -9, rings: heroRings, ringColor: SKY, z: 4 })}
</div>`;
// Laptop cover (Mercedes 2026-12-10: "we need a computer", solid backgrounds not working). Real stock photo (Unsplash,
// Lauren Mancke, stock/objects/laptop-desk-lauren-mancke.jpg, 2400x1596); a real Claude-built homepage is mapped onto the
// screen with a perspective transform (homography computed in the page), giveaways circled; title on a taped paper note.
const LAP = fileUrl(path.join(path.dirname(P), 'stock/objects/laptop-desk-lauren-mancke.jpg'));
const ZK = 0.66, ZX = 320, ZY = 690; // zine cover: laptop cut-out (photo crop starts at x=300) scaled + placed
const LAYOUT = (process.env.COVER || 'zine') === 'zine' ? { k: ZK, ox: ZX - 300 * ZK, oy: ZY } : process.env.COVER === 'laptop' ? { k: 1440 / 1596, ox: -230 * 1440 / 1596, oy: 0 } : { k: 0.72, ox: -20, oy: 540 };
const LK = LAYOUT.k, LX = 230;
const lp = ([x, y]) => [x * LAYOUT.k + LAYOUT.ox, y * LAYOUT.k + LAYOUT.oy];
const glass = [[340, 310], [1225, 5], [1300, 355], [500, 670]].map(lp); // TL TR BR BL of the black glass, photo pixels
const inset = (q, u, v) => { const [a, b, c, d] = q; const lerp = (p1, p2, t) => [p1[0] + (p2[0] - p1[0]) * t, p1[1] + (p2[1] - p1[1]) * t];
  return lerp(lerp(a, b, u), lerp(d, c, u), v); };
const scr = [inset(glass, .025, .05), inset(glass, .975, .05), inset(glass, .975, .95), inset(glass, .025, .95)];
const homographyFor = (QQ) => `<script>
(function(){const el=document.getElementById('screen');const w=1440,h=900;const Q=${JSON.stringify(QQ)};
const src=[[0,0],[w,0],[w,h],[0,h]];const A=[],B=[];
for(let i=0;i<4;i++){const [x,y]=src[i],[u,v]=Q[i];A.push([x,y,1,0,0,0,-u*x,-u*y]);B.push(u);A.push([0,0,0,x,y,1,-v*x,-v*y]);B.push(v);}
const n=8;for(let i=0;i<n;i++){let m=i;for(let r=i+1;r<n;r++)if(Math.abs(A[r][i])>Math.abs(A[m][i]))m=r;[A[i],A[m]]=[A[m],A[i]];[B[i],B[m]]=[B[m],B[i]];
for(let r=0;r<n;r++){if(r===i)continue;const f=A[r][i]/A[i][i];for(let c=i;c<n;c++)A[r][c]-=f*A[i][c];B[r]-=f*B[i];}}
const H=B.map((b,i)=>b/A[i][i]);
el.style.transform='matrix3d('+[H[0],H[3],0,H[6],H[1],H[4],0,H[7],0,0,1,0,H[2],H[5],0,1].join(',')+')';})();
</script>`;
const homography = homographyFor(scr);
// ---------- laptop with a real page on its screen (Mercedes 2026-12-10: "put a computer/laptop image on the slides and
// show a screenshot of the page"). Same real laptop photo as the cover, cut out, black and white, turned so the screen is
// almost level; view = [vx, vy, vw] page pixels shown across the screen (vw < 1440 zooms in); rings in page pixels.
const LAPCUT = fileUrl(path.join(path.dirname(P), 'stock/objects/cut/laptop-mancke.png'));
const laptop = (name, [vx, vy, vw], rings = [], { k = 1.0, rot = 15, cx = 540, cy = 770, ringColor = SKY, video = false } = {}) => {
  const r = rot * Math.PI / 180, cs = Math.cos(r), sn = Math.sin(r);
  const tf = ([x, y]) => [x * k * cs - y * k * sn, x * k * sn + y * k * cs];
  const g0 = [[40, 310], [925, 5], [1000, 355], [200, 670]].map(tf);
  const mx = g0.reduce((a, p) => a + p[0], 0) / 4, my = g0.reduce((a, p) => a + p[1], 0) / 4, X = cx - mx, Y = cy - my;
  const g = g0.map(([x, y]) => [x + X, y + Y]);
  const Q = [inset(g, .025, .05), inset(g, .975, .05), inset(g, .975, .95), inset(g, .025, .95)];
  const sc = 1440 / vw;
  const ringHtml = rings.map(([px, py, pw, ph]) => `<div style="position:absolute;left:${(px - vx) * sc - 30}px;top:${(py - vy) * sc - 26}px;width:${pw * sc + 60}px;height:${ph * sc + 52}px">${ringSvg(ringColor)}</div>`).join('');
  return `<img class="ab" src="${LAPCUT}" style="left:${X}px;top:${Y}px;width:${1260 * k}px;transform-origin:0 0;rotate:${rot}deg;z-index:2;filter:grayscale(1) contrast(1.15) drop-shadow(0 24px 30px rgba(10,25,48,.35))">
  <div id="screen" class="ab" style="left:0;top:0;width:1440px;height:900px;transform-origin:0 0;overflow:hidden;background:#fff;z-index:3">
    <img ${video ? 'id="scroll" ' : ''}src="${SHOT(name)}" style="position:absolute;left:${-vx * sc}px;top:${-vy * sc}px;width:${1440 * sc}px">${ringHtml}
    <div style="position:absolute;inset:0;background:linear-gradient(115deg,rgba(255,255,255,.16),transparent 45%)"></div></div>
  ${homographyFor(Q)}`;
};

const pageOnScreen = (name, sy, rings) => `<div id="screen" class="ab" style="left:0;top:0;width:1440px;height:900px;transform-origin:0 0;overflow:hidden;background:#fff;z-index:3">
  <img src="${SHOT(name)}" style="position:absolute;left:0;top:${-sy}px;width:1440px">
  ${rings.map(([px, py, pw, ph]) => `<div style="position:absolute;left:${px - 30}px;top:${py - sy - 26}px;width:${pw + 60}px;height:${ph + 52}px">${ringSvg(SKY).replace('stroke-width="9"', 'stroke-width="7"')}</div>`).join('')}
  <div style="position:absolute;inset:0;background:linear-gradient(115deg,rgba(255,255,255,.18),transparent 45%)"></div></div>`;
COVERS.laptop = `<div class="s" style="background:url('${LAP}') ${-LX * LK}px 0/auto 1440px no-repeat">
  ${pageOnScreen('restaurant', 60, [[520, 196, 400, 92], [905, 312, 190, 75], [345, 400, 360, 95], [488, 750, 464, 66]])}
  <div class="ab" style="left:90px;top:880px;width:900px;background:#fff;rotate:-3deg;padding:50px 56px 56px;box-shadow:0 22px 40px rgba(10,25,48,.3);z-index:6">
    <div style="${PF};font-weight:900;font-size:150px;-webkit-text-stroke:0">10 signs</div>
    <div style="${PF};font-weight:800;font-size:84px;margin-top:6px">Claude built</div>
    <div style="${PF};font-weight:900;font-size:84px">YOUR WEBSITE</div>
  </div>
  ${tape(420, 852, -6, 220)}
  <div class="ab" style="left:600px;top:1250px;rotate:4deg;background:${SKY};padding:16px 30px 20px;${PF};font-weight:800;font-size:54px;line-height:1.05;z-index:7;box-shadow:0 12px 20px rgba(10,25,48,.25)">Does your site<br>have these?</div>
  ${homography}
</div>`;
// Collage cover closer to her refs (ref/9-picked-tile.webp rows 1-2): torn white paper strip with the heavy serif title,
// black-and-white photo panel, colour only on the screen, label boxes with white serif text, hand arrow.
const torn = (n, amp, seed) => Array.from({ length: n + 1 }, (_, i) => `${(i * 100 / n).toFixed(1)}% ${(100 - amp * (1 + Math.sin(i * 2.3 + seed) * Math.cos(i * 0.7 + seed * 3)) / 2).toFixed(1)}%`).reverse().join(',');
const lbl = (x, y, t, rot, bg = SKY) => `<div class="ab" style="left:${x}px;top:${y}px;rotate:${rot}deg;background:${bg};color:#fff;padding:12px 28px 16px;${PF.replace('color:' + NAVY, '')};color:#fff;font-weight:800;font-size:58px;z-index:8;white-space:nowrap;box-shadow:0 10px 18px rgba(10,25,48,.3)">${t}</div>`;
COVERS.collage = `<div class="s" style="background:${NAVY}">
  <div class="ab" style="inset:0;background:url('${LAP}') ${LAYOUT.ox}px ${LAYOUT.oy}px/${2400 * LAYOUT.k}px auto no-repeat;filter:grayscale(1) contrast(1.05) brightness(.92)"></div>
  ${pageOnScreen('restaurant', 60, [[520, 196, 400, 92], [905, 312, 190, 75], [345, 400, 360, 95], [488, 750, 464, 66]])}
  <div class="ab" style="left:-20px;top:-20px;width:1120px;height:640px;background:#fff;rotate:-1.5deg;clip-path:polygon(0 0,100% 0,${torn(28, 7, 1.3)});z-index:6;padding:90px 0 0 90px;box-shadow:0 10px 30px rgba(0,0,0,.3)">
    <div style="${PF};font-weight:900;font-size:200px">10 signs</div>
    <div style="${PF};font-weight:800;font-size:104px;margin-top:4px">Claude built</div>
    <div style="${PF};font-weight:900;font-size:104px">YOUR WEBSITE</div>
  </div>
  ${lbl(40, 1150, 'Does your site', -4)}
  ${lbl(90, 1240, 'have these?', 2, NAVY)}
  <div class="ab" style="left:470px;top:1050px;width:200px;height:146px;rotate:-70deg;z-index:9">${arrow.replaceAll(NAVY, '#fff')}</div>
  ${homography}
</div>`;
// Zine cover (Mercedes 2026-12-10, ref/10-zine-grid.webp, the "5 RAZÕES PARA" + "COMO FAZER" tiles): condensed caps (Anton),
// big coloured number, navy bar label, black-and-white cut-out object (the laptop) with the screen in colour, sky circle
// behind it, simple doodles, paper grain. Clean edges only (no torn/jagged paper).
const AN = "font-family:Anton,sans-serif;line-height:.9;letter-spacing:.005em;text-transform:uppercase";
const bolt = (x, y, w, c, rot = 0) => `<svg class="ab" viewBox="0 0 60 100" style="left:${x}px;top:${y}px;width:${w}px;rotate:${rot}deg;z-index:7"><path d="M36 4 L10 54 L30 54 L20 96 L52 38 L32 38 Z" fill="none" stroke="${c}" stroke-width="5" stroke-linejoin="round"/></svg>`;
const aster = (x, y, w, c) => `<svg class="ab" viewBox="0 0 100 100" style="left:${x}px;top:${y}px;width:${w}px;z-index:7"><g stroke="${c}" stroke-width="9" stroke-linecap="round"><path d="M50 8V92M14 29L86 71M14 71L86 29"/></g></svg>`;
const bigArrow = `<svg viewBox="0 0 220 220" style="width:100%;height:100%;overflow:visible"><path d="M20 20 C 40 120, 110 170, 190 170" fill="none" stroke="${NAVY}" stroke-width="12" stroke-linecap="round"/><path d="M150 130 L 194 170 L 146 204" fill="none" stroke="${NAVY}" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
COVERS.zine = `<div class="s" style="background:#f1efea">
  <div class="ab" style="left:560px;top:820px;width:640px;height:640px;border-radius:50%;background:${SKY};z-index:1"></div>
  <div class="ab" style="left:60px;top:70px;${AN};font-size:270px;color:${SKY};z-index:4">10 signs</div>
  <div class="ab" style="left:62px;top:330px;${AN};font-size:176px;color:${NAVY};z-index:4">Claude built</div>
  <div class="ab" style="left:62px;top:495px;${AN};font-size:176px;color:${NAVY};z-index:4">your website</div>
  <div class="ab" style="left:60px;top:705px;background:${NAVY};color:#fff;font-family:Jost;font-weight:700;font-size:46px;letter-spacing:.02em;padding:14px 30px;z-index:6">DOES YOUR SITE HAVE THESE?</div>
  <img class="ab" src="${fileUrl(path.join(path.dirname(P), 'stock/objects/cut/laptop-mancke.png'))}" style="left:${ZX}px;top:${ZY}px;width:${1260 * ZK}px;z-index:2;filter:grayscale(1) contrast(1.15) drop-shadow(0 24px 30px rgba(10,25,48,.35))">
  ${pageOnScreen('restaurant', 60, [[520, 196, 400, 92], [905, 312, 190, 75], [345, 400, 360, 95], [488, 750, 464, 66]])}
  <div class="ab" style="left:120px;top:800px;width:230px;height:230px;z-index:8">${bigArrow}</div>
  ${bolt(960, 640, 70, NAVY, 12)}${aster(110, 1180, 90, SKY)}${aster(40, 640, 50, NAVY)}
  ${grain}
  ${homography}
</div>`;
slides[1] = COVERS[process.env.COVER || 'zine'];

// ---------- slides 2-13 in the approved zine look (cover OK'd 2026-12-10) ----------
// Anton caps headings, big number, a bar label for the one-line explanation, clean framed screenshots with a flat
// offset shadow, simple doodles, paper grain. Backgrounds rotate paper / navy / sky like her zine grid. No handwriting
// (she couldn't read it), no torn edges, no single coloured word (that's giveaway 3).
const T = {
  paper: { bg: 'background:#f1efea', num: SKY, title: NAVY, barBg: NAVY, barC: '#fff', line: NAVY, shad: SKY, doodle: NAVY },
  navy: { bg: `background:${NAVY}`, num: SKY, title: '#fff', barBg: SKY, barC: NAVY, line: '#fff', shad: SKY, doodle: SKY },
  sky: { bg: `background:${SKY}`, num: NAVY, title: NAVY, barBg: NAVY, barC: '#fff', line: NAVY, shad: NAVY, doodle: '#fff' },
};
const fr = (t) => ({ line: t.line, shad: t.shad });
const zhead = (n, title, sub, t) => `<div class="ab" style="left:60px;top:60px;width:960px;z-index:5">
  <div style="display:flex;gap:34px;align-items:flex-start">
    <div style="${AN};font-size:330px;line-height:.8;color:${t.num}">${n}</div>
    <div style="${AN};font-size:108px;line-height:.95;color:${t.title};padding-top:6px">${title}</div></div>
  <div style="display:inline-block;margin-top:34px;background:${t.barBg};color:${t.barC};font-family:Jost;font-weight:600;font-size:42px;line-height:1.2;padding:14px 28px">${sub}</div></div>`;
const tag = (x, y, text, bg, c, rot = 0) => `<div class="ab" style="left:${x}px;top:${y}px;rotate:${rot}deg;background:${bg};color:${c};font-family:Jost;font-weight:700;font-size:46px;letter-spacing:.02em;text-transform:uppercase;padding:12px 28px;z-index:9;white-space:nowrap">${text}</div>`;
const blob = (x, y, w, c) => `<div class="ab" style="left:${x}px;top:${y}px;width:${w}px;height:${w}px;border-radius:50%;background:${c};z-index:1"></div>`;
const zslide = (t, html) => `<div class="s" style="${t.bg}">${html}${grain}</div>`;
const ar = (x, y, w, c, rot = 0) => `<div class="ab" style="left:${x}px;top:${y}px;width:${w}px;height:${w}px;rotate:${rot}deg;z-index:8">${bigArrow.replaceAll(NAVY, c)}</div>`;

// 2 Second hook
slides[2] = zslide(T.navy, `
  <div class="ab" style="left:60px;top:150px;${AN};font-size:165px;line-height:.92;color:#fff;z-index:4">Using Claude<br>to build your<br>website?</div>
  <div class="ab" style="left:60px;top:800px;width:900px;background:#f1efea;color:${NAVY};padding:56px 60px;font-weight:700;font-size:64px;line-height:1.12;z-index:4;box-shadow:14px 14px 0 ${SKY}">Take these 10 things out before anyone sees it.</div>
  ${tag(560, 1180, 'swipe for all 10', SKY, NAVY, -3)}
  ${bolt(920, 640, 90, SKY, 12)}${aster(80, 1230, 90, SKY)}`);

// Straight-on screen (Mercedes 2026-12-10: the angled laptop made the page unreadable; "full screen/page recordings or
// just the top screen, no keyboard"). The page fills a big flat 16:10 screen; view = [vx, vy, vw] page pixels across it.
const FLAT = { x: 40, y: 590, w: 1000 };
const flat = (t, name, [vx, vy, vw], rings = [], { ringColor = SKY, video = false } = {}) => {
  const sc = FLAT.w / vw, h = Math.round(FLAT.w * 10 / 16);
  const ringHtml = rings.map(([px, py, pw, ph]) => `<div style="position:absolute;left:${(px - vx) * sc - 24}px;top:${(py - vy) * sc - 20}px;width:${pw * sc + 48}px;height:${ph * sc + 40}px">${ringSvg(ringColor)}</div>`).join('');
  return `<div class="ab" style="left:${FLAT.x}px;top:${FLAT.y}px;width:${FLAT.w + 12}px;height:${h + 12}px;border:6px solid ${t.line};box-shadow:14px 14px 0 ${t.shad};background:#fff;z-index:3">
    <div style="position:absolute;inset:0;overflow:hidden"><img ${video ? 'id="scroll" ' : ''}src="${SHOT(name)}" style="position:absolute;left:${-vx * sc}px;top:${-vy * sc}px;width:${1440 * sc}px">${ringHtml}</div></div>`;
};

// 3 Eyebrow text
slides[3] = zslide(T.paper, `
  ${zhead(1, 'Eyebrow<br>text', 'Tiny spaced-out capitals on top of a heading.', T.paper)}
  ${blob(640, 1000, 600, SKY)}
  ${flat(T.paper, 'restaurant', [420, 3460, 600], [[655, 3522, 130, 24]])}
  ${tag(80, 1290, 'on every section', NAVY, '#fff', -3)}`);

// 4 Decorative lines
slides[4] = zslide(T.navy, `
  ${zhead(2, 'Decorative<br>lines', "Little dividers that don't separate anything.", T.navy)}
  ${flat(T.navy, 'restaurant', [180, 3460, 1080], [[575, 3640, 290, 32], [230, 3716, 315, 22]])}
  ${tag(80, 1290, 'three on one screen', SKY, NAVY, -3)}`);

// 5 One word set apart
slides[5] = zslide(T.sky, `
  ${zhead(3, 'One word<br>set apart', 'In italics, in a new colour, or both.', T.sky)}
  ${flat(T.sky, 'restaurant', [260, 220, 920], [[905, 312, 190, 75], [345, 400, 360, 95]], { ringColor: NAVY })}
  ${c('directory', 560, 1235, 460, { rot: 3, rings: [[90, 240, 320, 80]], ringColor: NAVY, ...fr(T.sky), z: 6 })}`);

// 6 Two buttons in the hero
slides[6] = zslide(T.paper, `
  ${zhead(4, 'Two buttons<br>in the hero', 'Side by side: one filled, one outlined.', T.paper)}
  ${blob(-180, 760, 620, SKY)}
  ${flat(T.paper, 'restaurant', [260, 420, 920], [[448, 742, 544, 86]])}
  ${c('saasButtons', 80, 1260, 600, { rot: -2, ...fr(T.paper), z: 6 })}`);

// 7 Em dashes
slides[7] = zslide(T.navy, `
  ${zhead(5, 'Em<br>dashes', 'One of these example pages has 69 of them.', T.navy)}
  ${flat(T.navy, 'saas', [300, 160, 900], [[705, 318, 100, 36]])}
  <div class="ab" style="left:60px;top:1225px;${AN};font-size:190px;color:${SKY};z-index:6">69</div>
  ${tag(300, 1300, 'dashes on one page', SKY, NAVY, -3)}`);

// 8 Arrows
slides[8] = zslide(T.sky, `
  ${zhead(6, 'An arrow on<br>every button', 'Even when it goes nowhere new.', T.sky)}
  ${flat(T.sky, 'abarank', [20, 380, 760], [[80, 675, 580, 80]], { ringColor: NAVY })}`);

// 10 Overexplaining
slides[10] = zslide(T.navy, `
  ${zhead(8, 'Over-<br>explaining', 'A little reassurance tucked into every sentence.', T.navy)}
  ${flat(T.navy, 'landearly', [60, 2200, 820], [[105, 2322, 385, 58], [300, 2488, 360, 40]])}
  ${tag(80, 1290, 'nobody asked', SKY, NAVY, -3)}`);

// 12 Checkmark promises
slides[12] = zslide(T.paper, `
  ${zhead(10, 'Checkmark<br>promises', 'A row of tiny reassurances under the buttons.', T.paper)}
  ${blob(600, 900, 620, SKY)}
  ${flat(T.paper, 'landearly', [790, 240, 640], [[835, 370, 560, 80]])}`);

// 13 CTA: a savable checklist of all 10 (zine checklist tile). Keyword still to confirm with Mercedes.
slides[13] = zslide(T.sky, `
  <div class="ab" style="left:60px;top:60px;${AN};font-size:150px;line-height:.92;color:${NAVY};z-index:4">Check before<br>you publish</div>
  <div class="ab" style="left:60px;top:390px;width:960px;background:#fff;padding:20px 50px 24px 20px;z-index:4;box-shadow:14px 14px 0 ${NAVY};border:6px solid ${NAVY};color:${NAVY}"><div style="display:flex;align-items:center;gap:26px;height:78px;border-bottom:3px solid #e4e0d8"><span style="${AN};font-size:58px;color:${SKY};width:76px;text-align:right">1</span><span style="font-weight:600;font-size:46px">Eyebrow text</span></div><div style="display:flex;align-items:center;gap:26px;height:78px;border-bottom:3px solid #e4e0d8"><span style="${AN};font-size:58px;color:${SKY};width:76px;text-align:right">2</span><span style="font-weight:600;font-size:46px">Decorative lines</span></div><div style="display:flex;align-items:center;gap:26px;height:78px;border-bottom:3px solid #e4e0d8"><span style="${AN};font-size:58px;color:${SKY};width:76px;text-align:right">3</span><span style="font-weight:600;font-size:46px">One word set apart</span></div><div style="display:flex;align-items:center;gap:26px;height:78px;border-bottom:3px solid #e4e0d8"><span style="${AN};font-size:58px;color:${SKY};width:76px;text-align:right">4</span><span style="font-weight:600;font-size:46px">Two buttons in the hero</span></div><div style="display:flex;align-items:center;gap:26px;height:78px;border-bottom:3px solid #e4e0d8"><span style="${AN};font-size:58px;color:${SKY};width:76px;text-align:right">5</span><span style="font-weight:600;font-size:46px">Em dashes</span></div><div style="display:flex;align-items:center;gap:26px;height:78px;border-bottom:3px solid #e4e0d8"><span style="${AN};font-size:58px;color:${SKY};width:76px;text-align:right">6</span><span style="font-weight:600;font-size:46px">Arrows on every button</span></div><div style="display:flex;align-items:center;gap:26px;height:78px;border-bottom:3px solid #e4e0d8"><span style="${AN};font-size:58px;color:${SKY};width:76px;text-align:right">7</span><span style="font-weight:600;font-size:46px">Boxes around everything</span></div><div style="display:flex;align-items:center;gap:26px;height:78px;border-bottom:3px solid #e4e0d8"><span style="${AN};font-size:58px;color:${SKY};width:76px;text-align:right">8</span><span style="font-weight:600;font-size:46px">Overexplaining</span></div><div style="display:flex;align-items:center;gap:26px;height:78px;border-bottom:3px solid #e4e0d8"><span style="${AN};font-size:58px;color:${SKY};width:76px;text-align:right">9</span><span style="font-weight:600;font-size:46px">Sections taller than the screen</span></div><div style="display:flex;align-items:center;gap:26px;height:78px;border-bottom:3px solid #e4e0d8"><span style="${AN};font-size:58px;color:${SKY};width:76px;text-align:right">10</span><span style="font-weight:600;font-size:46px">Checkmark promises</span></div></div>
  <div class="ab" style="left:60px;top:1250px;background:${NAVY};color:#fff;font-family:Jost;font-weight:600;font-size:46px;line-height:1.2;padding:18px 30px;white-space:nowrap;z-index:5">Save this. Ask Claude to leave all 10 out.</div>`);

// ---------- video slides: a screen window that scrolls through a page ----------
const VIDEO = {
  9: { t: T.paper, n: 7, title: 'A box around<br>everything', sub: 'Every point gets its own card.', shot: 'saas', from: 700, to: 5300, note: 'box, box, box' },
  11: { t: T.sky, n: 9, title: 'Sections taller<br>than your screen', sub: 'You keep scrolling and it still hasn\u2019t ended.', shot: 'landearly', from: 1900, to: 6400, note: 'still scrolling' },
};
const SCREEN = { w: 1000 }; // the page scrolls inside the laptop screen (virtual 1440 wide)
const videoSlide = (v) => zslide(v.t, `
    ${zhead(v.n, v.title, v.sub, v.t)}
    ${flat(v.t, v.shot, [0, v.from, 1440], [], { video: true })}
    ${tag(80, 1290, v.note, v.t.barBg, v.t.barC, -3)}`);

const out = path.join(P, 'scrapbook', ID);
mkdirSync(out, { recursive: true });
const only = process.argv[2] ? process.argv[2].split(',').map(Number) : null;
const want = (n) => !only || only.includes(n);
const page = async (browser, n, body) => {
  const f = path.join(out, `slide-${n}.html`);
  writeFileSync(f, `<!doctype html><html><head><meta charset="utf-8"><link rel="stylesheet" href="${fonts}"><style>${css}</style></head><body>${body}</body></html>`);
  const p = await browser.newPage();
  await p.setViewport({ width: 1080, height: 1440 });
  await p.goto(fileUrl(f), { waitUntil: 'networkidle0' });
  await p.evaluate(() => document.fonts.ready);
  return p;
};

const browser = await launch();
for (const [n, body] of Object.entries(slides).map(([n, b]) => [Number(n), b]).filter(([n]) => want(n))) {
  const p = await page(browser, n, body);
  await p.screenshot({ path: path.join(out, `slide-${n}.png`), clip: { x: 0, y: 0, width: 1080, height: 1440 } });
  await p.close();
  console.log(path.join(out, `slide-${n}.png`));
}
const FPS = 30, HOLD = 1.0, SCROLL = 7;
for (const [n, v] of Object.entries(VIDEO).map(([n, v]) => [Number(n), v]).filter(([n]) => want(n))) {
  const p = await page(browser, n, videoSlide(v));
  await p.screenshot({ path: path.join(out, `slide-${n}.png`), clip: { x: 0, y: 0, width: 1080, height: 1440 } }); // poster frame
  const tmp = path.join(out, `frames-${n}`);
  if (existsSync(tmp)) rmSync(tmp, { recursive: true });
  mkdirSync(tmp);
  const k = SCREEN.w / 1440, total = Math.round((HOLD * 2 + SCROLL) * FPS);
  for (let i = 0; i < total; i++) {
    const t = Math.min(1, Math.max(0, (i / FPS - HOLD) / SCROLL));
    const e = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
    const y = v.from + (v.to - v.from) * e;
    await p.evaluate((top) => { document.getElementById('scroll').style.top = top + 'px'; }, -y * k);
    await p.screenshot({ path: path.join(tmp, `f${String(i).padStart(4, '0')}.jpg`), type: 'jpeg', quality: 92, clip: { x: 0, y: 0, width: 1080, height: 1440 } });
  }
  await p.close();
  const mp4 = path.join(out, `slide-${n}.mp4`);
  execFileSync(FFMPEG, ['-y', '-loglevel', 'error', '-framerate', String(FPS), '-i', path.join(tmp, 'f%04d.jpg'), '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '18', '-movflags', '+faststart', mp4]);
  rmSync(tmp, { recursive: true });
  console.log(mp4);
}
await browser.close();
