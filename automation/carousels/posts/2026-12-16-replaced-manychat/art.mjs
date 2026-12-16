// "How I replaced ManyChat with Claude" (Mercedes's hooks, blue + white, left-aligned). The words she replaced sit in
// giant message bubbles; every product picture is a real Chat Manager screen from capture.mjs (demo shop).
// Renders slide-N.png into photos/scrapbook/<id>/. Usage (from automation/carousels):
//   node posts/2026-12-16-replaced-manychat/art.mjs [1,5]
import path from 'node:path';
import { mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { writeFileSync } from 'node:fs';
import { fileUrl, launch, cfg } from '../../lib/common.mjs';

const ID = '2026-12-16-replaced-manychat';
const HERE = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.join(cfg('media').photosDir, 'scrapbook', ID);
const S = (f) => fileUrl(path.join(HERE, 'shots', f + '.png'));
const BLUE = '#1457d9', SKY = '#4da3ff', PALE = '#dcebff', NAVY = '#0a1930';
const css = `*{margin:0;padding:0;box-sizing:border-box}
.s{position:relative;width:1080px;height:1440px;overflow:hidden;font-family:Jost,sans-serif;color:${NAVY};background:#fff;text-align:left}
.s.b{background:${BLUE};color:#fff}.s.p{background:${PALE}}
.ab{position:absolute}
h1{position:absolute;left:80px;font-weight:800;letter-spacing:-.025em;line-height:1.02;font-size:92px;white-space:nowrap}
p{position:absolute;left:80px;font-weight:500;font-size:46px;line-height:1.28}
.hand{font-family:'Covered By Your Grace',cursive;font-weight:400;line-height:.98;letter-spacing:0}
.bub{display:inline-block;padding:14px 56px 26px;border-radius:84px;line-height:1.05}
.bub.l{background:#fff;color:${NAVY};border-bottom-left-radius:18px}.bub.r{background:${SKY};color:${NAVY};border-bottom-right-radius:18px}
.shot{position:absolute;display:block;box-shadow:0 30px 60px rgba(6,20,60,.28)}
.phone{position:absolute;background:#0b0d12;padding:16px;border-radius:72px;box-shadow:0 34px 64px rgba(6,20,60,.32)}
.phone>div{background:#fff;border-radius:57px;overflow:hidden;padding:26px 0 20px}.phone img{display:block;width:100%}`;
const shot = (f, x, y, w, r = 28, extra = '') => `<img class="shot" src="${S(f)}" style="left:${x}px;top:${y}px;width:${w}px;border-radius:${r}px;${extra}">`;
const arrow = (x, y, w, h, d, head, c) => `<svg class="ab" style="left:${x}px;top:${y}px" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" fill="none" stroke="${c}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/><path d="${head}"/></svg>`;

const COST = [['250 people', 17], ['2,500 people', 39], ['7,500 people', 99], ['25,000 people', 199]];
const bars = COST.map(([n, c], i) => { const y = 520 + i * 196, w = (c / 199) * 740;
  return `<div class="ab" style="left:80px;top:${y}px;font-weight:600;font-size:38px">${n}</div>
  <div class="ab" style="left:80px;top:${y + 56}px;width:${w}px;height:56px;background:${SKY};border-radius:0 12px 12px 0"></div>
  <div class="ab" style="left:${80 + w + 20}px;top:${y + 52}px;font-weight:700;font-size:46px;line-height:64px">$${c}</div>
  <div class="ab" style="left:80px;top:${y + 120}px;width:${(6 / 199) * 740}px;height:28px;background:#fff;border-radius:0 8px 8px 0"></div>
  <div class="ab" style="left:118px;top:${y + 112}px;font-weight:700;font-size:38px;line-height:44px">$6</div>`; }).join('');
const part = (y, a, b) => `<div class="ab" style="left:80px;top:${y}px;width:920px"><div style="font-weight:800;font-size:92px;letter-spacing:-.025em;line-height:1;color:${BLUE}">${a}</div><div style="font-weight:500;font-size:44px;line-height:1.28;margin-top:18px">${b}</div></div>`;

const slides = [
  ['b', `<h1 style="top:64px;font-size:156px">How I<br>replaced</h1>
    <h1 style="top:416px;font-size:156px"><span class="bub l">ManyChat</span></h1>
    <h1 style="top:652px;font-size:156px">with <span class="bub r" style="padding-left:48px;padding-right:48px">Claude</span></h1>
    ${shot('flow', 80, 896, 920, 36)}`],
  ['', `<h1 style="top:92px;font-size:90px;line-height:1.06">I built my own version<br>of ManyChat for</h1>
    <h1 style="top:322px;left:66px;font-size:440px;color:${BLUE};line-height:.95;letter-spacing:-.05em">$6</h1>
    <h1 style="top:760px;font-size:128px;color:${BLUE}">a month...</h1>
    <div class="ab hand" style="left:84px;top:976px;font-size:86px;rotate:-2deg">oh and it works with<br>YouTube too...</div>
    ${arrow(560, 1064, 180, 110, 'M8 18 C 70 10, 130 30, 148 92', 'M118 72 L150 98 L170 62', BLUE)}
    <div class="ab" style="left:80px;top:1190px;width:920px;border-radius:32px;overflow:hidden;box-shadow:0 22px 50px rgba(6,20,60,.2);border:3px solid ${PALE}"><img src="${S('yt-row')}" style="display:block;width:100%"></div>`],
  ['b', `<h1 style="top:84px">ManyChat costs more<br>as more people<br>message you.</h1>
    <div class="ab" style="left:80px;top:440px;font-size:34px;font-weight:500;display:flex;align-items:center;gap:14px"><i style="width:34px;height:34px;background:${SKY};border-radius:6px"></i>ManyChat a month<i style="width:34px;height:34px;background:#fff;border-radius:6px;margin-left:34px"></i>Mine a month</div>
    ${bars}<div class="ab" style="left:80px;top:1336px;font-size:28px;font-weight:500">People messaging you each month. ManyChat monthly plans, Oct 2026.</div>`],
  ['', `<h1 style="top:84px">What runs it<br>instead</h1>
    ${part(400, 'Claude builds it.', 'It sets everything up with you. After that, you only go back to Claude for changes.')}
    ${part(730, 'n8n runs it.', 'Free automation software on your own $6 a month server, on day and night.')}
    ${part(1060, 'Instagram sends it.', 'Every DM goes through Instagram’s official API, so it’s allowed.')}`],
  ['p', `<h1 style="top:84px;font-size:88px">They comment a word.<br>It sends the DM.</h1>
    <div class="phone" style="left:80px;top:368px;width:600px"><div><img src="${S('dm')}"></div></div>
    <div class="ab hand" style="left:728px;top:738px;font-size:68px;color:${BLUE}">they say<br>READY</div>
    <div class="ab hand" style="left:728px;top:1130px;font-size:58px;color:${BLUE}">and if they<br>forget, it<br>reminds them</div>`],
  ['b', `<h1 style="top:84px">Their email joins<br>your list.</h1>
    <p style="top:330px;width:900px">They type it in, the freebie opens right away, and you can write to them again.</p>
    ${shot('signup', 80, 510, 640, 44)}<div class="ab hand" style="left:762px;top:640px;font-size:62px;line-height:1.12">works with<br>MailerLite,<br>Kit,<br>Mailchimp,<br>beehiiv and<br>Flodesk</div>`],
  ['p', `<h1 style="top:84px">It answers YouTube<br>comments too.</h1>
    <p style="top:330px;width:900px">YouTube has no DMs, so the link goes in a public reply. ManyChat doesn’t do YouTube.</p>
    <div class="ab" style="left:80px;top:500px;width:920px;background:#fff;border-radius:36px;overflow:hidden;box-shadow:0 26px 56px rgba(6,20,60,.2)"><img src="${S('yt')}" style="display:block;width:calc(100% + 12px);margin:-6px"></div>
    <div class="ab hand" style="left:84px;top:1010px;font-size:64px;color:${BLUE}">one tick turns it on</div>
    ${arrow(596, 1034, 120, 90, 'M8 14 C 50 10, 82 26, 92 72', 'M64 54 L93 78 L112 44', BLUE)}
    <div class="ab" style="left:80px;top:1120px;width:920px;height:252px;background:#fff;border-radius:36px;overflow:hidden;box-shadow:0 26px 56px rgba(6,20,60,.2)"><img src="${S('where')}" style="display:block;width:100%"></div>`],
  ['b', `<h1 style="top:84px">Every comment and<br>DM in one inbox.</h1>
    <p style="top:330px;width:900px">Instagram, YouTube and TikTok. TikTok doesn’t allow automatic replies, so you paste those in yourself.</p>
    ${shot('inbox', 80, 560, 920, 36)}`],
  ['', `<h1 style="top:84px;font-size:88px">Want it to look<br>different? Ask Claude.</h1>
    <p style="top:306px;width:900px">It’s your own copy of the software. Change the colors, add a chart, add a feature.</p>
    <div class="ab" style="left:80px;top:490px;font-weight:600;font-size:44px;line-height:1.2"><span class="bub r" style="background:${BLUE};color:#fff;border-radius:44px;border-bottom-right-radius:12px;padding:24px 40px 28px">Make my dashboard bright blue.</span></div>
    ${shot('look-light', 80, 670, 440, 36)}${shot('look-sky', 560, 670, 440, 36)}`],
  ['b', `<h1 style="top:84px;font-size:168px">Comment</h1><h1 style="top:270px;font-size:196px"><span class="bub l">CHATTY</span></h1>
    <p style="top:590px;width:900px;font-size:56px;font-weight:600">I’ll send you my full guide to replacing ManyChat with Claude:</p>
    <p style="top:790px;width:900px;font-size:56px;line-height:1.5">what it does<br>what it costs<br>the setup traps</p>
    <div class="ab hand" style="left:84px;top:1130px;font-size:88px;rotate:-2deg">Build your own from it,<br>or copy the one I built.</div>`],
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
console.log('overflow:', await p.evaluate(() => [...document.querySelectorAll('.s')].flatMap((s, i) => { const r = s.getBoundingClientRect(); return [...s.querySelectorAll('h1,p,.hand,.bub')].filter((e) => e.getBoundingClientRect().right > r.right - 50).map((e) => `${i + 1}: ${e.textContent.slice(0, 30)}`); })));
await b.close();
