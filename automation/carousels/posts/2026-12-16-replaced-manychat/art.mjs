// "How I replaced ManyChat with Claude" (Mercedes's hooks, blue + white, left-aligned). v2 2026-12-16: she found the
// bright cobalt hard on the eyes and v1 "a tiny bit boring", so: painted skies and Hokusai's wave in soft blues
// (assets.py), messages flying as envelopes. Product pictures are real Chat Manager screens (capture.mjs, demo shop).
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
const S = (f) => fileUrl(path.join(HERE, 'shots', f.includes('.') ? f : f + '.png'));
const STOCK = (f) => fileUrl(path.join(path.dirname(cfg('media').photosDir), 'stock', f));
const NAVY = '#1b335a', MID = '#3f6da3', SKY = '#a9cdea', PALE = '#edf4fb';
const css = `*{margin:0;padding:0;box-sizing:border-box}
.s{position:relative;isolation:isolate;width:1080px;height:1440px;overflow:hidden;font-family:Jost,sans-serif;color:${NAVY};background:#fbfdff;text-align:left}
.ab{position:absolute}.ground{position:absolute;inset:0;width:1080px;height:1440px;z-index:-1}
h1{position:absolute;left:80px;font-weight:800;letter-spacing:-.025em;line-height:1.02;font-size:92px;white-space:nowrap}
p{position:absolute;left:80px;font-weight:500;font-size:46px;line-height:1.28}
.hand{font-family:'Covered By Your Grace',cursive;font-weight:400;line-height:.98;letter-spacing:0}
.bub{display:inline-block;padding:14px 52px 26px;border-radius:84px;line-height:1.05;box-shadow:0 18px 34px rgba(27,51,90,.2)}
.bub.l{background:#fff;color:${NAVY};border-bottom-left-radius:18px}.bub.r{background:${NAVY};color:#fff;border-bottom-right-radius:18px}
.say{display:inline-block;font-weight:600;font-size:42px;line-height:1.25;padding:24px 38px 28px;border-radius:44px;border-bottom-right-radius:12px;background:${NAVY};color:#fff}
.shot{position:absolute;display:block;box-shadow:0 26px 54px rgba(27,51,90,.26)}
.env{position:absolute;filter:drop-shadow(0 22px 22px rgba(27,51,90,.28))}
.env img{display:block;width:100%}.env b{position:absolute;right:-5%;top:-14%;width:22%;aspect-ratio:1;border-radius:50%;background:${NAVY};color:#fff;display:flex;align-items:center;justify-content:center;font-weight:700}
.tag{position:absolute;background:#fff;border-radius:18px;padding:12px 24px 16px;box-shadow:0 14px 26px rgba(27,51,90,.28);font-weight:600;font-size:34px;line-height:1.1;white-space:nowrap}.tag b{display:block;font-weight:800;font-size:76px;letter-spacing:-.03em;line-height:1}
.phone{position:absolute;background:#0b0d12;padding:16px;border-radius:72px;box-shadow:0 34px 64px rgba(27,51,90,.34)}
.phone>div{background:#fff;border-radius:57px;overflow:hidden;padding:26px 0 20px}.phone img{display:block;width:100%}`;
const ground = (f) => `<img class="ground" src="${S(f + '.jpg')}">`;
const shot = (f, x, y, w, r = 28, extra = '') => `<img class="shot" src="${S(f)}" style="left:${x}px;top:${y}px;width:${w}px;border-radius:${r}px;${extra}">`;
// an envelope = one message on its way; n puts the unread badge on it
const env = (x, y, w, rot, n = '', f = 'env-white') => `<div class="env" style="left:${x}px;top:${y}px;width:${w}px;rotate:${rot}deg"><img src="${S(f)}">${n ? `<b style="font-size:${w * 0.14}px">${n}</b>` : ''}</div>`;
const arrow = (x, y, w, h, d, head, c) => `<svg class="ab" style="left:${x}px;top:${y}px" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" fill="none" stroke="${c}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/><path d="${head}"/></svg>`;
const tag = (x, y, rot, n, c) => `<div class="tag" style="left:${x}px;top:${y}px;rotate:${rot}deg"><b>$${c}</b>${n} people</div>`;
const part = (y, a, b, pic) => `${pic}<div class="ab" style="left:420px;top:${y}px;width:590px"><div style="font-weight:800;font-size:68px;letter-spacing:-.025em;line-height:1;white-space:nowrap">${a}</div><div style="font-weight:500;font-size:39px;line-height:1.28;margin-top:14px">${b}</div></div>`;

const slides = [
  // 1 her hook: the two names as message bubbles, messages flying across the sky
  ['', `${ground('sky-a')}<h1 style="top:72px;font-size:156px">How I<br>replaced</h1>
    <h1 style="top:424px;font-size:156px"><span class="bub l">ManyChat</span></h1>
    <h1 style="top:662px;font-size:156px">with <span class="bub r" style="padding-left:46px;padding-right:46px">Claude</span></h1>
    ${env(826, 130, 150, 14)}${env(86, 960, 190, -12)}${env(330, 1180, 250, 8)}${env(590, 968, 400, -9, '1')}`],
  // 2 her second hook: $6 filled with the painted sky
  ['', `<h1 style="top:92px;font-size:90px;line-height:1.06">I built my own version<br>of ManyChat for</h1>
    <h1 style="top:308px;left:62px;font-size:500px;line-height:1;letter-spacing:-.05em;background:url('${S('wave-deep.jpg')}') 62% 78%/1900px auto;-webkit-background-clip:text;color:transparent;padding-right:40px">$6</h1>
    <h1 style="top:806px;font-size:120px">a month...</h1>
    <div class="ab hand" style="left:84px;top:996px;font-size:86px;rotate:-2deg;color:${MID}">oh and it works with<br>YouTube too...</div>
    ${arrow(560, 1084, 180, 100, 'M8 18 C 70 10, 130 26, 148 82', 'M118 62 L150 88 L170 52', MID)}
    <div class="ab" style="left:80px;top:1200px;width:920px;border-radius:32px;overflow:hidden;box-shadow:0 20px 44px rgba(27,51,90,.2)"><img src="${S('yt-row')}" style="display:block;width:100%"></div>`],
  // 3 the bill climbs the wave
  ['', `<div class="ab" style="inset:0;background:#e6f1fb;z-index:-2"></div>
    <img class="ab" src="${S('wave.jpg')}" style="left:-560px;top:300px;width:1810px;z-index:-1;-webkit-mask-image:linear-gradient(transparent,#000 120px)">
    <h1 style="top:84px">ManyChat costs more<br>as more people<br>message you.</h1>
    ${tag(60, 960, -5, '250', 17)}${tag(250, 790, 4, '2,500', 39)}${tag(450, 600, -4, '7,500', 99)}${tag(690, 420, 5, '25,000', 199)}
    <div class="ab" style="left:80px;top:1196px;width:920px;background:${NAVY};color:#fff;border-radius:36px;padding:26px 44px 32px"><div style="font-weight:800;font-size:72px;letter-spacing:-.025em;line-height:1.1">Mine stays at $6.</div></div>
    <div class="ab" style="left:80px;top:1362px;width:920px;font-size:28px;font-weight:600"><span style="background:#fff;border-radius:12px;padding:6px 16px">Monthly cost by people messaging you. ManyChat plans, Oct 2026.</span></div>`],
  // 4 who does what
  ['', `${ground('sky-c')}<h1 style="top:84px">What runs it<br>instead</h1>
    ${part(390, 'Claude builds it.', 'It sets everything up with you. After that, you only go back to Claude for changes.', `<div class="ab" style="left:80px;top:400px;width:290px"><span class="say" style="font-size:40px;padding:24px 30px 28px">Set up my Chat Manager.</span></div>`)}
    ${part(730, 'n8n runs it.', 'Free automation software on your own $6 a month server, on day and night.', `<img class="ab" src="${STOCK('objects/cut/clock.png')}" style="left:104px;top:690px;width:224px;filter:drop-shadow(0 18px 18px rgba(27,51,90,.25))">`)}
    ${part(1072, 'Instagram sends it.', 'Every DM goes through Instagram’s official API, so it’s allowed.', env(86, 1096, 270, -8, '1'))}`],
  // 5 the DM
  ['', `${ground('sky-b')}<h1 style="top:84px;font-size:88px">They comment a word.<br>It sends the DM.</h1>
    <div class="phone" style="left:80px;top:340px;width:610px"><div><img src="${S('dm')}"></div></div>
    ${env(752, 360, 250, 10)}${env(812, 560, 150, -12)}
    <div class="ab hand" style="left:736px;top:718px;font-size:70px">they say<br>READY</div>
    <div class="ab hand" style="left:736px;top:1120px;font-size:56px">and if they<br>forget, it<br>reminds them</div>`],
  // 6 the form comes out of an envelope
  ['', `<div class="ab" style="inset:0;background:#dbeaf7;z-index:-2"></div><h1 style="top:84px">Their email joins<br>your list.</h1>
    <p style="top:306px;width:900px">They type it in, the freebie opens right away, and you can write to them again.</p>
    <div class="ab" style="left:80px;top:500px;width:620px;height:560px;overflow:hidden;box-shadow:0 26px 54px rgba(27,51,90,.26);rotate:-2deg;border-radius:40px 40px 0 0">${shot('signup', 0, 0, 620, 40, 'box-shadow:none;clip-path:inset(0 0 360px 0)')}<div class="ab" style="left:0;top:480px;width:620px;height:80px;background:#fff"></div></div>
    ${env(44, 985, 696, -2, '', 'env-blue')}
    <div class="ab hand" style="left:770px;top:560px;font-size:62px;line-height:1.12;color:${MID}">works with<br>MailerLite,<br>Kit,<br>Mailchimp,<br>beehiiv and<br>Flodesk</div>`],
  // 7 YouTube
  ['', `${ground('sky-d')}<h1 style="top:84px">It answers YouTube<br>comments too.</h1>
    <p style="top:306px;width:900px">YouTube has no DMs, so the link goes in a public reply. ManyChat doesn’t do YouTube.</p>
    <div class="ab" style="left:80px;top:490px;width:920px;background:#fff;border-radius:36px;overflow:hidden;rotate:-1.5deg;box-shadow:0 26px 54px rgba(27,51,90,.26)"><img src="${S('yt')}" style="display:block;width:calc(100% + 12px);margin:-6px"></div>
    <div class="ab hand" style="left:84px;top:1010px;font-size:70px">one tick turns it on</div>
    ${arrow(622, 1036, 120, 90, 'M8 14 C 50 10, 82 26, 92 72', 'M64 54 L93 78 L112 44', NAVY)}
    <div class="ab" style="left:80px;top:1126px;width:920px;height:252px;background:#fff;border-radius:36px;overflow:hidden;box-shadow:0 26px 54px rgba(27,51,90,.26)"><img src="${S('where')}" style="display:block;width:100%"></div>`],
  // 8 messages drop into one inbox
  ['', `<div class="ab" style="inset:0;background:#dbeaf7;z-index:-2"></div><h1 style="top:84px">Every comment and<br>DM in one inbox.</h1>
    <p style="top:306px;width:900px">Instagram, YouTube and TikTok. TikTok doesn’t allow automatic replies, so you paste those in yourself.</p>
    ${env(90, 560, 210, -14)}${env(400, 530, 250, 7, '5')}${env(760, 556, 220, -8)}
    ${shot('inbox', 80, 690, 920, 36)}`],
  // 9 your own software: the dashboard takes the wave's colors
  ['', `<h1 style="top:84px;font-size:88px">Want it to look<br>different? Ask Claude.</h1>
    <p style="top:296px;width:900px">It’s your own copy of the software. Change the colors, add a chart, add a feature.</p>
    <div class="ab" style="left:84px;top:510px;width:400px;background:#fff;padding:20px 20px 64px;rotate:-5deg;box-shadow:0 22px 44px rgba(27,51,90,.26)"><div style="height:400px;background:url('${S('wave.jpg')}') 78% 30%/820px auto"></div></div>
    <div class="ab" style="left:80px;top:1040px;width:440px"><span class="say">Make my dashboard match this painting.</span></div>
    ${arrow(400, 1262, 150, 90, 'M8 50 C 40 82, 90 82, 128 48', 'M94 40 L130 46 L124 82', MID)}
    ${shot('look-sky', 572, 500, 428, 36)}`],
  // 10 CTA
  ['', `${ground('sky-a')}<h1 style="top:76px;font-size:160px">Comment</h1><h1 style="top:258px;font-size:190px"><span class="bub l">CHATTY</span></h1>
    <p style="top:576px;width:920px;font-size:54px;font-weight:600">I’ll send you my full guide to replacing ManyChat with Claude: what it does, what it costs and the setup traps.</p>
    ${env(560, 930, 420, -8, '1')}${env(330, 980, 180, 12)}${env(110, 890, 150, -10)}
    <div class="ab hand" style="left:84px;top:1220px;font-size:88px;rotate:-2deg">Build your own from it,<br>or copy the one I built.</div>`],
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
