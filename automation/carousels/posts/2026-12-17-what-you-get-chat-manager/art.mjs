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
const OUT = process.env.OUT || path.join(cfg('media').photosDir, 'scrapbook', ID);
const S = (f) => fileUrl(path.join(HERE, 'shots', f));
const LIVELY = !!process.env.LIVELY;
const NAVY = '#1b335a', PAPER = '#f7f3ec';
const DENIM = LIVELY ? '#3f93f2' : '#5b86b8', POWDER = LIVELY ? '#a6cffc' : '#b9d4ee', PALE = LIVELY ? '#d9ebff' : '#e3eef9';
// THEME (env): a = sticker headline on soft dots/stripes (the Dec 9 collage look), b = rounded Fredoka on cream dots, c = sticker on soft stripes
const THEME = process.env.THEME || 'a';
const GROUND = {
  dots: `background-color:#d9e8f6;background-image:radial-gradient(#f4f9fe 13px,transparent 14px);background-size:96px 96px`,
  stripes: `background:repeating-linear-gradient(90deg,#dbe9f7 0 64px,#eef5fc 64px 128px)`,
  cream: `background-color:${PAPER};background-image:radial-gradient(#d3e3f4 11px,transparent 12px);background-size:92px 92px`,
};
const CHECK = encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='288' height='288'><path d='M30 50 l10 10 l20 -22' fill='none' stroke='${LIVELY ? '#b6d8fc' : '#c6dcf1'}' stroke-width='5' stroke-linecap='round' stroke-linejoin='round'/></svg>`).replace(/'/g, '%27');
GROUND.grid = `background-color:${PAPER};background-image:linear-gradient(#d7e5f3 3px,transparent 3px),linear-gradient(90deg,#d7e5f3 3px,transparent 3px);background-size:96px 96px`;
GROUND.checks = `background-color:${LIVELY ? '#f1f7ff' : PAPER};background-image:url(data:image/svg+xml,${CHECK}),linear-gradient(${LIVELY ? '#deecfd' : '#e3edf7'} 2px,transparent 2px),linear-gradient(90deg,${LIVELY ? '#deecfd' : '#e3edf7'} 2px,transparent 3px);background-size:288px 288px,96px 96px,96px 96px`;
const groundFor = (i) => process.env.BG ? GROUND[process.env.BG] : THEME === 'b' ? GROUND.cream : THEME === 'c' ? GROUND.stripes : (i % 2 ? GROUND.stripes : GROUND.dots);
const H1 = THEME === 'b' ? `font-family:Fredoka,sans-serif;font-weight:700;letter-spacing:-.01em`
  : `font-weight:900;letter-spacing:.01em;word-spacing:.08em;-webkit-text-stroke:22px #fff;paint-order:stroke fill;text-shadow:0 8px 0 rgba(27,51,90,.16)`;
const DISP = THEME === 'b' ? 'font-family:Fredoka,sans-serif;font-weight:700;letter-spacing:.005em' : 'font-weight:800;letter-spacing:-.05em';
const css = `*{margin:0;padding:0;box-sizing:border-box}
.s{position:relative;isolation:isolate;width:1080px;height:1440px;overflow:hidden;font-family:Jost,sans-serif;color:${NAVY};background:${PAPER};text-align:left}
.s.n{background:${NAVY};color:#fff}
${process.env.OVERLAY ? 'html,body,.s{background:transparent!important}' : ''}
.ab{position:absolute}
h1{position:absolute;left:80px;line-height:1.04;font-size:92px;${H1}}
.s.n h1{-webkit-text-stroke:0;text-shadow:none}
p{position:absolute;left:80px;font-weight:500;font-size:46px;line-height:1.28}
.hand{font-family:'Covered By Your Grace',cursive;font-weight:400;line-height:1;letter-spacing:0}
${THEME === 'b' ? `.hand{font-family:Jost,sans-serif;font-weight:700;line-height:1.15;rotate:0deg!important;font-size:44px!important}` : ''}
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

const tick = (items, mark = '✓') => items.map(([t, sub]) => `<div style="display:flex;gap:26px;align-items:flex-start;padding:28px 0;border-bottom:3px solid rgba(27,51,90,.12)"><span style="flex:none;width:58px;height:58px;border-radius:50%;background:${NAVY};color:#fff;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:36px">${mark}</span><span style="font-weight:700;font-size:50px;line-height:1.2">${t}${sub ? `<br><span style="font-weight:500;font-size:40px;opacity:.8">${sub}</span>` : ''}</span></div>`).join('');
const clock = (x, y, d, deg) => { const r = d / 2, c = r, R = r - 40, rad = (g) => (g - 90) * Math.PI / 180;
  const pt = (g, k) => `${(c + k * Math.cos(rad(g))).toFixed(1)} ${(c + k * Math.sin(rad(g))).toFixed(1)}`;
  const wedge = deg > 0 ? `<path d="M${c} ${c} L${pt(0, R)} A${R} ${R} 0 ${deg > 180 ? 1 : 0} 1 ${pt(deg, R)} Z" fill="${POWDER}"/>` : '';
  const ticks = Array.from({ length: 12 }, (_, i) => `<line x1="${pt(i * 30, R - 4).split(' ')[0]}" y1="${pt(i * 30, R - 4).split(' ')[1]}" x2="${pt(i * 30, R - (i % 3 ? 34 : 60)).split(' ')[0]}" y2="${pt(i * 30, R - (i % 3 ? 34 : 60)).split(' ')[1]}" stroke="${NAVY}" stroke-width="${i % 3 ? 10 : 16}" stroke-linecap="round"/>`).join('');
  const hand = (g, k, w) => `<line x1="${c}" y1="${c}" x2="${pt(g, k).split(' ')[0]}" y2="${pt(g, k).split(' ')[1]}" stroke="${NAVY}" stroke-width="${w}" stroke-linecap="round"/>`;
  return `<svg class="ab" style="left:${x}px;top:${y}px;filter:drop-shadow(0 24px 40px rgba(27,51,90,.2))" width="${d}" height="${d}" viewBox="0 0 ${d} ${d}"><circle cx="${c}" cy="${c}" r="${r - 14}" fill="#fff" stroke="${NAVY}" stroke-width="26"/>${wedge}${ticks}${hand(deg, R * 0.55, 26)}${hand(deg * 12 % 360, R * 0.8, 16)}<circle cx="${c}" cy="${c}" r="22" fill="${DENIM}"/></svg>`; };
const slides = [
  // 1 cover: her photo (Nov 4 session) when PHOTO is set
  process.env.PHOTO ? ['photo', `<img class="ab" src="${S(process.env.PHOTO + '.jpg')}" style="left:0;top:0;width:1080px;height:1440px;object-fit:cover;object-position:${process.env.POS || '50% 30%'}">
    <div class="ab" style="left:0;top:780px;width:1080px;height:660px;background:linear-gradient(rgba(27,51,90,0),rgba(27,51,90,.88) 55%)"></div>
    <h1 style="top:960px;font-size:96px;line-height:1.04;color:#fff;-webkit-text-stroke:0;text-shadow:0 4px 18px rgba(0,0,0,.25)">What you actually<br>get with my<br><span style="color:#7fc0ff">ManyChat alternative</span></h1>`]
  : ['', `<h1 style="top:84px;font-size:112px;line-height:1">What you<br>actually get<br>with my ManyChat<br>alternative</h1>
    ${stack(80, 760, [['the instructions', PALE, NAVY], ['the setup', POWDER, NAVY], ['the guide', DENIM, '#fff'], ['the help', NAVY, '#fff']])}
    <div class="ab hand" style="left:600px;top:660px;font-size:64px;color:${DENIM};rotate:-4deg">all in one download</div>`],
  // 2 second hook: her words (2026-12-17)
  ['', `<div class="ab" style="right:80px;top:90px;text-align:right">
      <div style="${DISP};font-size:84px;line-height:1.05">Replace ManyChat<br>forever for</div>
      <div style="${DISP};font-size:330px;line-height:.95">$6</div>
      <div style="${DISP};font-size:84px;line-height:1.05">a month!</div></div>
    <div class="ab" style="left:80px;top:860px;width:920px;background:${NAVY};color:#fff;border-radius:34px;padding:40px 48px;font-weight:600;font-size:50px;line-height:1.28;box-shadow:0 22px 44px rgba(27,51,90,.2)">I built my own Comment to DM Software using AI and you can too... here’s how</div>
    <div class="ab" style="left:80px;top:1250px;background:${NAVY};border-radius:999px;padding:16px 44px 20px;rotate:-2deg;box-shadow:0 12px 26px rgba(27,51,90,.2)"><span style="font-weight:700;font-size:54px;color:#6cc0ff">Price goes up January 1st</span></div>`],
  // 3 it's instructions for Claude
  ['', `<h1 style="top:84px;font-size:80px">It’s a set of instructions<br>for Claude.</h1>
    <p style="top:330px;width:920px">You open the download in Claude and say one sentence. Claude follows the steps to build a comment-to-DM chatbot that’s yours.</p>
    ${fold(80, 700, 920, 'the instructions', `<div style="display:flex;flex-direction:column;gap:30px">
      <div style="align-self:flex-end" class="b me">set up my Chat Manager</div>
      <div style="align-self:flex-start" class="b cl">Let’s go. First, a few questions about your accounts.</div></div>`, POWDER)}`],
  // 4 what you set up
  ['', `<h1 style="top:84px;font-size:86px">What you’ll set up,<br>with Claude’s help:</h1>
    ${fold(80, 360, 920, 'the setup', tick([['A small server, so it runs 24/7', '$6 a month on DigitalOcean'], ['A few accounts', 'a free web address, a Meta app for Instagram, Google if you want YouTube'], ['Some programs', 'Claude installs them on your server for you']]), PALE)}`],
  // 5 Claude can drive
  ['', `<h1 style="top:84px;font-size:86px">Claude can drive.</h1>
    <p style="top:230px;width:920px">In the Claude desktop app’s side window, Claude clicks through the Meta, Google and DigitalOcean pages for you.</p>
    <div class="ab hand" style="left:84px;top:500px;font-size:60px;color:${DENIM};rotate:-2deg">your part:</div>
    ${[['1', 'Sign in'], ['2', 'Paste a few keys'], ['3', 'Click approve']].map(([n, t], i) => `<div class="ab" style="left:${80 + i * 60}px;top:${600 + i * 190}px;display:flex;align-items:center;gap:34px;background:${i === 2 ? NAVY : '#fff'};color:${i === 2 ? '#fff' : NAVY};border-radius:999px;padding:20px 56px 20px 22px;box-shadow:0 14px 30px rgba(27,51,90,.16)"><span style="${DISP};width:110px;height:110px;border-radius:50%;background:${i === 2 ? DENIM : PALE};color:${i === 2 ? '#fff' : NAVY};display:flex;align-items:center;justify-content:center;font-size:66px">${n}</span><span style="font-weight:700;font-size:56px">${t}</span></div>`).join('')}
    <div class="ab hand" style="left:84px;top:1230px;font-size:58px;color:${DENIM};rotate:-2deg">no code to write</div>`],
  // 6 about an hour: Pexels clip of someone checking a smartwatch (shots/watch.jpg still; OVERLAY=1 for the video)
  ['photo', `${process.env.OVERLAY ? '' : `<img class="ab" src="${S('watch.jpg')}" style="left:0;top:0;width:1080px;height:1440px;object-fit:cover">`}
    <div class="ab" style="left:0;top:0;width:1080px;height:330px;background:linear-gradient(rgba(27,51,90,.75),rgba(27,51,90,0))"></div>
    <h1 style="top:70px;font-size:110px;color:#fff;-webkit-text-stroke:0;text-shadow:0 4px 18px rgba(0,0,0,.3)">How long it takes:</h1>
    <div class="ab" style="left:60px;top:1010px;width:960px;background:#fff;border-radius:34px;padding:40px 48px;box-shadow:0 24px 50px rgba(0,0,0,.3)">
      <div style="${DISP};font-size:96px;line-height:1;color:${NAVY}">about 1 hour</div>
      <div style="font-weight:600;font-size:44px;line-height:1.28;margin-top:22px">Start to finish. Then it runs day and night without Claude.</div></div>`],
  // 7 stuck? Background = still from a Pexels clip (STUCK=suv|buggy); OVERLAY=1 leaves it out for the video version
  ['photo', `${process.env.OVERLAY ? '' : `<img class="ab" src="${S('stuck-' + (process.env.STUCK || 'suv') + '.jpg')}" style="left:0;top:0;width:1080px;height:1440px;object-fit:cover">`}
    <div class="ab" style="left:0;top:0;width:1080px;height:330px;background:linear-gradient(rgba(27,51,90,.75),rgba(27,51,90,0))"></div>
    <h1 style="top:70px;font-size:120px;color:#fff;-webkit-text-stroke:0;text-shadow:0 4px 18px rgba(0,0,0,.3)">Get stuck?</h1>
    <div class="ab" style="left:60px;top:700px;width:960px;background:#fff;border-radius:34px;padding:6px 44px;box-shadow:0 24px 50px rgba(0,0,0,.3)">${tick([['Troubleshooting steps', 'Claude reads the error, looks up what changed and fixes it'], ['A guide with photos', '35 of my screenshots, every trap in a warning box'], ['A help email just for customers', 'if all else fails']])}</div>`],
  // 8 what your chatbot does
  ['', `<h1 style="top:84px;font-size:80px">Then someone comments<br>a word on your post…</h1>
    <p style="top:330px;width:920px">Your chatbot sends the DM and can ask for their email. It goes straight into your email tool:</p>
    ${fold(80, 640, 920, 'your email list', ['MailerLite', 'Kit', 'Mailchimp', 'beehiiv', 'Flodesk', 'Klaviyo', 'ActiveCampaign', 'Brevo', 'GetResponse', 'systeme.io'].map((t) => `<span class="pill">${t}</span>`).join('') + `<div style="font-weight:600;font-size:38px;margin-top:8px">or a list on your own server</div>`, POWDER)}`],
  // 9 one inbox
  ['', `<h1 style="top:84px;font-size:86px">One inbox for<br>every comment.</h1>
    <p style="top:300px;width:920px">Instagram comments and DMs, YouTube and TikTok comments. You answer them from here.</p>
    ${fold(60, 560, 960, 'one inbox', `<div style="height:740px;overflow:hidden;border-radius:22px"><img class="shot" src="${S('inbox.png')}" style="box-shadow:none"></div>`, PALE)}`],
  // 10 updates + clients
  ['', `<h1 style="top:84px;font-size:86px">New versions<br>are included.</h1>
    <p style="top:300px;width:920px">Say “update my Chat Manager” and Claude keeps your settings and your list.</p>
    ${fold(80, 560, 920, 'new this week', `<div style="font-weight:500;font-size:44px;line-height:1.3">Klaviyo, ActiveCampaign, Brevo, GetResponse and systeme.io now connect directly.</div>`, NAVY, '#fff')}
    <p style="top:1050px;width:920px;font-weight:700">Manage clients? Set it up for each of their Instagram accounts too.</p>`],
  // 11 cost: first year, ManyChat monthly prices (manychat.com/pricing, read 2026-12-17)
  ['', `<h1 style="top:84px;font-size:86px">Your first year:</h1>
    <div class="ab" style="left:80px;top:220px;width:920px">${[['Chat Manager', 'any number of people', '$121', NAVY, '#fff'], ['ManyChat Essential', '250 people a month', '$204', '#fff', NAVY], ['ManyChat Pro', '2,500 people a month', '$468', '#fff', NAVY], ['ManyChat Business', '7,500 people a month', '$1,188', '#fff', NAVY], ['ManyChat Advanced', '25,000 people a month', '$2,388', '#fff', NAVY]].map(([n, sub, v, bg, ink]) => `<div style="display:flex;justify-content:space-between;align-items:center;background:${bg};color:${ink};border-radius:28px;padding:26px 40px;margin-bottom:20px;box-shadow:0 12px 26px rgba(27,51,90,.14)"><span style="font-weight:700;font-size:44px;line-height:1.15">${n}<br><span style="font-weight:500;font-size:34px;opacity:.8">${sub}</span></span><span style="${DISP};font-size:72px">${v}</span></div>`).join('')}</div>
    <p style="top:1100px;width:920px;font-size:38px">Chat Manager: $49 once + $6 a month for the server. After that, $72 a year. ManyChat: monthly prices × 12.</p>
    <div class="ab hand" style="left:84px;top:1300px;font-size:54px;color:${DENIM};rotate:-2deg">plus the Claude plan you already pay for</div>`],
  // 12 can't do
  ['n', `<h1 style="top:84px;font-size:86px">What it can’t do:</h1>
    <p style="top:240px;width:920px">DMs on TikTok or WhatsApp. TikTok comments land in your inbox, but you paste those replies in yourself.</p>
    <p style="top:560px;width:920px">And you need a paid Claude plan for the setup and any changes. The daily replies run without Claude.</p>
    <div class="ab hand" style="left:84px;top:1100px;font-size:60px;color:${POWDER};rotate:-2deg">need those DMs? stay on ManyChat</div>`],
  // 13 CTA
  ['', `<h1 style="top:84px;font-size:150px">Comment</h1>
    <div class="ab" style="left:80px;top:280px;background:${NAVY};color:#fff;border-radius:40px;border-bottom-left-radius:14px;padding:6px 44px 20px;${DISP};font-size:150px;line-height:1.05">CHATTY</div>
    <p style="top:540px;width:920px;font-size:52px;font-weight:600">I’ll send you my full guide to replacing ManyChat: what it does, what it costs and the setup traps.</p>
    ${stack(80, 900, [['the instructions', PALE, NAVY], ['the setup', POWDER, NAVY], ['the help', DENIM, '#fff']])}`],
];
const html = `<!doctype html><meta charset="utf8"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Jost:wght@400;500;600;700;800;900&family=Fredoka:wght@600;700&family=Covered+By+Your+Grace&display=block"><style>${css}</style>${slides.map(([c, h], i) => `<div class="s ${c}" style="${c === 'n' || c === 'photo' ? '' : groundFor(i)}">${h}</div>`).join('')}`;
const tmp = path.join(HERE, '.render.html');
writeFileSync(tmp, html); mkdirSync(OUT, { recursive: true });
const only = process.argv[2]?.split(',').map(Number);
const b = await launch(); const p = await b.newPage();
await p.setViewport({ width: 1080, height: 1440 });
await p.goto(fileUrl(tmp), { waitUntil: 'networkidle0' }); await p.evaluate(() => document.fonts.ready);
const els = await p.$$('.s');
for (let i = 0; i < els.length; i++) if (!only || only.includes(i + 1)) await els[i].screenshot({ path: path.join(OUT, `slide-${i + 1}.png`), omitBackground: !!process.env.OVERLAY });
console.log('overflow:', await p.evaluate(() => [...document.querySelectorAll('.s')].flatMap((s, i) => { const r = s.getBoundingClientRect(); return [...s.querySelectorAll('h1,p,.hand,.fold,.ab')].filter((e) => e.getBoundingClientRect().right > r.right - 30 || e.getBoundingClientRect().bottom > r.bottom - 20).map((e) => `${i + 1}: ${e.textContent.trim().slice(0, 30)}`); })));
console.log(OUT);
await b.close();
