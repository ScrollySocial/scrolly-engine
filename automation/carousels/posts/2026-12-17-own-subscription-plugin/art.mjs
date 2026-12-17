// "Why I built my own subscription plugin" (Sudsy Day Subscribe & Save, built with Claude in the Provincial Goods project).
// Look: soft powder blue + navy, hard edges, her real bar photos (website/photo-review) as the one visual idea
// ("bars on repeat": a month calendar the bars land on), and the real Subscribe box from the live bar page (capture2.mjs).
// Renders slide-N.png into photos/scrapbook/<id>/. Usage (from automation/carousels):
//   node posts/2026-12-17-own-subscription-plugin/art.mjs [1,5]
import path from 'node:path';
import { mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { fileUrl, launch, cfg } from '../../lib/common.mjs';

const ID = '2026-12-17-own-subscription-plugin';
const HERE = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.join(cfg('media').photosDir, 'scrapbook', ID);
const S = (f) => fileUrl(path.join(HERE, 'shots', f));
const NAVY = '#1b335a', MID = '#3f6da3', SKY = '#a9cdea', PALE = '#dbeaf7';
const css = `*{margin:0;padding:0;box-sizing:border-box}
.s{position:relative;isolation:isolate;width:1080px;height:1440px;overflow:hidden;font-family:Jost,sans-serif;color:${NAVY};background:${PALE};text-align:left}
.s.w{background:#f7fbff}.s.n{background:${NAVY};color:#fff}
.ab{position:absolute}
h1{position:absolute;left:80px;font-weight:800;letter-spacing:-.025em;line-height:1.02;font-size:92px;white-space:nowrap}
p{position:absolute;left:80px;font-weight:500;font-size:46px;line-height:1.28}
.hand{font-family:'Covered By Your Grace',cursive;font-weight:400;line-height:1;letter-spacing:0}
.card{position:absolute;background:#fff;border-radius:36px;box-shadow:0 26px 54px rgba(27,51,90,.22)}
.bar{display:block;mix-blend-mode:multiply;object-fit:contain}
.cal{position:absolute;display:grid;grid-template-columns:repeat(3,1fr);gap:22px}
.m{background:#fff;border-radius:28px;box-shadow:0 18px 36px rgba(27,51,90,.2);padding:18px 18px 14px;display:flex;flex-direction:column;align-items:center}
.m b{align-self:flex-start;font-weight:800;font-size:34px;letter-spacing:.06em;color:${MID}}
.row{display:flex;align-items:center;gap:26px;font-weight:600;font-size:44px;line-height:1.2;padding:20px 0;border-bottom:3px solid ${PALE}}
.row:last-child{border-bottom:0}
.x{flex:none;width:62px;height:62px;border-radius:50%;background:${PALE};color:${NAVY};display:flex;align-items:center;justify-content:center;font-weight:800;font-size:40px}
.ok{background:${NAVY};color:#fff}
.btn{display:block;border-radius:24px;padding:32px 40px;font-weight:700;font-size:54px;line-height:1;border:4px solid ${NAVY};margin-bottom:24px;background:#fff}
.btn.f{background:${NAVY};color:#fff}.btn.g{border-color:#b9c6d8;color:#6b7a92;font-weight:600}
.say{display:inline-block;font-weight:600;font-size:42px;line-height:1.25;padding:24px 38px 28px;border-radius:44px;border-bottom-right-radius:12px;background:${NAVY};color:#fff}`;
const bar = (f, x, y, h, rot = 0) => `<img class="ab bar" src="${S('bar-' + f + '.jpg')}" style="left:${x}px;top:${y}px;height:${h}px;rotate:${rot}deg">`;
const arrow = (x, y, w, h, d, head, c) => `<svg class="ab" style="left:${x}px;top:${y}px" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" fill="none" stroke="${c}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/><path d="${head}"/></svg>`;
// a calendar of months, each with the bar that ships that month ('' = a month with nothing shipping)
const cal = (x, y, w, months, h = 250) => `<div class="cal" style="left:${x}px;top:${y}px;width:${w}px">${months.map(([m, f]) => `<div class="m" style="height:${h}px"><b>${m}</b>${f ? `<img class="bar" src="${S('bar-' + f + '.jpg')}" style="height:${h - 76}px;max-width:100%">` : ''}</div>`).join('')}</div>`;
const rows = (items, mark = '✕', cls = '') => items.map((t) => `<div class="row"><span class="x ${cls}">${mark}</span><span>${t}</span></div>`).join('');

const slides = [
  // 1 cover: bars on repeat, a month calendar
  ['', `<h1 style="top:84px;font-size:128px;line-height:.98">Why I built<br>my own<br>subscription<br>plugin</h1>
    <div class="ab hand" style="left:500px;top:500px;font-size:80px;rotate:-4deg;color:${MID}">for my soap shop</div>
    ${cal(80, 690, 920, [['JAN', 'crimson-cinnamon'], ['FEB', 'amber-glow'], ['MAR', 'indigo-tide'], ['APR', 'spiced-forest'], ['MAY', 'sunshine-splash'], ['JUN', 'unscented']], 300)}`],
  // 2 second hook: the price
  ['w', `<div class="ab" style="right:80px;top:96px;text-align:right">
      <div style="font-weight:800;font-size:76px;letter-spacing:-.025em;line-height:1.05">The official plugin costs</div>
      <div style="font-weight:800;font-size:330px;letter-spacing:-.05em;line-height:1;color:${NAVY}">$279</div>
      <div style="font-weight:800;font-size:76px;letter-spacing:-.025em;line-height:1.05">a year.</div>
      <div style="font-weight:500;font-size:34px;margin-top:14px;color:#4a5a75">WooCommerce Subscriptions, 1-year plan</div></div>
    ${bar('crimson-cinnamon', 70, 760, 300, -6)}${bar('amber-glow', 400, 780, 290, 3)}${bar('indigo-tide', 720, 760, 300, 7)}
    <p style="top:1130px;width:920px;font-weight:700;font-size:58px;line-height:1.15">So I used a free one and had Claude build the&nbsp;rest.</p>`],
  // 3 what the free one didn't do
  ['', `<h1 style="top:84px;font-size:84px">The free plugin runs<br>the payments. It didn’t:</h1>
    <div class="card" style="left:80px;top:360px;width:920px;padding:20px 48px">${rows(['Let customers pick every 1, 2 or 3 months', 'Mix any scents in one subscription', 'Put subscription and one-time bars in one bag', 'Let them skip an order or change the date', 'Add my shipping rules to every renewal'])}</div>
    <div class="ab hand" style="left:84px;top:1250px;font-size:64px;color:${MID}">Claude built all five on top of it.</div>`],
  // 4 the real Subscribe box
  ['w', `<h1 style="top:84px;font-size:96px">One tick on<br>any bar page.</h1>
    <p style="top:330px;width:900px">They pick every month, 2 months or 3, and save $1 a bar.</p>
    <div class="card" style="left:56px;top:560px;width:968px;padding:30px 24px;rotate:-1.5deg"><img src="${S('sub-only.png')}" style="display:block;width:100%"></div>
    <div class="ab hand" style="left:600px;top:1010px;font-size:64px;color:${MID};rotate:-3deg">my real<br>bar page</div>
    ${arrow(470, 990, 120, 100, 'M110 70 C 80 78, 40 60, 22 18', 'M10 52 L20 14 L56 24', MID)}
    ${bar('amber-glow', 120, 1080, 300, 5)}${bar('sunshine-splash', 330, 1110, 280, -4)}`],
  // 5 any mix of scents
  ['', `<h1 style="top:84px;font-size:96px">Any mix of scents.<br>One subscription.</h1>
    <div class="ab" style="left:80px;top:420px;display:flex;gap:30px;align-items:flex-end">
      ${[['crimson-cinnamon', 2], ['indigo-tide', 1], ['amber-glow', 1]].map(([f, n]) => `<div class="card" style="position:relative;width:286px;height:420px;padding:26px;display:flex;flex-direction:column;align-items:center;justify-content:space-between"><img class="bar" src="${S('bar-' + f + '.jpg')}" style="height:300px;max-width:100%"><span style="font-weight:800;font-size:56px">× ${n}</span></div>`).join('')}</div>
    <p style="top:950px;width:920px">Every bar is $1 off, and 3 or more get my bundle price too. That price stays locked in on every renewal.</p>`],
  // 6 one checkout
  ['w', `<h1 style="top:84px;font-size:96px">One checkout<br>for everything.</h1>
    <div class="card" style="left:80px;top:390px;width:920px;padding:24px 48px">${rows(['Subscription bars', 'One-time bars and a soap bag', 'No account needed first. Checkout makes one for them.'], '✓', 'ok')}</div>
    <div class="ab hand" style="left:84px;top:960px;font-size:70px;color:${MID};rotate:-2deg">so they can<br>manage it later</div>
    ${bar('spiced-forest', 620, 920, 420, 6)}`],
  // 7 My Account buttons
  ['', `<h1 style="top:84px;font-size:90px">They change it<br>themselves.</h1>
    <p style="top:330px;width:900px">In My Account, next to Cancel:</p>
    <div class="card" style="left:80px;top:470px;width:920px;padding:48px 48px 24px">
      <span class="btn f">Skip next order</span><span class="btn">Change date</span><span class="btn">Change your bars</span><span class="btn g">Cancel</span></div>
    <div class="ab hand" style="left:84px;top:1250px;font-size:70px;color:${MID};rotate:-2deg">no email to me needed</div>`],
  // 8 the 2-day lock, on a calendar
  ['w', `<h1 style="top:84px;font-size:90px">Changes lock 2 days<br>before the next order.</h1>
    <p style="top:330px;width:900px">So the order I’m packing doesn’t change under me.</p>
    <div class="card" style="left:80px;top:530px;width:920px;padding:40px">
      <div style="display:grid;grid-template-columns:repeat(7,1fr);gap:14px">${Array.from({ length: 14 }, (_, i) => { const lock = i === 10 || i === 11, ship = i === 12; return `<div style="height:110px;border-radius:18px;background:${ship ? NAVY : lock ? SKY : PALE};color:${ship ? '#fff' : NAVY};display:flex;align-items:center;justify-content:center;font-weight:700;font-size:30px">${ship ? 'ships' : lock ? 'locked' : ''}</div>`; }).join('')}</div></div>
    <p style="top:1000px;width:920px">I only get an email if they change it while an order is paid and waiting to ship.</p>`],
  // 9 shipping on renewals
  ['', `<h1 style="top:84px;font-size:90px">Every renewal follows<br>my shipping rules.</h1>
    <div class="ab" style="left:80px;top:390px;font-weight:800;font-size:300px;letter-spacing:-.05em;line-height:1">$50</div>
    <p style="top:720px;width:920px;font-weight:700;font-size:56px">and over ships free.</p>
    <p style="top:810px;width:920px">Under that, it adds $7.95. Alaska, Hawaii and U.S. territories get their own rate.</p>
    ${bar('deep-clean', 690, 330, 320, 8)}`],
  // 10 the test
  ['w', `<h1 style="top:84px;font-size:96px">Then I tested it.</h1>
    <p style="top:240px;width:920px">Claude placed a test order on a Stripe test card, then made the renewal happen early.</p>
    <div class="card" style="left:80px;top:530px;width:920px;padding:24px 48px">${rows(['The renewal charged the saved card by itself', 'It kept the scents', 'It added shipping and tax'], '✓', 'ok')}</div>
    <div class="ab hand" style="left:84px;top:1150px;font-size:64px;color:${MID};rotate:-2deg">then we refunded both</div>`],
  // 11 the honest catch
  ['n', `<h1 style="top:84px;font-size:96px">The catch:</h1>
    <p style="top:240px;width:900px;font-size:54px;font-weight:600;line-height:1.24">Custom code is yours to look after.</p>
    <p style="top:420px;width:900px">When the free plugin updates, run a test renewal again before you trust it.</p>
    <p style="top:640px;width:900px">If you sell one product on one schedule, the free plugin alone may be enough.</p>
    <div class="ab" style="left:600px;top:880px;width:380px;height:460px;background:#fff;border-radius:28px;rotate:-4deg;display:flex;align-items:center;justify-content:center"><img class="bar" src="${S('bar-unscented.jpg')}" style="width:340px"></div>`],
  // 12 CTA
  ['', `<h1 style="top:84px;font-size:150px">Comment</h1>
    <div class="ab" style="left:80px;top:262px;background:${NAVY};color:#fff;border-radius:40px;border-bottom-left-radius:14px;padding:6px 44px 20px;font-weight:800;font-size:150px;letter-spacing:-.03em;line-height:1.05">SUBSCRIBE</div>
    <p style="top:520px;width:920px;font-size:52px;font-weight:600">I’ll send you the prompt I’d give Claude to build subscriptions like&nbsp;mine.</p>
    ${cal(80, 820, 920, [['JUL', 'amethyst-bloom'], ['AUG', 'crimson-cinnamon'], ['SEP', 'indigo-tide']], 330)}
    <div class="ab hand" style="left:84px;top:1200px;font-size:64px;color:${MID}">bars on repeat</div>`],
];
const html = `<!doctype html><meta charset="utf8"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Jost:wght@400;500;600;700;800&family=Covered+By+Your+Grace&display=block"><style>${css}</style>${slides.map(([c, h]) => `<div class="s ${c}">${h}</div>`).join('')}`;
const tmp = path.join(HERE, '.render.html');
writeFileSync(tmp, html); mkdirSync(OUT, { recursive: true });
const only = process.argv[2]?.split(',').map(Number);
const b = await launch(); const p = await b.newPage();
await p.setViewport({ width: 1080, height: 1440 });
await p.goto(fileUrl(tmp), { waitUntil: 'networkidle0' }); await p.evaluate(() => document.fonts.ready);
const els = await p.$$('.s');
for (let i = 0; i < els.length; i++) if (!only || only.includes(i + 1)) await els[i].screenshot({ path: path.join(OUT, `slide-${i + 1}.png`) });
console.log('overflow:', await p.evaluate(() => [...document.querySelectorAll('.s')].flatMap((s, i) => { const r = s.getBoundingClientRect(); return [...s.querySelectorAll('h1,p,.hand,.card,.ab')].filter((e) => e.getBoundingClientRect().right > r.right - 40 || e.getBoundingClientRect().bottom > r.bottom - 30).map((e) => `${i + 1}: ${e.textContent.trim().slice(0, 30)}`); })));
console.log(OUT);
await b.close();
