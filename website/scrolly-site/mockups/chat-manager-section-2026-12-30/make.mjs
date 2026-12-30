// "Use what I've made" / Chat Manager section, new look to match the folder hero and new footer (Mercedes 2026-12-30). Preview only.
// (from scrolly-site) node build.mjs home-v4 && node preview-home-v4.mjs && node mockups/chat-manager-section-2026-12-30/make.mjs
// Script accent: Pacifico (free) stands in for Chocolate, which is personal use only until its licence is bought.
import fs from 'node:fs'; import { pathToFileURL } from 'node:url';
import puppeteer from '../../../../automation/node_modules/puppeteer-core/lib/cjs/puppeteer/puppeteer-core.js';
const H = 'mockups/chat-manager-section-2026-12-30/', base = fs.readFileSync('dist/home-v4.full.html', 'utf8').replaceAll('../assets/', '../../assets/');
const media = JSON.parse(fs.readFileSync('media-map.json', 'utf8')), pic = (n) => media[n]?.url || '../../assets/' + n;
const ic = { chat: '<path d="M4 5h16v11H10l-5 4v-4H4z"/>', heart: '<path d="M12 20S4 15 4 9a4 4 0 0 1 8-1 4 4 0 0 1 8 1c0 6-8 11-8 11z"/>' };
const bub = (c, k) => `<span class="hx-bub ${c}" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round">${ic[k]}</svg></span>`;
const star = (n, c) => `<img class="hx-foil ${c}" src="${pic(`hw-star-${n}.webp`)}" alt="">`;
const section = (v) => `<section class="s3-sec tight hx-use ${v}" id="homework"><div class="s3-wrap">
<h2 class="s3-h2">Use what I’ve made.</h2><p class="hx-fun">Own your tools and stop paying for subscriptions.</p>
<div class="hx-cm"><div class="hx-say"><h3>Save up to <b>$2,200</b> a year on ManyChat.</h3>
<p>I built Chat Manager so my DM bill stays the same as my audience grows. It turns comments into email signups.</p>
<div class="hx-do"><a class="s3-btn" href="/chat-manager/">See Chat Manager</a><span>$49 once, about $6 a month to run</span></div>
<p class="s3-fine">First-year savings compared with ManyChat’s $199 a month plan (25,000 people a month). On the $39 plan (2,500 people), you’d save about $347.</p></div>
<div class="hx-art"><div class="hx-tag hx-t-old"><small>ManyChat</small><s>$199</s><em>a month</em></div><div class="hx-win"><img src="${pic('hw-inbox.webp')}" alt="The Chat Manager inbox" loading="lazy"></div><img class="hx-tel" src="${pic('hw-phone.webp')}" alt="A phone showing a comment, the automatic DM, and a new email signup" loading="lazy">
<div class="hx-tag hx-t-new"><small>Chat Manager</small><strong>$49</strong><em>once</em></div>${star(1, 'hx-f1')}${star(4, 'hx-f2')}${star(2, 'hx-f3')}${bub('hx-u1', 'chat')}${bub('hx-u2', 'heart')}</div></div></div></section>`;
const css = `@font-face{font-family:Pacifico;font-display:swap;src:url(PACIFICO) format('woff2')}
html body .s3 p.hx-fun:not(#x):not(#y){font:400 clamp(1.35rem,2vw,1.8rem)/1.5 Pacifico,cursive!important;font-variant-ligatures:normal!important;color:#3f7a12;margin:6px 0 0}
.hx-cm{position:relative;display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.08fr);gap:clamp(24px,3vw,52px);align-items:center;margin-top:clamp(18px,3vh,30px);border-radius:32px;padding:clamp(26px,4.2vh,44px) clamp(28px,4vw,60px)}
.white .hx-cm{background:#fff;color:#0a1930}.navy .hx-cm{background:#0a1930;color:#fff}
.s3 .hx-say h3{font-size:clamp(1.45rem,2vw,1.9rem)!important;line-height:1.2!important;color:inherit;margin:0}.s3 .hx-say h3 b{display:block;font-weight:400;font-size:clamp(4rem,min(7vw,12.5vh),6.6rem);line-height:1;margin:-.04em 0 .12em;color:#3f7a12}.s3 .navy .hx-say h3 b{color:#8fd14f}
.hx-say p{margin-top:16px;font-size:1.12rem;line-height:1.5;max-width:30em}.hx-do{display:flex;flex-wrap:wrap;align-items:center;gap:12px 24px;margin-top:22px;font-weight:700}
.s3 .hx-say .s3-fine{margin-top:16px;font-size:15px;line-height:1.45;color:#4a5568}.s3 .navy .hx-say .s3-fine{color:#dfe4f0}
.hx-art{position:relative;container-type:inline-size;width:min(100%,60vh * 1.34);aspect-ratio:1.34;margin:0 auto}
.s3 .hx-art img{position:absolute;height:auto;max-width:none}
.s3 .hx-win{position:absolute;overflow:hidden;left:3%;top:28.5%;width:74%;background:#fff;transform:rotate(-4deg);border:5px solid #fff;border-radius:14px;box-shadow:0 14px 34px rgba(10,25,48,.24)}
.s3 .hx-win img{position:static;display:block;width:101.6%;margin:-.8%}.s3 .hx-tel{right:3%;top:4%;width:33%;transform:rotate(5deg);filter:drop-shadow(0 16px 22px rgba(10,25,48,.32))}
.hx-tag{position:absolute;border-radius:16px;padding:2.4cqw 2.8cqw 2.6cqw;box-shadow:0 12px 26px rgba(10,25,48,.2);color:#0a1930;line-height:1.15;font-weight:600}.hx-tag small,.hx-tag em{display:block;font-size:max(2.7cqw,15px);font-style:normal}.hx-tag s,.hx-tag strong{display:block;font-weight:600;font-size:9.6cqw;letter-spacing:-.05em;line-height:1.08;text-decoration-thickness:.7cqw}
.hx-t-old{left:12%;top:-2%;background:#dfe4f0;transform:rotate(-6deg)}.hx-t-new{left:42%;bottom:1%;background:#8fd14f;transform:rotate(-5deg)}
.s3 .hx-f1{left:-3%;top:12%;width:12%;transform:rotate(-14deg)}.s3 .hx-f2{left:48%;top:3%;width:10%;transform:rotate(12deg)}.s3 .hx-f3{left:12%;bottom:0;width:8%;transform:rotate(18deg)}.s3 .hx-foil{filter:drop-shadow(0 4px 6px rgba(10,25,48,.25))}
.hx-bub{position:absolute;display:grid;place-items:center;width:10cqw;height:10cqw;border-radius:50%;color:#0a1930;box-shadow:0 8px 16px rgba(10,25,48,.18)}.hx-bub svg{width:50%;height:50%}.hx-u1{left:-4%;top:62%;background:#4da3ff}.hx-u2{right:-3%;top:70%;background:#fff}.white .hx-u2{background:#dfe4f0}
@media(max-width:900px){.hx-cm{grid-template-columns:minmax(0,1fr);padding:28px 20px 34px;border-radius:26px}.hx-art{width:100%;aspect-ratio:1.02;margin-top:6px}.s3 .hx-win{top:32%;width:86%;left:-1%}.s3 .hx-tel{width:38%;right:0;top:3%}.hx-t-old{left:6%}.hx-t-new{left:26%;bottom:2%}.s3 .hx-f1{top:26%}.s3 .hx-f2{left:46%}.hx-do .s3-btn{width:100%}.hx-tag s,.hx-tag strong{font-size:12cqw}.hx-u1{top:76%}.hx-bub{width:12cqw;height:12cqw}}`;
const g = await (await fetch('https://fonts.googleapis.com/css2?family=Pacifico&display=swap', { headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36' } })).text();
const woff = [...g.matchAll(/https:[^)]+woff2/g)].pop()[0]; console.log(woff);
const vs = ['white', 'navy'], old = /<section class="s3-sec tight" id="homework">[\s\S]*?<\/section>/; if (!old.test(base)) throw new Error('section not found');
for (const v of vs) fs.writeFileSync(`${H}${v}.html`, base.replace(old, () => section(v)).replace('</head>', () => `<style>${css.replace('PACIFICO', woff)}</style></head>`));
const exe = ['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Google/Chrome/Application/chrome.exe'].find((x) => fs.existsSync(x));
const b = await puppeteer.launch({ executablePath: exe, headless: 'new' });
await Promise.all(vs.flatMap((v) => [['desktop', 1440, 900], ['laptop', 1280, 720], ['phone', 375, 812]].map(async ([d, width, height]) => { const p = await b.newPage(); await p.setViewport({ width, height, isMobile: width < 600 });
  await p.goto(pathToFileURL(`${H}${v}.html`).href, { waitUntil: 'load', timeout: 40000 });
  const r = await p.evaluate(async () => { document.querySelectorAll('img').forEach((i) => { i.loading = 'eager'; }); await document.fonts.ready; await Promise.all([...document.querySelectorAll('.s3 img')].map((i) => i.decode().catch(() => 0))); const s = document.querySelector('.hx-use'), t = s.getBoundingClientRect();
    return { y: Math.round(t.top), h: Math.round(t.height), sideways: document.documentElement.scrollWidth - innerWidth, broken: [...s.querySelectorAll('img')].filter((i) => !i.naturalWidth).length, small: [...s.querySelectorAll('*')].filter((e) => e.innerText && e.offsetWidth && parseFloat(getComputedStyle(e).fontSize) < 15).length, fun: document.fonts.check('20px Pacifico') }; });
  console.log(v, d, JSON.stringify(r)); await p.screenshot({ path: `${H}${v}-${d}.jpg`, quality: 90, clip: { x: 0, y: r.y, width, height: r.h }, captureBeyondViewport: true }); if (d !== 'laptop') await p.screenshot({ path: `${H}page-${v}-${d}.jpg`, quality: 88, fullPage: true }); await p.close(); })));
await b.close();
