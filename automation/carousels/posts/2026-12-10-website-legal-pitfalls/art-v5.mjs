// Zine look from Mercedes's template grid (2026-12-09, black/white/pink: torn paper, condensed caps, B&W cut-outs
// with doodles, label bars, checklists, hands holding things). Done in brand colours: navy for black, sky for pink,
// off-white paper. Cover = a real US judge (her ask): Judge John Ford, 1915, public-domain LOC photo, sunglasses on his eyes.
// Tab slide = only the real Tab and Return keys (her ask), cropped from keyboard photos.
// Photos: OneDrive stock/legal (CC0/PD, credits.json). Renders slide-N.png (final) into photos/scrapbook/<id>/.
// Usage (from automation/carousels): node posts/2026-12-10-website-legal-pitfalls/art-v5.mjs [1,5]
import path from 'node:path';
import { writeFileSync, mkdirSync } from 'node:fs';
import { fileUrl, launch, cfg } from '../../lib/common.mjs';

const ID = '2026-12-10-website-legal-pitfalls';
const P = cfg('media').photosDir;
const L = (f) => fileUrl(path.join(path.dirname(P), 'stock/legal', f));
const NAVY = '#0a1930', SKY = '#4da3ff', OFF = '#f2efe8';
const fonts = 'https://fonts.googleapis.com/css2?family=Anton&family=Jost:wght@400;500;600;700&family=Courier+Prime:wght@700&family=Covered+By+Your+Grace&display=block';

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
.type{font-family:'Courier Prime',monospace;font-weight:700}
.bar{display:inline-block;font-family:Anton,sans-serif;text-transform:uppercase;letter-spacing:.04em;padding:10px 26px;white-space:nowrap}
.bw{filter:grayscale(1) contrast(1.3) brightness(1.04) drop-shadow(0 18px 22px rgba(0,0,0,.35))}
.sh{filter:drop-shadow(0 18px 22px rgba(0,0,0,.35))}
.body{font-weight:500;font-size:42px;line-height:1.28}
.paper{background-color:${OFF};background-image:${grain}}
.ringed{position:relative;display:inline-block}
.ringed svg{position:absolute;left:-22%;top:-20%;width:130%;height:136%}`;
const doodle = {
  shades: (c) => `<svg viewBox="0 0 220 70"><path d="M8 18 Q110 6 212 18" fill="none" stroke="${c}" stroke-width="7" stroke-linecap="round"/><path d="M18 20 Q20 60 60 58 Q94 56 98 24 Z M122 24 Q126 56 160 58 Q200 60 202 20 Z" fill="${c}" stroke="${c}" stroke-width="6" stroke-linejoin="round"/><path d="M98 26 Q110 18 122 26" fill="none" stroke="${c}" stroke-width="6"/></svg>`,
  crown: (c) => `<svg viewBox="0 0 160 120"><path d="M14 100 L10 30 L48 66 L80 12 L112 66 L150 30 L146 100 Z" fill="none" stroke="${c}" stroke-width="7" stroke-linejoin="round" stroke-linecap="round"/><circle cx="80" cy="10" r="7" fill="${c}"/></svg>`,
  bolt: (c) => `<svg viewBox="0 0 80 140"><path d="M50 6 L14 76 L42 76 L26 134 L68 58 L40 58 Z" fill="none" stroke="${c}" stroke-width="7" stroke-linejoin="round"/></svg>`,
  asterisk: (c) => `<svg viewBox="0 0 100 100"><path d="M50 8 V92 M14 28 L86 72 M86 28 L14 72" stroke="${c}" stroke-width="9" stroke-linecap="round"/></svg>`,
  ring: (c) => `<svg viewBox="0 0 300 160" preserveAspectRatio="none"><path d="M150 18 C 60 14, 12 60, 22 96 C 34 140, 150 150, 236 132 C 300 116, 296 52, 232 30 C 196 18, 140 16, 98 26" fill="none" stroke="${c}" stroke-width="8" stroke-linecap="round"/></svg>`,
  underline: (c) => `<svg viewBox="0 0 600 40" preserveAspectRatio="none"><path d="M6 28 C 150 8, 420 6, 594 22" fill="none" stroke="${c}" stroke-width="9" stroke-linecap="round"/></svg>`,
  arrow: (c) => `<svg viewBox="0 0 220 160"><path d="M14 20 C 70 30, 150 50, 176 132" fill="none" stroke="${c}" stroke-width="8" stroke-linecap="round"/><path d="M140 112 L 178 138 L 200 96" fill="none" stroke="${c}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  tick: (c) => `<svg viewBox="0 0 60 60"><circle cx="30" cy="30" r="26" fill="none" stroke="${c}" stroke-width="5"/><path d="M17 31 L27 41 L44 20" fill="none" stroke="${c}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  cross: (c) => `<svg viewBox="0 0 100 100"><path d="M18 20 C 40 44, 62 66, 84 84 M82 16 C 60 40, 40 62, 16 86" fill="none" stroke="${c}" stroke-width="10" stroke-linecap="round"/></svg>`,
};
const d = (k, x, y, w, h, c, rot = 0, z = 9) => `<div class="ab" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px;rotate:${rot}deg;z-index:${z}">${doodle[k](c)}</div>`;
const ringed = (t, c) => `<span class="ringed">${t}${doodle.ring(c)}</span>`;
const label = (x, y, t, bg, c, fs = 34, rot = 0) => `<div class="ab" style="left:${x}px;top:${y}px;rotate:${rot}deg;z-index:8"><span class="bar" style="background:${bg};color:${c};font-size:${fs}px">${t}</span></div>`;
const note = (x, y, w, html, seed, rot = 1.5, fs = 42, extra = '') => `<div class="ab paper body" style="left:${x}px;top:${y}px;width:${w}px;padding:50px 50px 60px;rotate:${rot}deg;box-shadow:0 20px 34px rgba(10,25,48,.3);z-index:4;font-size:${fs}px;${torn(seed, { amp: 14 })};${extra}">${html}</div>`;
const img = (f, x, y, w, rot = 0, cls = 'bw', z = 5) => `<img class="ab ${cls}" src="${L(f)}" style="left:${x}px;top:${y}px;width:${w}px;rotate:${rot}deg;z-index:${z}">`;
const navyG = `background-color:${NAVY};background-image:${grain}`;
const skyG = `background-color:${SKY};background-image:${grain}`;

// judge cut-out (cut/judge-ford-top.png, 1370x1010): eye centres measured at (592,244) and (724,230)
function judge(x, y, w) {
  const k = w / 1370, dx = 132 * k, dy = -14 * k;
  const gw = Math.hypot(dx, dy) / (104 / 220), gh = gw * 70 / 220; // lenses 104 apart in the 220-wide shades
  const mx = x + 658 * k, my = y + 237 * k, rot = Math.atan2(dy, dx) * 180 / Math.PI;
  return `${img('cut/judge-ford-top.png', x, y, w, 0, 'bw', 5)}${d('shades', mx - gw / 2, my - (30 / 70) * gh, gw, gh, SKY, rot, 6)}`;
}
// dark keycap like her references (Tab with both arrows, Enter with the return arrow)
const arrowR = '<svg viewBox="0 0 120 30" style="width:150px;height:36px"><path d="M4 15 H104 M84 3 L106 15 L84 27 M112 2 V28" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const arrowL = '<svg viewBox="0 0 120 30" style="width:150px;height:36px"><path d="M116 15 H16 M36 3 L14 15 L36 27 M8 2 V28" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const enterArrow = '<svg viewBox="0 0 70 50" style="width:80px;height:56px"><path d="M62 4 V28 H10 M26 12 L8 28 L26 44" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const key = (x, y, w, h, inner, rot) => `<div class="ab" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px;rotate:${rot}deg;z-index:5;border-radius:30px;background:linear-gradient(#3a3a3a,#111);padding:10px 14px 26px;box-shadow:0 26px 40px rgba(10,25,48,.4)"><div style="width:100%;height:100%;border-radius:22px;background:linear-gradient(160deg,#4a4a4a,#262626 60%);color:#fff;font-family:Jost,sans-serif;font-weight:500;padding:26px 34px;display:flex;flex-direction:column;gap:14px">${inner}</div></div>`;
const slides = [
  // 1 cover: her title word for word, the judge in sunglasses
  `<div class="s" style="${navyG}">
    <div class="ab" style="left:-20px;top:1060px;width:1120px;height:420px;rotate:-3deg;background-color:${SKY};background-image:${grain};${torn(11, { amp: 22 })}"></div>
    ${label(70, 70, 'Small Business', SKY, NAVY, 34)}
    <div class="ab cap" style="left:66px;top:150px;font-size:178px;color:${OFF};z-index:6">Website<br><span style="color:${SKY}">Legal<br>Pitfalls</span></div>
    ${label(70, 700, 'you Need to Know!', OFF, NAVY, 54, -2)}
    ${judge(150, 660, 1060)}
    ${d('bolt', 960, 180, 70, 120, SKY, 12)}${d('asterisk', 850, 110, 70, 70, OFF, 0)}
  </div>`,
  // 2 second hook: the lawsuit number
  `<div class="s" style="${skyG}">
    ${label(70, 80, 'US federal courts, 2025', NAVY, OFF, 36)}
    <div class="ab cap" style="left:58px;top:170px;font-size:330px;color:${NAVY}">3,117</div>
    <div class="ab cap" style="left:66px;top:500px;font-size:96px;color:${OFF};width:900px">website accessibility lawsuits</div>
    ${d('underline', 60, 700, 700, 40, NAVY, -1)}
    ${img('cut/gavel.png', 380, 820, 760, -8)}
    ${note(70, 900, 470, 'Here\'s what they look for <span style="white-space:nowrap">&rarr;</span>', 41, -2, 52)}
    ${d('bolt', 940, 120, 70, 120, NAVY, 14)}
  </div>`,
  // 3 alt tags
  `<div class="s paper">
    <div class="ab" style="left:0;top:0;width:1080px;height:330px;${skyG};${torn(5, { top: false, amp: 24 })}"></div>
    <div class="ab cap" style="left:66px;top:70px;font-size:220px;color:${NAVY};z-index:4">Alt <span style="color:${OFF}">tags</span></div>
    <div class="ab body" style="left:70px;top:390px;width:920px">Give every image alt text that says what it shows. Purely decorative images get an empty one.</div>
    <div class="ab" style="left:110px;top:660px;width:560px;background:#fff;padding:20px 20px 24px;rotate:-4deg;box-shadow:0 26px 40px rgba(10,25,48,.3);z-index:3">
      <img src="${L('polaroid.jpg')}" style="width:100%;display:block;filter:grayscale(1) contrast(1.25)"></div>
    <div class="ab type" style="left:520px;top:1000px;width:500px;background:${NAVY};color:${OFF};font-size:34px;line-height:1.3;padding:26px 30px;rotate:3deg;z-index:6">alt="Hand holding an instant photo"</div>
    ${d('arrow', 760, 820, 170, 124, NAVY, 60)}
    ${label(70, 1300, 'describe what it shows', NAVY, OFF, 42, -1.5)}
    ${d('asterisk', 930, 1290, 80, 80, SKY)}
  </div>`,
  // 4 site colors
  `<div class="s" style="${navyG}">
    <div class="ab cap" style="left:60px;top:70px;font-size:300px;color:${SKY}">4.5:1</div>
    ${label(70, 400, 'Site colors', OFF, NAVY, 40, -2)}
    <div class="ab body" style="left:70px;top:500px;width:920px;color:${OFF}">Text needs a contrast ratio of at least 4.5 to 1 with its background. Big headlines need 3 to 1.</div>
    <div class="ab paper" style="left:80px;top:830px;width:440px;height:330px;rotate:-3deg;display:flex;align-items:center;justify-content:center;${torn(51, { amp: 12 })}"><span style="font-weight:600;font-size:64px;color:#c3c8d0">Shop now</span></div>
    <div class="ab paper" style="left:560px;top:830px;width:440px;height:330px;rotate:3deg;display:flex;align-items:center;justify-content:center;${torn(52, { amp: 12 })}"><span style="font-weight:600;font-size:64px;color:${NAVY}">Shop now</span></div>
    ${d('cross', 410, 1080, 130, 130, SKY)}${d('tick', 880, 1090, 120, 120, SKY)}
    <div class="ab hand" style="left:100px;top:1270px;font-size:72px;color:${OFF};rotate:-3deg">pale grey fails</div>
    ${img('cut/swatches.png', 560, 1180, 480, -8, 'sh', 5)}
  </div>`,
  // 5 tab order: just the Tab and Return keys
  `<div class="s paper">
    <div class="ab" style="left:0;top:0;width:1080px;height:300px;${skyG};${torn(5, { top: false, amp: 24 })}"></div>
    <div class="ab cap" style="left:66px;top:70px;font-size:220px;color:${NAVY};z-index:4">Press <span style="color:${OFF}">Tab</span></div>
    ${d('underline', 60, 300, 640, 40, SKY, -1)}
    <div class="ab body" style="left:70px;top:370px;width:920px">Put your mouse away. You should reach every link and button, in an order that makes sense.</div>
    ${key(100, 600, 420, 300, `<span style="font-size:64px">Tab</span>${arrowR}${arrowL}`, -6)}
    <div class="ab hand" style="left:110px;top:940px;font-size:70px;color:${NAVY};rotate:-5deg">jumps to the next link</div>
    ${d('arrow', 690, 760, 200, 146, SKY, 20)}
    ${key(560, 1000, 440, 230, `<div style="display:flex;align-items:center;gap:18px;margin:auto 0">${enterArrow}<span style="font-size:64px">Enter</span></div>`, 5)}
    <div class="ab hand" style="left:250px;top:1110px;font-size:70px;color:${NAVY};rotate:-4deg">clicks it</div>
    ${label(70, 1300, 'try it on your site', NAVY, OFF, 40, -1.5)}
    ${d('bolt', 960, 560, 60, 100, SKY, 14)}
  </div>`,
  // 6 widgets
  `<div class="s" style="${skyG}">
    <div class="ab" style="left:50px;top:110px;width:980px;padding:70px 60px 80px;${navyG};rotate:-1.5deg;${torn(21, { left: true, right: true, amp: 20 })}">
      <div class="cap" style="font-size:118px;color:${OFF}">Attention:</div>
      <div class="cap" style="font-size:104px;color:${SKY};margin-top:10px">A widget ${ringed("won't", OFF)}<br>fix your site</div>
    </div>
    ${note(90, 720, 700, 'In 2025 the FTC made accessiBe pay $1 million over claims its AI tool could make any site compliant.', 31, 2, 42, 'padding-top:120px')}
    ${img('cut/bandaid.png', 290, 650, 330, -6)}
    ${label(90, 1150, 'fix the site itself', NAVY, OFF, 64, -2)}${d('bolt', 820, 1120, 80, 140, NAVY, 14)}
    ${d('asterisk', 900, 1290, 90, 90, NAVY)}
  </div>`,
  // 7 privacy policy
  `<div class="s" style="${navyG}">
    <div class="ab cap" style="left:66px;top:80px;font-size:200px;color:${OFF}">Privacy<br><span style="color:${SKY}">policy</span></div>
    ${img('cut/padlock-teal.png', 690, 90, 330, 10)}
    ${note(70, 560, 900, 'Collect emails or names? California law requires a posted privacy policy, even if your business is in another state.', 61, -1.5, 44)}
    ${label(70, 960, 'link it in your footer', SKY, NAVY, 56, -2)}
    <div class="ab" style="left:-10px;top:1110px;width:1100px;height:360px;background-color:${OFF};background-image:${grain};${torn(62, { amp: 18 })};display:flex;align-items:center;gap:56px;padding:20px 70px 0;font-weight:600;font-size:48px">
      <span>Shipping</span><span>Contact</span><span class="ringed" style="font-weight:700">Privacy Policy${doodle.ring(SKY)}</span></div>
    ${d('bolt', 960, 980, 60, 100, SKY, 14)}
  </div>`,
  // 8 images from Google
  `<div class="s paper">
    ${label(70, 80, 'Found it on Google?', NAVY, OFF, 44, -2)}
    <div class="ab cap" style="left:62px;top:180px;font-size:200px;color:${NAVY}">$750 to<br><span style="color:${SKY}">$30,000</span></div>
    <div class="ab body" style="left:70px;top:590px;width:620px">per image in copyright damages. Up to $150,000 if willful.</div>
    ${img('cut/camera-brownie.png', 330, 760, 760, 8)}
    
    <div class="ab hand" style="left:80px;top:1300px;font-size:78px;color:${NAVY};rotate:-3deg">use your own photos</div>
    ${d('asterisk', 900, 120, 80, 80, SKY)}
  </div>`,
  // 9 marketing emails: checklist
  `<div class="s" style="${skyG}">
    ${img('cut/mailbox-teal.png', 760, 60, 270, 8)}
    <div class="ab paper" style="left:70px;top:200px;width:880px;padding:80px 60px 90px;rotate:-1.5deg;box-shadow:0 24px 40px rgba(10,25,48,.3);${torn(71, { amp: 16 })};z-index:4">
      <span class="bar" style="background:${NAVY};color:${OFF};font-size:40px">Checklist</span>
      <div class="cap" style="font-size:120px;margin-top:30px">Every<br>marketing email</div>
      <div style="display:flex;flex-direction:column;gap:34px;margin-top:50px;font-weight:600;font-size:46px">
        ${['Your physical mailing address', 'A working unsubscribe link', 'Opt-outs honored within 10 business days'].map((t) => `<div style="display:flex;align-items:center;gap:26px"><span style="flex:none;width:66px;height:66px">${doodle.tick(SKY)}</span>${t}</div>`).join('')}
      </div></div>
    ${d('bolt', 80, 1230, 70, 120, NAVY, -10)}
    <div class="ab hand" style="left:430px;top:1290px;font-size:74px;color:${NAVY};rotate:-3deg">all three, every time</div>
  </div>`,
  // 10 fake reviews: hand holding a phone
  `<div class="s" style="${navyG}">
    <div class="ab cap" style="left:66px;top:80px;font-size:190px;color:${OFF}">Fake<br><span style="color:${SKY}">reviews</span></div>
    ${note(70, 520, 560, "Never buy reviews or write your own. The FTC's 2024 rule lets it fine businesses over fake reviews.", 81, -2, 40)}
    <div class="ab" style="left:600px;top:470px;width:420px;height:870px;rotate:6deg;z-index:5">
      <div class="ab" style="left:120px;top:20px;width:300px;height:640px;background:#fff;border-radius:36px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:24px">
        <div style="color:#f5b400;font-size:54px;letter-spacing:4px">&#9733;&#9733;&#9733;&#9733;&#9733;</div>
        <div style="color:#f5b400;font-size:54px;letter-spacing:4px">&#9733;&#9733;&#9733;&#9733;&#9733;</div>
        <div style="color:#f5b400;font-size:54px;letter-spacing:4px">&#9733;&#9733;&#9733;&#9733;&#9733;</div></div>
      <img src="${L('cut/hand-phone.png')}" class="ab bw" style="left:0;top:0;width:100%"></div>
    ${d('cross', 700, 560, 300, 300, SKY, 0)}
    ${label(70, 1200, 'only real customers', SKY, NAVY, 56, -2)}
    ${d('asterisk', 100, 1340, 70, 70, OFF)}
  </div>`,
  // 11 CTA (comment word to confirm with Mercedes; Save for now)
  `<div class="s paper">
    <div class="ab" style="left:0;top:0;width:1080px;height:640px;${navyG};${torn(91, { top: false, amp: 26 })}"></div>
    <div class="ab cap" style="left:66px;top:90px;font-size:260px;color:${OFF}">Save<br><span style="color:${SKY}">this</span></div>
    ${judge(380, 890, 780)}
    ${note(70, 740, 900, 'Go through your site one pitfall at a time.', 95, -1.5, 60)}
    ${d('bolt', 120, 1180, 70, 120, NAVY, -10)}
  </div>`,
];

const out = path.join(P, 'scrapbook', ID);
mkdirSync(out, { recursive: true });
const b = await launch(); const pg = await b.newPage();
await pg.setViewport({ width: 1080, height: 1440 });
const only = process.argv[2] ? process.argv[2].split(',').map(Number) : null;
for (const [i, body] of slides.entries()) {
  if (only && !only.includes(i + 1)) continue;
  const f = path.join(out, `slide-${i + 1}.html`);
  writeFileSync(f, `<!doctype html><html><head><meta charset="utf-8"><link rel="stylesheet" href="${fonts}"><style>${css}</style></head><body>${body}</body></html>`);
  await pg.goto(fileUrl(f), { waitUntil: 'networkidle0' });
  await pg.evaluate(() => document.fonts.ready);
  await pg.screenshot({ path: path.join(out, `slide-${i + 1}.png`), clip: { x: 0, y: 0, width: 1080, height: 1440 } });
  console.log(`slide-${i + 1}.png`);
}
await b.close();
