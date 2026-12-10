// Collage cover + slide 2 for the first-200-followers carousel (Mercedes 2026-12-09: photo covers rejected; her
// references = scrapbook collage, chunky stickered headline, pill label, handwriting, clipped paper note on stripes).
// Brand colours only (navy, sky, off-white). Renders to photos/scrapbook/<id>/slide-1.png and slide-2.png.
// Usage (from automation/carousels): node posts/2026-12-09-first-200-followers/art.mjs, then node scan-media.mjs
import path from 'node:path';
import { writeFileSync, mkdirSync } from 'node:fs';
import { fileUrl, launch, cfg } from '../../lib/common.mjs';
import { handStar, handBox } from '../../lib/hand.mjs';

const ID = '2026-12-09-first-200-followers';
const P = cfg('media').photosDir;
const img = (f) => fileUrl(path.join(P, f));
const OBJ = (f) => fileUrl(path.join(path.dirname(P), 'stock/objects/cut', f));
const NAVY = '#0a1930', SKY = '#4da3ff', OFF = '#f7f3ec';
const fonts = 'https://fonts.googleapis.com/css2?family=Jost:wght@400;500;600;700;800;900&family=Covered+By+Your+Grace&display=block';

const css = `*{margin:0;padding:0;box-sizing:border-box}
body{background:#fff}
.s{position:relative;width:1080px;height:1440px;overflow:hidden;font-family:Jost,sans-serif;color:${NAVY}}
.ab{position:absolute}
.hand{font-family:'Covered By Your Grace',cursive}
.sticker{font-weight:900;line-height:1.02;letter-spacing:.015em;word-spacing:.1em;color:${NAVY};-webkit-text-stroke:26px #fff;paint-order:stroke fill;text-shadow:0 8px 0 rgba(10,25,48,.18)}
.pill{display:inline-block;background:${NAVY};color:#fff;font-weight:600;border-radius:999px;padding:14px 34px;font-size:40px;letter-spacing:.01em}
.shadow{filter:drop-shadow(0 18px 22px rgba(10,25,48,.3))}
.phone{background:#151515;border-radius:70px;padding:16px;box-shadow:0 30px 60px rgba(10,25,48,.35)}
.scr{width:100%;height:100%;border-radius:56px;background:#fff;overflow:hidden;padding:90px 34px 0}
.notch{position:absolute;top:28px;left:50%;translate:-50% 0;width:120px;height:32px;border-radius:16px;background:#151515}
.row{display:flex;align-items:center;gap:26px}
.av{width:120px;height:120px;border-radius:50%;flex:none;background:${OFF};border:5px solid ${SKY};overflow:hidden}
.av img{width:100%;height:100%;object-fit:cover}
.stat{flex:1;text-align:center;font-size:24px;color:#555}.stat b{display:block;font-size:40px;color:#111;font-weight:700}
.stat i{display:block;height:34px;width:60%;margin:0 auto 6px;border-radius:8px;background:#eee}
.btns{display:flex;gap:12px;margin-top:28px}.btns span{flex:1;text-align:center;border-radius:14px;padding:14px 0;font-weight:600;font-size:26px;background:#eee}
.btns .f{background:#3797f0;color:#fff}
.grid{display:grid;grid-template-columns:repeat(3,1fr);gap:4px;margin:30px -34px 0}.grid i{aspect-ratio:3/4;background:#e8edf5}`;

const dots = `background-color:${SKY};background-image:radial-gradient(color-mix(in srgb,#fff 38%,${SKY}) 11px,transparent 12px);background-size:92px 92px;background-position:0 0`;
const stripes = `background:repeating-linear-gradient(90deg,${NAVY} 0 64px,#1d335a 64px 128px)`;
const circleHand = `<svg viewBox="0 0 300 160"><path d="M150 18 C 60 14, 12 60, 22 96 C 34 140, 150 150, 236 132 C 300 116, 296 52, 232 30 C 196 18, 140 16, 98 26" fill="none" stroke="${NAVY}" stroke-width="9" stroke-linecap="round"/></svg>`;
const arrow = `<svg viewBox="0 0 220 160"><path d="M14 20 C 70 30, 150 50, 176 132" fill="none" stroke="${NAVY}" stroke-width="9" stroke-linecap="round"/><path d="M140 112 L 178 138 L 200 96" fill="none" stroke="${NAVY}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const star = (x, y, w, seed, c, rot = 0) => `<div class="ab" style="left:${x}px;top:${y}px;width:${w}px;height:${w}px;rotate:${rot}deg">${handStar(c, { seed, sw: 5, fill: true })}</div>`;

const slide1 = `<div class="s" style="${dots}">
  <div class="ab" style="left:70px;top:80px"><span class="pill" style="rotate:-3deg;display:inline-block;font-size:50px;padding:16px 40px">how I grew my small business page</span></div>
  <div class="ab sticker" style="left:70px;top:235px;font-size:114px;width:960px">How to get<br>your first<br>200 followers</div>
  <div class="ab phone" style="left:480px;top:720px;width:520px;height:900px;rotate:6deg"><div class="notch"></div><div class="scr">
    <div class="row"><div class="av" style="border-color:#f5b400;background:#fff"><img src="${img('scrapbook/2026-12-09-first-200-followers/ref/avatar.png')}" style="transform:scale(1.12)"></div>
      <div class="stat"><b>27</b>posts</div><div class="stat" style="position:relative"><b>297</b>followers<div class="ab" style="left:-14px;top:-22px;width:148px;height:86px">${circleHand.replace("<svg ", "<svg preserveAspectRatio=\"none\" style=\"width:100%;height:100%\" ")}</div></div><div class="stat"><b>855</b>following</div></div>
    <div style="font-weight:700;font-size:28px;margin-top:20px">Sudsy Day</div>
    <div style="font-size:22px;color:#222;margin-top:4px;line-height:1.35">Handmade bar soap, made in small batches<br>Organic oils • essential oils • clay colors</div>
    <div class="btns" style="margin-top:20px"><span class="f">Follow</span><span>Message</span></div>
    <div class="grid" style="margin-top:24px"><i style="background:url('${img('scrapbook/2026-12-09-first-200-followers/ref/post1.png')}') top/cover"></i><i style="background:url('${img('scrapbook/2026-12-09-first-200-followers/ref/post2.png')}') top/cover"></i><i style="background:url('${img('scrapbook/2026-12-09-first-200-followers/ref/post3.png')}') top/cover"></i><i style="background:url('${img('scrapbook/2026-12-09-first-200-followers/ref/post4.png')}') top/cover"></i><i style="background:url('${img('scrapbook/2026-12-09-first-200-followers/ref/post5.png')}') top/cover"></i><i style="background:url('${img('scrapbook/2026-12-09-first-200-followers/ref/post6.png')}') top/cover"></i></div></div></div>
  <img class="ab shadow" src="${img('products/sudsy-all-bars-circle-black.png')}" style="left:-230px;top:900px;width:780px;rotate:-12deg">
  <div class="ab hand" style="left:120px;top:690px;font-size:70px;rotate:-5deg;line-height:1">my exact steps</div>
  <div class="ab" style="left:575px;top:700px;width:250px;height:182px;rotate:0deg;z-index:5">${arrow}</div>
  ${star(920, 560, 90, 7, NAVY, 12)}
</div>`;

const slide2 = `<div class="s" style="${stripes}">
  <div class="ab" style="left:110px;top:230px;width:860px;height:920px;background:${OFF};rotate:-2deg;box-shadow:0 26px 50px rgba(0,0,0,.4);padding:120px 80px 0">
    <span class="pill" style="font-size:36px;background:${SKY};color:${NAVY}">real talk</span>
    <div style="font-weight:800;font-size:90px;line-height:1.02;letter-spacing:-.02em;margin-top:44px">Don't spend months posting beautiful content no one sees.</div>
    <div class="hand" style="font-size:58px;margin-top:36px;white-space:nowrap;color:${NAVY}">here's how I worked around it &rarr;</div>
  </div>
  <img class="ab" src="${OBJ('paperclip.png')}" style="left:430px;top:150px;width:210px;rotate:84deg;filter:drop-shadow(0 8px 10px rgba(0,0,0,.35))">
  <img class="ab shadow" src="${img('cutouts/3a817e4f85.png')}" style="left:700px;top:1130px;width:460px;rotate:14deg">
  ${star(90, 1180, 110, 3, SKY, -8)}${star(900, 120, 80, 11, SKY, 10)}
</div>`;

// ---- Slides 3-12 (Mercedes 2026-12-09: "redo them" in the cover's collage look). Copy is post.json's, word for word.
const PAPER = (f) => fileUrl(path.join(path.dirname(P), 'stock/paper', f));
const LIGHTSKY = 'color-mix(in srgb,#fff 38%,#4da3ff)';
const G = {
  dots,
  stripes,
  cream: `background-color:${OFF};background-image:radial-gradient(color-mix(in srgb,${SKY} 30%,${OFF}) 10px,transparent 11px);background-size:92px 92px`,
  navydots: `background-color:${NAVY};background-image:radial-gradient(#1d335a 11px,transparent 12px);background-size:92px 92px`,
  skystripes: `background:repeating-linear-gradient(90deg,${SKY} 0 64px,${LIGHTSKY} 64px 128px)`,
};
const card = (x, y, w, html, { rot = -1.5, pad = '56px 60px', fs = 60, bg = '#fff' } = {}) =>
  `<div class="ab" style="left:${x}px;top:${y}px;width:${w}px;background:${bg};rotate:${rot}deg;box-shadow:0 20px 40px rgba(10,25,48,.25);padding:${pad};font-weight:600;font-size:${fs}px;line-height:1.18;letter-spacing:-.005em">${html}</div>`;
const tape = (x, y, rot = -6, w = 190) => `<span class="ab" style="left:${x}px;top:${y}px;width:${w}px;height:56px;rotate:${rot}deg;background:color-mix(in srgb,${SKY} 60%,transparent);z-index:5"></span>`;
const pin = (x, y, n = 1, w = 110) => `<img class="ab" src="${PAPER(`push-pin-${n}.png`)}" style="left:${x}px;top:${y}px;width:${w}px;z-index:6;filter:drop-shadow(0 8px 8px rgba(0,0,0,.3))">`;
const foil = (x, y, n, w = 120, rot = 0) => `<img class="ab" src="${PAPER(`foil-star-${n}.png`)}" style="left:${x}px;top:${y}px;width:${w}px;rotate:${rot}deg;z-index:4">`;
const cut = (src, x, y, w, rot = 0, z = 3) => `<img class="ab shadow" src="${src}" style="left:${x}px;top:${y}px;width:${w}px;rotate:${rot}deg;z-index:${z}">`;
const big = (x, y, fs, html, rot = 0, extra = '') => `<div class="ab sticker" style="left:${x}px;top:${y}px;font-size:${fs}px;rotate:${rot}deg;${extra}">${html}</div>`;
const hand = (x, y, fs, t, rot = -4, c = NAVY) => `<div class="ab hand" style="left:${x}px;top:${y}px;font-size:${fs}px;rotate:${rot}deg;line-height:1;color:${c};white-space:nowrap;z-index:7">${t}</div>`;
const arr = (x, y, w, rot, c = NAVY) => `<div class="ab" style="left:${x}px;top:${y}px;width:${w}px;height:${w * 0.73}px;rotate:${rot}deg;z-index:7">${c === NAVY ? arrow : arrow.replaceAll(NAVY, c)}</div>`;
const ring = (x, y, w, h, rot = 0, c = NAVY) => `<div class="ab" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px;rotate:${rot}deg;z-index:7">${circleHand.replace(/stroke="[^"]+"/, `stroke="${c}"`).replace('<svg ', '<svg preserveAspectRatio="none" style="width:100%;height:100%" ')}</div>`;
const phone = (x, y, w, h, rot, inner) => `<div class="ab phone" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px;rotate:${rot}deg;z-index:3"><div class="notch"></div><div class="scr" style="position:relative">${inner}</div></div>`;
const bar = (w, h = 22, c = '#e6e9ef') => `<i style="display:block;width:${w}px;height:${h}px;border-radius:8px;background:${c}"></i>`;
const avatar = (s = 64, c = LIGHTSKY) => `<span style="flex:none;width:${s}px;height:${s}px;border-radius:50%;background:${c};display:inline-block"></span>`;
const ICON_ADD = `<svg viewBox="0 0 24 24" width="34" height="34" fill="none" stroke="#111" stroke-width="2.2" stroke-linecap="round"><circle cx="9" cy="8" r="4"/><path d="M2 20c0-4 3-6 7-6s7 2 7 6"/><path d="M19 8v6M16 11h6"/></svg>`;
const HEART = (fill) => `<svg viewBox="0 0 24 24" width="38" height="38"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" fill="${fill ? '#ff3040' : 'none'}" stroke="${fill ? '#ff3040' : '#111'}" stroke-width="2"/></svg>`;

const inside = [
  // 3 Why 200
  `<div class="s" style="${G.cream}">
    ${big(70, 110, 150, 'Why 200?', -2)}
    ${card(80, 360, 640, "It unlocks Trial Reels on a professional account, so your Reels get shown to people who don't follow you yet.", { rot: -2, fs: 56 })}
    ${tape(320, 335, -5)}
    ${phone(620, 760, 400, 720, 7, `<div style="position:absolute;inset:0;background:linear-gradient(170deg,#24406e,${NAVY})"></div>
      <div style="position:absolute;top:110px;left:30px;background:#fff;color:#111;border-radius:999px;padding:8px 22px;font-weight:700;font-size:24px">Trial</div>
      <div style="position:absolute;bottom:60px;left:30px;right:30px;color:#fff;font-size:24px;line-height:1.3"><b>sudsyday</b><br>${bar(220, 16, 'rgba(255,255,255,.45)')}</div>`)}
    ${hand(120, 1060, 64, 'seen by new people', -5)}
    ${arr(330, 1130, 220, -10)}
    ${foil(880, 380, 3, 140, 12)}
  </div>`,
  // 4  50 a day
  `<div class="s" style="${G.skystripes}">
    ${big(70, 60, 470, '50', -4, 'line-height:1')}
    ${hand(560, 500, 110, 'a day!', -6)}
    ${card(90, 700, 820, 'Aim to grow by about 50 a day, by following accounts in your niche and engaging with them.', { rot: 1.5, fs: 62 })}
    ${pin(470, 660, 2)}
  </div>`,
  // 5  4 follows = 1 follow back
  `<div class="s" style="${G.navydots}">
    <div class="ab" style="left:70px;top:130px;display:grid;grid-template-columns:repeat(2,190px);gap:26px">
      ${Array.from({ length: 4 }, (_, i) => `<div style="background:#fff;border-radius:28px;padding:22px;display:flex;flex-direction:column;align-items:center;gap:14px;rotate:${[-3, 2, 2, -2][i]}deg">${avatar(84)}<span style="background:#3797f0;color:#fff;font-weight:700;font-size:24px;border-radius:12px;padding:8px 24px">Follow</span></div>`).join('')}
    </div>
    ${big(560, 260, 200, '=', 0, 'color:#fff;-webkit-text-stroke:0')}
    <div class="ab" style="left:700px;top:200px;background:#fff;border-radius:34px;padding:34px;display:flex;flex-direction:column;align-items:center;gap:18px;rotate:4deg;box-shadow:0 0 0 10px ${SKY}">${avatar(120, SKY)}<span style="background:#3797f0;color:#fff;font-weight:700;font-size:26px;border-radius:12px;padding:10px 20px;white-space:nowrap">Follow back</span></div>
    ${hand(110, 650, 64, '4 follows', -3, SKY)}${hand(700, 600, 64, '1 back', -6, SKY)}
    ${card(90, 830, 860, 'For me it was about 4 follows to 1 follow back. Be picky about who you follow.', { rot: -1.5, fs: 64, bg: OFF })}
    ${tape(420, 800, 4)}
    ${star(880, 1250, 110, 5, SKY, 10)}
  </div>`,
  // 6  Who to follow
  `<div class="s" style="${G.cream}">
    <div class="ab" style="left:90px;top:150px;width:860px;height:1080px;background:repeating-linear-gradient(#fff 0 86px,#cfe0f7 86px 88px);rotate:-1.5deg;box-shadow:0 22px 44px rgba(10,25,48,.25);padding:70px 60px 0">
      <div class="sticker" style="font-size:104px;-webkit-text-stroke:0;text-shadow:none">Who to follow:</div>
      <div style="display:flex;flex-direction:column;gap:40px;margin-top:50px">
      ${['1K followers or fewer', 'Posted this week, ideally today', 'Mostly in your country', 'Your niche, for your first 100'].map((t, i) => `<div style="display:flex;align-items:center;gap:28px;font-weight:600;font-size:52px"><span style="flex:none;width:72px;height:72px">${handBox(SKY, { tick: true, seed: 21 + i * 12 })}</span>${t}</div>`).join('')}
      </div></div>
    ${pin(470, 110, 0)}
    ${hand(560, 1150, 76, 'be picky!', -6)}
    ${cut(PAPER('sudsy-amethyst-dish.png'), -120, 1080, 520, -8)}
  </div>`,
  // 7  Find them: suggested accounts button
  `<div class="s" style="${G.dots}">
    ${card(70, 90, 860, 'Find them: open an account your size and tap the button next to Follow for similar accounts.', { rot: -1.5, fs: 58 })}
    ${tape(380, 66, -4)}
    ${phone(200, 560, 600, 1000, -4, `
      <div class="row"><div class="av"></div><div class="stat"><i></i>posts</div><div class="stat"><i></i>followers</div><div class="stat"><i></i>following</div></div>
      <div style="margin-top:22px">${bar(200, 26, '#d5dae3')}</div><div style="margin-top:10px">${bar(300)}</div>
      <div style="display:flex;gap:10px;margin-top:30px;font-weight:600;font-size:26px">
        <span style="flex:1;text-align:center;background:#3797f0;color:#fff;border-radius:14px;padding:14px 0">Follow</span>
        <span style="flex:1;text-align:center;background:#eee;border-radius:14px;padding:14px 0">Message</span>
        <span style="position:relative;width:70px;display:flex;align-items:center;justify-content:center;background:#eee;border-radius:14px">${ICON_ADD}</span></div>
      <div class="grid">${'<i></i>'.repeat(6)}</div>`)}
    ${ring(590, 860, 170, 130, -4)}
    ${hand(640, 470, 72, 'tap this', 4)}
    ${arr(760, 560, 170, 80)}
  </div>`,
  // 8  Likes list
  `<div class="s" style="${G.stripes}">
    ${card(70, 90, 880, "Or open a big account's popular post and go through who liked it. Those people are active on the app.", { rot: 1.5, fs: 58, bg: OFF })}
    ${pin(470, 50, 3)}
    ${phone(240, 600, 600, 1000, 3, `<div style="font-weight:700;font-size:32px;text-align:center;padding-bottom:20px;border-bottom:2px solid #eee">Likes</div>
      ${Array.from({ length: 7 }, (_, i) => `<div style="display:flex;align-items:center;gap:18px;padding:16px 0">${avatar(66, i % 2 ? '#e3e8f1' : LIGHTSKY)}<div style="flex:1;display:flex;flex-direction:column;gap:8px">${bar(150 + (i * 37) % 90, 18, '#d5dae3')}${bar(110 + (i * 53) % 70, 14)}</div><span style="background:#3797f0;color:#fff;font-weight:700;font-size:22px;border-radius:10px;padding:8px 18px">Follow</span></div>`).join('')}`)}
    ${hand(40, 760, 70, 'go down', -8, '#fff')}${hand(60, 840, 70, 'the list', -8, '#fff')}
    ${arr(70, 930, 160, 80, '#fff')}
    ${foil(880, 1180, 7, 150, -10)}
  </div>`,
  // 9  Comments
  `<div class="s" style="${G.cream}">
    ${card(70, 80, 880, 'Like generously. Then leave 2 comments: one quick, one real question.', { rot: -1.5, fs: 60 })}
    ${tape(400, 56, 3)}
    <div class="ab" style="left:150px;top:470px;width:780px;background:#fff;border-radius:34px;box-shadow:0 22px 44px rgba(10,25,48,.25);padding:30px;rotate:2deg">
      <div style="display:flex;align-items:center;gap:16px;font-weight:700;font-size:28px">${avatar(56)}${bar(160, 20, '#d5dae3')}</div>
      <div style="height:420px;margin:22px -30px;background:url('${PAPER('sudsy-dish.png')}') center/contain no-repeat,${LIGHTSKY}"></div>
      <div style="display:flex;gap:20px">${HEART(true)}<svg viewBox="0 0 24 24" width="38" height="38" fill="none" stroke="#111" stroke-width="2"><path d="M20 12a8 8 0 1 1-3.2-6.4L20 4l-.6 4A8 8 0 0 1 20 12z"/></svg></div>
      ${[["Looks amazing!"], ['What scent is this one?']].map(([t]) => `<div style="display:flex;align-items:center;gap:16px;margin-top:22px;font-size:32px">${avatar(50, SKY)}<span><b>sudsyday</b> ${t}</span></div>`).join('')}
    </div>
    ${foil(860, 1220, 9, 140, 10)}
  </div>`,
  // 10  First 100 in your niche
  `<div class="s" style="${G.skystripes}">
    ${big(70, 70, 400, '100', -3, 'line-height:1')}
    ${card(90, 560, 760, 'Keep your first 100 in your niche. Mine were mostly other soap makers.', { rot: -2, fs: 64 })}
    ${pin(420, 520, 1)}
    ${cut(PAPER('sudsy-label-rose-quartz.png'), 760, 120, 300, 12)}
    ${cut(PAPER('sudsy-label-indigo-tide.png'), 40, 1030, 330, -10)}
    ${cut(PAPER('sudsy-label-amber-glow.png'), 380, 1090, 320, 6)}
    ${cut(PAPER('sudsy-label-spiced-forest.png'), 720, 1010, 330, 12)}
  </div>`,
  // 11  Reply to every comment
  `<div class="s" style="${G.navydots}">
    ${card(70, 100, 880, 'Reply to every comment you get. A heart or a quick reply is enough.', { rot: 1.5, fs: 64, bg: OFF })}
    ${tape(420, 76, -3)}
    <div class="ab" style="left:120px;top:600px;width:840px;background:#fff;border-radius:34px;padding:40px;rotate:-2deg;box-shadow:0 22px 44px rgba(0,0,0,.35);display:flex;flex-direction:column;gap:40px">
      ${[0, 1, 2].map((i) => `<div style="display:flex;align-items:center;gap:22px">${avatar(76, i === 1 ? SKY : LIGHTSKY)}<div style="flex:1;display:flex;flex-direction:column;gap:12px">${bar(180, 22, '#d5dae3')}${bar(380 - i * 60, 20)}<span style="font-size:24px;font-weight:600;color:#8a8f99">Reply</span></div>${HEART(true)}</div>`).join('')}
    </div>
    
    ${hand(380, 1260, 74, 'every single one', -4, SKY)}
  </div>`,
  // 12  CTA
  `<div class="s" style="${G.stripes}">
    ${big(70, 150, 170, `Comment<br><span style="color:${SKY}">PLAN</span>`, -3)}
    ${card(90, 640, 840, "Comment PLAN and I'll send you my $1K Club: my $10 plan for your first $1,000.", { rot: 1.5, fs: 62, bg: OFF })}
    ${pin(460, 600, 2)}
    ${cut(PAPER('sudsy-unscented-dish.png'), 560, 1020, 560, -6)}
    ${foil(820, 470, 11, 150, 14)}${foil(100, 1180, 4, 120, -8)}
  </div>`,
];

// ---- Real Instagram screenshots (Mercedes 2026-12-09: "you are not using real screenshots of IG"). Her phone shots,
// other accounts blurred by shots/blur.py, saved in photos/scrapbook/<id>/shots/. Rings and notes sit on the real UI.
const SHOT = (n) => img(`scrapbook/${ID}/shots/${n}.png`);
const shot = (n, x, y, w, rot = 0, z = 3) => `<img class="ab" src="${SHOT(n)}" style="left:${x}px;top:${y}px;width:${w}px;rotate:${rot}deg;z-index:${z};border-radius:26px;border:8px solid #fff;box-shadow:0 22px 44px rgba(10,25,48,.3)">`;

const slide1real = `<div class="s" style="${dots}">
  <div class="ab" style="left:70px;top:80px"><span class="pill" style="rotate:-3deg;display:inline-block;font-size:50px;padding:16px 40px">how I grew my small business page</span></div>
  <div class="ab sticker" style="left:70px;top:235px;font-size:114px;width:960px">How to get<br>your first<br>200 followers</div>
  <div class="ab phone" style="left:470px;top:700px;width:540px;height:940px;rotate:4deg"><div class="notch"></div><div class="scr" style="padding:62px 0 0;position:relative">
    <img src="${SHOT('profile')}" style="display:block;width:100%">
    <div class="ab" style="left:262px;top:104px;width:96px;height:56px">${circleHand.replace('<svg ', '<svg preserveAspectRatio="none" style="width:100%;height:100%" ').replace('stroke-width="9"', 'stroke-width="10"').replace(/stroke="[^"]+"/, 'stroke="#ff3b7f"')}</div></div></div>
  <img class="ab shadow" src="${img('products/sudsy-all-bars-circle-black.png')}" style="left:-230px;top:900px;width:780px;rotate:-12deg">
  <div class="ab hand" style="left:120px;top:690px;font-size:70px;rotate:-5deg;line-height:1">my exact steps</div>
  <div class="ab" style="left:560px;top:690px;width:220px;height:160px;z-index:5">${arrow.replaceAll(NAVY, '#ff3b7f').replaceAll('stroke-width="9"', 'stroke-width="12"')}</div>
  ${star(920, 560, 90, 7, NAVY, 12)}
</div>`;

inside[0] = `<div class="s" style="${G.cream}">
    ${big(70, 90, 150, 'Why 200?', -2)}
    ${card(80, 330, 860, "It unlocks Trial Reels on a professional account, so your Reels get shown to people who don't follow you yet.", { rot: -1.5, fs: 56 })}
    ${tape(420, 305, -5)}
    ${shot('trial', 70, 780, 940)}
    ${ring(800, 900, 220, 120)}
    ${hand(520, 1240, 70, 'turn this on', -4)}
    ${arr(800, 1110, 150, -100)}
    ${foil(60, 1230, 3, 130, 12)}
  </div>`;
inside[2] = `<div class="s" style="${G.navydots}">
    ${shot('followback', 60, 70, 760)}
    ${ring(505, 770, 270, 100, 0, SKY)}
    ${hand(840, 640, 64, 'yes!', 8, SKY)}
    ${card(90, 960, 880, 'For me it was about 4 follows to 1 follow back. Be picky about who you follow.', { rot: -1.5, fs: 60, bg: OFF })}
    ${tape(430, 935, 4)}
  </div>`;
inside[4] = `<div class="s" style="${G.dots}">
    ${card(70, 90, 900, 'Find them in Discover people: Instagram suggests accounts like yours. Tap through and follow the ones that fit.', { rot: -1.5, fs: 56 })}
    ${tape(400, 66, -4)}
    ${shot('discover', 70, 620, 940)}
    ${hand(140, 1230, 70, 'check each one first', -4)}
    ${arr(160, 1120, 140, -70)}
  </div>`;
inside[5] = `<div class="s" style="${G.stripes}">
    ${card(70, 70, 900, "Or open a big account's popular post and go through who liked it. Those people are active on the app.", { rot: 1.5, fs: 56, bg: OFF })}
    ${pin(470, 30, 3)}
    ${shot('likes', 260, 430, 720)}
    ${hand(20, 700, 64, 'go down', -8, '#fff')}${hand(30, 780, 64, 'the list', -8, '#fff')}
    ${arr(60, 880, 150, 80, '#fff')}
  </div>`;
inside[6] = `<div class="s" style="${G.cream}">
    ${card(70, 80, 900, 'Like generously. Then leave 2 comments: one quick, one real question.', { rot: -1.5, fs: 60 })}
    ${tape(400, 56, 3)}
    ${shot('comment', 70, 470, 940)}
    ${ring(128, 534, 404, 80, 0, SKY)}
    ${hand(560, 1250, 70, 'my quick one', -4)}
    
  </div>`;
inside[7] = `<div class="s" style="${G.skystripes}">
    ${big(70, 50, 300, '100', -3, 'line-height:1')}
    ${card(90, 400, 880, 'Keep your first 100 in your niche. Mine were mostly other soap makers.', { rot: -2, fs: 58 })}
    ${pin(460, 365, 1)}
    ${cut(PAPER('sudsy-label-rose-quartz.png'), 760, 40, 260, 12)}
    ${shot('soapmakers', 110, 690, 860, 1.5)}
  </div>`;
inside[8] = `<div class="s" style="${G.navydots}">
    ${card(70, 100, 900, 'Reply to every comment you get. A heart or a quick reply is enough.', { rot: 1.5, fs: 62, bg: OFF })}
    ${tape(420, 76, -3)}
    ${shot('replies', 70, 480, 940)}
    ${ring(880, 670, 110, 100, 0, SKY)}
    ${hand(520, 1230, 74, 'a heart counts', -4, SKY)}
    
  </div>`;

const out = path.join(P, 'scrapbook', ID);
mkdirSync(out, { recursive: true });
const browser = await launch();
const page = await browser.newPage();
await page.setViewport({ width: 1080, height: 1440 });
const only = process.argv[2] ? process.argv[2].split(',').map(Number) : null;
for (const [n, body] of [slide1real, slide2, ...inside].map((b, i) => [i + 1, b]).filter(([n]) => !only || only.includes(n))) {
  const f = path.join(out, `slide-${n}.html`);
  writeFileSync(f, `<!doctype html><html><head><meta charset="utf-8"><link rel="stylesheet" href="${fonts}"><style>${css}</style></head><body>${body}</body></html>`);
  await page.goto(fileUrl(f), { waitUntil: 'networkidle0' });
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: path.join(out, `slide-${n}.png`), clip: { x: 0, y: 0, width: 1080, height: 1440 } });
  console.log(path.join(out, `slide-${n}.png`));
}
await browser.close();
