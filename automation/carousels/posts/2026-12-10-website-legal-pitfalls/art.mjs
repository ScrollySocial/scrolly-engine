// Collage slides for "Small business website legal pitfalls" (Mercedes's topic 2026-12-09: alt tags, site colors, tab
// order, 5 to 10 pitfalls). Same scrapbook look she approved on 2026-12-09-first-200-followers/art.mjs.
// Renders to photos/scrapbook/<id>/slide-N.png. Usage (from automation/carousels):
//   node posts/2026-12-10-website-legal-pitfalls/art.mjs [1,3,5]   then node scan-media.mjs
import path from 'node:path';
import { writeFileSync, mkdirSync } from 'node:fs';
import { fileUrl, launch, cfg } from '../../lib/common.mjs';
import { handStar, handBox } from '../../lib/hand.mjs';

const ID = '2026-12-10-website-legal-pitfalls';
const P = cfg('media').photosDir;
const PAPER = (f) => fileUrl(path.join(path.dirname(P), 'stock/paper', f));
const OBJ = (f) => fileUrl(path.join(path.dirname(P), 'stock/objects/cut', f));
const NAVY = '#0a1930', SKY = '#4da3ff', OFF = '#f7f3ec', PINK = '#ff3b7f';
const LIGHTSKY = 'color-mix(in srgb,#fff 38%,#4da3ff)';
const fonts = 'https://fonts.googleapis.com/css2?family=Jost:wght@400;500;600;700;800;900&family=Covered+By+Your+Grace&display=block';

const css = `*{margin:0;padding:0;box-sizing:border-box}
body{background:#fff}
.s{position:relative;width:1080px;height:1440px;overflow:hidden;font-family:Jost,sans-serif;color:${NAVY}}
.ab{position:absolute}
.hand{font-family:'Covered By Your Grace',cursive}
.sticker{font-weight:900;line-height:1.02;letter-spacing:.015em;word-spacing:.1em;color:${NAVY};-webkit-text-stroke:26px #fff;paint-order:stroke fill;text-shadow:0 8px 0 rgba(10,25,48,.18)}
.pill{display:inline-block;background:${NAVY};color:#fff;font-weight:600;border-radius:999px;padding:14px 34px;font-size:40px;letter-spacing:.01em}
.shadow{filter:drop-shadow(0 18px 22px rgba(10,25,48,.3))}
.win{background:#fff;border-radius:26px;box-shadow:0 26px 50px rgba(10,25,48,.3);overflow:hidden}
.bar{height:62px;background:#e9edf3;display:flex;align-items:center;gap:12px;padding:0 24px}
.bar i{width:20px;height:20px;border-radius:50%;background:#c9d1dc;display:block}
.url{flex:1;margin-left:18px;height:34px;border-radius:17px;background:#fff}
.code{font-family:Consolas,'Courier New',monospace;font-weight:600}`;

const G = {
  dots: `background-color:${SKY};background-image:radial-gradient(${LIGHTSKY} 11px,transparent 12px);background-size:92px 92px`,
  stripes: `background:repeating-linear-gradient(90deg,${NAVY} 0 64px,#1d335a 64px 128px)`,
  cream: `background-color:${OFF};background-image:radial-gradient(color-mix(in srgb,${SKY} 30%,${OFF}) 10px,transparent 11px);background-size:92px 92px`,
  navydots: `background-color:${NAVY};background-image:radial-gradient(#1d335a 11px,transparent 12px);background-size:92px 92px`,
  skystripes: `background:repeating-linear-gradient(90deg,${SKY} 0 64px,${LIGHTSKY} 64px 128px)`,
};
const circleHand = `<svg viewBox="0 0 300 160"><path d="M150 18 C 60 14, 12 60, 22 96 C 34 140, 150 150, 236 132 C 300 116, 296 52, 232 30 C 196 18, 140 16, 98 26" fill="none" stroke="${NAVY}" stroke-width="9" stroke-linecap="round"/></svg>`;
const arrow = `<svg viewBox="0 0 220 160"><path d="M14 20 C 70 30, 150 50, 176 132" fill="none" stroke="${NAVY}" stroke-width="9" stroke-linecap="round"/><path d="M140 112 L 178 138 L 200 96" fill="none" stroke="${NAVY}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const xMark = (c) => `<svg viewBox="0 0 100 100"><path d="M18 20 C 40 44, 62 66, 84 84 M82 16 C 60 40, 40 62, 16 86" fill="none" stroke="${c}" stroke-width="11" stroke-linecap="round"/></svg>`;
const star = (x, y, w, seed, c, rot = 0) => `<div class="ab" style="left:${x}px;top:${y}px;width:${w}px;height:${w}px;rotate:${rot}deg">${handStar(c, { seed, sw: 5, fill: true })}</div>`;
const card = (x, y, w, html, { rot = -1.5, pad = '56px 60px', fs = 60, bg = '#fff' } = {}) =>
  `<div class="ab" style="left:${x}px;top:${y}px;width:${w}px;background:${bg};rotate:${rot}deg;box-shadow:0 20px 40px rgba(10,25,48,.25);padding:${pad};font-weight:600;font-size:${fs}px;line-height:1.18;letter-spacing:-.005em;z-index:4">${html}</div>`;
const tape = (x, y, rot = -6, w = 190) => `<span class="ab" style="left:${x}px;top:${y}px;width:${w}px;height:56px;rotate:${rot}deg;background:color-mix(in srgb,${SKY} 60%,transparent);z-index:5"></span>`;
const pin = (x, y, n = 1, w = 110) => `<img class="ab" src="${PAPER(`push-pin-${n}.png`)}" style="left:${x}px;top:${y}px;width:${w}px;z-index:6;filter:drop-shadow(0 8px 8px rgba(0,0,0,.3))">`;
const foil = (x, y, n, w = 120, rot = 0) => `<img class="ab" src="${PAPER(`foil-star-${n}.png`)}" style="left:${x}px;top:${y}px;width:${w}px;rotate:${rot}deg;z-index:4">`;
const cut = (src, x, y, w, rot = 0, z = 3) => `<img class="ab shadow" src="${src}" style="left:${x}px;top:${y}px;width:${w}px;rotate:${rot}deg;z-index:${z}">`;
const big = (x, y, fs, html, rot = 0, extra = '') => `<div class="ab sticker" style="left:${x}px;top:${y}px;font-size:${fs}px;rotate:${rot}deg;z-index:5;${extra}">${html}</div>`;
const hand = (x, y, fs, t, rot = -4, c = NAVY) => `<div class="ab hand" style="left:${x}px;top:${y}px;font-size:${fs}px;rotate:${rot}deg;line-height:1;color:${c};white-space:nowrap;z-index:7">${t}</div>`;
const arr = (x, y, w, rot, c = NAVY) => `<div class="ab" style="left:${x}px;top:${y}px;width:${w}px;height:${w * 0.73}px;rotate:${rot}deg;z-index:7">${c === NAVY ? arrow : arrow.replaceAll(NAVY, c)}</div>`;
const ring = (x, y, w, h, rot = 0, c = NAVY) => `<div class="ab" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px;rotate:${rot}deg;z-index:7">${circleHand.replace(/stroke="[^"]+"/, `stroke="${c}"`).replace('<svg ', '<svg preserveAspectRatio="none" style="width:100%;height:100%" ')}</div>`;
const xm = (x, y, w, c = NAVY, z = 8) => `<div class="ab" style="left:${x}px;top:${y}px;width:${w}px;height:${w}px;z-index:${z}">${xMark(c)}</div>`;
const tick = (x, y, w, seed = 5) => `<div class="ab" style="left:${x}px;top:${y}px;width:${w}px;height:${w}px;z-index:8">${handBox(SKY, { tick: true, seed })}</div>`;
const win = (x, y, w, h, rot, inner) => `<div class="ab win" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px;rotate:${rot}deg;z-index:3"><div class="bar"><i></i><i></i><i></i><span class="url"></span></div><div style="position:relative;height:calc(100% - 62px)">${inner}</div></div>`;

const slides = [
  // 1 cover: her title, word for word
  `<div class="s" style="${G.dots}">
    <div class="ab" style="left:70px;top:80px"><span class="pill" style="rotate:-3deg;display:inline-block;font-size:48px;padding:16px 40px">8 to check on your site</span></div>
    ${big(70, 230, 104, 'Small Business<br>Website Legal<br>Pitfalls you<br>Need to Know!', 0, 'width:980px')}
    ${win(380, 890, 640, 600, 5, `
      <div style="height:330px;background:url('${PAPER('sudsy-dish.png')}') center/contain no-repeat,${LIGHTSKY}"></div>
      <div style="padding:26px 34px" class="code"><span style="font-size:34px;color:#5b6577">&lt;img alt=<b style="color:${NAVY}">""</b>&gt;</span></div>
      <div style="padding:0 34px;display:flex;gap:16px"><span style="background:#eef1f5;color:#b9c0cb;font-weight:600;font-size:30px;padding:14px 26px;border-radius:12px">Shop now</span></div>`)}
    ${ring(370, 1262, 290, 100, 4)}
    ${hand(60, 960, 74, 'is yours safe?', -6)}
    ${arr(140, 1050, 220, 0)}
    ${star(930, 760, 90, 7, NAVY, 12)}
  </div>`,
  // 2 second hook: the lawsuit number
  `<div class="s" style="${G.stripes}">
    <div class="ab" style="left:110px;top:200px;width:860px;height:980px;background:${OFF};rotate:-2deg;box-shadow:0 26px 50px rgba(0,0,0,.4);padding:110px 80px 0">
      <span class="pill" style="font-size:36px;background:${SKY};color:${NAVY}">US federal courts, 2025</span>
      <div style="font-weight:900;font-size:200px;line-height:1;letter-spacing:-.02em;margin-top:40px">3,117</div>
      <div style="font-weight:800;font-size:76px;line-height:1.05;letter-spacing:-.02em;margin-top:20px">website accessibility lawsuits.</div>
      <div class="hand" style="font-size:58px;margin-top:40px;white-space:nowrap">here's what they look for &rarr;</div>
    </div>
    <img class="ab" src="${OBJ('paperclip.png')}" style="left:430px;top:120px;width:210px;rotate:84deg;filter:drop-shadow(0 8px 10px rgba(0,0,0,.35))">
    ${star(90, 1220, 110, 3, SKY, -8)}${star(900, 110, 80, 11, SKY, 10)}
  </div>`,
  // 3 alt tags
  `<div class="s" style="${G.cream}">
    ${big(70, 80, 150, 'Alt tags', -2)}
    ${card(80, 300, 900, 'Give every image alt text that says what it shows. Purely decorative images get an empty one.', { rot: -1.5, fs: 56 })}
    ${tape(440, 276, -5)}
    ${win(90, 760, 900, 600, 1.5, `
      <div style="display:flex;gap:30px;padding:34px">
        <div style="width:330px;height:330px;flex:none;background:url('${PAPER('sudsy-amethyst-dish.png')}') center/contain no-repeat,${LIGHTSKY};border-radius:14px"></div>
        <div class="code" style="font-size:34px;line-height:1.35;color:#5b6577;padding-top:20px">&lt;img<br>alt="<b style="color:${NAVY}">Purple bar soap on a white dish</b>"&gt;</div>
      </div>`)}
    ${hand(560, 1300, 70, 'describe it', -4)}
    ${tick(880, 1240, 90, 9)}
  </div>`,
  // 4 site colors
  `<div class="s" style="${G.skystripes}">
    ${big(70, 50, 260, '4.5 : 1', -3, 'line-height:1')}
    ${card(90, 380, 880, 'Text needs a contrast ratio of at least 4.5 to 1 with its background. Big headlines need 3 to 1.', { rot: 1.5, fs: 58 })}
    ${pin(470, 340, 2)}
    <div class="ab" style="left:90px;top:860px;width:420px;height:400px;background:#fff;rotate:-3deg;box-shadow:0 20px 40px rgba(10,25,48,.25);display:flex;align-items:center;justify-content:center;z-index:3"><span style="font-weight:600;font-size:60px;color:#c3c8d0">Shop now</span></div>
    <div class="ab" style="left:570px;top:860px;width:420px;height:400px;background:${OFF};rotate:3deg;box-shadow:0 20px 40px rgba(10,25,48,.25);display:flex;align-items:center;justify-content:center;z-index:3"><span style="font-weight:600;font-size:60px;color:${NAVY}">Shop now</span></div>
    ${xm(400, 1180, 130)}${tick(880, 1190, 120, 13)}
    ${hand(140, 1310, 64, 'pale grey fails', -3)}
  </div>`,
  // 5 tab order
  `<div class="s" style="${G.navydots}">
    ${card(70, 90, 900, 'Put your mouse away and press Tab. You should reach every link and button, in an order that makes sense.', { rot: 1.5, fs: 56, bg: OFF })}
    ${tape(430, 66, -3)}
    <div class="ab" style="left:90px;top:640px;width:300px;height:190px;background:#fff;border-radius:26px;box-shadow:0 14px 0 #c9d1dc,0 30px 50px rgba(0,0,0,.4);display:flex;align-items:flex-end;padding:0 0 30px 34px;font-weight:600;font-size:56px;rotate:-5deg;z-index:4">Tab &#8677;</div>
    ${win(140, 940, 860, 400, -1.5, `
      <div style="display:flex;gap:22px;padding:40px 34px;font-weight:600;font-size:38px">
        ${['Shop', 'About', 'Contact', 'Cart'].map((t, i) => `<span style="position:relative;padding:14px 22px;border-radius:12px;${i === 1 ? `outline:6px solid ${SKY};outline-offset:4px` : ''}">${t}<b style="position:absolute;top:-30px;right:-14px;width:46px;height:46px;border-radius:50%;background:${SKY};color:${NAVY};font-size:28px;display:flex;align-items:center;justify-content:center">${i + 1}</b></span>`).join('')}
      </div>
      <div style="padding:0 34px">${'<i style="display:block;height:24px;border-radius:8px;background:#e6e9ef;margin-top:18px;width:70%"></i>'.repeat(3)}</div>`)}
    ${hand(470, 720, 70, 'try it right now', -5, SKY)}
    ${arr(560, 800, 150, 40, SKY)}
  </div>`,
  // 6 overlays
  `<div class="s" style="${G.cream}">
    ${card(70, 90, 900, 'An accessibility widget is not a shortcut. In 2025 the FTC made accessiBe pay $1 million over claims its AI tool could make any site compliant.', { rot: -1.5, fs: 54 })}
    ${tape(420, 66, 3)}
    ${win(130, 740, 820, 560, 2, `
      <div style="padding:40px 34px">${'<i style="display:block;height:26px;border-radius:8px;background:#e6e9ef;margin-top:22px;width:80%"></i>'.repeat(4)}</div>
      <div class="ab" style="right:40px;bottom:40px;width:150px;height:150px;border-radius:50%;background:#3f7be0;display:flex;align-items:center;justify-content:center">
        <svg viewBox="0 0 24 24" width="96" height="96" fill="#fff"><circle cx="12" cy="4" r="2"/><path d="M4 8l8 1.5L20 8l.4 1.6-5.4 1.6V14l2 7-1.8.6L13 15h-2l-2.2 6.6L7 21l2-7v-2.8L3.6 9.6z"/></svg></div>`)}
    ${xm(740, 1000, 260)}
    ${hand(150, 1340, 70, 'fix the site itself', -3)}
  </div>`,
  // 7 privacy policy
  `<div class="s" style="${G.dots}">
    ${big(70, 70, 130, 'Privacy policy', -2)}
    ${card(80, 290, 900, 'Collect emails or names? California law requires a posted privacy policy, even if your business is in another state.', { rot: 1.5, fs: 56 })}
    ${pin(470, 250, 1)}
    ${win(110, 820, 860, 480, -2, `
      <div style="padding:40px 34px">${'<i style="display:block;height:26px;border-radius:8px;background:#e6e9ef;margin-top:22px;width:75%"></i>'.repeat(3)}</div>
      <div class="ab" style="left:0;right:0;bottom:0;height:150px;background:${NAVY};display:flex;align-items:center;gap:46px;padding:0 44px;color:#fff;font-size:34px;font-weight:500">
        <span>Shipping</span><span>Contact</span><span style="font-weight:700">Privacy Policy</span></div>`)}
    ${ring(440, 1165, 330, 115, -3, SKY)}
    ${hand(120, 1330, 66, 'link it in your footer', -4)}
  </div>`,
  // 8 images from Google
  `<div class="s" style="${G.stripes}">
    ${card(70, 80, 900, 'Found it on Google is not permission. Copyright damages run $750 to $30,000 per image, up to $150,000 if willful.', { rot: -1.5, fs: 54, bg: OFF })}
    ${tape(420, 56, -4)}
    <div class="ab" style="left:200px;top:640px;width:600px;background:#fff;padding:34px 34px 120px;rotate:-5deg;box-shadow:0 26px 50px rgba(0,0,0,.45);z-index:3">
      <div style="height:500px;background:url('${PAPER('latte.png')}') center/cover"></div>
    </div>
    <div class="ab" style="left:680px;top:620px;width:200px;height:200px;border-radius:50%;background:${NAVY};color:#fff;box-shadow:0 0 0 8px #fff;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:130px;rotate:10deg;z-index:6">&copy;</div>
    ${hand(280, 1220, 62, 'not yours to use', -5)}
    ${hand(80, 1330, 66, 'use your own photos', -3, '#fff')}
    ${foil(880, 1200, 7, 140, -10)}
  </div>`,
  // 9 marketing emails
  `<div class="s" style="${G.cream}">
    ${card(70, 80, 900, 'Every marketing email needs your physical mailing address and a working unsubscribe link. Honor opt-outs within 10 business days.', { rot: 1.5, fs: 54 })}
    ${pin(470, 40, 3)}
    <div class="ab" style="left:110px;top:680px;width:860px;background:#fff;border-radius:26px;box-shadow:0 22px 44px rgba(10,25,48,.25);padding:44px;rotate:-2deg;z-index:3">
      <div style="display:flex;align-items:center;gap:18px"><span style="width:70px;height:70px;border-radius:50%;background:${LIGHTSKY};display:inline-block"></span><i style="display:block;height:26px;width:260px;border-radius:8px;background:#d5dae3"></i></div>
      ${'<i style="display:block;height:24px;border-radius:8px;background:#e6e9ef;margin-top:22px;width:90%"></i>'.repeat(3)}
      <div style="border-top:2px solid #eee;margin-top:40px;padding-top:30px;text-align:center;font-size:32px;color:#5b6577;line-height:1.5">Your Business, Street Address, City<br><u style="color:${NAVY};font-weight:600">Unsubscribe</u></div>
    </div>
    ${ring(370, 1060, 340, 110, -2, SKY)}
    ${hand(560, 1290, 66, 'both, every email', -4)}
    ${star(80, 1250, 100, 5, SKY, -6)}
  </div>`,
  // 10 fake reviews
  `<div class="s" style="${G.skystripes}">
    ${big(70, 60, 150, 'Reviews', -3)}
    ${card(90, 300, 880, "Never buy reviews or write your own. The FTC's 2024 rule lets it fine businesses over fake reviews.", { rot: 1.5, fs: 58 })}
    ${pin(470, 262, 2)}
    ${[0, 1].map((i) => `<div class="ab" style="left:${120 + i * 80}px;top:${790 + i * 250}px;width:760px;background:#fff;border-radius:26px;box-shadow:0 20px 40px rgba(10,25,48,.25);padding:34px;rotate:${i ? 2 : -2}deg;z-index:3">
      <div style="color:#f5b400;font-size:52px;letter-spacing:6px">&#9733;&#9733;&#9733;&#9733;&#9733;</div>
      <i style="display:block;height:24px;border-radius:8px;background:#e6e9ef;margin-top:18px;width:85%"></i><i style="display:block;height:24px;border-radius:8px;background:#e6e9ef;margin-top:14px;width:60%"></i></div>`).join('')}
    ${xm(780, 780, 170)}${xm(860, 1030, 170)}
    ${hand(100, 1330, 66, 'only real customers', -3)}
  </div>`,
  // 11 CTA (keyword to confirm with Mercedes)
  `<div class="s" style="${G.stripes}">
    ${big(70, 150, 170, `Save<br><span style="color:${SKY}">this</span>`, -3)}
    ${card(90, 640, 840, 'Save this and go through your site one pitfall at a time.', { rot: 1.5, fs: 62, bg: OFF })}
    ${pin(460, 600, 2)}
    ${foil(820, 470, 11, 150, 14)}${foil(100, 1180, 4, 120, -8)}
  </div>`,
];

// ---- v2 samples (Mercedes's reference grids 2026-12-09: one big REAL object carries each headline, chunky type +
// script word, very few words, no drawn UI). Render with: node art.mjs v2  -> slide-v2-N.png
const script = (x, y, fs, t, rot = -6, c = '#fff', extra = '') => `<div class="ab hand" style="left:${x}px;top:${y}px;font-size:${fs}px;rotate:${rot}deg;line-height:.9;color:${c};white-space:nowrap;z-index:8;text-shadow:0 4px 0 rgba(10,25,48,.25);${extra}">${t}</div>`;
const small = (x, y, w, t, c = NAVY, rot = 0) => `<div class="ab" style="left:${x}px;top:${y}px;width:${w}px;font-weight:600;font-size:40px;line-height:1.2;color:${c};rotate:${rot}deg;z-index:8">${t}</div>`;
const v2 = [
  // cover: headline served on the plate, real objects scattered (keys, tape measure, receipt, bulb)
  `<div class="s" style="${G.dots}">
    ${cut(OBJ('plate.png'), 90, 330, 900, -4, 2)}
    <div class="ab" style="left:250px;top:560px;width:580px;text-align:center;z-index:5;rotate:-4deg">
      <div style="font-weight:900;font-size:92px;line-height:.98;letter-spacing:-.01em;color:${NAVY}">website<br>legal<br>pitfalls</div></div>
    ${script(290, 860, 80, 'you need to know!', -6, SKY, '-webkit-text-stroke:3px #fff;paint-order:stroke fill')}
    <div class="ab" style="left:60px;top:90px"><span class="pill" style="rotate:-3deg;display:inline-block;font-size:46px;padding:16px 40px">small business owners</span></div>
    ${cut(OBJ('key-ornate.png'), 700, 70, 330, 25, 3)}
    ${cut(OBJ('tape-measure.png'), -40, 1200, 520, -10, 3)}
    ${cut(OBJ('receipt.png'), 820, 1080, 200, 14, 3)}
    ${cut(OBJ('light-bulb.png'), 40, 250, 170, -18, 3)}
    ${star(560, 1260, 100, 7, NAVY, 12)}
  </div>`,
  // alt tags: a real apple wearing a kraft tag with its alt text
  `<div class="s" style="${G.cream}">
    ${big(70, 70, 170, 'alt tags', -3)}
    ${script(660, 250, 110, 'label it!', -8, SKY, '-webkit-text-stroke:3px #fff;paint-order:stroke fill')}
    ${cut(OBJ('apple.png'), 110, 430, 620, -6, 3)}
    <div class="ab" style="left:640px;top:360px;width:300px;rotate:18deg;z-index:5"><img src="${PAPER('kraft-tag.png')}" style="width:100%;filter:drop-shadow(0 14px 16px rgba(10,25,48,.3))">
      <div class="code" style="position:absolute;left:30px;right:30px;top:440px;font-size:40px;line-height:1.25;color:${NAVY};text-align:center">alt=<br>"Red apple on a cream table"</div></div>
    ${small(110, 1150, 860, 'Every image gets alt text that says what it shows. Purely decorative ones get an empty alt="".')}
  </div>`,
  // copyright: real dollar bills + receipt, the damages as the headline
  `<div class="s" style="${G.stripes}">
    ${script(70, 70, 110, 'found it on Google?', -4, SKY)}
    ${cut(OBJ('receipt.png'), 730, 560, 330, 10, 2)}
    ${cut(OBJ('dollar.png'), 30, 760, 760, -12, 3)}
    ${cut(OBJ('dollar.png'), 230, 900, 760, 6, 4)}
    ${big(70, 280, 150, '$750 to<br>$30,000', -3, 'line-height:1')}
    ${small(70, 590, 560, 'per image in copyright damages. Up to $150,000 if willful.', '#fff')}
    ${script(120, 1270, 90, 'use your own photos', -4, '#fff')}
  </div>`,
];
if (process.argv[2] === 'v2') {
  const o = path.join(P, 'scrapbook', ID);
  const b = await launch(); const pg = await b.newPage();
  await pg.setViewport({ width: 1080, height: 1440 });
  for (const [i, body] of v2.entries()) {
    const f = path.join(o, `slide-v2-${i + 1}.html`);
    writeFileSync(f, `<!doctype html><html><head><meta charset="utf-8"><link rel="stylesheet" href="${fonts}"><style>${css}</style></head><body>${body}</body></html>`);
    await pg.goto(fileUrl(f), { waitUntil: 'networkidle0' });
    await pg.evaluate(() => document.fonts.ready);
    await pg.screenshot({ path: path.join(o, `slide-v2-${i + 1}.png`), clip: { x: 0, y: 0, width: 1080, height: 1440 } });
  }
  await b.close();
  process.exit(0);
}

const out = path.join(P, 'scrapbook', ID);
mkdirSync(out, { recursive: true });
const browser = await launch();
const page = await browser.newPage();
await page.setViewport({ width: 1080, height: 1440 });
const only = process.argv[2] ? process.argv[2].split(',').map(Number) : null;
for (const [n, body] of slides.map((b, i) => [i + 1, b]).filter(([n]) => !only || only.includes(n))) {
  const f = path.join(out, `slide-${n}.html`);
  writeFileSync(f, `<!doctype html><html><head><meta charset="utf-8"><link rel="stylesheet" href="${fonts}"><style>${css}</style></head><body>${body}</body></html>`);
  await page.goto(fileUrl(f), { waitUntil: 'networkidle0' });
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: path.join(out, `slide-${n}.png`), clip: { x: 0, y: 0, width: 1080, height: 1440 } });
  console.log(path.join(out, `slide-${n}.png`));
}
await browser.close();
