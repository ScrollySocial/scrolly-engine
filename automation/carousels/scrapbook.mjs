// Scrapbook-look inside slides for the pinned row (Mercedes 2026-12-08: plain text slides were "way too boring").
// Same language as the pinned-2026-12 covers: light blue ground, sky circles, taped white paper, polaroids, dotted
// lines, hand-drawn stars and underlines, handwriting (Covered By Your Grace) for her own words. Her copy is used
// word for word. Each slide renders to photos/scrapbook/<post>/slide-<n>.png; the post uses it as an "image" slide.
// Usage: node scrapbook.mjs <post id>   then: node scan-media.mjs, and point the post's slides at the new ids.
import path from 'node:path';
import { writeFileSync, mkdirSync } from 'node:fs';
import { fileUrl, launch, cfg } from './lib/common.mjs';
import { handStar, handBox } from './lib/hand.mjs';
import { paperSky, foil, paper } from './lib/paper-sky.mjs';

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
.ab{position:absolute}.ab svg,.cb svg{display:block;width:100%;height:100%}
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
    n: 7, // slides 2..8. v3 (Mercedes 2026-12-08): paper sky + HER pictures, none reused across the 3 pinned posts
    ground: '#dcebfb',
    body: `
      ${paperSky(3240, 7 * 1080)}
      <div class="ab" style="left:${at(8)}px;top:0;width:1080px;height:1440px;background:${NAVY};z-index:0"></div>
      <img class="ab" src="${paper('navy-strips.png')}" style="left:${at(8) - 60}px;bottom:-40px;width:1200px;z-index:0">
      <!-- the cover's burst (panorama x 2870) carries on into slide 2 -->
      <div class="ab" style="left:-370px;top:100px;width:400px;rotate:8deg;z-index:0"><svg viewBox="0 0 200 200" style="display:block;width:100%"><path d="${Array.from({ length: 24 }, (_, k) => { const t = (k / 24) * Math.PI * 2, rr = k % 2 ? 70 : 100; return `${k ? 'L' : 'M'}${(100 + rr * Math.cos(t)).toFixed(1)} ${(100 + rr * Math.sin(t)).toFixed(1)}`; }).join(' ')}Z" fill="${LIGHTSKY}"/></svg></div>

      <p class="serif ab" style="left:${at(2) + 80}px;top:90px;width:920px;font-size:66px;line-height:1.08">If there's one thing I've learned from starting a small business, it's that everyone wants a little piece of your profit.</p>
      <div class="ab" style="left:${at(2) + 520}px;top:470px;width:470px;rotate:3.5deg;z-index:3;filter:drop-shadow(0 16px 20px rgba(10,25,48,.25))">
        <div style="background:#fbf9f3;clip-path:${zig()};padding:60px 44px 70px;font:400 42px/1.3 'Courier Prime',monospace;color:#2a2f3a">
          <p>$15 here.</p><p style="margin-top:14px">$30 there.</p><p style="margin-top:14px">Another monthly subscription.</p>
          <p style="border-top:4px dashed #2a2f3a;margin-top:30px;padding-top:26px">It adds up</p>
          <p style="font:700 74px/1 'Courier Prime',monospace;color:${NAVY}">QUICKLY.</p></div></div>
      <img class="ab" src="${paper('sudsy-unscented-dish.png')}" style="left:${at(2) + 30}px;top:880px;width:600px;rotate:-3deg;z-index:2;filter:drop-shadow(0 20px 26px rgba(10,25,48,.3))">
      ${foil(3, at(2) + 880, 1220, 80, 12)}

      <p class="ab" style="left:${at(3) + 80}px;top:100px;width:900px;font-weight:800;font-size:112px;line-height:.95;text-transform:uppercase">My stubborn streak?</p>
      <p class="serif ab" style="left:${at(3) + 80}px;top:345px;width:880px;font-size:64px;line-height:1.08">Thinking I can figure out how to do everything myself.</p>
      <p class="hand ab" style="left:${at(3) + 90}px;top:560px;width:560px;font-size:66px;line-height:1.05;rotate:-2deg">Fortunately for you, sometimes I actually can.</p>
      <!-- her photo (b-roll still, couch-writing-01): figuring it out herself -->
      <div class="ab" style="left:${at(3) + 500}px;top:760px;width:470px;padding:18px 18px 64px;background:#fff;rotate:4deg;z-index:3;box-shadow:0 18px 36px rgba(10,25,48,.24)"><img src="${img('broll/couch-writing-01.jpg')}" style="display:block;width:100%;height:500px;object-fit:cover;object-position:50% 30%"></div>
      ${foil(8, at(3) + 160, 900, 90, -10)}

      <div class="paper" style="left:${at(4) + 70}px;top:120px;width:600px;padding:40px 44px 46px;rotate:-3deg;${lined}">
        <p class="hand" style="font-size:52px;line-height:1.1">Homework assignment</p><p class="serif" style="font-size:180px;line-height:.9">#001</p></div>
      <img class="ab" src="${paper('push-pin-0.png')}" style="left:${at(4) + 300}px;top:70px;width:120px;rotate:-10deg;z-index:3;filter:drop-shadow(0 8px 8px rgba(10,25,48,.3))">
      <p class="ab" style="left:${at(4) + 80}px;top:560px;width:560px;font-weight:800;font-size:64px;line-height:1.05;text-transform:uppercase;letter-spacing:.02em">Instagram DM Automation</p>
      <p class="ab" style="left:${at(4) + 80}px;top:780px;width:520px;font-weight:500;font-size:46px;line-height:1.2">I wanted the functionality of ManyChat without another expensive subscription.</p>
      <p class="hand ab" style="left:${at(4) + 80}px;top:1080px;width:520px;font-size:72px;line-height:1.05"><span class="ul">So I built my own${underline()}</span> alternative.</p>
      <div class="phone" style="left:${at(4) + 640}px;top:440px;width:390px;height:800px;rotate:5deg"><div class="notch"></div>${dmThread}</div>

      <p class="serif ab" style="left:${at(5) + 80}px;top:110px;width:620px;font-size:86px;line-height:1.08">Hours of research.<br>Hours of building.<br>Hours of troubleshooting.</p>
      <!-- her photo (b-roll still, typing-overhead-01): the hours of building -->
      <div class="ab" style="left:${at(5) + 590}px;top:400px;width:400px;padding:18px 18px 64px;background:#fff;rotate:5deg;z-index:3;box-shadow:0 18px 36px rgba(10,25,48,.24)"><img src="${img('broll/typing-overhead-01.jpg')}" style="display:block;width:100%;height:360px;object-fit:cover;object-position:50% 45%"></div>
      ${foil(5, at(5) + 940, 370, 80, 12)}
      <p class="serif ab" style="left:${at(5) + 80}px;top:930px;width:620px;font-size:112px;line-height:.98">All so you don't have to.</p>

      <p class="serif ab" style="left:${at(6) + 80}px;top:100px;width:900px;font-size:120px;line-height:.98">Want to copy this assignment?</p>
      <div class="paper" style="left:${at(6) + 230}px;top:470px;width:770px;height:720px;rotate:-2deg;${lined};padding:80px 50px 0 110px">
        <span style="position:absolute;left:78px;top:0;bottom:0;width:3px;background:${SKY}"></span>
        <p class="hand" style="font-size:54px;line-height:1;height:80px;display:flex;align-items:flex-end;padding-bottom:8px">December introductory price:</p>
        <p style="position:relative;font-family:'Instrument Serif',serif;font-size:210px;line-height:1;height:240px;display:flex;align-items:flex-end;padding-bottom:20px">$49<svg style="position:absolute;left:-40px;top:-10px;width:340px;height:230px" viewBox="0 0 340 230"><path d="M170 12 C 60 8, 10 70, 20 120 C 32 190, 150 222, 250 205 C 330 190, 336 100, 300 60 C 262 20, 190 12, 120 22" fill="none" stroke="${SKY}" stroke-width="9" stroke-linecap="round"/></svg></p>
        <p class="hand" style="font-size:54px;line-height:1;height:80px;display:flex;align-items:flex-end;padding-bottom:8px">Regular price starting</p><p class="hand" style="font-size:54px;line-height:1;height:80px;display:flex;align-items:flex-end;padding-bottom:8px">January 1: $75</p></div>
      <img class="ab" src="${paper('push-pin-2.png')}" style="left:${at(6) + 840}px;top:420px;width:120px;rotate:8deg;z-index:3;filter:drop-shadow(0 8px 8px rgba(10,25,48,.3))">

      <p class="serif ab" style="left:${at(7) + 80}px;top:100px;width:920px;font-size:120px;line-height:.98">And this is just the first assignment.</p>
      <p class="ab" style="left:${at(7) + 80}px;top:560px;width:900px;font-weight:500;font-size:56px;line-height:1.22">As I build Sudsy Day, I'll continue sharing the tools, resources and shortcuts I create along the way.</p>
      <img class="ab" src="${paper('sudsy-amethyst-dish.png')}" style="left:${at(7) + 230}px;top:840px;width:640px;rotate:3deg;z-index:3;filter:drop-shadow(0 20px 26px rgba(10,25,48,.3))">

      <p class="serif ab" style="left:${at(8) + 80}px;top:150px;width:920px;font-size:130px;line-height:.98;color:#fff">Keep your ambition high and your overhead low.</p>
      <p class="hand ab" style="left:${at(8) + 90}px;top:780px;font-size:92px;line-height:1.1;color:#fff">The homework is done.<br><span class="ul">Come copy mine.${underline()}</span></p>
      ${foil(16, at(8) + 860, 640, 100, 8)}${foil(9, at(8) + 140, 1080, 64, -12)}${foil(2, at(8) + 760, 1120, 70, 14)}`,
  },
  '2026-12-08-pinned-homework': {
    n: 7, // slides 2..8, her copy word for word. Every object used once across the 3 pinned posts (Mercedes 2026-12-08).
    ground: '#dcebfb',
    body: `
      <!-- last slide: her navy torn-paper starry night, darkened so the white words read -->
      <div class="ab" style="left:${at(8)}px;top:0;width:1080px;height:1440px;background:linear-gradient(rgba(10,25,48,.62),rgba(10,25,48,.62)),url('${paper('starry-night.png')}') center/cover;z-index:0"></div>
      <svg class="ab" style="left:0;top:0;width:2160px;height:1440px" viewBox="0 0 2160 1440"><defs><clipPath id="hw-c"><rect x="0" y="0" width="330" height="1440"/></clipPath></defs>
        <circle cx="540" cy="560" r="770" fill="${SKY}"/>
        <path clip-path="url(#hw-c)" transform="translate(-1080 0)" d="M1110 640 C 1200 740, 1060 860, 990 760 C 900 620, 1180 300, 1500 160 C 1800 40, 2100 120, 2200 520" fill="none" stroke="${NAVY}" stroke-width="10" stroke-linecap="round" stroke-dasharray="2 28"/></svg>
      <!-- circle + dotted line continue the cover (panorama-designs pinned-2026-12) so swipe 1 to 2 is one picture -->
      ${paperSky(1080, 7 * 1080)}
      ${foil(12, at(2) + 640, 700, 110, 10)}${foil(4, at(2) + 120, 1000, 70, -8)}${foil(7, at(3) + 960, 330, 80, 14)}

      <p class="ab" style="left:${at(2) + 160}px;top:110px;font-weight:800;font-size:130px;line-height:.95;text-transform:uppercase">Meet<br>Sudsy Day.</p>
      <p class="serif ab" style="left:${at(2) + 160}px;top:430px;width:780px;font-size:76px;line-height:1.06">My handmade soap and clean beauty brand that I'm building from the ground up.</p>
      <!-- her real Sudsy Day bars, crossing slide 2 into slide 3 -->
      <img class="ab" src="${paper('sudsy-bar-circle.png')}" style="left:${at(3) - 470}px;top:820px;width:780px;rotate:-8deg;z-index:4;filter:drop-shadow(0 24px 30px rgba(10,25,48,.32))">

      <p class="serif ab" style="left:${at(3) + 120}px;top:100px;width:860px;font-size:70px;line-height:1.06">As it turns out, starting a business requires a LOT more than making a good product.</p>
      <!-- a real to-do list (she said the caps column didn't read as a list) -->
      <div class="paper" style="left:${at(3) + 340}px;top:400px;width:640px;padding:0 52px 40px;rotate:2deg;${lined};z-index:3">
        <p class="hand" style="font-size:62px;line-height:1;height:80px;display:flex;align-items:flex-end;padding-bottom:4px">To do:</p>
        <p style="display:flex;align-items:flex-end;gap:26px;font-weight:600;font-size:46px;line-height:1;height:80px;padding-bottom:3px"><span class="cb" style="width:46px;height:46px;flex:none">${handBox(NAVY, { seed: 31, sw: 4 })}</span>Marketing.</p>
        <p style="display:flex;align-items:center;gap:26px;font-weight:600;font-size:46px;line-height:1;height:80px"><span class="cb" style="width:46px;height:46px;flex:none">${handBox(NAVY, { seed: 32, sw: 4 })}</span>Websites.</p>
        <p style="display:flex;align-items:center;gap:26px;font-weight:600;font-size:46px;line-height:1;height:80px"><span class="cb" style="width:46px;height:46px;flex:none">${handBox(NAVY, { seed: 33, sw: 4 })}</span>Automations.</p>
        <p style="display:flex;align-items:center;gap:26px;font-weight:600;font-size:46px;line-height:1;height:80px"><span class="cb" style="width:46px;height:46px;flex:none">${handBox(NAVY, { seed: 34, sw: 4 })}</span>Emails.</p>
        <p style="display:flex;align-items:center;gap:26px;font-weight:600;font-size:46px;line-height:1;height:80px"><span class="cb" style="width:46px;height:46px;flex:none">${handBox(NAVY, { seed: 35, sw: 4 })}</span>Social media.</p>
        <p style="display:flex;align-items:center;gap:26px;font-weight:600;font-size:46px;line-height:1;height:80px"><span class="cb" style="width:46px;height:46px;flex:none">${handBox(NAVY, { seed: 36, sw: 4 })}</span>Packaging.</p>
        <p style="display:flex;align-items:center;gap:26px;font-weight:600;font-size:46px;line-height:1;height:80px"><span class="cb" style="width:46px;height:46px;flex:none">${handBox(NAVY, { seed: 37, sw: 4 })}</span>Shipping.</p>
      </div>
      <p class="hand ab" style="left:${at(3) + 360}px;top:1150px;width:660px;font-size:64px;line-height:1.05;z-index:4">And apparently a subscription for everything.</p>

      <p class="serif ab" style="left:${at(4) + 80}px;top:110px;width:900px;font-size:84px;line-height:1.04">So, instead of paying for every tool under the sun, I started figuring out how to build my own solutions.</p>
      <!-- her real curing rack, printed photo under the homework page -->
      <div class="ab" style="left:${at(4) + 90}px;top:540px;width:560px;padding:18px 18px 70px;background:#fff;rotate:-4deg;z-index:2;box-shadow:0 18px 36px rgba(10,25,48,.22)"><img src="${paper('sudsy-curing-rack.jpg')}" style="display:block;width:100%;height:420px;object-fit:cover"></div>
      ${foil(1, at(5) + 800, 1040, 160, 12, 5)}<!-- gold star on the homework, away from the bulb -->
      <div class="paper" style="left:${at(5) - 330}px;top:640px;width:1300px;height:560px;rotate:-2deg;${lined};padding:70px 60px 0 460px;z-index:3">
        <span style="position:absolute;left:424px;top:0;bottom:0;width:3px;background:${SKY}"></span>
        <p class="serif" style="font-size:86px;line-height:1.03">Why should other small business owners have to do all this homework, too?</p></div>

      <p class="hand ab" style="left:${at(5) + 80}px;top:150px;font-size:120px;line-height:1">Then I thought…</p>
      ${obj('light-bulb.png', at(6) - 170, 200, 330, 14, 4)}

      <p class="ab" style="left:${at(6) + 220}px;top:100px;width:820px;font-weight:800;font-size:96px;line-height:.98;text-transform:uppercase">Enter The Ambition Department.</p>
      <p class="serif ab" style="left:${at(6) + 220}px;top:440px;width:780px;font-size:62px;line-height:1.1">Where I share the tools, strategies, experiments and systems behind building my own business.</p>
      <p class="hand ab" style="left:${at(6) + 220}px;top:690px;width:640px;font-size:68px;line-height:1.1">The wins. The flops. The things I wish I'd known sooner.</p>
      <!-- her knight-and-tiger emblem, whole, inside slide 6 (Mercedes: cut off across the swipe looked weird) -->
      <img class="ab" src="${paper('tad-knight-tiger.png')}" style="left:${at(6) + 260}px;top:930px;width:680px;z-index:4;filter:drop-shadow(0 20px 26px rgba(10,25,48,.3))">

      <p class="serif ab" style="left:${at(7) + 80}px;top:100px;width:900px;font-size:88px;line-height:1.02">If I've already spent hours figuring something out, why should you have to?</p>
      <p class="ab" style="left:${at(7) + 80}px;top:560px;width:640px;font-weight:500;font-size:56px;line-height:1.22">Some things I'll share for free. Some I'll package into affordable, ready-to-use resources.</p>
      

      <p class="serif ab" style="left:${at(8) + 80}px;top:110px;width:920px;font-size:110px;line-height:.98;color:#fff">You've got enough on your plate.</p>
      <p class="hand ab" style="left:${at(8) + 90}px;top:1200px;font-size:84px;line-height:1.1;color:#fff"><span class="ul">Go ahead, copy my homework.${underline()}</span></p>
      <p class="serif ab" style="left:${at(8) + 90}px;top:1330px;width:920px;font-size:60px;line-height:1.05;color:#fff">Welcome to The Ambition Department.</p>
      <!-- her real labelled Sudsy Day bars: "package into affordable, ready-to-use resources" -->
      <img class="ab" src="${paper('sudsy-label-amber-glow.png')}" style="left:${at(7) + 170}px;top:860px;width:300px;rotate:-8deg;z-index:3;filter:drop-shadow(0 18px 22px rgba(10,25,48,.3))">
      <img class="ab" src="${paper('sudsy-label-rose-quartz.png')}" style="left:${at(7) + 470}px;top:890px;width:300px;rotate:7deg;z-index:4;filter:drop-shadow(0 18px 22px rgba(10,25,48,.3))">
      <!-- plate only on the plate slide (Mercedes: made no sense earlier) -->
      ${obj('plate.png', at(8) + 260, 420, 560, 8, 4)}${foil(11, at(8) + 880, 360, 110, 8)}${foil(6, at(8) + 120, 560, 70, -12)}${foil(13, at(8) + 900, 1010, 60, 0)}`,
  },
  '2026-12-08-pinned-not-a-guru': {
    n: 8, // slides 2..9, her copy word for word. v3 (Mercedes 2026-12-08): paper sky + HER pictures only, each used once
    // across the 3 pinned posts, objects stay whole inside a slide (a tiger cut across the swipe looked weird).
    ground: '#dcebfb',
    body: `
      ${paperSky(2160, 8 * 1080)}
      <!-- last slide: her navy torn-paper sky with currents, darkened so the white words read -->
      <div class="ab" style="left:${at(9)}px;top:0;width:1080px;height:1440px;background:linear-gradient(rgba(10,25,48,.55),rgba(10,25,48,.55)),url('${paper('navy-currents.png')}') center/cover;z-index:0"></div>
      <!-- the cover's blue circle carries on into slide 2 (panorama circle cx 1620 -> strip x -540) -->
      <div class="ab" style="left:-1310px;top:-210px;width:1540px;height:1540px;border-radius:50%;background:${SKY};z-index:0"></div>

      <p class="serif ab" style="left:${at(2) + 80}px;top:100px;width:920px;font-size:70px;line-height:1.06">I don't just have a digital product business teaching other people how to start digital product businesses.</p>
      <p class="ab" style="left:${at(2) + 80}px;top:540px;width:640px;font-weight:800;font-size:86px;line-height:1;text-transform:uppercase">I make and sell actual, physical products.</p>
      <img class="ab" src="${paper('sudsy-bar-lineup.png')}" style="left:${at(2) + 110}px;top:930px;width:860px;rotate:-3deg;z-index:3;filter:drop-shadow(0 22px 28px rgba(10,25,48,.3))">
      ${foil(2, at(2) + 900, 520, 90, 10)}

      <p class="ab" style="left:${at(3) + 80}px;top:100px;width:700px;font-weight:600;font-size:54px;line-height:1.35">I have inventory to pay for.<br>Ingredients to source.<br>Packaging to purchase.<br>Orders to ship.</p>
      <!-- an order going out: open box with her labelled bars, packing peanuts, thank-you seal -->
      <div class="ab" style="left:${at(3) + 380}px;top:430px;width:600px;height:440px;rotate:4deg;scale:1.1;z-index:3">
        <img class="ab" src="${paper('open-box.png')}" style="left:0;top:0;width:600px;filter:drop-shadow(0 20px 26px rgba(10,25,48,.28))">
        <img class="ab" src="${paper('sudsy-label-indigo-tide.png')}" style="left:160px;top:120px;width:120px;rotate:-12deg">
        <img class="ab" src="${paper('sudsy-label-spiced-forest.png')}" style="left:265px;top:110px;width:120px;rotate:6deg">
        <img class="ab" src="${paper('sudsy-label-crimson-cinnamon.png')}" style="left:365px;top:125px;width:120px;rotate:14deg">
        <img class="ab" src="${paper('packing-peanut.png')}" style="left:150px;top:300px;width:70px;rotate:30deg">
        <img class="ab" src="${paper('packing-peanut.png')}" style="left:420px;top:300px;width:60px;rotate:-50deg">
        <img class="ab" src="${paper('packing-peanut.png')}" style="left:300px;top:320px;width:55px;rotate:110deg">
        <img class="ab" src="${paper('thank-you-seal.png')}" style="left:470px;top:330px;width:150px;rotate:-10deg;filter:drop-shadow(0 8px 10px rgba(10,25,48,.3))">
      </div>
      <p class="serif ab" style="left:${at(3) + 80}px;top:960px;width:900px;font-size:76px;line-height:1.03">And profit margins that make me question the price of literally everything.</p>

      <!-- her kraft price tag, the $30 written on it -->
      <div class="ab" style="left:${at(4) + 650}px;top:-40px;width:340px;rotate:6deg;z-index:3;filter:drop-shadow(0 18px 22px rgba(10,25,48,.28))">
        <img src="${paper('kraft-tag.png')}" style="display:block;width:100%">
        <p class="hand" style="position:absolute;left:0;right:0;top:560px;text-align:center;font-size:150px;line-height:1">$30</p></div>
      <p class="ab" style="left:${at(4) + 80}px;top:110px;width:560px;font-weight:500;font-size:60px;line-height:1.2">Every $30 monthly subscription matters when you have to sell actual products to make that money back.</p>
      <p class="hand ab" style="left:${at(4) + 80}px;top:1020px;width:900px;font-size:86px;line-height:1.05"><span class="ul">And that's before paying yourself.${underline()}</span></p>

      <div class="ab" style="left:${at(5) + 80}px;top:100px;width:920px;font-family:'Instrument Serif',serif;font-size:70px;line-height:1.08">
${["I'm figuring out how to grow on social media.","How to get people to buy from me.","How to make my business profitable.","How to do all the things without spending all the money."].map((t,k)=>`        <p style="position:relative;padding-left:78px;margin-bottom:26px"><img src="${paper(`foil-star-${[5,8,4,10][k]}.png`)}" style="position:absolute;left:0;top:14px;width:54px">${t}</p>`).join('\n')}
      </div>
      <p class="ab" style="left:${at(5) + 80}px;top:930px;font-weight:800;font-size:104px;line-height:1;text-transform:uppercase">Sound familiar?</p>
      <img class="ab" src="${paper('latte.png')}" style="left:${at(5) + 560}px;top:1050px;width:380px;rotate:-12deg;z-index:3;filter:drop-shadow(0 16px 18px rgba(10,25,48,.3))">

      <p class="serif ab" style="left:${at(6) + 80}px;top:100px;width:920px;font-size:92px;line-height:1.02">I'm not sitting at the finish line telling you how to get here.</p>
      <p class="hand ab" style="left:${at(6) + 260}px;top:560px;width:760px;font-size:92px;line-height:1.02"><span class="ul">I'm running the race${underline()}</span> alongside you.</p>
      <img class="ab" src="${paper('tiger-sprint.png')}" style="left:${at(6) + 90}px;top:930px;width:900px;z-index:3;filter:drop-shadow(0 18px 22px rgba(10,25,48,.25))">

      <p class="serif ab" style="left:${at(7) + 80}px;top:100px;width:920px;font-size:80px;line-height:1.04">I'm building my business in real time and sharing what I learn along the way.</p>
      <p class="ab" style="left:${at(7) + 80}px;top:480px;width:920px;font-weight:600;font-size:62px;line-height:1.15">Not just the impressive numbers.</p>
      <p class="ab" style="left:${at(7) + 80}px;top:660px;width:920px;font-weight:800;font-size:80px;line-height:1.05;text-transform:uppercase">The embarrassing ones, too.</p>
      <!-- her real Sunshine Splash + Amber Glow bars, background removed -->
      <img class="ab" src="${paper('sudsy-dish.png')}" style="left:${at(7) + 420}px;top:900px;width:540px;rotate:-4deg;z-index:3;filter:drop-shadow(0 22px 26px rgba(10,25,48,.3))">

      <p class="serif ab" style="left:${at(8) + 80}px;top:100px;width:920px;font-size:74px;line-height:1.05">Because I think small business owners deserve access to the same kinds of tools and resources that bigger businesses have.</p>
      <p class="hand ab" style="left:${at(8) + 80}px;top:640px;width:900px;font-size:84px;line-height:1.05"><span class="ul">Without needing their budgets.${underline()}</span></p>
      ${foil(3, at(8) + 760, 900, 90, 10)}${foil(13, at(8) + 220, 1040, 60, -8)}

      <p class="serif ab" style="left:${at(9) + 80}px;top:110px;width:920px;font-size:96px;line-height:1.02;color:#fff">I'm ambitious.<br>I'm resourceful.<br>I'm figuring it out.</p>
      <!-- her photo (b-roll still, outfit-sunglasses-01) -->
      <div class="ab" style="left:${at(9) + 560}px;top:500px;width:440px;padding:18px 18px 64px;background:#fff;rotate:4deg;z-index:3;box-shadow:0 22px 44px rgba(0,0,0,.4)"><img src="${img('broll/outfit-sunglasses-01.jpg')}" style="display:block;width:100%;height:540px;object-fit:cover;object-position:50% 40%"></div>
      <p class="ab" style="left:${at(9) + 80}px;top:560px;width:440px;font-weight:500;font-size:58px;line-height:1.2;color:#fff">And if you're anything like me, you're in the right place.</p>
      <p class="hand ab" style="left:${at(9) + 90}px;top:1220px;font-size:100px;line-height:1.1;color:#fff"><span class="ul">Let's grow together.${underline()}</span></p>
      ${foil(12, at(9) + 940, 430, 100, 8)}${foil(15, at(9) + 380, 1010, 70, -12)}${foil(7, at(9) + 140, 960, 60, 0)}`,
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
body{width:${W}px}.strip{position:relative;isolation:isolate;width:${W}px;height:1440px;overflow:hidden;background:${strip.ground || GROUND};font-family:Jost,sans-serif;color:${NAVY}}</style></head><body><div class="strip">${strip.body}</div></body></html>`);
const browser = await launch();
const pg = await browser.newPage();
await pg.setViewport({ width: W, height: 1440 });
await pg.goto(fileUrl(f), { waitUntil: 'networkidle0' });
await pg.evaluate(() => document.fonts.ready);
await pg.screenshot({ path: path.join(out, 'strip.png') });
for (let i = 0; i < strip.n; i++) await pg.screenshot({ path: path.join(out, `slide-${i + 2}.png`), clip: { x: i * 1080, y: 0, width: 1080, height: 1440 } });
await browser.close();
console.log(out);
