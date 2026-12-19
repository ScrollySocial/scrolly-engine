// Slide 1 concepts (2026-12-19): v2 was "far too boring". Three truly different ideas, built from her approved looks
// (first-200 scrapbook collage, replaced-manychat painted sky) in the Ambition social fonts. Copy: "I'm Mercedes and
// this is The Ambition Department." ("Hi, new people" dropped by her). Only her photo 2 (+ its cut-out, cut/her-desk.png).
// Usage: node concepts.mjs  -> out/concept-a|b|c.png + out/concepts.jpg (built by the python line in the commit notes)
import path from 'node:path';
import { mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { fileUrl, launch } from '../../carousels/lib/common.mjs';
import { fontCss, sw } from '../../carousels/lib/carousel-fonts.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.join(HERE, 'out');
const PH = 'C:/Users/merce/OneDrive/Scrolly Media';
const PHOTO = fileUrl(PH + '/photos/frames/broll/desk-look-camera.jpg');
const CUT = fileUrl(path.join(HERE, 'cut/her-desk.png'));
const OBJ = (f) => fileUrl(PH + '/stock/objects/cut/' + f);
const BAR = (f) => fileUrl(path.join(HERE, '../2026-12-19-sudsy-psa/cut/bar-' + f + '.png'));
const SKYIMG = fileUrl(path.join(HERE, '../../carousels/posts/2026-12-16-replaced-manychat/shots/sky-deep.jpg'));
const NAVY = '#0a1930', SKY = '#4da3ff', CREAM = '#f7f3ec';

const css = `*{margin:0;padding:0;box-sizing:border-box}
.s{position:relative;width:1080px;height:1920px;overflow:hidden;color:${NAVY};font-family:Quicksand,sans-serif;font-weight:700}
.ab{position:absolute}.c{position:absolute;left:0;width:1080px;text-align:center;white-space:nowrap}
.stk{-webkit-text-stroke:28px #fff;paint-order:stroke fill;filter:drop-shadow(0 10px 0 rgba(10,25,48,.22))}
.pill{display:inline-block;background:${NAVY};color:#fff;border-radius:999px;padding:16px 44px;font-size:52px}
.tape{position:absolute;width:230px;height:64px;background:color-mix(in srgb,${SKY} 60%,transparent);z-index:5}
.sh{filter:drop-shadow(0 20px 26px rgba(10,25,48,.3))}`;

const dots = `background-color:${SKY};background-image:radial-gradient(color-mix(in srgb,#fff 38%,${SKY}) 13px,transparent 14px);background-size:104px 104px`;
const stripes = `background:repeating-linear-gradient(90deg,${NAVY} 0 72px,#1d335a 72px 144px)`;

const C = {
  // A scrapbook: polka dots, big taped polaroid of her, sticker lettering, soap bars
  a: `<div class="s" style="${dots}">
    <div class="c cf-headline stk" style="top:110px;font-size:170px">${sw("{M.curl}ercedes")}</div>
    <div class="ab" style="left:60px;top:90px;rotate:-8deg"><span class="pill" style="font-size:46px;padding:12px 34px">I'm</span></div>
    <div class="ab sh" style="left:150px;top:400px;width:780px;padding:30px 30px 150px;background:#fff;rotate:-3deg">
      <img src="${PHOTO}" style="display:block;width:720px;height:900px;object-fit:cover;object-position:30% 45%">
      <div class="ab hand cf-notes" style="left:0;bottom:36px;width:780px;text-align:center;font-size:64px">THAT'S ME AT MY DESK</div></div>
    <span class="tape" style="left:420px;top:370px;rotate:4deg"></span>
    <div class="c" style="top:1490px"><span class="pill" style="rotate:-3deg">and this is</span></div>
    <div class="c cf-cursive stk" style="top:1610px;font-size:124px;white-space:normal;line-height:.95">The Ambition<br>Department.</div>
    <img class="ab sh" src="${BAR('sunshine-splash')}" style="left:-30px;top:1250px;height:300px;rotate:-14deg">
    <img class="ab sh" src="${BAR('indigo-tide')}" style="left:850px;top:1180px;height:300px;rotate:12deg"></div>`,
  // B magazine cover: navy stripes, giant AMBITION behind her cut-out
  b: `<div class="s" style="${stripes}">
    <div class="c cf-cursive" style="top:110px;font-size:120px;color:${CREAM}">I'm Mercedes</div>
    <div class="c" style="top:300px;font-size:56px;color:${CREAM}">and this is The</div>
    <div class="c cf-headline" style="top:390px;font-size:290px;color:${SKY}">${sw("{A.tail}mbitio{n.end}")}</div>
    <img class="ab" src="${CUT}" style="left:250px;top:640px;height:1300px;filter:drop-shadow(0 0 0 #fff) drop-shadow(0 24px 30px rgba(0,0,0,.4))">
    <div class="c" style="top:1700px"><span class="pill cf-headline" style="background:${CREAM};color:${NAVY};font-size:110px;padding:6px 60px 22px;font-weight:400;rotate:-3deg;display:inline-block">${sw("{D.curl}epartmen{t.end}")}</span></div></div>`,
  // C painted sky: her photo in a phone, paper note held by a paperclip, handwritten arrow
  c: `<div class="s"><img class="ab" src="${SKYIMG}" style="inset:0;width:1080px;height:1920px;object-fit:cover">
    <div class="ab sh" style="left:90px;top:140px;width:900px;padding:56px 60px 60px;background:${CREAM};rotate:-2deg">
      <div class="cf-headline" style="font-size:118px;line-height:1">${sw("I'm {M.curl}ercedes")}</div>
      <div style="font-size:52px;margin-top:20px">and this is</div>
      <div class="cf-cursive" style="font-size:112px;color:${SKY};margin-top:4px;line-height:1">The Ambition<br>Department.</div></div>
    <img class="ab" src="${OBJ('paperclip.png')}" style="left:700px;top:60px;width:200px;rotate:90deg;filter:drop-shadow(0 8px 10px rgba(0,0,0,.35))">
    <div class="ab" style="left:300px;top:760px;width:600px;height:1100px;border:18px solid ${NAVY};border-radius:80px;overflow:hidden;rotate:4deg;box-shadow:0 30px 60px rgba(10,25,48,.35)">
      <img src="${PHOTO}" style="width:100%;height:100%;object-fit:cover;object-position:22% 50%"></div>
    <div class="ab cf-notes" style="left:40px;top:1060px;font-size:66px;color:${NAVY};rotate:-6deg">HELLO!</div>
    <svg class="ab" style="left:90px;top:1150px" width="220" height="160" viewBox="0 0 220 160"><path d="M14 20 C 70 30, 150 50, 176 132" fill="none" stroke="${NAVY}" stroke-width="9" stroke-linecap="round"/><path d="M140 112 L 178 138 L 200 96" fill="none" stroke="${NAVY}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/></svg></div>`,
};

mkdirSync(OUT, { recursive: true });
const browser = await launch();
const page = await browser.newPage();
await page.setViewport({ width: 1080, height: 1920 });
for (const [k, body] of Object.entries(C)) {
  const f = path.join(OUT, `concept-${k}.html`);
  writeFileSync(f, `<!doctype html><html><head><meta charset="utf-8">${fontCss()}<style>${css}</style></head><body>${body}</body></html>`);
  await page.goto(fileUrl(f), { waitUntil: 'networkidle0' });
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: path.join(OUT, `concept-${k}.png`) });
  console.log('concept', k);
}
await browser.close();
