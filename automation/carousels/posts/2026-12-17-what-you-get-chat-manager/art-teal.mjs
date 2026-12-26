// TEAL/ORANGE "just for fun" variant (2026-12-18), made from art.mjs; same copy and layout, new colours, white text on teal.
// "What you actually get with my ManyChat alternative" (Chat Manager, buyer's view: what's in the download and what it costs after).
// v4 (2026-12-18, Mercedes's review): new carousel fonts (lib/carousel-fonts.mjs: Magic Seventies headlines, Chocolate accent,
// Quicksand text, Covered By Your Grace CAPS notes), plain soft-blue / white grounds (no grid, no checks), one ink colour per
// element (nothing singled out in a colour), the two video slides kept apart (6 watch, 8 stuck), "new versions" slide dropped,
// cost slide reframed as what you save. Swashes only on the cover title and the CTA.
// Renders slide-N.png into photos/scrapbook/<id>/. Usage (from automation/carousels):
//   node posts/2026-12-17-what-you-get-chat-manager/art.mjs [1,5]
//   OVERLAY=1 OUT=<dir> ... 6   → transparent text layer for a video slide (6 watch, 8 stuck)
import path from 'node:path';
import { mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { fileUrl, launch, cfg } from '../../lib/common.mjs';
import { fontCss, sw } from '../../lib/carousel-fonts.mjs';

const ID = '2026-12-17-what-you-get-chat-manager';
const HERE = path.dirname(fileURLToPath(import.meta.url));
const OUT = process.env.OUT || path.join(cfg('media').photosDir, 'scrapbook', ID + '-teal');
const S = (f) => fileUrl(path.join(HERE, 'shots', f));
const OV = !!process.env.OVERLAY;
const NAVY = '#0b4448', DENIM = '#ff8a3d', POWDER = '#ffb98a', PALE = '#13706f', WHITE = '#fff6ec', ORANGE = '#f0682a';

const GROUND_CSS_NOW = ({ angled: '.card{rotate:-1.6deg}.pill{rotate:2deg}.pill:nth-child(2n){rotate:-2deg}' })[process.env.GROUND] || '';
const css = `*{margin:0;padding:0;box-sizing:border-box}
.s{position:relative;isolation:isolate;width:1080px;height:1440px;overflow:hidden;font-family:Quicksand,sans-serif;font-weight:600;color:${NAVY};background:${WHITE}}
${OV ? 'html,body,.s{background:transparent!important}' : ''}
.ab{position:absolute}
.ms{font-family:'Magic Seventies';font-weight:400;line-height:1.02}
.ch{font-family:'Chocolate otf';font-weight:400;line-height:1.05}
.note{font-family:'Covered By Your Grace';text-transform:uppercase;letter-spacing:.02em;word-spacing:-.02em;line-height:1.15}
h1{position:absolute;left:80px;width:920px;font-family:'Magic Seventies';font-weight:400;font-size:104px;line-height:1.02}
p{position:absolute;left:80px;width:920px;font-size:46px;line-height:1.36}
.card{background:#fff;border-radius:34px;box-shadow:0 22px 44px rgba(6,44,47,.14)}
.pill{display:inline-block;background:#fff;border-radius:999px;padding:14px 30px;font-weight:700;font-size:38px;margin:0 14px 18px 0;box-shadow:0 8px 18px rgba(6,44,47,.1)}
.b{display:inline-block;font-weight:600;font-size:44px;line-height:1.3;padding:28px 40px 32px;border-radius:44px;max-width:800px}
.me{background:${NAVY};color:#fff;border-bottom-right-radius:12px}
.cl{background:#fff;border-bottom-left-radius:12px;box-shadow:0 12px 26px rgba(6,44,47,.12)}
.lk{width:fit-content;margin:0 auto}
.tl{color:#fff}.tl .card,.tl .pill,.tl .cl{color:${NAVY}}
${GROUND_CSS_NOW}`;

// checklist rows: navy tick, bold Quicksand line, lighter sub line
const tick = (items) => items.map(([t, sub], i) => `<div style="display:flex;gap:28px;align-items:flex-start;padding:30px 0;${i < items.length - 1 ? 'border-bottom:3px solid rgba(6,44,47,.1)' : ''}"><span style="flex:none;width:60px;height:60px;border-radius:50%;background:${DENIM};color:#fff;display:flex;align-items:center;justify-content:center;font-weight:700;font-size:36px">✓</span><span style="font-weight:700;font-size:50px;line-height:1.2">${t}${sub ? `<br><span style="font-weight:500;font-size:40px;line-height:1.3;opacity:.82">${sub}</span>` : ''}</span></div>`).join('');
// headline + dark fade for the two video slides
const videoTop = (t) => `<div class="ab fade" style="left:0;top:0;width:1080px;height:360px;background:linear-gradient(rgba(6,44,47,.78),rgba(6,44,47,0))"></div>
    <h1 style="top:80px;color:#fff;font-size:118px;text-shadow:0 4px 18px rgba(0,0,0,.3)">${t}</h1>`;
// hand-drawn arrow pointing right (swipe)
const arrow = (c) => `<svg width="170" height="96" viewBox="0 0 100 56" style="flex:none;rotate:-8deg"><path d="M4 38 C 30 52, 62 46, 90 22" fill="none" stroke="${c}" stroke-width="5" stroke-linecap="round"/><path d="M72 18 L92 20 L86 39" fill="none" stroke="${c}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
// GROUND (env): livelier backgrounds for the plain slides (Mercedes 2026-12-18: solid colour "a touch BORING").
// Decorations sit in the corners behind the text; navy and photo slides keep their own look.
const starP = 'M20 3 L24 15 L37 16 L27 24 L30 37 L20 30 L10 37 L13 24 L3 16 L16 15 Z';
const star = (x, y, sz, c, r = 0, fill = 'none') => `<svg class="ab" style="left:${x}px;top:${y}px;rotate:${r}deg" width="${sz}" height="${sz}" viewBox="0 0 40 40"><path d="${starP}" fill="${fill}" stroke="${c}" stroke-width="2.4" stroke-linejoin="round"/></svg>`;
const arcs = (x, y, r0, flip = false) => `<svg class="ab" style="left:${x}px;top:${y}px;${flip ? 'transform:scale(-1,-1)' : ''}" width="${r0 * 2}" height="${r0}" viewBox="0 0 ${r0 * 2} ${r0}">${[[0, DENIM], [70, POWDER], [140, '#fff'], [210, '#bfdcfd']].map(([d, c]) => `<path d="M${d} ${r0} A${r0 - d} ${r0 - d} 0 0 1 ${r0 * 2 - d} ${r0}" fill="none" stroke="${c}" stroke-width="70"/>`).join('')}</svg>`;
const blob = (x, y, w, c, r = 0) => `<div class="ab" style="left:${x}px;top:${y}px;width:${w}px;height:${w * .8}px;background:${c};border-radius:58% 42% 55% 45% / 48% 60% 40% 52%;rotate:${r}deg"></div>`;
const cloud = (x, y, k) => `<div class="ab" style="left:${x}px;top:${y}px;width:${360 * k}px;height:${140 * k}px;background:radial-gradient(circle at 30% 60%,#fff ${60 * k}px,transparent ${62 * k}px),radial-gradient(circle at 55% 40%,#fff ${78 * k}px,transparent ${80 * k}px),radial-gradient(circle at 78% 62%,#fff ${56 * k}px,transparent ${58 * k}px);filter:blur(1px);opacity:.9"></div>`;
// 70s wave band along the bottom edge (matches Magic Seventies), clear of text (text ends by y 1340)
const waves = (flip) => `<svg class="ab" style="left:0;${flip ? 'top:-20px;transform:scaleY(-1)' : 'bottom:-20px'}" width="1080" height="150" viewBox="0 0 1080 150">${[[0, POWDER], [34, DENIM], [68, '#fff'], [102, NAVY]].map(([d, c]) => `<path d="M0 ${40 + d} C 180 ${0 + d}, 360 ${80 + d}, 540 ${40 + d} S 900 ${0 + d}, 1080 ${40 + d} L1080 200 L0 200 Z" fill="${c}"/>`).join('')}</svg>`;
const FOIL = (n) => fileUrl(path.join(cfg('media').photosDir, '..', 'stock', 'paper', `foil-star-${n}.png`));
const foil = (x, y, w, n, r = 0) => `<img class="ab" src="${FOIL(n)}" style="left:${x}px;top:${y}px;width:${w}px;rotate:${r}deg;filter:drop-shadow(0 6px 8px rgba(6,44,47,.25))">`;
// hand-drawn doodles (DENIM strokes), placed per slide to point at, underline or circle something
const svg = (x, y, w, h, vb, d, r = 0, sw = 7) => `<svg class="ab" style="left:${x}px;top:${y}px;rotate:${r}deg;overflow:visible" width="${w}" height="${h}" viewBox="${vb}"><path d="${d}" fill="none" stroke="${DENIM}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const sparkle = (x, y, s, r = 0) => svg(x, y, s, s, '0 0 40 40', 'M20 2 C21 14 26 19 38 20 C26 21 21 26 20 38 C19 26 14 21 2 20 C14 19 19 14 20 2 Z', r, 3.2);
const squig = (x, y, w, r = 0) => svg(x, y, w, w * .16, '0 0 200 32', 'M4 18 C 20 2, 36 2, 52 16 S 84 30, 100 16 S 132 2, 148 16 S 180 30, 196 14', r, 6);
const loop = (x, y, w, h, r = 0) => svg(x, y, w, h, '0 0 200 100', 'M150 8 C 60 -6, 4 20, 8 52 C 12 88, 120 100, 176 74 C 210 56, 192 14, 120 10', r, 4);
const curvy = (x, y, w, r = 0, flip = false) => svg(x, y, w, w * .6, '0 0 100 60', 'M4 8 C 10 40, 50 58, 88 44 M74 34 L90 44 L76 56', r, 5).replace('style="', `style="${flip ? 'transform:scaleX(-1);' : ''}`);
const DOODLES = {
  1: () => sparkle(790, 300, 120, 10) + sparkle(910, 450, 64) + sparkle(150, 360, 90, -8) + squig(360, 935, 380),
  3: () => curvy(820, 1090, 200, 200) + sparkle(130, 1160, 110, 8) + sparkle(260, 1290, 56) + sparkle(900, 1250, 80, -6),
  9: () => loop(740, 790, 320, 170, -4) + sparkle(820, 1000, 70) + sparkle(960, 1330, 80, 10),
};
const doodles = (i) => (DOODLES[i] || (() => sparkle(930, 80, 64) + sparkle(990, 170, 34) + squig(780, 1360, 240, -4)))();
// puffy clouds: overlapping circles on a flat base, soft blue underside
const puff = (x, y, k) => `<div class="ab" style="left:${x}px;top:${y}px;width:${420 * k}px;height:${190 * k}px;filter:drop-shadow(0 ${10 * k}px ${12 * k}px rgba(6,44,47,.22))">${[[0, 90, 420, 100, '50px'], [60, 30, 150, 150, '50%'], [160, 0, 190, 190, '50%'], [290, 50, 120, 120, '50%']].map(([l, t, w, h, br]) => `<div class="ab" style="left:${l * k}px;top:${t * k}px;width:${w * k}px;height:${h * k}px;background:#fff;border-radius:${br}"></div>`).join('')}</div>`;
// groovy 70s wave band: three tonal waves, soft colours
const groovy = (top) => `<svg class="ab" style="left:0;${top ? 'top:-30px;transform:scaleY(-1)' : 'bottom:-30px'}" width="1080" height="170" viewBox="0 0 1080 230" preserveAspectRatio="none">${[[0, '#1d8583'], [50, POWDER], [100, '#7fb6f6']].map(([d, c]) => `<path d="M0 ${70 + d} C 120 ${20 + d}, 240 ${20 + d}, 360 ${70 + d} S 600 ${120 + d}, 720 ${70 + d} S 960 ${20 + d}, 1080 ${70 + d} L1080 260 L0 260 Z" fill="${c}"/>`).join('')}</svg>`;
// oversized tonal arches in a corner (her ChatGPT "retro arch corners" reference)
const arch = (x, y, R, rot) => `<svg class="ab" style="left:${x}px;top:${y}px;rotate:${rot}deg" width="${R * 2}" height="${R * 2}" viewBox="0 0 ${R * 2} ${R * 2}">${[0, 1, 2, 3].map((k) => `<circle cx="${R}" cy="${R}" r="${R - 30 - k * 95}" fill="none" stroke="${k % 2 ? '#1d8583' : '#cde4fe'}" stroke-width="60"/>`).join('')}</svg>`;
const dot = (x, y, d, c, fill = true) => `<div class="ab" style="left:${x}px;top:${y}px;width:${d}px;height:${d}px;border-radius:50%;${fill ? 'background:' + c : 'border:5px solid ' + c}"></div>`;
// foil stars per slide, in the empty spots (x, y, width, star number, tilt)
const FOILS = {
  1: [[110, 360, 170, 1, -10], [800, 330, 130, 2, 12], [890, 560, 70, 4, 0]],
  3: [[110, 1150, 170, 1, -8], [760, 1220, 140, 2, 14], [930, 1120, 70, 12, 0], [480, 1290, 60, 4, 10]],
  9: [[985, 20, 90, 12, 0], [930, 1330, 130, 1, 12], [820, 970, 80, 2, -10]],
};
const GROUNDS = {
  plain: () => '',
  foil: (i) => (FOILS[i] || [[960, -30, 150, 2, 14], [-40, 1330, 140, 1, -12], [990, 1320, 90, 13, 0]]).map(([x, y, w, n, r]) => foil(x, y, w, n, r)).join(''),
  doodles: (i) => doodles(i),
  clouds: (i) => `<div class="ab" style="inset:0;background:linear-gradient(#eaf4ff,${PALE} 50%,#1d8583)"></div>` + (i % 2 ? puff(760, 40, .7) + puff(-120, 1300, 1) + puff(720, 1320, .8) : puff(-90, 30, .6) + puff(680, 1290, 1.1) + puff(40, 1350, .6)),
  waves: () => groovy(false),
  arches: (i) => i % 2 ? arch(560, 880, 560, 0) : arch(520, -560, 560, 0),
  circles: (i) => (i % 2 ? [[860, 1180, 220, POWDER], [790, 1110, 90, DENIM, false], [980, 1080, 70, '#1d8583'], [-60, -60, 200, '#1d8583'], [120, 40, 50, POWDER]] : [[880, -70, 260, '#1d8583'], [820, 150, 80, DENIM, false], [1000, 200, 60, POWDER], [-80, 1260, 240, POWDER], [150, 1340, 70, '#1d8583']]).map(([x, y, d, c, f]) => dot(x, y, d, c, f !== false)).join(''),
  graph: () => `<div class="ab" style="inset:0;background-color:#fff6ec;background-image:linear-gradient(#f3d3b4 2px,transparent 2px),linear-gradient(90deg,#c8dffb 2px,transparent 2px),linear-gradient(#f8e6d4 1px,transparent 1px),linear-gradient(90deg,#d8e8fd 1px,transparent 1px);background-size:180px 180px,180px 180px,36px 36px,36px 36px"></div>`,
  notebook: () => `<div class="ab" style="inset:0;background-color:#fbfdff;background-image:repeating-linear-gradient(transparent 0 58px,#1d8583 58px 61px)"></div><div class="ab" style="left:54px;top:0;width:4px;height:1440px;background:${POWDER}"></div><div class="ab" style="left:64px;top:0;width:2px;height:1440px;background:${POWDER}"></div>`,
  angled: (i) => `<div class="ab" style="left:-200px;top:${i % 2 ? 980 : -120}px;width:1500px;height:420px;background:#1d8583;rotate:${i % 2 ? -8 : -6}deg"></div><div class="ab" style="left:-200px;top:${i % 2 ? 1300 : 300}px;width:1500px;height:40px;background:${POWDER};rotate:${i % 2 ? -8 : -6}deg"></div>`,
};
// FINAL MIX (Mercedes 2026-12-18): a different background per slide. Foil stars bookend (price + CTA), clouds behind the chat,
// a tilted card (box angled, ground straight), doodles only where they point at something, circle clusters not on the main
// slide, graph paper once (very neutral), navy slide gets two silver stars. GROUND=<name> still forces one look on every slide.
const MIX = {
  1: GROUNDS.foil(1),
  2: puff(-120, 1290, 1.05) + puff(640, 1320, .85),
  6: [[820, 1300, 300, POWDER], [1000, 1300, 56, '#1d8583'], [690, 1390, 40, '#1d8583']].map(([x, y, d, c, f]) => dot(x, y, d, c, f !== false)).join(''),
  8: GROUNDS.graph(),
  10: foil(930, 60, 120, 2, 12) + foil(1000, 240, 60, 3, -8) + foil(910, 1250, 110, 7, 6),
  11: [[60, 60, 140, 1, -10], [890, 50, 110, 2, 12], [920, 1300, 120, 1, 8], [80, 1310, 80, 13, 0]].map(([x, y, w, n, r]) => foil(x, y, w, n, r)).join(''),
};
const ground = process.env.GROUND ? GROUNDS[process.env.GROUND] : (i) => MIX[i] || '';
// the cover/CTA title lockup: rows nest tightly, one colour (Mercedes: two colours colliding is "visually disruptive")
const row = (t, px, c, extra = '') => `<div class="ms lk" style="font-size:${px}px;line-height:.8;color:${c};${extra}">${sw(t)}</div>`;

const slides = [
  // 1 cover: her photo (IMG_2166), title in the font's poster lockup
  [`<img class="ab" src="${S('IMG_2166.jpg')}" style="left:0;top:0;width:1080px;height:1440px;object-fit:cover;object-position:50% 20%">
    <div class="ab fade" style="left:0;top:700px;width:1080px;height:740px;background:linear-gradient(rgba(6,44,47,0),rgba(6,44,47,.9) 50%)"></div>
    <div class="ab" style="left:0;top:830px;width:1080px;text-align:center;color:#fff;text-shadow:0 4px 18px rgba(0,0,0,.2)">
      <div class="ms" style="font-size:84px">What you actually</div><div class="ms" style="font-size:84px;margin-bottom:34px">get with my</div>
      ${row('{M.curl}anyCha{t.end}', 196, POWDER)}${row('{A.tail}l{t.loop}ernative', 172, POWDER, 'margin-top:-14px')}</div>`, 'photo'],
  // 2 second hook: her words (2026-12-17); the price is the star
  [`<div class="ab" style="left:0;top:110px;width:1080px;text-align:center">
      <div class="ms" style="font-size:104px">Replace ManyChat</div><div class="ms" style="font-size:104px">forever for</div>
      <div class="ms" style="font-size:440px;line-height:1;color:${DENIM};margin-top:40px">$6</div>
      <div class="ch" style="font-size:190px;line-height:.9;margin-top:-70px">a month!</div></div>
    <p style="top:1000px;text-align:center">I built my own Comment to DM Software using AI and you can too...</p>
    <div class="ab" style="left:0;top:1190px;width:1080px;display:flex;justify-content:center;align-items:center;gap:26px"><span class="note" style="font-size:96px;color:${DENIM}">here’s how</span>${arrow(DENIM)}</div>`, PALE],
  // 3 it's instructions for Claude
  [`<h1 style="top:100px">It’s a set of instructions for Claude.</h1>
    <p style="top:360px">You open the download in Claude and say one sentence. Claude follows the steps to build a comment-to-DM chatbot that’s yours.</p>
    <div class="ab" style="left:80px;top:760px;width:920px;display:flex;flex-direction:column;gap:34px">
      <div style="align-self:flex-end" class="b me">set up my Chat Manager</div>
      <div style="align-self:flex-start" class="b cl">Let’s go. First, a few questions about your accounts.</div></div>`, PALE],
  // 4 what you set up
  [`<h1 style="top:100px">What you’ll set up, with Claude’s help:</h1>
    <div class="ab card" style="left:80px;top:410px;width:920px;padding:14px 48px;rotate:-1.6deg">${process.env.GROUND ? '' : sparkle(850, -50, 100, 8)}${tick([['A small server, so it runs 24/7', '$6 a month on DigitalOcean'], ['A few accounts', 'a free web address, a Meta app for Instagram, Google if you want YouTube'], ['Some programs', 'Claude installs them on your server for you']])}</div>`, PALE],
  // 5 Claude can drive: all three steps the same colour (Mercedes: "why is approve a color?")
  [`<h1 style="top:100px">Claude can drive.</h1>${process.env.GROUND ? '' : squig(80, 208, 380) + sparkle(800, 700, 110, 8) + sparkle(930, 820, 54) + curvy(660, 960, 190, 0, true)}
    <p style="top:300px">In the Claude desktop app’s side window, Claude clicks through the Meta, Google and DigitalOcean pages for you.</p>
    <div class="ab note" style="left:84px;top:540px;font-size:70px;color:${DENIM}">your part:</div>
    ${['Sign in', 'Paste a few keys', 'Click approve'].map((t, i) => `<div class="ab card" style="left:80px;top:${650 + i * 180}px;display:flex;align-items:center;gap:34px;border-radius:999px;padding:20px 60px 20px 22px"><span class="ms" style="width:112px;height:112px;border-radius:50%;background:${PALE};color:#fff;display:flex;align-items:center;justify-content:center;font-size:76px;line-height:1">${i + 1}</span><span style="font-weight:700;font-size:56px">${t}</span></div>`).join('')}
    <div class="ab note" style="left:84px;top:1230px;font-size:70px;color:${DENIM}">simple setup for non-techie people</div>`, PALE],
  // 6 about an hour: Pexels smartwatch clip (shots/watch.jpg still; the post uses slide-06.mp4)
  [`${OV ? '' : `<img class="ab" src="${S('watch.jpg')}" style="left:0;top:0;width:1080px;height:1440px;object-fit:cover">`}
    ${videoTop('How long it takes:')}
    <div class="ab card" style="left:60px;top:930px;width:960px;padding:44px 52px;box-shadow:0 24px 50px rgba(0,0,0,.3)">
      <div class="ms" style="font-size:118px;line-height:1">about 1 hour</div>
      <div style="font-size:44px;line-height:1.32;margin-top:20px">with Claude doing most of the driving, so you can work while it runs.</div></div>`, 'photo'],
  // 7 what your chatbot does
  [`<h1 style="top:100px;font-size:96px">Then someone comments a word on your post…</h1>
    <p style="top:430px">Your chatbot sends the DM and can ask for their email. It goes straight into your email tool:</p>
    <div class="ab" style="left:80px;top:760px;width:920px">${['MailerLite', 'Kit', 'Mailchimp', 'beehiiv', 'Flodesk', 'Klaviyo', 'ActiveCampaign', 'Brevo', 'GetResponse', 'systeme.io'].map((t) => `<span class="pill">${t}</span>`).join('')}</div>
    <div class="ab note" style="left:84px;top:1200px;font-size:66px;color:${DENIM}">or a list on your own server</div>`, PALE],
  // 8 stuck? Pexels SUV clip (shots/stuck-suv.jpg still; the post uses slide-08.mp4)
  [`${OV ? '' : `<img class="ab" src="${S('stuck-suv.jpg')}" style="left:0;top:0;width:1080px;height:1440px;object-fit:cover">`}
    ${videoTop('Get stuck?')}
    <div class="ab card" style="left:60px;top:700px;width:960px;padding:8px 46px;box-shadow:0 24px 50px rgba(0,0,0,.3)">${tick([['Troubleshooting steps', 'Claude reads the error, looks up what changed and fixes it'], ['A guide with photos', '35 of my screenshots, every trap in a warning box'], ['A help email just for customers', 'if all else fails']])}</div>`, 'photo'],
  // 9 one inbox
  [`<h1 style="top:100px">One inbox for every comment.</h1>
    <p style="top:360px">Instagram comments and DMs, YouTube and TikTok comments. You answer them from here.</p>
    <div class="ab card" style="left:60px;top:620px;width:960px;height:720px;overflow:hidden;padding:24px"><img src="${S('inbox.png')}" style="display:block;width:100%;border-radius:18px"></div>`, WHITE],
  // 10 what you save in year one (ManyChat monthly prices, manychat.com/pricing read 2026-12-17; Chat Manager $49 + $6 x 12 = $121)
  [`<h1 style="top:100px">What you could save in your first year:</h1>
    <div class="ab" style="left:80px;top:360px;width:920px">${[['ManyChat Essential', '250 people a month, $204 a year', '$83'], ['ManyChat Pro', '2,500 people a month, $468 a year', '$347'], ['ManyChat Business', '7,500 people a month, $1,188 a year', '$1,067'], ['ManyChat Advanced', '25,000 people a month, $2,388 a year', '$2,267']].map(([n, sub, v]) => `<div class="card" style="display:flex;justify-content:space-between;align-items:center;border-radius:28px;padding:22px 40px;margin-bottom:18px"><span style="font-weight:700;font-size:42px;line-height:1.2">vs ${n}<br><span style="font-weight:500;font-size:30px;white-space:nowrap;opacity:.82">${sub}</span></span><span style="white-space:nowrap"><span class="ms" style="position:relative;font-size:84px;line-height:1">${v}${v === '$2,267' && !process.env.GROUND ? loop(-34, -38, 340, 165, -2).replace('class="ab" style="', 'class="x" style="position:absolute;') : ''}</span></span></div>`).join('')}</div>
    <p style="top:1100px;font-size:36px;line-height:1.32">Chat Manager’s first year: $49 once + $6 a month for the server = $121, with no cap on people. ManyChat: their monthly prices × 12.</p>
    <div class="ab note" style="left:84px;top:1290px;font-size:50px;white-space:nowrap;color:${DENIM}">plus the Claude plan you already pay for</div>`, PALE],
  // 11 can't do
  [`<h1 style="top:100px;color:#fff">What it can’t do:</h1>
    <p style="top:260px;color:#fff;font-weight:500"><b style="font-weight:700">DMs on TikTok or WhatsApp.</b> TikTok comments land in your inbox, but you paste those replies in yourself.</p>
    <p style="top:580px;color:#fff;font-weight:500">And you need a paid Claude plan for the setup and any changes. The daily replies run without Claude.</p>
    <div class="ab note" style="left:84px;top:900px;font-size:52px;color:${NAVY}">need those DMs? stay on ManyChat</div>`, ORANGE],
  // 12 CTA: the style she approved (Chocolate question + Magic Seventies Comment / CHATTY)
  [`<div class="ab" style="left:80px;top:230px;width:920px;text-align:center">
      <div class="ch" style="font-size:112px;white-space:nowrap;color:${DENIM}">want the full guide?</div>
      ${row('{C.curl}ommen{t.end}', 220, '#fff', 'margin-top:60px')}${row('{C.curl}HATTY', 230, '#fff', 'margin-top:10px')}
      <p style="position:static;width:auto;max-width:820px;margin:60px auto 0">I’ll DM you my guide to replacing ManyChat: what it does, what it costs and the setup traps.</p></div>
    <div class="ab note" style="left:0;top:1230px;width:1080px;text-align:center;font-size:66px">$49 one time, my intro price</div>`, PALE],
];
const html = `<!doctype html><meta charset="utf8">${fontCss()}<style>${css}</style>${slides.map(([h, bg], i) => `<div class="s${bg === PALE || bg === ORANGE ? ' tl' : ''}" style="${bg && bg !== 'photo' ? 'background:' + bg : ''}">${bg === PALE || bg === WHITE || (bg === ORANGE && !process.env.GROUND) ? ground(i) : ''}${h}</div>`).join('')}`;
const tmp = path.join(HERE, '.render-teal.html');
writeFileSync(tmp, html); mkdirSync(OUT, { recursive: true });
const only = process.argv[2]?.split(',').map(Number);
const b = await launch(); const p = await b.newPage();
await p.setViewport({ width: 1080, height: 1440 });
await p.goto(fileUrl(tmp), { waitUntil: 'networkidle0', timeout: 120000 }); await p.evaluate(() => document.fonts.ready);
const els = await p.$$('.s');
for (let i = 0; i < els.length; i++) if (!only || only.includes(i + 1)) await els[i].screenshot({ path: path.join(OUT, `slide-${i + 1}.png`), omitBackground: OV });
console.log('problems:', await p.evaluate(() => {
  const out = [];
  const loaded = new Set([...document.fonts].filter((f) => f.status === 'loaded').map((f) => f.family.replace(/"/g, '')));
  ['Magic Seventies', 'Chocolate otf', 'Quicksand', 'Covered By Your Grace'].forEach((f) => { if (!loaded.has(f)) out.push('font not loaded: ' + f); });
  document.querySelectorAll('.s').forEach((s, i) => {
    const R = s.getBoundingClientRect();
    const els = [...s.querySelectorAll('h1,p,.note,.card,.ab')].filter((e) => e.tagName !== 'IMG' && !e.classList.contains('fade'));
    els.forEach((e) => { const r = e.getBoundingClientRect(); if (r.right > R.right - 20 || r.bottom > R.bottom - 20) out.push(`${i + 1} off-slide: ${e.textContent.trim().slice(0, 30)}`); });
    els.forEach((e, k) => els.slice(k + 1).forEach((o) => { if (e.contains(o) || o.contains(e)) return; const a = e.getBoundingClientRect(), c = o.getBoundingClientRect(); if (a.left < c.right && c.left < a.right && a.top < c.bottom - 6 && c.top < a.bottom - 6) out.push(`${i + 1} overlap: ${e.textContent.trim().slice(0, 20)} / ${o.textContent.trim().slice(0, 20)}`); }));
  });
  return out;
}));
console.log(OUT);
await b.close();
