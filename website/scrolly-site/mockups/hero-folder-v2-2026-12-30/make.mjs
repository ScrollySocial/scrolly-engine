// Home hero + section two, round 2 of the folder direction (Mercedes 2026-12-30): whole tall folder, icon bubbles, room under the button;
// section two = her real expenses on a ribbon with her soaps as bubbles. Mockup, not live.
//   (from scrolly-site) node build.mjs home-v4 && node preview-home-v4.mjs && node mockups/hero-folder-v2-2026-12-30/make.mjs
// Prices: ManyChat $199/mo (2026-12-29), WooCommerce Subscriptions $279/yr (2026-12-17), Faire 15% (2026-12-16).
import fs from 'node:fs';
import { pathToFileURL, fileURLToPath } from 'node:url';
import puppeteer from '../../../../automation/node_modules/puppeteer-core/lib/cjs/puppeteer/puppeteer-core.js';
const H = fileURLToPath(new URL('.', import.meta.url)), A = '../../assets/';
const base = fs.readFileSync('dist/home-v4.full.html', 'utf8').replaceAll('../assets/', A);
const card = (id, r, c, h) => `<div class="c ${c} ${id}" style="--r:${r}deg">${h}</div>`;
const price = (what, p, per) => `<small>${what}</small><s>${p}</s><em>${per}</em>`;
const ic = { chat: '<path d="M4 5h16v11H10l-5 4v-4H4z"/>', box: '<path d="M3 8l9-5 9 5v9l-9 5-9-5zM3 8l9 5 9-5M12 13v9"/>', heart: '<path d="M12 20S4 15 4 9a4 4 0 0 1 8-1 4 4 0 0 1 8 1c0 6-8 11-8 11z"/>', send: '<path d="M21 3L3 10l7 3 3 8zM21 3L10 13"/>', loop: '<path d="M4 12a8 8 0 0 1 14-5l2 2M20 4v5h-5M20 12a8 8 0 0 1-14 5l-2-2M4 20v-5h5"/>' };
const bub = (id, k) => `<span class="b ${id}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round">${ic[k]}</svg></span>`;
const scene = `<div class="scene">
${card('me', -8, 'pic', `<img src="her-sweater.webp" alt="Mercedes in a blue and white striped sweater">`)}
${card('sub', 9, 'pic scr', `<img src="${A}hw-screen-subscribe.webp" alt="My soap shop with subscribe and save">`)}
${card('dm', -3, 'pr pink', price('Instagram DMs', '$199', 'a month'))}
${card('sb', 8, 'pr yel', price('Subscriptions', '$279', 'a year'))}
${card('who', -9, 'pic scr', `<img src="${A}hw-screen-wholesale.webp" alt="My wholesale order page">`)}
${card('mk', 11, 'pr navy', price('Wholesale', '15%', 'an order'))}
${card('inb', -5, 'pic scr', `<img src="inbox.webp" alt="The Chat Manager inbox">`)}
${card('pho', 5, 'ph', `<img src="${A}hw-phone.webp" alt="An automatic DM on a phone">`)}
<div class="shade"></div><div class="fold"><i></i><span>Copy my homework</span></div>
${bub('b1', 'chat')}${bub('b2', 'heart')}${bub('b3', 'send')}${bub('b4', 'box')}${bub('b5', 'loop')}</div>`;
const hero = `<section class="hw-hero fx"><div class="s3-wrap"><h1>Replace your business subscriptions using Claude</h1><a class="go" href="/chat-manager/">Replace ManyChat <b aria-hidden="true">→</b></a>${scene}</div></section>`;
const words = 'inventory  ✦  materials  ✦  shipping  ✦  then marketing  ✦  '.repeat(5);
const rib = (id, box, d) => `<svg class="rib ${id}" viewBox="0 0 ${box}" preserveAspectRatio="none" aria-hidden="true"><path id="${id}" d="${d}" fill="none" stroke="#ff8a5c" stroke-width="46"/><text dy="7"><textPath href="#${id}">${words}</textPath></text></svg>`;
const soap = (n, k) => `<span class="sp k${k}"><img src="bar-${n}.webp" alt=""></span>`;
const story = `<section class="hw-story fx"><div class="s3-wrap"><div class="pan">
${rib('rd', '1310 600', 'M-40,90 C130,110 150,330 300,440 C470,565 760,590 930,470 C1060,380 1150,330 1350,360')}
<div class="mid"><a href="https://sudsyday.com/"><img class="logo" src="sudsy-logo.webp" alt="Sudsy Day, my soap shop"></a><h2>I run a small, handmade business.</h2><p>I have inventory, materials and shipping to pay for before I spend a dollar on marketing. I’ve had to be scrappy and learn things the hard way.</p></div>
<div class="play">${rib('rm', '335 600', 'M-30,505 C60,480 90,585 180,560 C250,540 290,500 370,540')}${['amber-glow', 'crimson-cinnamon', 'amethyst-bloom', 'sunshine-splash', 'unscented', 'indigo-tide', 'spiced-forest'].map((n, i) => soap(n, i + 1)).join('')}
<img class="face" src="her-round.webp" alt="Mercedes smiling in a blue and white striped sweater"><div class="note"><p>So copy my homework, skip some of those mistakes, and keep more of your money.</p><strong>Mercedes</strong></div></div>
</div></div></section>`;
const css = `@import url('https://fonts.googleapis.com/css2?family=Inter+Tight:wght@500;600;700&display=swap');
body,.s3,.scxg-head,.scxg-head *:not(a):not(button):not(svg):not(path):not(span){background-color:#f3f6fb!important}
.fx,.fx *{font-family:'Inter Tight',Arial,sans-serif!important;box-sizing:border-box}
html body .s3 section.fx.fx h1,html body .s3 section.fx.fx h2,html body .s3 section.fx.fx p{font-family:'Inter Tight',Arial,sans-serif!important}
.fx .s3-wrap{display:block!important}
.hw-hero.fx{padding:14px 0 26px!important;overflow:visible;text-align:center}
.s3 .fx h1{font-size:clamp(2.35rem,min(4.4vw,7.4vh),4.4rem)!important;font-weight:600!important;line-height:1.04!important;letter-spacing:-.035em!important;color:#0a1930;max-width:15.5em;margin:0 auto;text-wrap:balance}
.s3 .fx .go{display:inline-flex;align-items:center;gap:18px;margin-top:clamp(16px,2.6vh,28px);background:#0a1930;color:#fff;font-weight:600;font-size:1.06rem;text-decoration:none;border-radius:99px;padding:6px 6px 6px 26px}
.fx .go b{display:grid;place-items:center;width:40px;height:40px;border-radius:50%;background:#4da3ff;color:#0a1930;font-size:1.25rem}
.scene{position:relative;container-type:inline-size;width:min(100%,calc((100vh - 384px)*1.62),900px);aspect-ratio:1.62;margin:clamp(40px,6.4vh,68px) auto 0}
.c{position:absolute;transform:rotate(var(--r));border-radius:2cqw;overflow:hidden;box-shadow:0 1.6cqw 3.4cqw rgba(10,25,48,.2);background:#fff;text-align:left}
.s3 .c img{display:block;width:100%;height:auto}.c.scr{border:.6cqw solid #fff}.s3 .c.me img{aspect-ratio:1/1;object-fit:cover;object-position:50% 12%}
.c.ph{background:none;box-shadow:none;border-radius:0;overflow:visible;filter:drop-shadow(0 1.4cqw 2cqw rgba(10,25,48,.3))}
.me{left:15%;top:3%;width:22%}.sub{left:73%;top:19%;width:31%}.dm{left:35.5%;top:-3%;width:23%}.sb{left:58%;top:0;width:22%}.who{left:-3%;top:33%;width:32%}.mk{left:78%;top:46%;width:21%}.inb{left:23%;top:27%;width:39%}.pho{left:58%;top:26%;width:19%}
.pr{padding:1.8cqw 2cqw 7cqw}.pr small{display:block;line-height:1.2;font-size:max(1.9cqw,15px);font-weight:600}.pr s{display:block;font-size:7.4cqw;font-weight:600;letter-spacing:-.05em;line-height:1.08;text-decoration-thickness:.55cqw}.pr em{display:block;line-height:1.2;font-style:normal;font-size:max(1.9cqw,15px);font-weight:500}
.pink{background:#ff3b7f;color:#0a1930}.yel{background:#ffd23f;color:#0a1930}.navy{background:#0a1930;color:#fff}
.fold,.shade{position:absolute;left:23%;right:23%;bottom:0;height:51%}.shade{inset:auto 26% -2% 26%;height:30%;background:#1c5fc4;opacity:.45;filter:blur(3cqw)}
.fold i{position:absolute;inset:0;background:linear-gradient(170deg,rgba(150,205,255,.62),rgba(45,120,225,.9) 52%,#1a5cbe 88%);backdrop-filter:blur(1.6cqw)}
.fold span{position:absolute;left:8%;bottom:11%;color:#fff;font-weight:600;font-size:6.2cqw;line-height:1;letter-spacing:-.035em;text-align:left;max-width:5em}
.b{position:absolute;display:grid;place-items:center;width:8cqw;height:8cqw;border-radius:50%;color:#0a1930;box-shadow:0 1cqw 2cqw rgba(10,25,48,.16)}.b svg{width:50%;height:50%}
.b1{left:5%;top:15%;background:#8fc4ff}.b2{left:84%;top:3%;background:#ffb3cd}.b3{left:12%;top:79%;background:#bfe9d6}.b4{left:73%;top:86%;background:#ffd23f}.b5{left:101%;top:62%;background:#ffab85}
.s3 .hw-story.fx{background:none;padding:clamp(40px,5vw,64px) 0 56px!important}
.pan{position:relative;overflow:hidden;border-radius:32px;background:#d6e6ff;height:600px}
.rib{position:absolute;inset:0;width:100%;height:100%}.rib text{font-size:20px;font-weight:600;fill:#0a1930;white-space:pre}.rib.rm{display:none}
.mid{position:absolute;left:50%;top:44px;width:min(47%,560px);transform:translateX(-50%);text-align:center;z-index:2}
.s3 .mid .logo{width:210px;height:auto;display:inline-block}
.s3 .fx h2{font-size:clamp(2rem,3.4vw,3.1rem)!important;font-weight:600!important;line-height:1.04!important;letter-spacing:-.035em!important;color:#0a1930;margin:16px 0 0;text-wrap:balance}
.s3 .fx .mid p{font-size:1.1rem;line-height:1.5;margin:16px auto 0;max-width:27em}
.sp{position:absolute;overflow:hidden;width:var(--w,112px);height:var(--w,112px);border-radius:50%;background:#fff;box-shadow:0 12px 26px rgba(10,25,48,.14);transform:translate(-50%,-50%)}
.s3 .sp img{position:absolute;left:50%;top:50%;height:66%;width:auto;max-width:none;transform:translate(-50%,-50%) rotate(var(--t,-8deg))}
.k1{left:15.5%;top:19%}.k2{left:23.5%;top:42%;--w:100px;--t:10deg}.k3{left:7%;top:64%;--w:124px;--t:6deg}.k4{left:18%;top:86%;--w:118px}.k5{left:40%;top:69%;--w:104px;--t:12deg}.k6{left:58%;top:70%;--w:112px;--t:-5deg}.k7{left:91%;top:89%;--w:92px;--t:9deg}
.s3 .face{position:absolute;left:83%;top:30%;width:190px;height:190px;border-radius:50%;transform:translate(-50%,-50%);border:9px solid #4da3ff;box-shadow:0 0 0 14px rgba(255,255,255,.6);z-index:2}
.note{position:absolute;left:83%;top:53%;width:270px;transform:translateX(-50%);background:#0a1930;border-radius:20px;padding:22px 24px;z-index:3;box-shadow:0 18px 34px rgba(10,25,48,.25)}
.note:before{content:'';position:absolute;left:50%;top:-9px;width:22px;height:22px;background:#0a1930;transform:translateX(-50%) rotate(45deg);border-radius:4px}
.s3 .fx .note p{color:#fff!important;font-size:1.06rem;line-height:1.42;margin:0 0 10px}.fx .note strong{color:#8fc4ff;font-size:1rem}
@media(max-width:900px){.scene{width:94%;aspect-ratio:.86;margin-top:52px}.c.me,.c.sub,.c.who{display:none}.inb{left:0;top:33%;width:66%}.pho{left:59%;top:30%;width:31%}
.pr{padding:12px 11px 40px;border-radius:14px}.pr s{font-size:10.4cqw}.dm{left:-3%;top:1%;width:37%}.sb{left:32%;top:-3%;width:36%;--r:2deg!important}.mk{left:66%;top:2%;width:35%}
.fold{left:6%;right:6%;height:45%}.shade{inset:auto 10% -2% 10%}.fold span{font-size:10.5cqw}.b{width:13cqw;height:13cqw}.b1{left:-5%;top:50%}.b2{left:92%;top:27%}.b3{left:-3%;top:88%}.b4{left:89%;top:87%}.b5{display:none}
.pan{height:auto;padding:34px 22px 0}.mid{position:static;transform:none;width:auto}.rib.rd{display:none}.rib.rm{display:block}.play{position:relative;height:600px;margin:14px -22px 0}.rib.rm text{font-size:17px}
.k1{left:18%;top:8%;--w:90px}.k2{left:50%;top:6%;--w:80px}.k4{left:82%;top:8%;--w:90px}.k3{left:11.5%;top:28%;--w:68px}.k6{left:88.5%;top:28%;--w:68px}.k5{left:13%;top:45%;--w:70px}.k7{left:87%;top:45%;--w:70px}
.s3 .face{left:50%;top:36%;width:170px;height:170px}.note{left:50%;top:55%;width:280px}}`;
const js = `<script>(function(){var f=document.querySelector('.fold i');function d(){var w=f.offsetWidth,h=f.offsetHeight,r=h*.11,t=h*.17;f.style.clipPath="path('M0 "+r+"Q0 0 "+r+" 0H"+(w*.42)+"Q"+(w*.48)+" 0 "+(w*.52)+" "+(t*.5)+"T"+(w*.62)+" "+t+"H"+(w-r)+"Q"+w+" "+t+" "+w+" "+(t+r)+"V"+(h-r)+"Q"+w+" "+h+" "+(w-r)+" "+h+"H"+r+"Q0 "+h+" 0 "+(h-r)+"Z')"}d();addEventListener('resize',d)})()</script>`;
const html = base.replace(/<section class="hw-hero">[\s\S]*?<\/section>/, hero).replace(/<section class="s3-sec tight hw-story">[\s\S]*?<\/section>/, story).replace('</head>', `<style>${css}</style></head>`).replace('</body>', js + '</body>');
fs.writeFileSync(`${H}preview.html`, html);
const exe = ['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Google/Chrome/Application/chrome.exe'].find((x) => fs.existsSync(x));
const b = await puppeteer.launch({ executablePath: exe, headless: 'new' });
await Promise.all([['desktop', 1440, 900], ['laptop', 1280, 720], ['phone', 375, 812]].map(async ([name, width, height]) => {
  const p = await b.newPage(); await p.setViewport({ width, height, isMobile: width < 600 });
  await p.goto(pathToFileURL(`${H}preview.html`).href, { waitUntil: 'load', timeout: 40000 });
  const r = await p.evaluate(async () => { await document.fonts.ready; await Promise.all([...document.querySelectorAll('.fx img')].map((i) => i.decode().catch(() => 0)));
    const q = (s) => document.querySelector(s).getBoundingClientRect(); const s = q('.hw-story');
    return { folderEnd: Math.round(q('.fold').bottom), heroEnd: Math.round(q('.hw-hero').bottom), gap: Math.round(q('.dm').top - q('.go').bottom), story: Math.round(s.height), end: Math.round(s.bottom), small: [...document.querySelectorAll('.fx *')].filter((e) => e.innerText && e.offsetWidth && parseFloat(getComputedStyle(e).fontSize) < 15).length, broken: [...document.querySelectorAll('.fx img')].filter((i) => !i.naturalWidth).length, sideways: document.documentElement.scrollWidth - innerWidth }; });
  console.log(name, JSON.stringify(r)); await p.screenshot({ path: `${H}${name}.jpg`, quality: 90, clip: { x: 0, y: 0, width, height: r.end }, captureBeyondViewport: true }); await p.close();
}));
await b.close();
