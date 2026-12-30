// Home hero + section two after the three designs Mercedes sent 2026-12-30 (clean bold sans, cool white, layers, ribbon, folder). Mockup, not live.
//   (from scrolly-site) node build.mjs home-v4 && node preview-home-v4.mjs && node mockups/hero-folder-2026-12-30/make.mjs
// Prices: ManyChat $199/mo (2026-12-29), WooCommerce Subscriptions $279/yr (2026-12-17), Faire 15% (2026-12-16).
import fs from 'node:fs';
import { pathToFileURL, fileURLToPath } from 'node:url';
import puppeteer from '../../../../automation/node_modules/puppeteer-core/lib/cjs/puppeteer/puppeteer-core.js';
const H = fileURLToPath(new URL('.', import.meta.url)), A = '../../assets/';
const base = fs.readFileSync('dist/home-v4.full.html', 'utf8').replaceAll('../assets/', A);
// card(css position in % of the scene, rotation, class, html)
const card = (l, t, w, r, c, h) => `<div class="c ${c}" style="left:${l}%;top:${t}%;width:${w}%;transform:rotate(${r}deg)">${h}</div>`;
const price = (what, p, per) => `<small>${what}</small><s>${p}</s><em>${per}</em>`;
const scene = `<div class="scene">
${card(17, 9, 21, -9, 'pic', `<img src="her-sweater.webp" alt="Mercedes in a blue and white striped sweater">`)}
${card(66, 10, 27, 8, 'pic scr', `<img src="${A}hw-screen-subscribe.webp" alt="My soap shop with subscribe and save">`)}
${card(37, 0, 19, -3, 'pr pink', price('Instagram DMs', '$199', 'a month'))}
${card(55, 4, 18, 6, 'pr yel', price('Subscriptions', '$279', 'a year'))}
${card(4, 41, 27, -7, 'pic scr', `<img src="${A}hw-screen-wholesale.webp" alt="My wholesale order page">`)}
${card(76, 47, 17, 10, 'pr navy', price('Wholesale marketplace', '15%', 'an order'))}
${card(28, 35, 33, -4, 'pic scr inb', `<img src="inbox.webp" alt="The Chat Manager inbox">`)}
${card(58, 37, 15, 5, 'ph', `<img src="${A}hw-phone.webp" alt="An automatic DM on a phone">`)}
<div class="fold"><i></i><span>Copy my homework</span></div></div>`;
const hero = `<section class="hw-hero fx"><div class="s3-wrap"><h1>Replace your business subscriptions using Claude</h1><a class="go" href="/chat-manager/">Replace ManyChat <b aria-hidden="true">→</b></a>${scene}</div></section>`;
const words = 'Handmade soap  ✦  small batches  ✦  real shop  ✦  real bills  ✦  '.repeat(4);
const rib = (id, cls) => `<svg class="rib ${cls}" viewBox="0 0 860 540" preserveAspectRatio="xMaxYMid slice" aria-hidden="true"><path id="${id}" d="M500,-40 C515,130 470,400 640,432 C745,452 800,385 920,318" fill="none" stroke="#ff8a5c" stroke-width="42"/><text dy="7"><textPath href="#${id}">${words}</textPath></text></svg>`;
const story = `<section class="hw-story fx"><div class="s3-wrap"><div class="bento">
<div class="main">${rib('r1', '')}<img class="her" src="her-cut.webp" alt="Mercedes smiling in a blue and white striped sweater">${rib('r2', 'front')}
 <div class="say"><h2>I run a small, handmade business.</h2><p>I have inventory, materials and shipping to pay for before I spend a dollar on marketing. I’ve had to be scrappy and learn things the hard way.</p><p>So copy my homework, skip some of those mistakes, and keep more of your money.</p></div></div>
<a class="shop" href="https://sudsyday.com/" aria-label="Visit Sudsy Day, my soap shop"><img class="logo" src="sudsy-logo.webp" alt="Sudsy Day"><span class="bars"><img src="bar-crimson-cinnamon.webp" alt=""><img src="bar-sunshine-splash.webp" alt=""><img src="bar-amber-glow.webp" alt=""></span><span class="arr" aria-hidden="true">↗</span></a>
</div></div></section>`;
const css = `@import url('https://fonts.googleapis.com/css2?family=Inter+Tight:wght@500;600;700&display=swap');
body,.s3,.scxg-head,.scxg-head *:not(a):not(button):not(svg):not(path):not(span){background-color:#f3f6fb!important}
.fx,.fx *{font-family:'Inter Tight',Arial,sans-serif!important;box-sizing:border-box}
.fx .s3-wrap{display:block!important}
html body .s3 section.fx.fx h1,html body .s3 section.fx.fx h2,html body .s3 section.fx.fx p{font-family:'Inter Tight',Arial,sans-serif!important}
.hw-hero.fx{padding:8px 0 36px!important;overflow:visible;text-align:center}
.s3 .fx h1{font-size:clamp(2.35rem,min(4.6vw,8.2vh),4.5rem)!important;font-weight:600!important;line-height:1.04!important;letter-spacing:-.035em!important;color:#0a1930;max-width:15.5em;margin:0 auto;text-wrap:balance}
.s3 .fx .go{display:inline-flex;align-items:center;gap:18px;margin-top:clamp(16px,2.8vh,28px);background:#0a1930;color:#fff;font-weight:600;font-size:1.06rem;text-decoration:none;border-radius:99px;padding:8px 8px 8px 28px}
.fx .go b{display:grid;place-items:center;width:42px;height:42px;border-radius:50%;background:#4da3ff;color:#0a1930;font-size:1.25rem}
.scene{position:relative;container-type:inline-size;width:min(100%,calc((100vh - 372px)*2.15),1020px);aspect-ratio:2.15;margin:clamp(14px,2.6vh,28px) auto 0}
.c{position:absolute;border-radius:1.6cqw;overflow:hidden;box-shadow:0 1.4cqw 3cqw rgba(10,25,48,.2);background:#fff;text-align:left}
.s3 .c img{display:block;width:100%;height:auto}.c.scr{border:.5cqw solid #fff}.c.pic:not(.scr) img{aspect-ratio:4/5;object-fit:cover;object-position:50% 15%}
.c.ph{background:none;box-shadow:none;border-radius:0;overflow:visible;filter:drop-shadow(0 1.4cqw 2cqw rgba(10,25,48,.3))}
.pr{padding:1.7cqw 1.8cqw 6cqw}.pr small{display:block;line-height:1.2;font-size:max(1.45cqw,15px);font-weight:600}.pr s{display:block;font-size:6cqw;font-weight:600;letter-spacing:-.05em;line-height:1.1;text-decoration-thickness:.45cqw}.pr em{font-style:normal;font-size:max(1.5cqw,15px);font-weight:500}
.pink{background:#ff3b7f;color:#0a1930}.yel{background:#ffd23f;color:#0a1930}.navy{background:#0a1930;color:#fff}
.fold{position:absolute;left:25%;right:25%;bottom:0;height:42%;filter:drop-shadow(0 2cqw 3cqw rgba(16,70,150,.35))}
.fold i{position:absolute;inset:0;background:linear-gradient(160deg,rgba(120,186,255,.86),rgba(38,125,232,.97) 62%);backdrop-filter:blur(9px);clip-path:path('M0 0')}
.fold span{position:absolute;left:7%;bottom:12%;color:#0a1930;font-weight:600;font-size:5cqw;line-height:1;letter-spacing:-.035em;text-align:left;max-width:5em}
.s3 .hw-story.fx{background:none;padding:clamp(48px,6vw,80px) 0 56px!important}
.bento{display:grid;grid-template-columns:minmax(0,2.35fr) minmax(0,1fr);gap:20px;height:min(560px,calc(100vh - 130px));min-height:500px}
.main{position:relative;overflow:hidden;border-radius:32px;background:#cfe3ff}
.rib{position:absolute;inset:0;width:100%;height:100%}.rib text{font-size:19px;font-weight:600;fill:#0a1930;white-space:pre}.rib.front{clip-path:inset(62% 0 0 0)}
.s3 .main .her{position:absolute;right:-3%;bottom:-12%;height:108%;width:auto;max-width:none}
.main .say{position:absolute;left:clamp(24px,3vw,44px);top:clamp(24px,3vw,44px);width:42%}
.s3 .fx h2{font-size:clamp(2rem,3.3vw,3.1rem)!important;font-weight:600!important;line-height:1.04!important;letter-spacing:-.035em!important;color:#0a1930;margin:0}
.s3 .fx .say p{font-size:1.06rem;line-height:1.5;margin:18px 0 0;max-width:22em}
.shop{position:relative;overflow:hidden;border-radius:32px;background:#fff3b0;display:block}
.s3 .shop .logo{position:absolute;left:9%;top:12%;width:82%;height:auto}
.bars img{position:absolute;border-radius:14px;box-shadow:0 14px 26px rgba(120,70,0,.25)}
.s3 .bars img{width:44%;height:auto}.bars img:nth-child(1){left:5%;bottom:-6%;transform:rotate(-12deg)}.bars img:nth-child(3){right:4%;bottom:-8%;transform:rotate(13deg)}.bars img:nth-child(2){left:28%;bottom:9%;transform:rotate(2deg);z-index:1}
.arr{position:absolute;right:18px;bottom:18px;z-index:2;width:48px;height:48px;border-radius:50%;background:#fff;color:#0a1930;display:grid;place-items:center;font-size:1.3rem;font-weight:600}
@media(max-width:900px){.scene{width:100%;aspect-ratio:.92}.c.pic{display:none}.c.pic.inb{display:block;left:3%!important;top:42%!important;width:66%!important}.c.ph{left:60%!important;top:36%!important;width:29%!important}.pr{padding:12px 10px 40px;border-radius:14px}.pr s{font-size:9.4cqw}.c.pink{left:-1%!important;top:4%!important;width:37%!important;transform:rotate(-6deg)!important}.c.yel{left:31.5%!important;top:0!important;width:37%!important;transform:rotate(1deg)!important}.c.navy{left:64%!important;top:4%!important;width:37%!important;transform:rotate(6deg)!important}.fold{left:7%;right:7%;height:34%}.fold span{font-size:9cqw}
.bento{display:flex;flex-direction:column;height:auto}.main{height:auto;padding:28px 24px 450px}.main .say{position:static;width:auto}.rib{top:auto;bottom:0;height:430px}.s3 .main .her{height:440px;bottom:-40px;right:-30px}.shop{height:360px}}`;
// folder outline follows its own size
const js = `<script>(function(){var f=document.querySelector('.fold i');function d(){var w=f.offsetWidth,h=f.offsetHeight,r=h*.13,t=h*.2;f.style.clipPath="path('M0 "+r+"Q0 0 "+r+" 0H"+(w*.42)+"Q"+(w*.47)+" 0 "+(w*.5)+" "+(t*.5)+"T"+(w*.58)+" "+t+"H"+(w-r)+"Q"+w+" "+t+" "+w+" "+(t+r)+"V"+(h-r)+"Q"+w+" "+h+" "+(w-r)+" "+h+"H"+r+"Q0 "+h+" 0 "+(h-r)+"Z')"}d();addEventListener('resize',d)})()</script>`;
const html = base.replace(/<section class="hw-hero">[\s\S]*?<\/section>/, hero).replace(/<section class="s3-sec tight hw-story">[\s\S]*?<\/section>/, story).replace('</head>', `<style>${css}</style></head>`).replace('</body>', js + '</body>');
fs.writeFileSync(`${H}preview.html`, html);
const exe = ['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Google/Chrome/Application/chrome.exe'].find((x) => fs.existsSync(x));
const b = await puppeteer.launch({ executablePath: exe, headless: 'new' });
await Promise.all([['desktop', 1440, 800], ['laptop', 1280, 720], ['phone', 375, 812]].map(async ([name, width, height]) => {
  const p = await b.newPage(); await p.setViewport({ width, height, isMobile: width < 600 });
  await p.goto(pathToFileURL(`${H}preview.html`).href, { waitUntil: 'load', timeout: 40000 });
  const r = await p.evaluate(async () => { await document.fonts.ready; await Promise.all([...document.querySelectorAll('.fx img')].map((i) => i.decode().catch(() => 0)));
    const q = (s) => document.querySelector(s).getBoundingClientRect(); const s = q('.hw-story'); return { heroEnd: Math.round(q('.hw-hero').bottom), story: Math.round(s.height), end: Math.round(s.bottom), small: [...document.querySelectorAll('.fx *')].filter((e) => e.innerText && e.offsetWidth && parseFloat(getComputedStyle(e).fontSize) < 15).length, font: getComputedStyle(document.querySelector('.fx h1')).fontFamily, broken: [...document.querySelectorAll('.fx img')].filter((i) => !i.naturalWidth).length, sideways: document.documentElement.scrollWidth - innerWidth }; });
  console.log(name, JSON.stringify(r)); await p.screenshot({ path: `${H}${name}.jpg`, quality: 90, clip: { x: 0, y: 0, width, height: r.end }, captureBeyondViewport: true }); await p.close();
}));
await b.close();
