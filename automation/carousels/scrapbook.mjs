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
const fonts = 'https://fonts.googleapis.com/css2?family=Jost:wght@400;500;600;700;800&family=Instrument+Serif&family=Covered+By+Your+Grace&display=block';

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

const POSTS = {
  '2026-12-08-pinned-chat-manager': {
    2: `<div class="s">${circle(980, 1180, 420)}
      <p class="serif" style="position:absolute;left:80px;top:90px;width:900px;font-size:66px;line-height:1.08">If there's one thing I've learned from starting a small business, it's that everyone wants a little piece of your profit.</p>
      <div class="paper" style="left:90px;top:560px;width:420px;padding:44px 40px;rotate:-6deg"><span class="tape" style="top:-24px;left:120px;rotate:-4deg"></span><p class="hand" style="font-size:92px;line-height:1">$15 here.</p></div>
      <div class="paper" style="left:500px;top:640px;width:480px;padding:44px 40px;rotate:5deg"><span class="tape" style="top:-24px;left:150px;rotate:6deg"></span><p class="hand" style="font-size:92px;line-height:1;white-space:nowrap">$30 there.</p></div>
      <div class="paper" style="left:160px;top:900px;width:640px;padding:40px 44px;rotate:-2deg"><span class="tape" style="top:-24px;left:240px;rotate:-3deg"></span><p class="hand" style="font-size:76px;line-height:1.05">Another monthly subscription.</p></div>
      <p style="position:absolute;left:80px;bottom:110px;font-weight:800;font-size:96px;line-height:1;letter-spacing:-.01em">It adds up <span style="background:#fff;padding:0 .18em;border-radius:.12em">QUICKLY.</span></p></div>`,
    3: `<div class="s" style="background:${SKY}">
      <p class="serif" style="position:absolute;left:80px;top:90px;font-size:150px;line-height:.95">My toxic<br>trait?</p>
      <div class="paper" style="right:70px;top:120px;width:470px;padding:22px 22px 80px;rotate:5deg"><span class="tape wtape" style="top:-26px;left:150px;rotate:-5deg"></span><div style="height:500px;background:url('${ME}') 50% 20%/cover"></div></div>
      ${dotted('M300 500 C 260 620, 420 680, 360 760', 'M330 732 L362 766 L392 726')}
      <div class="paper" style="left:80px;top:800px;width:600px;padding:40px 44px;rotate:-3deg"><p class="hand" style="font-size:66px;line-height:1.1">Thinking I can figure out how to do everything myself.</p></div>
      <p style="position:absolute;left:80px;bottom:100px;width:920px;font-weight:600;font-size:60px;line-height:1.15">Fortunately for you, sometimes I actually can.</p></div>`,
    4: `<div class="s">${circle(1020, 980, 380)}
      <div class="paper" style="left:70px;top:90px;width:600px;padding:38px 44px 46px;rotate:-3deg"><span class="tape" style="top:-24px;left:210px;rotate:-4deg"></span>
        <p class="hand" style="font-size:52px;line-height:1.1">Homework assignment</p><p class="serif" style="font-size:180px;line-height:.9">#001</p></div>
      <p style="position:absolute;left:80px;top:520px;width:560px;font-weight:800;font-size:64px;line-height:1.05;text-transform:uppercase;letter-spacing:.02em">Instagram DM Automation</p>
      <p style="position:absolute;left:80px;top:760px;width:520px;font-weight:500;font-size:46px;line-height:1.2">I wanted the functionality of ManyChat without another expensive subscription.</p>
      <p class="hand" style="position:absolute;left:80px;top:1130px;width:520px;font-size:72px;line-height:1.05"><span class="ul">So I built my own${underline()}</span> alternative.</p>
      <div class="phone" style="left:650px;top:430px;width:400px;height:820px;rotate:5deg"><div class="notch"></div>${dmThread}</div></div>`,
    5: `<div class="s" style="background:${NAVY};color:#fff">
      <div class="paper" style="left:110px;top:150px;width:860px;padding:60px 70px 70px;rotate:-2deg;color:${NAVY}"><span class="tape" style="top:-26px;left:345px;rotate:3deg"></span>
        ${['Hours of research.', 'Hours of building.', 'Hours of troubleshooting.'].map((t, i) => `<div style="display:flex;align-items:center;gap:34px;margin:${i ? 40 : 0}px 0 0"><span style="width:86px;height:86px;flex:none">${handBox(SKY, { tick: true, seed: 31 + i * 7, sw: 4 })}</span><span class="hand" style="font-size:66px;line-height:1;white-space:nowrap">${t}</span></div>`).join('')}</div>
      <p class="serif" style="position:absolute;left:90px;bottom:170px;width:960px;font-size:112px;line-height:.98">All so you don't have to.</p>
      ${star(880, 860, 120, 41, true)}</div>`,
    6: `<div class="s">${circle(120, 260, 380, LIGHTSKY)}
      <p class="serif" style="position:absolute;left:80px;top:100px;width:900px;font-size:120px;line-height:.98">Want to copy this assignment?</p>
      <div class="paper" style="left:110px;top:470px;width:860px;height:720px;rotate:-2deg;background:repeating-linear-gradient(#fff 0 78px,#cfe0f7 78px 80px);padding:70px 70px 0 120px">
        <span style="position:absolute;left:84px;top:0;bottom:0;width:3px;background:${SKY}"></span><span class="tape" style="top:-26px;left:340px;rotate:3deg"></span>
        <p class="hand" style="font-size:54px;line-height:80px">December introductory price:</p>
        <p style="position:relative;font-family:'Instrument Serif',serif;font-size:210px;line-height:1;margin:10px 0 20px">$49<svg style="position:absolute;left:-40px;top:-10px;width:340px;height:230px" viewBox="0 0 340 230"><path d="M170 12 C 60 8, 10 70, 20 120 C 32 190, 150 222, 250 205 C 330 190, 336 100, 300 60 C 262 20, 190 12, 120 22" fill="none" stroke="${SKY}" stroke-width="9" stroke-linecap="round"/></svg></p>
        <p class="hand" style="font-size:54px;line-height:80px">Regular price starting</p><p class="hand" style="font-size:54px;line-height:80px">January 1: $75</p></div></div>`,
    7: `<div class="s" style="background:${SKY}">${circle(860, 1180, 330, LIGHTSKY)}
      <p class="serif" style="position:absolute;left:80px;top:100px;width:920px;font-size:120px;line-height:.98">And this is just the first assignment.</p>
      <p style="position:absolute;left:80px;top:470px;width:560px;font-weight:500;font-size:50px;line-height:1.22">As I build Sudsy Day, I'll continue sharing the tools, resources and shortcuts I create along the way.</p>
      <img src="${SOAP}" style="position:absolute;left:610px;top:820px;width:380px;rotate:8deg;filter:drop-shadow(0 26px 40px rgba(10,25,48,.3))"></div>`,
    8: `<div class="s" style="background:${NAVY};color:#fff">${circle(980, 1300, 360, SKY)}
      <p class="serif" style="position:absolute;left:80px;top:150px;width:920px;font-size:130px;line-height:.98">Keep your ambition high and your overhead low.</p>
      <p class="hand" style="position:absolute;left:90px;top:780px;font-size:92px;line-height:1.1">The homework is done.<br><span class="ul">Come copy mine.${underline()}</span></p>
      ${star(820, 640, 120, 53)}${star(120, 1150, 80, 61, true, '#fff', -12)}</div>`,
  },
};

const id = process.argv[2];
const slides = POSTS[id];
if (!slides) throw new Error(`no scrapbook slides for ${id}`);
const out = path.join(P, 'scrapbook', id);
mkdirSync(out, { recursive: true });
const browser = await launch();
const pg = await browser.newPage();
await pg.setViewport({ width: 1080, height: 1440 });
for (const [n, body] of Object.entries(slides)) {
  const f = path.join(out, `.slide-${n}.html`);
  writeFileSync(f, `<!doctype html><html><head><meta charset="utf-8"><link rel="stylesheet" href="${fonts}"><style>${base}</style></head><body>${body}</body></html>`);
  await pg.goto(fileUrl(f), { waitUntil: 'networkidle0' });
  await pg.evaluate(() => document.fonts.ready);
  await pg.screenshot({ path: path.join(out, `slide-${n}.png`) });
}
await browser.close();
console.log(out);
