// Sample inside slides in the pinned panorama's scrapbook look (2026-12-08, after Mercedes called the plain text
// slides "way too boring"): light blue ground, sky circle, taped paper, polaroid, dotted line, handwriting for her own
// words. Writes <exports>/_style-samples/scrapbook-<n>.png. Usage: node samples-scrapbook.mjs
import path from 'node:path';
import { writeFileSync, mkdirSync } from 'node:fs';
import { fileUrl, launch, cfg } from './lib/common.mjs';

const media = cfg('media');
const P = media.photosDir;
const me = fileUrl(path.join(P, 'broll/couch-lookup-smile-01.jpg'));
const NAVY = '#0a1930', SKY = '#4da3ff', GROUND = '#ecf1fa', LIGHTSKY = 'color-mix(in srgb,#4da3ff 38%,#fff)';
const fonts = 'https://fonts.googleapis.com/css2?family=Jost:wght@400;500;600;700;800&family=Instrument+Serif&family=Covered+By+Your+Grace&display=block';

const base = `*{margin:0;padding:0;box-sizing:border-box}
.s{position:relative;width:1080px;height:1440px;overflow:hidden;background:${GROUND};font-family:Jost,sans-serif;color:${NAVY}}
.serif{font-family:'Instrument Serif',serif;font-weight:400;letter-spacing:-.01em}
.hand{font-family:'Covered By Your Grace',cursive;letter-spacing:.02em}
.paper{position:absolute;background:#fff;box-shadow:0 18px 36px rgba(10,25,48,.22)}
.tape{position:absolute;width:170px;height:52px;background:color-mix(in srgb,${SKY} 55%,transparent);z-index:2}
.dots{position:absolute;inset:0}`;

const dotted = (d) => `<svg class="dots" viewBox="0 0 1080 1440"><path d="${d}" fill="none" stroke="${NAVY}" stroke-width="9" stroke-linecap="round" stroke-dasharray="2 26"/></svg>`;

const slides = [
  // Slide 2: the subscriptions pile up as taped price notes.
  `<div class="s">
    <svg class="dots" viewBox="0 0 1080 1440"><circle cx="980" cy="1180" r="420" fill="${SKY}"/></svg>
    <p class="serif" style="position:absolute;left:80px;top:90px;width:900px;font-size:66px;line-height:1.08">If there's one thing I've learned from starting a small business, it's that everyone wants a little piece of your profit.</p>
    <div class="paper" style="left:90px;top:560px;width:420px;padding:44px 40px;rotate:-6deg"><span class="tape" style="top:-24px;left:120px;rotate:-4deg"></span><p class="hand" style="font-size:92px;line-height:1">$15 here.</p></div>
    <div class="paper" style="left:500px;top:640px;width:480px;padding:44px 40px;rotate:5deg"><span class="tape" style="top:-24px;left:150px;rotate:6deg"></span><p class="hand" style="font-size:92px;line-height:1;white-space:nowrap">$30 there.</p></div>
    <div class="paper" style="left:160px;top:900px;width:640px;padding:40px 44px;rotate:-2deg"><span class="tape" style="top:-24px;left:240px;rotate:-3deg"></span><p class="hand" style="font-size:76px;line-height:1.05">Another monthly subscription.</p></div>
    <p style="position:absolute;left:80px;bottom:110px;font-weight:800;font-size:96px;line-height:1;letter-spacing:-.01em">It adds up <span style="background:#fff;padding:0 .18em;border-radius:.12em">QUICKLY.</span></p>
  </div>`,
  // Slide 3: her toxic trait, with her photo as a polaroid and her lines handwritten beside it.
  `<div class="s" style="background:${SKY}">
    <p class="serif" style="position:absolute;left:80px;top:90px;font-size:150px;line-height:.95">My toxic<br>trait?</p>
    <div class="paper" style="right:70px;top:120px;width:470px;padding:22px 22px 80px;rotate:5deg"><span class="tape" style="top:-26px;left:150px;rotate:-5deg;background:color-mix(in srgb,#fff 70%,transparent)"></span><div style="height:500px;background:url('${me}') 50% 20%/cover"></div></div>
    ${dotted('M300 520 C 260 680, 420 760, 360 860')}
    <div class="paper" style="left:80px;top:860px;width:600px;padding:40px 44px;rotate:-3deg"><p class="hand" style="font-size:66px;line-height:1.1">Thinking I can figure out how to do everything myself.</p></div>
    <p style="position:absolute;left:80px;bottom:120px;width:920px;font-weight:600;font-size:60px;line-height:1.15">Fortunately for you, sometimes I actually can.</p>
  </div>`,
  // Slide 6: the price as a graded homework sheet.
  `<div class="s">
    <svg class="dots" viewBox="0 0 1080 1440"><circle cx="120" cy="260" r="380" fill="${LIGHTSKY}"/></svg>
    <p class="serif" style="position:absolute;left:80px;top:100px;width:900px;font-size:120px;line-height:.98">Want to copy this assignment?</p>
    <div class="paper" style="left:110px;top:470px;width:860px;height:720px;rotate:-2deg;background:repeating-linear-gradient(#fff 0 78px,#cfe0f7 78px 80px);padding:70px 70px 0 120px">
      <span style="position:absolute;left:84px;top:0;bottom:0;width:3px;background:${SKY}"></span>
      <span class="tape" style="top:-26px;left:340px;rotate:3deg"></span>
      <p class="hand" style="font-size:54px;line-height:80px">Homework assignment #001</p>
      <p class="hand" style="font-size:54px;line-height:80px">December introductory price:</p>
      <p style="position:relative;font-family:'Instrument Serif',serif;font-size:210px;line-height:1;margin:10px 0 20px">$49
        <svg style="position:absolute;left:-40px;top:-10px;width:340px;height:230px" viewBox="0 0 340 230"><path d="M170 12 C 60 8, 10 70, 20 120 C 32 190, 150 222, 250 205 C 330 190, 336 100, 300 60 C 262 20, 190 12, 120 22" fill="none" stroke="${SKY}" stroke-width="9" stroke-linecap="round"/></svg></p>
      <p class="hand" style="font-size:54px;line-height:80px">Regular price starting</p><p class="hand" style="font-size:54px;line-height:80px">January 1: $75</p>
    </div>
  </div>`,
];

const out = path.join(media.exportsDir, '_style-samples');
mkdirSync(out, { recursive: true });
const browser = await launch();
const pg = await browser.newPage();
await pg.setViewport({ width: 1080, height: 1440 });
for (const [i, body] of slides.entries()) {
  const f = path.join(out, `.scrapbook-${i + 1}.html`);
  writeFileSync(f, `<!doctype html><html><head><meta charset="utf-8"><link rel="stylesheet" href="${fonts}"><style>${base}</style></head><body>${body}</body></html>`);
  await pg.goto(fileUrl(f), { waitUntil: 'networkidle0' });
  await pg.evaluate(() => document.fonts.ready);
  await pg.screenshot({ path: path.join(out, `scrapbook-${i + 1}.png`) });
}
await browser.close();
console.log(out);
