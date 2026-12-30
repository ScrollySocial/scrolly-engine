// Home hero + section two, round 2 of the folder direction (Mercedes 2026-12-30): whole tall folder, icon bubbles, room under the button;
// round 3: brand fonts + colours (Berkshire, Quicksand, cream, navy, sky, mist, pink); each soap = one business cost with a mini popup. Mockup, not live.
//   (from scrolly-site) node build.mjs home-v4 && node preview-home-v4.mjs && node mockups/hero-folder-v3-2026-12-30/make.mjs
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
${bub('b1', 'chat')}${bub('b2', 'heart')}${bub('b3', 'send')}${bub('b4', 'box')}${bub('b5', 'loop')}${[1, 2, 3, 4, 2, 1].map((n, i) => `<img class="st t${i + 1}" src="star-${n}.webp" alt="">`).join('')}</div>`;
const hero = `<section class="hw-hero fx"><div class="s3-wrap"><h1>Replace your business subscriptions using Claude</h1><a class="s3-btn go" href="/chat-manager/">Replace ManyChat</a>${scene}</div></section>`;
const words = 'copy my homework  ✦  keep more of your money  ✦  '.repeat(5);
const rib = (id, box, d) => `<svg class="rib ${id}" viewBox="0 0 ${box}" preserveAspectRatio="none" aria-hidden="true"><path id="${id}" d="${d}" fill="none" stroke="#4da3ff" stroke-width="46"/><text dy="7"><textPath href="#${id}">${words}</textPath></text></svg>`;
const cost = ['Inventory', 'COGS', 'Shipping', 'Packaging', 'Fees', 'Taxes'];
const soap = (n, k) => `<li class="sp k${k}"><span class="ci"><img src="bar-${n}.webp" alt=""></span><b>${cost[k - 1]}</b></li>`;
const story = `<section class="hw-story fx"><div class="s3-wrap"><div class="pan">
${rib('rd', '1310 600', 'M-40,90 C130,110 150,330 300,440 C470,565 760,590 930,470 C1060,380 1150,330 1350,360')}
<div class="mid"><a href="https://sudsyday.com/"><img class="logo" src="sudsy-logo.webp" alt="Sudsy Day, my soap shop"></a><h2>I run a small, handmade business.</h2><p>I have inventory, materials and shipping to pay for before I spend a dollar on marketing. I’ve had to be scrappy and learn things the hard way.</p></div>
<div class="play">${rib('rm', '335 730', 'M-30,665 C60,640 90,705 180,690 C250,675 290,645 370,675')}<ul class="soaps" aria-label="What a handmade business pays for">${['amber-glow', 'crimson-cinnamon', 'amethyst-bloom', 'sunshine-splash', 'unscented', 'indigo-tide'].map((n, i) => soap(n, i + 1)).join('')}</ul>
<img class="face" src="her-round.webp" alt="Mercedes smiling in a blue and white striped sweater"><div class="note"><p>So copy my homework, skip some of those mistakes, and keep more of your money.</p><strong>Mercedes</strong></div></div>
</div></div></section>`;
const css = `

.fx,.fx *{box-sizing:border-box}.fx{font-family:Quicksand,sans-serif}
html body .s3 .fold span{font-family:'Berkshire Swash',serif!important}
.fx .s3-wrap{display:block!important}
.hw-hero.fx{padding:14px 0 26px!important;overflow:visible;text-align:center}
.s3 .fx h1{font-size:clamp(2.35rem,min(4.4vw,7.4vh),4.4rem)!important;font-weight:400!important;line-height:1.08!important;letter-spacing:0!important;color:#0a1930;max-width:15.5em;margin:0 auto;text-wrap:balance}
.s3 .fx .go{margin-top:clamp(14px,2.4vh,26px)}

.scene{position:relative;container-type:inline-size;width:min(100%,calc((100vh - 384px)*1.62),900px);aspect-ratio:1.62;margin:clamp(40px,6.4vh,68px) auto 0}
.c{position:absolute;transform:rotate(var(--r));border-radius:2cqw;overflow:hidden;box-shadow:0 1.6cqw 3.4cqw rgba(10,25,48,.2);background:#fff;text-align:left}
.s3 .c img{display:block;width:100%;height:auto}.c.scr{border:.6cqw solid #fff}.s3 .c.me img{aspect-ratio:1/1;object-fit:cover;object-position:50% 12%}
.c.ph{background:none;box-shadow:none;border-radius:0;overflow:visible;filter:drop-shadow(0 1.4cqw 2cqw rgba(10,25,48,.3))}
.me{left:15%;top:3%;width:22%}.sub{left:73%;top:19%;width:31%}.dm{left:35.5%;top:-3%;width:23%}.sb{left:58%;top:0;width:22%}.who{left:-3%;top:33%;width:32%}.mk{left:78%;top:46%;width:21%}.inb{left:23%;top:27%;width:39%}.pho{left:58%;top:26%;width:19%}
.pr{padding:1.8cqw 1.7cqw 7cqw}.pr small{display:block;white-space:nowrap;letter-spacing:-.02em;line-height:1.2;font-size:max(1.9cqw,15px);font-weight:600}.pr s{display:block;font-size:7.4cqw;font-weight:600;letter-spacing:-.05em;line-height:1.08;text-decoration-thickness:.55cqw}.pr em{display:block;line-height:1.2;font-style:normal;font-size:max(1.9cqw,15px);font-weight:500}
.pink{background:#ff3b7f;color:#0a1930}.yel{background:#4da3ff;color:#0a1930}.navy{background:#0a1930;color:#fff}
.fold,.shade{position:absolute;left:23%;right:23%;bottom:0;height:51%}.shade{inset:auto 26% -2% 26%;height:30%;background:#0a1930;opacity:.28;filter:blur(3cqw)}
.fold i{position:absolute;inset:0;background:linear-gradient(170deg,rgba(223,228,240,.6),rgba(143,196,255,.92) 45%,#4da3ff 88%);backdrop-filter:blur(1.6cqw)}
.fold span{position:absolute;left:8%;bottom:11%;color:#0a1930;font-weight:400;font-size:6.6cqw;line-height:1.05;text-align:left;max-width:5em}
.b{position:absolute;display:grid;place-items:center;width:8cqw;height:8cqw;border-radius:50%;color:#0a1930;box-shadow:0 1cqw 2cqw rgba(10,25,48,.16)}.b svg{width:50%;height:50%}
.b1{left:5%;top:15%;background:#4da3ff}.b2{left:84%;top:3%;background:#ff3b7f}.b3{left:12%;top:79%;background:#fff}.b4{left:73%;top:86%;background:#ff3b7f}.b5{left:101%;top:62%;background:#dfe4f0}
.s3 .scene .st{position:absolute;height:auto;filter:drop-shadow(0 .6cqw .8cqw rgba(10,25,48,.22))}.s3 .t1{left:-8%;top:20%;width:9.5%;transform:rotate(-14deg)}.s3 .t2{left:27%;top:-7%;width:7%;transform:rotate(10deg)}.s3 .t3{left:97%;top:3%;width:9%;transform:rotate(14deg)}.s3 .t4{left:18.5%;top:66%;width:8%;transform:rotate(-8deg)}.s3 .t5{left:92%;top:88%;width:7%;transform:rotate(18deg)}.s3 .t6{left:0;top:74%;width:5.5%;transform:rotate(22deg)}
.s3 .hw-story.fx{background:none;padding:clamp(40px,5vw,64px) 0 56px!important}
.pan{position:relative;overflow:hidden;border-radius:32px;background:#dfe4f0;height:600px}
.rib{position:absolute;inset:0;width:100%;height:100%}.rib text{font-size:20px;font-weight:600;fill:#0a1930;white-space:pre}.rib.rm{display:none}
.mid{position:absolute;left:50%;top:44px;width:min(47%,560px);transform:translateX(-50%);text-align:center;z-index:2}
.s3 .mid .logo{width:210px;height:auto;display:inline-block}
.s3 .fx h2{font-size:clamp(2rem,3.4vw,3.1rem)!important;font-weight:400!important;line-height:1.08!important;letter-spacing:0!important;color:#0a1930;margin:16px 0 0;text-wrap:balance}
.s3 .fx .mid p{font-size:1.1rem;line-height:1.5;margin:16px auto 0;max-width:27em}
.soaps{list-style:none;margin:0;padding:0}.sp{position:absolute;transform:translate(-50%,-50%);text-align:center;width:var(--w,124px);z-index:1}
.sp .ci{position:relative;display:block;overflow:hidden;width:100%;aspect-ratio:1;border-radius:50%;background:#fff;box-shadow:0 12px 26px rgba(10,25,48,.14)}
.sp b{position:relative;display:inline-block;margin:-10px -30px 0;background:#0a1930;color:#fff;font-weight:600;font-size:1.02rem;line-height:1.2;border-radius:12px;padding:8px 14px 9px;white-space:nowrap;box-shadow:0 8px 16px rgba(10,25,48,.2)}
.sp b:before{content:'';position:absolute;left:50%;top:-4px;width:12px;height:12px;background:#0a1930;transform:translateX(-50%) rotate(45deg);border-radius:2px}
.s3 .sp img{position:absolute;left:50%;top:50%;height:66%;width:auto;max-width:none;transform:translate(-50%,-50%) rotate(var(--t,-8deg))}
.k1{left:16%;top:18%;--w:116px}.k2{left:23.5%;top:46%;--w:108px;--t:10deg}.k3{left:7%;top:60%;--w:120px;--t:6deg}.k4{left:18%;top:85%;--w:116px}.k5{left:41%;top:70%;--w:112px;--t:12deg}.k6{left:59%;top:70%;--w:112px;--t:-5deg}
.s3 .face{position:absolute;left:83%;top:29%;width:190px;height:190px;border-radius:50%;transform:translate(-50%,-50%);border:9px solid #ff3b7f;box-shadow:0 0 0 14px rgba(255,255,255,.6);z-index:2}
.note{position:absolute;left:83%;top:52%;width:290px;transform:translateX(-50%);background:#0a1930;border-radius:20px;padding:22px 24px;z-index:3;box-shadow:0 18px 34px rgba(10,25,48,.25)}
.note:before{content:'';position:absolute;left:50%;top:-9px;width:22px;height:22px;background:#0a1930;transform:translateX(-50%) rotate(45deg);border-radius:4px}
.s3 .fx .note p{color:#fff!important;font-size:1.06rem;line-height:1.42;margin:0 0 10px}.fx .note strong{color:#4da3ff;font-size:1rem}
@media(max-width:900px){.s3 .t1{left:-3%;top:-9%;width:13%}.s3 .t2{left:67%;top:-9%;width:10%}.s3 .t3{left:91%;top:44%;width:12%}.s3 .t4{left:-4%;top:70%;width:11%}.s3 .t5,.s3 .t6{display:none}.scene{width:94%;aspect-ratio:.86;margin-top:52px}.c.me,.c.sub,.c.who{display:none}.inb{left:0;top:33%;width:66%}.pho{left:59%;top:30%;width:31%}
.pr{padding:12px 11px 40px;border-radius:14px}.pr s{font-size:10.4cqw}.dm{left:-3%;top:1%;width:37%}.sb{left:32%;top:-3%;width:36%;--r:2deg!important}.mk{left:66%;top:2%;width:35%}
.fold{left:6%;right:6%;height:45%}.shade{inset:auto 10% -2% 10%}.fold span{font-size:10.5cqw}.b{width:13cqw;height:13cqw}.b1{left:-5%;top:50%}.b2{left:92%;top:27%}.b3{left:-3%;top:88%}.b4{left:89%;top:87%}.b5{display:none}
.pan{height:auto;padding:34px 22px 0}.mid{position:static;transform:none;width:auto}.rib.rd{display:none}.rib.rm{display:block}.pr small{white-space:normal}.sp b{font-size:15px;padding:7px 10px 8px}.play{position:relative;height:752px;margin:14px -22px 0}.rib.rm text{font-size:17px}
.k1{left:17%;top:75px;--w:88px}.k2{left:50%;top:65px;--w:88px}.k3{left:83%;top:75px;--w:88px}.k4{left:17%;top:205px;--w:88px}.k5{left:50%;top:195px;--w:88px}.k6{left:83%;top:205px;--w:88px}
.s3 .face{left:50%;top:368px;width:170px;height:170px}.note{left:50%;top:480px;width:280px}}`;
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
    return { folderEnd: Math.round(q('.fold').bottom), heroEnd: Math.round(q('.hw-hero').bottom), gap: Math.round(q('.dm').top - q('.go').bottom), story: Math.round(s.height), end: Math.round(s.bottom), h1: getComputedStyle(document.querySelector('.fx h1')).fontFamily.slice(0, 18), small: [...document.querySelectorAll('.fx *')].filter((e) => e.innerText && e.offsetWidth && parseFloat(getComputedStyle(e).fontSize) < 15).length, broken: [...document.querySelectorAll('.fx img')].filter((i) => !i.naturalWidth).length, sideways: document.documentElement.scrollWidth - innerWidth }; });
  console.log(name, JSON.stringify(r)); await p.screenshot({ path: `${H}${name}.jpg`, quality: 90, clip: { x: 0, y: 0, width, height: r.end }, captureBeyondViewport: true }); await p.close();
}));
await b.close();
