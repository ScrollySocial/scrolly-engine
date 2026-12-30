// Home hero + section two, round 2 of the folder direction (Mercedes 2026-12-30): whole tall folder, icon bubbles, room under the button;
// round 3: brand fonts + colours (Berkshire, Quicksand, cream, navy, sky, mist, pink); each soap = one business cost with a mini popup. Mockup, not live.
//   (from scrolly-site) node build.mjs home-v4 && node preview-home-v4.mjs && node mockups/hero-folder-v8-2026-12-30/make.mjs
// Round 4: her manila folder + the notebook, apple green instead of pink, handwriting, calmer section two, Instagram series section.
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

${card('sub', 9, 'pic scr', `<img src="${A}hw-screen-subscribe.webp" alt="My soap shop with subscribe and save">`)}
${card('dm', -3, 'pr pink', price('Instagram DMs', '$199', 'a month'))}
${card('nb', -5, 'ph', `<img src="notebook.webp" alt="A homework notebook with Mercedes, Small Business on the label and a page graded A plus">`)}
${card('sb', 8, 'pr yel', price('Subscriptions', '$279', 'a year'))}
${card('who', -9, 'pic scr', `<img src="${A}hw-screen-wholesale.webp" alt="My wholesale order page">`)}
${card('mk', 11, 'pr navy', price('Wholesale', '15%', 'an order'))}
${card('inb', -5, 'pic scr', `<img src="inbox.webp" alt="The Chat Manager inbox">`)}
${card('pho', 5, 'ph', `<img src="${A}hw-phone.webp" alt="An automatic DM on a phone">`)}
<div class="shade"></div><div class="fold"><img src="manila.webp" alt=""><span><u>Copy my </u><u>homework</u></span></div>
${bub('b1', 'chat')}${bub('b2', 'heart')}${bub('b3', 'send')}${bub('b4', 'box')}${bub('b5', 'loop')}${[1, 2, 3, 4, 2, 1].map((n, i) => `<img class="st t${i + 1}" src="star-${n}.webp" alt="">`).join('')}</div>`;
const hero = `<section class="hw-hero fx"><div class="s3-wrap"><h1>Replace your business subscriptions using Claude</h1><a class="s3-btn go" href="/chat-manager/">Replace ManyChat</a>${scene}</div></section>`;
const cost = ['Inventory', 'COGS', 'Shipping', 'Packaging', 'Fees', 'Taxes'];
const soap = (n, k) => `<li class="sp k${k}"><span class="ci"><img src="bar-${n}.webp" alt=""></span><b>${cost[k - 1]}</b></li>`;
const story = `<section class="hw-story fx"><div class="s3-wrap"><div class="pan">
<div class="top side LAYOUT"><div class="mid"><h2>I run a small, handmade business.</h2><p>I have inventory, materials and shipping to pay for before I spend a dollar on marketing. I’ve had to be scrappy and learn things the hard way.</p><div class="shopline"><a class="s3-btn" href="https://sudsyday.com/">Check it out</a><img class="logo" src="sudsy-logo.webp" alt="Sudsy Day"></div></div>
<div class="talk"><div class="who2"><img class="face" src="her-round.webp" alt="Mercedes smiling in a blue and white striped sweater"><div class="note"><p>Copy my homework. Skip my mistakes, and keep more of YOUR money.</p><strong class="hand">Mercedes</strong></div></div></div></div>
<div class="row"><svg viewBox="0 0 1200 120" preserveAspectRatio="none" aria-hidden="true"><path d="RIBBON" fill="none" stroke="#4da3ff" stroke-width="16" vector-effect="non-scaling-stroke"/></svg>
<ul class="soaps" aria-label="What a handmade business pays for">${['amber-glow', 'crimson-cinnamon', 'amethyst-bloom', 'sunshine-splash', 'unscented', 'indigo-tide'].map((n, i) => soap(n, i + 1)).join('')}</ul></div>
</div></div></section>`;
const tile = (n, c, big, unit, pic, q) => `<li class="se ${c}"><div class="pic2"><div class="big"><strong>${big}</strong><span class="hand">${unit}</span></div>${pic}</div><small class="hand">Series #${n}</small><h3>${q}</h3></li>`;
const series = `<section class="hw-series fx"><div class="s3-wrap"><div class="sh"><h2>Follow the journey on Instagram</h2><div class="igs"><a class="ig" href="https://www.instagram.com/ambitiondepthq">@ambitiondepthq</a><a class="ig" href="https://www.instagram.com/sudsyday">@sudsyday</a></div></div><ul>
${tile(1, 'g', '500', 'orders', `<img class="p1" src="inbox.webp" alt="">`, 'Can I get 500 orders of Chat Manager in 30 days?')}
${tile(2, 'y', '1,000', 'subscribers', `<img class="p2" src="${A}hw-soaps.webp" alt="">`, 'Can I get 1,000 email subscribers in 30 days on Sudsy Day?')}
${tile(3, 'w', '45', 'alternatives', `<img class="p3" src="sunflower.webp" alt="">`, '45 natural alternatives to Botox')}
${tile(4, 'v', '30', 'days', `<img class="p4" src="her-pink.webp" alt="">`, 'Can you tell a difference after 30 days of facial massage?')}
</ul></div></section>`;
const css = `@import url('https://fonts.googleapis.com/css2?family=Covered+By+Your+Grace&display=swap');

.fx,.fx *{box-sizing:border-box}.fx{font-family:Quicksand,sans-serif}
html body .s3 .hand,html body .s3 .fold span{font-family:'Covered By Your Grace',cursive!important;font-weight:400!important}
.fx .s3-wrap{display:block!important}
.hw-hero.fx{padding:14px 0 26px!important;overflow:visible;text-align:center}
.s3 .fx h1{font-size:clamp(2.35rem,min(4.4vw,7.4vh),4.4rem)!important;font-weight:400!important;line-height:1.08!important;letter-spacing:0!important;color:#0a1930;max-width:15.5em;margin:0 auto;text-wrap:balance}
.s3 .fx .go{margin-top:clamp(14px,2.4vh,26px)}

.scene{position:relative;container-type:inline-size;width:min(100%,calc((100vh - 384px)*1.62),900px);aspect-ratio:1.62;margin:clamp(40px,6.4vh,68px) auto 0}
.c{position:absolute;transform:rotate(var(--r));border-radius:2cqw;overflow:hidden;box-shadow:0 1.6cqw 3.4cqw rgba(10,25,48,.2);background:#fff;text-align:left}
.s3 .c img{display:block;width:100%;height:auto}.c.scr{border:.6cqw solid #fff}.s3 .c.me img{aspect-ratio:1/1;object-fit:cover;object-position:50% 12%}
.c.ph{background:none;box-shadow:none;border-radius:0;overflow:visible;filter:drop-shadow(0 1.4cqw 2cqw rgba(10,25,48,.3))}
.nb{left:8%;top:-6%;width:29%}.sub{left:73%;top:19%;width:31%}.dm{left:37.5%;top:-2%;width:22%}.sb{left:59%;top:0;width:21%}.who{left:-4%;top:40%;width:31%}.mk{left:78%;top:46%;width:21%}.inb{left:25%;top:27%;width:37%}.pho{left:58%;top:26%;width:19%}
.pr{padding:1.8cqw 1.7cqw 7cqw}.pr small{display:block;white-space:nowrap;letter-spacing:-.02em;line-height:1.2;font-size:max(1.9cqw,15px);font-weight:600}.pr s{display:block;font-size:7.4cqw;font-weight:600;letter-spacing:-.05em;line-height:1.08;text-decoration-thickness:.55cqw}.pr em{display:block;line-height:1.2;font-style:normal;font-size:max(1.9cqw,15px);font-weight:500}
.pink{background:#8fd14f;color:#0a1930}.yel{background:#4da3ff;color:#0a1930}.navy{background:#0a1930;color:#fff}
.fold,.shade{position:absolute;left:22.5%;right:22.5%;bottom:0;aspect-ratio:1318/834}.shade{aspect-ratio:auto;inset:auto 26% -2% 26%;height:30%;background:#0a1930;opacity:.28;filter:blur(3cqw)}
.s3 .fold img{display:block;width:100%;height:auto}
.fold span{position:absolute;left:0;right:0;top:56%;color:#0a1930;font-size:9.4cqw;line-height:.95;text-align:center;transform:translateY(-50%) rotate(-3deg)}.fold span u{display:block;text-decoration:none}
.b{position:absolute;display:grid;place-items:center;width:8cqw;height:8cqw;border-radius:50%;color:#0a1930;box-shadow:0 1cqw 2cqw rgba(10,25,48,.16)}.b svg{width:50%;height:50%}
.b1{left:-5%;top:10%;background:#4da3ff}.b2{left:84%;top:3%;background:#8fd14f}.b3{left:12%;top:79%;background:#fff}.b4{left:73%;top:86%;background:#8fd14f}.b5{left:101%;top:62%;background:#dfe4f0}
.s3 .scene .st{position:absolute;height:auto;filter:drop-shadow(0 .6cqw .8cqw rgba(10,25,48,.22))}.s3 .t1{left:-10%;top:29%;width:9.5%;transform:rotate(-14deg)}.s3 .t2{left:81%;top:-9%;width:7%;transform:rotate(10deg)}.s3 .t3{left:97%;top:3%;width:9%;transform:rotate(14deg)}.s3 .t4{left:17%;top:70%;width:8%;transform:rotate(-8deg)}.s3 .t5{left:92%;top:88%;width:7%;transform:rotate(18deg)}.s3 .t6{left:0;top:74%;width:5.5%;transform:rotate(22deg)}
.s3 .hw-story.fx{background:none;padding:clamp(40px,5vw,64px) 0 56px!important}
.pan{border-radius:32px;background:#dfe4f0;padding:clamp(32px,3.4vw,52px)}
.top{display:flex;justify-content:center;align-items:center;gap:clamp(40px,4.4vw,68px)}.top.beside{padding-right:clamp(190px,16vw,232px)}.beside .mid{flex:none;width:min(480px,44%)}.top.under{flex-direction:column-reverse;gap:22px;text-align:center}
.who2{position:relative;flex:none;width:clamp(230px,20vw,290px)}.under .who2{width:clamp(176px,14vw,210px)}
.shopline{display:flex;align-items:center;gap:22px;margin-top:22px}.under .shopline{justify-content:center;margin-top:18px}.s3 .shopline .logo{width:150px;height:auto}
.s3 .fx h2{font-size:clamp(2rem,3.4vw,3.1rem)!important;font-weight:400!important;line-height:1.08!important;color:#0a1930;margin:0;text-wrap:balance}
.s3 .fx .mid p{font-size:1.1rem;line-height:1.5;margin:14px 0 0;max-width:27em}.s3 .fx .under .mid p{max-width:44em;margin:10px auto 0}.under h2 br{display:none}
.talk{flex:none}.s3 .face{display:block;width:100%;height:auto;aspect-ratio:1;border-radius:50%;border:9px solid #8fd14f;box-shadow:0 0 0 12px rgba(255,255,255,.6)}
.note{position:absolute;left:84%;top:-5%;width:264px;text-align:left;background:#fff;border-radius:22px;padding:18px 22px 14px;transform:rotate(5deg);box-shadow:0 16px 32px rgba(10,25,48,.18)}.under .note{left:96%;top:-4%}
.pan{padding-top:clamp(74px,6.4vw,96px)}.hw-story.fx{padding-top:clamp(64px,6vw,88px)!important}.top.left{flex-direction:row-reverse}.side .mid{flex:none}.s3 .fx .side h2{white-space:nowrap;text-wrap:nowrap}.s3 .fx .side .mid p{max-width:35em}
.side .note{left:auto;right:70%;top:auto;bottom:calc(100% - 14px);width:268px;transform:rotate(4deg)}.left .note{right:58%}.top.right{padding-right:90px}.right .note{right:auto;left:62%;transform:rotate(-4deg)}.s3 .right .note:before{right:auto;left:26px;transform:rotate(38deg) skew(12deg,12deg)}
.s3 .fx .note p{text-wrap:balance}.note:before{content:'';position:absolute;right:26px;bottom:-9px;width:24px;height:24px;background:#fff;transform:rotate(52deg) skew(12deg,12deg);border-radius:4px}
.s3 .fx .note p{color:#0a1930!important;font-size:1.1rem;line-height:1.42;margin:0 0 8px}.fx .note strong{color:#3f7a12;font-size:1.9rem;line-height:1;display:block}
.row{position:relative;margin:clamp(26px,3.6vh,44px) 0 0}.row svg{position:absolute;left:calc(-1*clamp(32px,3.4vw,52px));right:0;top:0;width:calc(100% + 2*clamp(32px,3.4vw,52px));height:124px}
.soaps{position:relative;list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(6,1fr);justify-items:center}.sp{text-align:center;width:118px}.sp:nth-child(even){--t:9deg}
.sp .ci{position:relative;display:block;overflow:hidden;width:100%;aspect-ratio:1;border-radius:50%;background:#fff;box-shadow:0 12px 26px rgba(10,25,48,.14)}
.s3 .sp img{position:absolute;left:50%;top:50%;height:66%;width:auto;max-width:none;transform:translate(-50%,-50%) rotate(var(--t,-8deg))}
.sp b{position:relative;display:inline-block;margin:-10px -30px 0;background:#0a1930;color:#fff;font-weight:600;font-size:1.02rem;line-height:1.2;border-radius:12px;padding:8px 14px 9px;white-space:nowrap}
.sp b:before{content:'';position:absolute;left:50%;top:-4px;width:12px;height:12px;background:#0a1930;transform:translateX(-50%) rotate(45deg);border-radius:2px}
.hw-series.fx{padding:clamp(28px,3vw,48px) 0 clamp(48px,6vw,80px)}.sh{display:flex;align-items:center;justify-content:space-between;gap:24px;margin-bottom:26px}.igs{display:flex;flex-wrap:wrap;gap:6px 28px}.s3 .fx .ig{color:#0a1930;font-weight:700;font-size:1.12rem;text-decoration:underline;text-decoration-color:#8fd14f;text-decoration-thickness:3px;text-underline-offset:6px;padding:10px 0}
.hw-series ul{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(4,1fr);gap:20px}
.pic2{position:relative;overflow:hidden;border-radius:24px;height:clamp(250px,40vh,330px)}.g .pic2{background:#8fd14f}.y .pic2{background:#fff3b0}.w .pic2{background:#fff}.v .pic2{background:#dfe4f0}
.big{position:absolute;left:20px;top:18px;z-index:2}.fx .big strong{display:block;font:400 clamp(3rem,4.6vw,4.4rem)/1 'Site Digits','Berkshire Swash',serif;color:#0a1930}.fx .big span{display:block;font-size:1.8rem;line-height:1;color:#0a1930;margin-top:2px}
.s3 .pic2 img{position:absolute;max-width:none;height:auto}.s3 .p1{width:112%;left:14%;top:50%;transform:rotate(-5deg);border:5px solid #fff;border-radius:12px;box-shadow:0 12px 26px rgba(10,25,48,.2)}.s3 .p2{width:112%;left:-6%;bottom:-6%}.s3 .p3{width:86%;right:-20%;bottom:-20%;mix-blend-mode:multiply}.s3 .p4{width:94%;right:-9%;bottom:0}
.fx .se small{display:block;font-size:1.6rem;line-height:1;margin:16px 0 6px;color:#0a1930}.s3 .fx .se h3{font-family:Quicksand,sans-serif!important;font-weight:700!important;font-size:1.12rem!important;line-height:1.35!important;letter-spacing:0!important;color:#0a1930;margin:0}
@media(max-width:900px){.s3 .t1{left:-3%;top:-9%;width:13%}.s3 .t2{left:67%;top:-9%;width:10%}.s3 .t3{left:91%;top:44%;width:12%}.s3 .t4{left:-4%;top:70%;width:11%}.s3 .t5,.s3 .t6{display:none}.scene{width:94%;aspect-ratio:.86;margin-top:52px}.c.nb,.c.sub,.c.who{display:none}.inb{left:0;top:33%;width:66%}.pho{left:59%;top:30%;width:31%}
.pr{padding:12px 11px 40px;border-radius:14px}.pr s{font-size:10.4cqw}.dm{left:-3%;top:1%;width:37%}.sb{left:32%;top:-3%;width:36%;--r:2deg!important}.mk{left:66%;top:2%;width:35%}
.fold{left:4%;right:4%}.shade{inset:auto 10% -2% 10%}.fold span{font-size:15cqw}.b{width:13cqw;height:13cqw}.b1{left:-5%;top:50%}.b2{left:92%;top:27%}.b3{left:-3%;top:88%}.b4{left:89%;top:87%}.b5{display:none}
.top{grid-template-columns:minmax(0,1fr)}.pan{padding:32px 20px}.pan{padding-top:104px}.top.left{flex-direction:column-reverse;gap:26px;padding:0;text-align:center}.top.right{flex-direction:column-reverse;gap:26px;padding:0;text-align:center}.s3 .fx .side h2{white-space:normal;text-wrap:balance}.top.beside,.top.under{flex-direction:column;gap:34px;padding:0;text-align:center}.shopline,.under .shopline{flex-direction:column;gap:18px}.shopline .s3-btn{width:100%}.who2,.under .who2{width:100%;display:flex;flex-direction:column-reverse;align-items:center;gap:26px}.s3 .face{width:200px}.side .who2{width:200px;display:block}.right .note{left:24%;right:auto;transform:rotate(-3deg)}.side .note{bottom:calc(100% - 10px);width:216px}.left .note{right:24%;bottom:calc(100% - 10px);width:216px;transform:rotate(3deg)}.s3 .fx .note p{font-size:1rem}.note:before{right:34px}
.pr small{white-space:normal}.row svg{display:none}.soaps{grid-template-columns:repeat(3,1fr);gap:18px 0}.sp{width:86px}.sp b{font-size:15px;padding:7px 10px 8px}
.sh{flex-direction:column;align-items:flex-start}.hw-series ul{grid-template-columns:1fr 1fr;gap:26px 14px}.pic2{height:230px}.big{left:14px;top:14px}.fx .big span{font-size:1.5rem}.s3 .p1{top:50%}}`;
const js = '';
const build = (v) => {
const html = base.replace(/<section class="hw-hero">[\s\S]*?<\/section>/, hero).replace(/<section class="s3-sec tight hw-story">[\s\S]*?<\/section>/, story.replace('LAYOUT', v).replace('RIBBON', v === 'right' ? 'M1220,22 C1110,0 1020,108 906,108 S640,12 440,12 S140,104 -20,52' : 'M-20,22 C90,0 150,108 264,108 S560,12 760,12 S1060,104 1220,52')).replace(/<section class="s3-sec tight" id="kits">[\s\S]*?<\/section>/, (m) => m + series).replace('</head>', `<style>${css}</style></head>`).replace('</body>', js + '</body>');
fs.writeFileSync(`${H}${v}.html`, html);
};
['right', 'left'].forEach(build);
const exe = ['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Google/Chrome/Application/chrome.exe'].find((x) => fs.existsSync(x));
const b = await puppeteer.launch({ executablePath: exe, headless: 'new' });
await Promise.all(['right', 'left'].flatMap((v) => [['desktop', 1440, 900], ['laptop', 1280, 720], ['phone', 375, 812]].map(async ([dev, width, height]) => {
  const name = `${v}-${dev}`;
  const p = await b.newPage(); await p.setViewport({ width, height, isMobile: width < 600 });
  await p.goto(pathToFileURL(`${H}${v}.html`).href, { waitUntil: 'load', timeout: 40000 });
  const r = await p.evaluate(async () => { document.querySelectorAll('img').forEach((i) => { i.loading = 'eager'; }); await document.fonts.ready; await Promise.all([...document.querySelectorAll('.fx img,#homework img,#kits img')].map((i) => i.decode().catch(() => 0)));
    const q = (s) => document.querySelector(s).getBoundingClientRect(); const s = q('.hw-story'), z = q('.hw-series');
    return { panel: Math.round(q('.pan').height), dipX: Math.round(q('.row svg').left + q('.row svg').width * (document.querySelector('.top.right') ? .755 : .225)), headLines: Math.round(q('.mid h2').height / parseFloat(getComputedStyle(document.querySelector('.mid h2')).lineHeight)), photoX: Math.round(q('.who2').left + q('.who2').width / 2), headTop: Math.round(q('.mid h2').top - q('.who2').top), noteAbovePanel: Math.round(q('.pan').top - q('.note').top), noteToHead: Math.round(q('.mid h2').top - q('.note').bottom), noteToFolder: Math.round(q('.note').top - q('.fold').bottom), noteRight: Math.round(q('.pan').right - q('.note').right), folderEnd: Math.round(q('.fold').bottom), heroEnd: Math.round(q('.hw-hero').bottom), gap: Math.round(q('.dm').top - q('.go').bottom), story: Math.round(s.height), series: Math.round(z.height), end: Math.round(z.bottom), h1: getComputedStyle(document.querySelector('.fx h1')).fontFamily.slice(0, 18), small: [...document.querySelectorAll('.fx *')].filter((e) => e.innerText && e.offsetWidth && parseFloat(getComputedStyle(e).fontSize) < 15).length, broken: [...document.querySelectorAll('.fx img')].filter((i) => !i.naturalWidth).length, sideways: document.documentElement.scrollWidth - innerWidth }; });
  console.log(name, JSON.stringify(r)); await p.screenshot({ path: `${H}${name}.jpg`, quality: 90, clip: { x: 0, y: 0, width, height: r.end }, captureBeyondViewport: true }); await p.close();
})));
await b.close();
