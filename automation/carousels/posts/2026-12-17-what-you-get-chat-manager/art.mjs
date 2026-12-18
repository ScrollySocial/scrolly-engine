// "What you actually get with my ManyChat alternative" (Chat Manager, buyer's view: what's in the download and what it costs after).
// Look, fresh for this post: warm off-white paper, powder-blue and denim file folders (one folder per thing you get),
// navy type, real demo-shop screens from capture.mjs. No skies/envelopes (12-16 ManyChat post), no soap bars (12-17).
// Renders slide-N.png into photos/scrapbook/<id>/. Usage (from automation/carousels):
//   node posts/2026-12-17-what-you-get-chat-manager/art.mjs [1,5]
import path from 'node:path';
import { mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { fileUrl, launch, cfg } from '../../lib/common.mjs';

const ID = '2026-12-17-what-you-get-chat-manager';
const HERE = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.join(cfg('media').photosDir, 'scrapbook', ID);
const S = (f) => fileUrl(path.join(HERE, 'shots', f));
const NAVY = '#1b335a', DENIM = '#5b86b8', POWDER = '#b9d4ee', PALE = '#e3eef9', PAPER = '#f7f3ec';
const css = `*{margin:0;padding:0;box-sizing:border-box}
.s{position:relative;isolation:isolate;width:1080px;height:1440px;overflow:hidden;font-family:Jost,sans-serif;color:${NAVY};background:${PAPER};text-align:left}
.s.n{background:${NAVY};color:#fff}
.ab{position:absolute}
h1{position:absolute;left:80px;font-weight:800;letter-spacing:-.025em;line-height:1.02;font-size:92px}
p{position:absolute;left:80px;font-weight:500;font-size:46px;line-height:1.28}
.hand{font-family:'Covered By Your Grace',cursive;font-weight:400;line-height:1;letter-spacing:0}
.fold{position:absolute}
.fold .tab{display:inline-block;height:78px;padding:16px 44px 0;border-radius:26px 26px 0 0;font-weight:700;font-size:40px;line-height:1.1;white-space:nowrap}
.fold .body{border-radius:0 30px 30px 30px;padding:40px;box-shadow:0 22px 44px rgba(27,51,90,.16)}
.shot{display:block;width:100%;border-radius:22px;box-shadow:0 10px 24px rgba(27,51,90,.14)}
.pill{display:inline-block;background:#fff;border-radius:999px;padding:14px 30px;font-weight:600;font-size:38px;margin:0 14px 18px 0}
.b{display:inline-block;font-weight:600;font-size:42px;line-height:1.25;padding:26px 38px 30px;border-radius:44px;max-width:780px}
.me{background:${NAVY};color:#fff;border-bottom-right-radius:12px}
.cl{background:#fff;border-bottom-left-radius:12px}`;
// a file folder: tab label on top, coloured body holding the content
const fold = (x, y, w, label, inner, bg = POWDER, ink = NAVY, h = '') => `<div class="fold" style="left:${x}px;top:${y}px;width:${w}px"><span class="tab" style="background:${bg};color:${ink}">${label}</span><div class="body" style="background:${bg};color:${ink};${h ? `height:${h}px` : ''}">${inner}</div></div>`;
// cover stack: folder tabs fanned behind each other
const stack = (x, y, labels) => labels.map(([l, bg, ink], i) => `<div class="fold" style="left:${x + i * 40}px;top:${y + i * 112}px;width:${920 - i * 40}px"><span class="tab" style="background:${bg};color:${ink};margin-left:${i * 120}px">${l}</span><div class="body" style="background:${bg};height:${520 - i * 112}px;box-shadow:0 -6px 20px rgba(27,51,90,.12)"></div></div>`).join('');

const slides = [
  // 1 cover
  ['', `<h1 style="top:84px;font-size:112px;line-height:1">What you<br>actually get<br>with my ManyChat<br>alternative</h1>
    ${stack(80, 720, [['the software', PALE, NAVY], ['the setup', POWDER, NAVY], ['the guide', DENIM, '#fff'], ['the updates', NAVY, '#fff']])}
    <div class="ab hand" style="left:620px;top:600px;font-size:72px;color:${DENIM};rotate:-4deg">all in one download</div>`],
  // 2 second hook: the price
  ['', `<div class="ab" style="right:80px;top:96px;text-align:right">
      <div style="font-weight:800;font-size:330px;letter-spacing:-.05em;line-height:1">$49</div>
      <div style="font-weight:800;font-size:76px;letter-spacing:-.025em;line-height:1.05">one time. Here’s<br>everything inside.</div></div>
    ${fold(80, 820, 920, 'Chat Manager 1.2.0', `<div style="font-weight:600;font-size:46px;line-height:1.3">And what it costs you after you buy it.</div>`, NAVY, '#fff')}
    <div class="ab hand" style="left:84px;top:1250px;font-size:60px;color:${DENIM};rotate:-2deg">$75 from January 1</div>`],
  // 3 the software
  ['', `<h1 style="top:84px;font-size:86px">Comment a word,<br>get the DM.</h1>
    <p style="top:300px;width:920px">The same software I run my account on. Instagram DMs, plus public replies on YouTube.</p>
    ${fold(60, 560, 960, 'the software', `<img class="shot" src="${S('templates.png')}">`, PALE)}
    <div class="ab hand" style="left:430px;top:548px;font-size:58px;color:${DENIM};rotate:-3deg">6 ready-made starts</div>`],
  // 4 email list
  ['', `<h1 style="top:84px;font-size:86px">Every keyword can<br>ask for an email.</h1>
    ${fold(80, 330, 920, 'your email list', `<div style="font-weight:600;font-size:40px;margin-bottom:26px">It goes straight into your email tool:</div>
      ${['MailerLite', 'Kit', 'Mailchimp', 'beehiiv', 'Flodesk', 'Klaviyo', 'ActiveCampaign', 'Brevo', 'GetResponse', 'systeme.io'].map((t) => `<span class="pill">${t}</span>`).join('')}`, POWDER)}
    <p style="top:1000px;width:920px;font-size:42px">No email tool yet? Your list stays on your own server.</p>
    <div class="ab" style="left:80px;top:1130px;width:920px"><img class="shot" src="${S('emails.png')}"></div>`],
  // 5 one inbox
  ['', `<h1 style="top:84px;font-size:86px">One inbox for<br>every comment.</h1>
    <p style="top:300px;width:920px">Instagram comments and DMs, YouTube and TikTok comments. You answer them from here.</p>
    ${fold(60, 560, 960, 'one inbox', `<div style="height:740px;overflow:hidden;border-radius:22px"><img class="shot" src="${S('inbox.png')}" style="box-shadow:none"></div>`, PALE)}`],
  // 6 setup by Claude
  ['', `<h1 style="top:84px;font-size:86px">Claude sets it up<br>with you.</h1>
    ${fold(80, 340, 920, 'the setup', `<div style="display:flex;flex-direction:column;gap:30px">
      <div style="align-self:flex-end" class="b me">set up my Chat Manager</div>
      <div style="align-self:flex-start" class="b cl">I’ll make your server, install everything and connect your Instagram, one step at a time.</div></div>`, POWDER)}
    <p style="top:1000px;width:920px">Your part: sign in, paste a few keys, click approve. Plan on about an hour.</p>
    <div class="ab hand" style="left:84px;top:1250px;font-size:58px;color:${DENIM};rotate:-2deg">no code to write</div>`],
  // 7 the guide
  ['', `<h1 style="top:84px;font-size:86px">Rather click through<br>it yourself?</h1>
    <p style="top:300px;width:920px">The guide has 10 steps, 35 of my screenshots, and every trap in a warning box like this one:</p>
    ${fold(80, 620, 920, 'the guide', `<div style="background:#fff;border-left:14px solid ${NAVY};border-radius:18px;padding:36px 40px;color:${NAVY};font-size:42px;line-height:1.32;font-weight:500"><b style="font-weight:800">Meta pre-selects “60 days (Recommended)”.</b> Pick <b style="font-weight:800">Never</b>. A 60-day token quietly stops your bot two months from now.</div>`, DENIM, '#fff')}
    <div class="ab hand" style="left:84px;top:1200px;font-size:58px;color:${DENIM};rotate:-2deg">each one at the step where it happens</div>`],
  // 8 updates
  ['', `<h1 style="top:84px;font-size:86px">New versions<br>are included.</h1>
    <p style="top:300px;width:920px">They show up in My Account. Say “update my Chat Manager” and Claude keeps your settings and your list.</p>
    ${fold(80, 640, 920, 'the updates', `<div style="font-weight:800;font-size:64px;margin-bottom:18px">1.2.0, this week:</div>
      <div style="font-weight:500;font-size:44px;line-height:1.3">Klaviyo, ActiveCampaign, Brevo, GetResponse and systeme.io now connect directly.</div>`, NAVY, '#fff')}`],
  // 9 clients
  ['', `<h1 style="top:84px;font-size:86px">Use it for your<br>clients too.</h1>
    <p style="top:300px;width:920px">Set it up for your own accounts and for every client you manage. One copy per Instagram account.</p>
    ${stack(80, 640, [['your shop', PALE, NAVY], ['client 1', POWDER, NAVY], ['client 2', DENIM, '#fff'], ['client 3', NAVY, '#fff']])}`],
  // 10 what it costs after + what it can't do
  ['n', `<h1 style="top:84px;font-size:86px">What you pay after:</h1>
    <p style="top:220px;width:920px">$6 a month for your own server, however many people message you. And a paid Claude plan for setup and changes.</p>
    <h1 style="top:620px;font-size:86px">What it can’t do:</h1>
    <p style="top:756px;width:920px">DMs on TikTok or WhatsApp. TikTok comments land in your inbox, but you paste those replies in yourself.</p>
    <div class="ab hand" style="left:84px;top:1180px;font-size:60px;color:${POWDER};rotate:-2deg">need those? stay on ManyChat</div>`],
  // 11 CTA
  ['', `<h1 style="top:84px;font-size:150px">Comment</h1>
    <div class="ab" style="left:80px;top:262px;background:${NAVY};color:#fff;border-radius:40px;border-bottom-left-radius:14px;padding:6px 44px 20px;font-weight:800;font-size:150px;letter-spacing:-.03em;line-height:1.05">CHATTY</div>
    <p style="top:520px;width:920px;font-size:52px;font-weight:600">I’ll send you my full guide to replacing ManyChat: what it does, what it costs and the setup traps.</p>
    ${stack(80, 860, [['the software', PALE, NAVY], ['the setup', POWDER, NAVY], ['the guide', DENIM, '#fff']])}`],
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
console.log('overflow:', await p.evaluate(() => [...document.querySelectorAll('.s')].flatMap((s, i) => { const r = s.getBoundingClientRect(); return [...s.querySelectorAll('h1,p,.hand,.fold,.ab')].filter((e) => e.getBoundingClientRect().right > r.right - 30 || e.getBoundingClientRect().bottom > r.bottom - 20).map((e) => `${i + 1}: ${e.textContent.trim().slice(0, 30)}`); })));
console.log(OUT);
await b.close();
