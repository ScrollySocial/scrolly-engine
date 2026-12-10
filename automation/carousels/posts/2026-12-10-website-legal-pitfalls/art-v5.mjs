// v5 sample: Mercedes's zine reference (2026-12-09, black/white/pink template grid: torn paper, condensed caps,
// B&W cut-outs with doodles, label bars, checklists, hands holding things). Done in brand colours: navy for black,
// sky for pink, off-white paper. Her idea: a judge on the cover -> Lady Justice statue (no CC0 judge photo exists that
// isn't a real public figure). Photos: OneDrive stock/legal (CC0/PD, credits.json).
// Usage (from automation/carousels): node posts/2026-12-10-website-legal-pitfalls/art-v5.mjs  -> slide-v5-N.png
import path from 'node:path';
import { writeFileSync, mkdirSync } from 'node:fs';
import { fileUrl, launch, cfg } from '../../lib/common.mjs';

const ID = '2026-12-10-website-legal-pitfalls';
const P = cfg('media').photosDir;
const L = (f) => fileUrl(path.join(path.dirname(P), 'stock/legal', f));
const NAVY = '#0a1930', SKY = '#4da3ff', OFF = '#f2efe8';
const fonts = 'https://fonts.googleapis.com/css2?family=Anton&family=Jost:wght@400;500;600;700&family=Covered+By+Your+Grace&display=block';

const grain = `url(data:image/svg+xml,%3Csvg%20xmlns=%27http://www.w3.org/2000/svg%27%20width=%27300%27%20height=%27300%27%3E%3Cfilter%20id=%27n%27%3E%3CfeTurbulence%20type=%27fractalNoise%27%20baseFrequency=%27.85%27%20numOctaves=%272%27/%3E%3CfeColorMatrix%20values=%270%200%200%200%200%200%200%200%200%200%200%200%200%200%200%200%200%200%20.13%200%27/%3E%3C/filter%3E%3Crect%20width=%27300%27%20height=%27300%27%20filter=%27url%28%23n%29%27/%3E%3C/svg%3E)`;
// torn-paper edge: jagged polygon, seeded so renders repeat
function torn(seed, { top = true, bottom = true, left = false, right = false, amp = 16 } = {}) {
  let s = seed; const r = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
  const pts = []; const n = 40;
  for (let i = 0; i <= n; i++) pts.push(`${(i / n) * 100}% ${top ? r() * amp : 0}px`);
  for (let i = 0; i <= n; i++) pts.push(`calc(100% - ${right ? r() * amp : 0}px) ${(i / n) * 100}%`);
  for (let i = n; i >= 0; i--) pts.push(`${(i / n) * 100}% calc(100% - ${bottom ? r() * amp : 0}px)`);
  for (let i = n; i >= 0; i--) pts.push(`${left ? r() * amp : 0}px ${(i / n) * 100}%`);
  return `clip-path:polygon(${pts.join(',')})`;
}
const css = `*{margin:0;padding:0;box-sizing:border-box}
.s{position:relative;width:1080px;height:1440px;overflow:hidden;font-family:Jost,sans-serif;color:${NAVY}}
.ab{position:absolute}
.cap{font-family:Anton,sans-serif;text-transform:uppercase;line-height:.92;letter-spacing:.005em}
.hand{font-family:'Covered By Your Grace',cursive;line-height:.95;white-space:nowrap}
.bar{display:inline-block;font-family:Anton,sans-serif;text-transform:uppercase;letter-spacing:.04em;padding:10px 26px}
.bw{filter:grayscale(1) contrast(1.35) brightness(1.05) drop-shadow(0 18px 22px rgba(0,0,0,.35))}
.body{font-weight:500;font-size:40px;line-height:1.3}
.paper{background-color:${OFF};background-image:${grain}}`;
const doodle = {
  shades: (c) => `<svg viewBox="0 0 220 70"><path d="M8 18 Q110 6 212 18" fill="none" stroke="${c}" stroke-width="7" stroke-linecap="round"/><path d="M18 20 Q20 60 60 58 Q94 56 98 24 Z M122 24 Q126 56 160 58 Q200 60 202 20 Z" fill="${c}" stroke="${c}" stroke-width="6" stroke-linejoin="round"/><path d="M98 26 Q110 18 122 26" fill="none" stroke="${c}" stroke-width="6"/></svg>`,
  crown: (c) => `<svg viewBox="0 0 160 120"><path d="M14 100 L10 30 L48 66 L80 12 L112 66 L150 30 L146 100 Z" fill="none" stroke="${c}" stroke-width="7" stroke-linejoin="round" stroke-linecap="round"/><circle cx="80" cy="10" r="7" fill="${c}"/></svg>`,
  bolt: (c) => `<svg viewBox="0 0 80 140"><path d="M50 6 L14 76 L42 76 L26 134 L68 58 L40 58 Z" fill="none" stroke="${c}" stroke-width="7" stroke-linejoin="round"/></svg>`,
  asterisk: (c) => `<svg viewBox="0 0 100 100"><path d="M50 8 V92 M14 28 L86 72 M86 28 L14 72" stroke="${c}" stroke-width="9" stroke-linecap="round"/></svg>`,
  ring: (c) => `<svg viewBox="0 0 300 160" preserveAspectRatio="none"><path d="M150 18 C 60 14, 12 60, 22 96 C 34 140, 150 150, 236 132 C 300 116, 296 52, 232 30 C 196 18, 140 16, 98 26" fill="none" stroke="${c}" stroke-width="8" stroke-linecap="round"/></svg>`,
  underline: (c) => `<svg viewBox="0 0 600 40" preserveAspectRatio="none"><path d="M6 28 C 150 8, 420 6, 594 22" fill="none" stroke="${c}" stroke-width="9" stroke-linecap="round"/></svg>`,
};
const d = (k, x, y, w, h, c, rot = 0, z = 9) => `<div class="ab" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px;rotate:${rot}deg;z-index:${z}">${doodle[k](c)}</div>`;
const label = (x, y, t, bg, c, fs = 34, rot = 0) => `<div class="ab" style="left:${x}px;top:${y}px;rotate:${rot}deg;z-index:8"><span class="bar" style="background:${bg};color:${c};font-size:${fs}px">${t}</span></div>`;

const slides = [
  // cover
  `<div class="s" style="background-color:${NAVY};background-image:${grain}">
    <div class="ab paper" style="left:-20px;top:1010px;width:1120px;height:460px;rotate:-3deg;${torn(11, { amp: 22 })};background-color:${SKY}"></div>
    ${label(70, 70, 'small business owners', SKY, NAVY, 30)}
    <div class="ab cap" style="left:66px;top:140px;font-size:178px;color:${OFF}">Website<br><span style="color:${SKY}">Legal<br>Pitfalls</span></div>
    ${label(70, 700, 'you Need to Know!', OFF, NAVY, 52, -2)}
    <img class="ab bw" src="${L('cut/lady-justice.png')}" style="left:160px;top:470px;width:1180px;z-index:5">
    ${d('shades', 610, 700, 170, 54, SKY, -6)}
    ${d('crown', 650, 615, 110, 84, SKY, -4)}
    ${d('bolt', 960, 210, 70, 120, SKY, 12)}${d('asterisk', 870, 120, 70, 70, OFF, 0)}
    <div class="ab" style="left:60px;top:1100px;width:400px;height:250px;border-radius:50%;background:${OFF};rotate:-6deg;display:flex;align-items:center;justify-content:center;text-align:center;z-index:8"><span style="font-weight:600;font-size:34px;line-height:1.2">8 things to check<br>on your site</span></div>
  </div>`,
  // tab order
  `<div class="s paper">
    <div class="ab" style="left:0;top:0;width:1080px;height:300px;background:${SKY};${torn(5, { top: false, amp: 24 })}"></div>
    <div class="ab cap" style="left:66px;top:70px;font-size:220px;color:${NAVY};z-index:4">Press <span style="color:${OFF};-webkit-text-stroke:0">Tab</span></div>
    ${d('underline', 60, 300, 640, 40, SKY, -1)}
    <div class="ab body" style="left:70px;top:370px;width:900px">Put your mouse away. You should reach every link and button, in an order that makes sense.</div>
    <div class="ab" style="left:80px;top:640px;width:920px;background:#fff;padding:18px;rotate:2deg;box-shadow:0 26px 40px rgba(10,25,48,.3);z-index:3;${torn(9, { top: false, amp: 14 })}">
      <img src="${L('keyboard-finger.jpg')}" style="width:100%;display:block;filter:grayscale(1) contrast(1.3)"></div>
    ${d('ring', 370, 645, 270, 160, SKY, 2)}
    <div class="ab hand" style="left:690px;top:570px;font-size:76px;color:${NAVY};rotate:-6deg;z-index:9">this one!</div>
    ${label(70, 1300, 'try it on your site right now', NAVY, OFF, 40, -1.5)}
    ${d('bolt', 960, 1240, 60, 100, SKY, 14)}
  </div>`,
  // widgets
  `<div class="s" style="background-color:${SKY};background-image:${grain}">
    <div class="ab" style="left:50px;top:110px;width:980px;padding:70px 60px 80px;background-color:${NAVY};background-image:${grain};rotate:-1.5deg;${torn(21, { left: true, right: true, amp: 20 })}">
      <div class="cap" style="font-size:118px;color:${OFF}">Attention:</div>
      <div class="cap" style="font-size:104px;color:${SKY};margin-top:10px">A widget won't<br>fix your site</div>
    </div>
    ${d('ring', 478, 280, 300, 126, OFF, -2)}
    <div class="ab paper body" style="left:90px;top:720px;width:700px;padding:120px 50px 60px;rotate:2deg;box-shadow:0 20px 34px rgba(10,25,48,.3);z-index:4;${torn(31, { amp: 14 })}">In 2025 the FTC made accessiBe pay $1 million over claims its AI tool could make any site compliant.</div>
    <img class="ab bw" src="${L('cut/bandaid.png')}" style="left:290px;top:650px;width:330px;rotate:-6deg;z-index:5">
    ${label(90, 1150, 'fix the site itself', NAVY, OFF, 64, -2)}${d('bolt', 820, 1120, 80, 140, NAVY, 14)}
    ${d('asterisk', 900, 1290, 90, 90, NAVY)}
  </div>`,
];

const out = path.join(P, 'scrapbook', ID);
mkdirSync(out, { recursive: true });
const b = await launch(); const pg = await b.newPage();
await pg.setViewport({ width: 1080, height: 1440 });
for (const [i, body] of slides.entries()) {
  const f = path.join(out, `slide-v5-${i + 1}.html`);
  writeFileSync(f, `<!doctype html><html><head><meta charset="utf-8"><link rel="stylesheet" href="${fonts}"><style>${css}</style></head><body>${body}</body></html>`);
  await pg.goto(fileUrl(f), { waitUntil: 'networkidle0' });
  await pg.evaluate(() => document.fonts.ready);
  await pg.screenshot({ path: path.join(out, `slide-v5-${i + 1}.png`), clip: { x: 0, y: 0, width: 1080, height: 1440 } });
  console.log(`slide-v5-${i + 1}.png`);
}
await b.close();
