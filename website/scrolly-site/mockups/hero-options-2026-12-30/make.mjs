// Three hero directions for Mercedes to pick from (2026-12-30). Not live, not in the page source yet.
//   (from scrolly-site) node build.mjs home-v4 && node preview-home-v4.mjs && node mockups/hero-options-2026-12-30/make.mjs
// Prices: ManyChat $199/mo (manychat.com/pricing 2026-12-29), WooCommerce Subscriptions $279/yr (2026-12-17), Faire 15% (2026-12-16).
import fs from 'node:fs';
import { pathToFileURL, fileURLToPath } from 'node:url';
import puppeteer from '../../../../automation/node_modules/puppeteer-core/lib/cjs/puppeteer/puppeteer-core.js';
const H = fileURLToPath(new URL('.', import.meta.url)), A = '../../assets/';
const base = fs.readFileSync('dist/home-v4.full.html', 'utf8').replaceAll('../assets/', A);
const row = (n, p, fix) => `<li><span class="n"><s>${n}</s><s>${p}</s></span><b>${fix}</b></li>`;
const bill = `<div class="bill"><div class="bh"><strong>Business subscriptions</strong><i>A+</i></div><ul>${row('Instagram DM tool', '$199 a month', 'Chat Manager, about $6 a month')}${row('Subscribe and save plugin', '$279 a year', 'built my own')}${row('Wholesale marketplace', '15% an order', 'my own wholesale page')}</ul></div>`;
const lap = (src, alt, c = '') => `<div class="lp ${c}"><div class="sc"><img src="${src}" alt="${alt}"></div><div class="bs"></div></div>`;
const words = `<div><h1><span>Replace your business</span> <span>subscriptions</span> <span>using Claude.</span></h1><div class="hw-sub">Copy my homework.</div><div class="hw-act"><a class="s3-btn" href="/chat-manager/">Replace ManyChat</a></div></div>`;
const hero = {
  1: bill,
  2: `<div class="dev">${lap('inbox.webp', 'The Chat Manager inbox on a laptop')}<img class="ph" src="${A}hw-phone.webp" alt="An automatic DM on a phone"></div>`,
  3: `<div class="duo"><img class="her" src="her-sweater.webp" alt="Mercedes in a blue and white striped sweater">${bill}</div>`,
};
const link = `<a class="sd" href="https://sudsyday.com/" aria-label="Visit Sudsy Day, my soap shop"><img src="sudsy-logo.webp" alt="Sudsy Day"></a>`;
const soaps = `<img class="soaps" src="${A}hw-soaps.webp" alt="Eight bars of my handmade soap in a row">`;
const say = `<h2 class="s3-h2">I run a small, handmade business.</h2><p>I have inventory, materials and shipping to pay for before I spend a dollar on marketing. I’ve had to be scrappy and learn things the hard way.</p><p>So copy my homework, skip some of those mistakes, and keep more of your money.</p>`;
const story = (n) => n == 3
  ? `<div class="st two"><div>${soaps}<div class="lk">${link}</div></div><div>${say}</div></div>`
  : `<div class="st"><img class="her" src="her-sweater.webp" alt="Mercedes in a blue and white striped sweater"><div>${say}<div class="sl">${soaps}${link}</div></div></div>`;
const css = `@import url('https://fonts.googleapis.com/css2?family=Covered+By+Your+Grace&display=swap');
.s3 .hw-hero h1{font-size:clamp(2.5rem,min(4.5vw,10vh),4.6rem)!important}.hw-hero h1 span{display:block;white-space:nowrap}.hw-hero .s3-wrap{grid-template-columns:minmax(0,1.12fr) minmax(0,.88fr)!important;gap:clamp(24px,3vw,56px)!important}
.bill{background:#fff;border-radius:6px;padding:clamp(24px,2.6vw,40px);box-shadow:0 24px 50px rgba(10,25,48,.16);width:min(100%,540px);margin:0 auto}
.bh{display:flex;justify-content:space-between;align-items:center;border-bottom:2px solid #0a1930;padding-bottom:14px}.bh strong{font-size:1.25rem}
.bh i{font:400 3rem/1 'Covered By Your Grace';color:#d81b60;transform:rotate(-8deg);margin:-14px 0 -8px}
.bill ul{list-style:none;margin:0;padding:0}.bill li{padding:16px 0 12px;border-bottom:1px solid #d9d3ca}.bill li:last-child{border:0;padding-bottom:0}
.bill .n{display:flex;justify-content:space-between;gap:16px;font-size:1.06rem;color:#4a4e66}.bill .n s+s{white-space:nowrap}.bill s{text-decoration:line-through #d81b60 2.5px}
html body .s3 .bill b{display:block;font:400 1.75rem/1.15 'Covered By Your Grace'!important;color:#d81b60;margin-top:6px}
.lp .sc{background:#141518;padding:10px 10px 12px;border-radius:14px 14px 0 0}.s3 .lp img{display:block;width:100%;aspect-ratio:16/10;object-fit:cover;object-position:top;border-radius:5px}
.lp .bs{height:14px;margin:0 -5%;border-radius:2px 2px 12px 12px;background:linear-gradient(#e9ebf0,#aeb3bf);box-shadow:0 18px 26px rgba(10,25,48,.22)}
.dev{position:relative;padding:0 9% 40px 5%}.s3 .dev .ph{position:absolute;right:0;bottom:0;width:23%;height:auto;filter:drop-shadow(0 16px 24px rgba(10,25,48,.35))}
.duo{position:relative;width:min(100%,600px);margin:0 auto;display:flex;justify-content:flex-end}
.s3 .duo .her{width:62%;height:min(540px,calc(100vh - 190px));object-fit:cover;object-position:50% 20%;border-radius:12px}
.duo .bill{position:absolute;left:0;bottom:-10px;width:66%;padding:18px 22px}.duo .bh strong{font-size:1.05rem}.duo .bh i{font-size:2.3rem}.duo .bill li{padding:9px 0 7px}.duo .bill .n{font-size:.95rem}html body .s3 .duo .bill b{font-size:1.35rem!important;margin-top:2px}
.hw-story{background:#fff}.s3 .hw-story .s3-wrap{display:block}
.st{display:grid;grid-template-columns:minmax(0,.72fr) minmax(0,1.28fr);gap:clamp(32px,5vw,88px);align-items:center}.st.two{grid-template-columns:1fr 1fr}
.s3 .st .her{width:100%;height:min(540px,calc(100vh - 150px));object-fit:cover;object-position:50% 20%;border-radius:12px}
.st h2+p{margin-top:18px}.s3 .st .soaps{display:block;width:min(100%,430px);height:auto;margin-top:26px}.s3 .st.two .soaps{width:100%;margin:0}.st .lk{margin-top:16px}.sd{display:inline-block}.s3 .sd img{display:block;width:230px;height:auto}.s3 .st.two .sd img{width:300px}.sl{display:flex;align-items:center;gap:32px;margin-top:26px}.s3 .sl .soaps{margin:0;flex:1;min-width:0;max-width:380px}.st.two .lk{text-align:center;margin-top:24px}
.hw-story{padding-top:48px!important;padding-bottom:48px!important}
@media(max-width:900px){.hw-hero .s3-wrap{grid-template-columns:minmax(0,1fr)!important}.hw-hero h1 span{display:inline;white-space:normal}.bill{padding:22px 20px}.bill .n{gap:8px;letter-spacing:-.01em}html body .s3 .bill b{font-size:1.5rem!important}.sl{flex-direction:column;gap:20px}.st,.st.two{grid-template-columns:minmax(0,1fr)}.s3 .st .her{height:auto;aspect-ratio:1}.s3 .duo .her{height:400px;width:78%}.duo .bill{position:relative;left:auto;bottom:auto;width:100%;margin-top:-90px}.duo{display:block}.s3 .duo .her{margin-left:auto;display:block}.bill .n{font-size:.95rem}.hw-hero .s3-wrap{gap:36px}}`;
const exe = ['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Google/Chrome/Application/chrome.exe'].find((x) => fs.existsSync(x));
const b = await puppeteer.launch({ executablePath: exe, headless: 'new' });
for (const n of [1, 2, 3]) {
  const html = base.replace(/<section class="hw-hero">[\s\S]*?<\/section>/, `<section class="hw-hero"><div class="s3-wrap">${words}${hero[n]}</div></section>`)
    .replace(/<section class="s3-sec tight hw-story">[\s\S]*?<\/section>/, `<section class="s3-sec tight hw-story"><div class="s3-wrap">${story(n)}</div></section>`).replace('</head>', `<style>${css}</style></head>`);
  fs.writeFileSync(`${H}option-${n}.html`, html);
}
await Promise.all([1, 2, 3].flatMap((n) => [['desktop', 1440, 800], ['laptop', 1280, 720], ['phone', 375, 812]].map(async ([name, width, height]) => {
  const p = await b.newPage(); await p.setViewport({ width, height, isMobile: width < 600 });
  await p.goto(pathToFileURL(`${H}option-${n}.html`).href, { waitUntil: 'load', timeout: 40000 });
  const r = await p.evaluate(async () => { await document.fonts.ready; await Promise.all([...document.querySelectorAll('.hw-hero img,.hw-story img')].map((i) => i.decode().catch(() => 0)));
    const q = (s) => document.querySelector(s).getBoundingClientRect(); const st = q('.hw-story');
    return { end: Math.round(st.bottom + scrollY), hero: Math.round(q('.hw-hero').bottom), story: Math.round(st.height), sideways: document.documentElement.scrollWidth - innerWidth, tiny: [...document.querySelectorAll('.hw-hero *,.hw-story *')].filter((e) => e.innerText && parseFloat(getComputedStyle(e).fontSize) < 15).length }; });
  console.log(n, name, JSON.stringify(r)); await p.screenshot({ path: `${H}option-${n}-${name}.jpg`, quality: 88, clip: { x: 0, y: 0, width, height: r.end }, captureBeyondViewport: true }); await p.close();
})));
await b.close();
