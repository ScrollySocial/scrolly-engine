// "What you actually get with my ManyChat alternative" (Chat Manager, buyer's view: what's in the download and what it costs after).
// v4 (2026-12-18, Mercedes's review): new carousel fonts (lib/carousel-fonts.mjs: Magic Seventies headlines, Chocolate accent,
// Quicksand text, Covered By Your Grace CAPS notes), plain soft-blue / white grounds (no grid, no checks), one ink colour per
// element (nothing singled out in a colour), the two video slides kept apart (6 watch, 8 stuck), "new versions" slide dropped,
// cost slide reframed as what you save. Swashes only on the cover title and the CTA.
// Renders slide-N.png into photos/scrapbook/<id>/. Usage (from automation/carousels):
//   node posts/2026-12-17-what-you-get-chat-manager/art.mjs [1,5]
//   OVERLAY=1 OUT=<dir> ... 6   → transparent text layer for a video slide (6 watch, 8 stuck)
import path from 'node:path';
import { mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { fileUrl, launch, cfg } from '../../lib/common.mjs';
import { fontCss, sw } from '../../lib/carousel-fonts.mjs';

const ID = '2026-12-17-what-you-get-chat-manager';
const HERE = path.dirname(fileURLToPath(import.meta.url));
const OUT = process.env.OUT || path.join(cfg('media').photosDir, 'scrapbook', ID);
const S = (f) => fileUrl(path.join(HERE, 'shots', f));
const OV = !!process.env.OVERLAY;
const NAVY = '#1b335a', DENIM = '#3f93f2', POWDER = '#a6cffc', PALE = '#d9ebff', WHITE = '#ffffff';

const css = `*{margin:0;padding:0;box-sizing:border-box}
.s{position:relative;isolation:isolate;width:1080px;height:1440px;overflow:hidden;font-family:Quicksand,sans-serif;font-weight:600;color:${NAVY};background:${WHITE}}
${OV ? 'html,body,.s{background:transparent!important}' : ''}
.ab{position:absolute}
.ms{font-family:'Magic Seventies';font-weight:400;line-height:1.02}
.ch{font-family:'Chocolate otf';font-weight:400;line-height:1.05}
.note{font-family:'Covered By Your Grace';text-transform:uppercase;letter-spacing:.02em;word-spacing:-.02em;line-height:1.15}
h1{position:absolute;left:80px;width:920px;font-family:'Magic Seventies';font-weight:400;font-size:104px;line-height:1.02}
p{position:absolute;left:80px;width:920px;font-size:46px;line-height:1.36}
.card{background:#fff;border-radius:34px;box-shadow:0 22px 44px rgba(27,51,90,.14)}
.pill{display:inline-block;background:#fff;border-radius:999px;padding:14px 30px;font-weight:700;font-size:38px;margin:0 14px 18px 0;box-shadow:0 8px 18px rgba(27,51,90,.1)}
.b{display:inline-block;font-weight:600;font-size:44px;line-height:1.3;padding:28px 40px 32px;border-radius:44px;max-width:800px}
.me{background:${NAVY};color:#fff;border-bottom-right-radius:12px}
.cl{background:#fff;border-bottom-left-radius:12px;box-shadow:0 12px 26px rgba(27,51,90,.12)}
.lk{width:fit-content;margin:0 auto}`;

// checklist rows: navy tick, bold Quicksand line, lighter sub line
const tick = (items) => items.map(([t, sub], i) => `<div style="display:flex;gap:28px;align-items:flex-start;padding:30px 0;${i < items.length - 1 ? 'border-bottom:3px solid rgba(27,51,90,.1)' : ''}"><span style="flex:none;width:60px;height:60px;border-radius:50%;background:${NAVY};color:#fff;display:flex;align-items:center;justify-content:center;font-weight:700;font-size:36px">✓</span><span style="font-weight:700;font-size:50px;line-height:1.2">${t}${sub ? `<br><span style="font-weight:500;font-size:40px;line-height:1.3;opacity:.82">${sub}</span>` : ''}</span></div>`).join('');
// headline + dark fade for the two video slides
const videoTop = (t) => `<div class="ab fade" style="left:0;top:0;width:1080px;height:360px;background:linear-gradient(rgba(27,51,90,.78),rgba(27,51,90,0))"></div>
    <h1 style="top:80px;color:#fff;font-size:118px;text-shadow:0 4px 18px rgba(0,0,0,.3)">${t}</h1>`;
// hand-drawn arrow pointing right (swipe)
const arrow = (c) => `<svg width="170" height="96" viewBox="0 0 100 56" style="flex:none;rotate:-8deg"><path d="M4 38 C 30 52, 62 46, 90 22" fill="none" stroke="${c}" stroke-width="5" stroke-linecap="round"/><path d="M72 18 L92 20 L86 39" fill="none" stroke="${c}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
// GROUND (env): livelier backgrounds for the plain slides (Mercedes 2026-12-18: solid colour "a touch BORING").
// Decorations sit in the corners behind the text; navy and photo slides keep their own look.
const starP = 'M20 3 L24 15 L37 16 L27 24 L30 37 L20 30 L10 37 L13 24 L3 16 L16 15 Z';
const star = (x, y, sz, c, r = 0, fill = 'none') => `<svg class="ab" style="left:${x}px;top:${y}px;rotate:${r}deg" width="${sz}" height="${sz}" viewBox="0 0 40 40"><path d="${starP}" fill="${fill}" stroke="${c}" stroke-width="2.4" stroke-linejoin="round"/></svg>`;
const arcs = (x, y, r0, flip = false) => `<svg class="ab" style="left:${x}px;top:${y}px;${flip ? 'transform:scale(-1,-1)' : ''}" width="${r0 * 2}" height="${r0}" viewBox="0 0 ${r0 * 2} ${r0}">${[[0, DENIM], [70, POWDER], [140, '#fff'], [210, '#bfdcfd']].map(([d, c]) => `<path d="M${d} ${r0} A${r0 - d} ${r0 - d} 0 0 1 ${r0 * 2 - d} ${r0}" fill="none" stroke="${c}" stroke-width="70"/>`).join('')}</svg>`;
const blob = (x, y, w, c, r = 0) => `<div class="ab" style="left:${x}px;top:${y}px;width:${w}px;height:${w * .8}px;background:${c};border-radius:58% 42% 55% 45% / 48% 60% 40% 52%;rotate:${r}deg"></div>`;
const cloud = (x, y, k) => `<div class="ab" style="left:${x}px;top:${y}px;width:${360 * k}px;height:${140 * k}px;background:radial-gradient(circle at 30% 60%,#fff ${60 * k}px,transparent ${62 * k}px),radial-gradient(circle at 55% 40%,#fff ${78 * k}px,transparent ${80 * k}px),radial-gradient(circle at 78% 62%,#fff ${56 * k}px,transparent ${58 * k}px);filter:blur(1px);opacity:.9"></div>`;
// 70s wave band along the bottom edge (matches Magic Seventies), clear of text (text ends by y 1340)
const waves = (flip) => `<svg class="ab" style="left:0;${flip ? 'top:-20px;transform:scaleY(-1)' : 'bottom:-20px'}" width="1080" height="150" viewBox="0 0 1080 150">${[[0, POWDER], [34, DENIM], [68, '#fff'], [102, NAVY]].map(([d, c]) => `<path d="M0 ${40 + d} C 180 ${0 + d}, 360 ${80 + d}, 540 ${40 + d} S 900 ${0 + d}, 1080 ${40 + d} L1080 200 L0 200 Z" fill="${c}"/>`).join('')}</svg>`;
const GROUNDS = {
  plain: () => '',
  waves: () => waves(false),
  stars: (i) => [[900, 40, 110, -12], [36, 1320, 84, 10], [930, 1300, 96, -8]].map(([x, y, sz, r], k) => star(x + (i % 2) * 10, y, sz, DENIM, r + i * 9, k === 1 ? POWDER : '#fff')).join(''),
  blobs: (i) => blob(i % 2 ? 700 : -220, i % 2 ? 1180 : -200, 560, '#c4defd', i * 30) + blob(i % 2 ? -200 : 800, i % 2 ? -180 : 1230, 400, '#cfe5ff', i * 20),
  sky: (i) => `<div class="ab" style="inset:0;background:linear-gradient(#eaf4ff 0%,${PALE} 55%,${POWDER} 100%)"></div>` + cloud(i % 2 ? 700 : -40, 1340, 1.1) + cloud(i % 2 ? -60 : 760, 1370, .8),
};
const ground = GROUNDS[process.env.GROUND || 'plain'];
// the cover/CTA title lockup: rows nest tightly, one colour (Mercedes: two colours colliding is "visually disruptive")
const row = (t, px, c, extra = '') => `<div class="ms lk" style="font-size:${px}px;line-height:.8;color:${c};${extra}">${sw(t)}</div>`;

const slides = [
  // 1 cover: her photo (IMG_2166), title in the font's poster lockup
  [`<img class="ab" src="${S('IMG_2166.jpg')}" style="left:0;top:0;width:1080px;height:1440px;object-fit:cover;object-position:50% 20%">
    <div class="ab fade" style="left:0;top:700px;width:1080px;height:740px;background:linear-gradient(rgba(27,51,90,0),rgba(27,51,90,.9) 50%)"></div>
    <div class="ab" style="left:0;top:830px;width:1080px;text-align:center;color:#fff;text-shadow:0 4px 18px rgba(0,0,0,.2)">
      <div class="ms" style="font-size:84px">What you actually</div><div class="ms" style="font-size:84px;margin-bottom:34px">get with my</div>
      ${row('{M.curl}anyCha{t.end}', 196, POWDER)}${row('{A.tail}l{t.loop}ernative', 172, POWDER, 'margin-top:-14px')}</div>`, 'photo'],
  // 2 second hook: her words (2026-12-17); the price is the star
  [`<div class="ab" style="left:0;top:110px;width:1080px;text-align:center">
      <div class="ms" style="font-size:104px">Replace ManyChat</div><div class="ms" style="font-size:104px">forever for</div>
      <div class="ms" style="font-size:440px;line-height:1;color:${DENIM};margin-top:40px">$6</div>
      <div class="ch" style="font-size:190px;line-height:.9;margin-top:-70px">a month!</div></div>
    <p style="top:1000px;text-align:center">I built my own Comment to DM Software using AI and you can too...</p>
    <div class="ab" style="left:0;top:1190px;width:1080px;display:flex;justify-content:center;align-items:center;gap:26px"><span class="note" style="font-size:96px;color:${DENIM}">here’s how</span>${arrow(DENIM)}</div>`, PALE],
  // 3 it's instructions for Claude
  [`<h1 style="top:100px">It’s a set of instructions for Claude.</h1>
    <p style="top:360px">You open the download in Claude and say one sentence. Claude follows the steps to build a comment-to-DM chatbot that’s yours.</p>
    <div class="ab" style="left:80px;top:760px;width:920px;display:flex;flex-direction:column;gap:34px">
      <div style="align-self:flex-end" class="b me">set up my Chat Manager</div>
      <div style="align-self:flex-start" class="b cl">Let’s go. First, a few questions about your accounts.</div></div>`, PALE],
  // 4 what you set up
  [`<h1 style="top:100px">What you’ll set up, with Claude’s help:</h1>
    <div class="ab card" style="left:80px;top:400px;width:920px;padding:14px 48px">${tick([['A small server, so it runs 24/7', '$6 a month on DigitalOcean'], ['A few accounts', 'a free web address, a Meta app for Instagram, Google if you want YouTube'], ['Some programs', 'Claude installs them on your server for you']])}</div>`, PALE],
  // 5 Claude can drive: all three steps the same colour (Mercedes: "why is approve a color?")
  [`<h1 style="top:100px">Claude can drive.</h1>
    <p style="top:250px">In the Claude desktop app’s side window, Claude clicks through the Meta, Google and DigitalOcean pages for you.</p>
    <div class="ab note" style="left:84px;top:540px;font-size:70px;color:${DENIM}">your part:</div>
    ${['Sign in', 'Paste a few keys', 'Click approve'].map((t, i) => `<div class="ab card" style="left:80px;top:${650 + i * 180}px;display:flex;align-items:center;gap:34px;border-radius:999px;padding:20px 60px 20px 22px"><span class="ms" style="width:112px;height:112px;border-radius:50%;background:${PALE};display:flex;align-items:center;justify-content:center;font-size:76px;line-height:1">${i + 1}</span><span style="font-weight:700;font-size:56px">${t}</span></div>`).join('')}
    <div class="ab note" style="left:84px;top:1230px;font-size:70px;color:${DENIM}">simple setup for non-techie people</div>`, PALE],
  // 6 about an hour: Pexels smartwatch clip (shots/watch.jpg still; the post uses slide-06.mp4)
  [`${OV ? '' : `<img class="ab" src="${S('watch.jpg')}" style="left:0;top:0;width:1080px;height:1440px;object-fit:cover">`}
    ${videoTop('How long it takes:')}
    <div class="ab card" style="left:60px;top:930px;width:960px;padding:44px 52px;box-shadow:0 24px 50px rgba(0,0,0,.3)">
      <div class="ms" style="font-size:118px;line-height:1">about 1 hour</div>
      <div style="font-size:44px;line-height:1.32;margin-top:20px">with Claude doing most of the driving, so you can work while it runs.</div></div>`, 'photo'],
  // 7 what your chatbot does
  [`<h1 style="top:100px;font-size:96px">Then someone comments a word on your post…</h1>
    <p style="top:430px">Your chatbot sends the DM and can ask for their email. It goes straight into your email tool:</p>
    <div class="ab" style="left:80px;top:760px;width:920px">${['MailerLite', 'Kit', 'Mailchimp', 'beehiiv', 'Flodesk', 'Klaviyo', 'ActiveCampaign', 'Brevo', 'GetResponse', 'systeme.io'].map((t) => `<span class="pill">${t}</span>`).join('')}</div>
    <div class="ab note" style="left:84px;top:1200px;font-size:66px;color:${DENIM}">or a list on your own server</div>`, PALE],
  // 8 stuck? Pexels SUV clip (shots/stuck-suv.jpg still; the post uses slide-08.mp4)
  [`${OV ? '' : `<img class="ab" src="${S('stuck-suv.jpg')}" style="left:0;top:0;width:1080px;height:1440px;object-fit:cover">`}
    ${videoTop('Get stuck?')}
    <div class="ab card" style="left:60px;top:700px;width:960px;padding:8px 46px;box-shadow:0 24px 50px rgba(0,0,0,.3)">${tick([['Troubleshooting steps', 'Claude reads the error, looks up what changed and fixes it'], ['A guide with photos', '35 of my screenshots, every trap in a warning box'], ['A help email just for customers', 'if all else fails']])}</div>`, 'photo'],
  // 9 one inbox
  [`<h1 style="top:100px">One inbox for every comment.</h1>
    <p style="top:360px">Instagram comments and DMs, YouTube and TikTok comments. You answer them from here.</p>
    <div class="ab card" style="left:60px;top:620px;width:960px;height:720px;overflow:hidden;padding:24px"><img src="${S('inbox.png')}" style="display:block;width:100%;border-radius:18px"></div>`, WHITE],
  // 10 what you save in year one (ManyChat monthly prices, manychat.com/pricing read 2026-12-17; Chat Manager $49 + $6 x 12 = $121)
  [`<h1 style="top:100px">What you could save in your first year:</h1>
    <div class="ab" style="left:80px;top:360px;width:920px">${[['ManyChat Essential', '250 people a month, $204 a year', '$83'], ['ManyChat Pro', '2,500 people a month, $468 a year', '$347'], ['ManyChat Business', '7,500 people a month, $1,188 a year', '$1,067'], ['ManyChat Advanced', '25,000 people a month, $2,388 a year', '$2,267']].map(([n, sub, v]) => `<div class="card" style="display:flex;justify-content:space-between;align-items:center;border-radius:28px;padding:22px 40px;margin-bottom:18px"><span style="font-weight:700;font-size:42px;line-height:1.2">vs ${n}<br><span style="font-weight:500;font-size:30px;white-space:nowrap;opacity:.82">${sub}</span></span><span style="white-space:nowrap"><span class="ms" style="font-size:84px;line-height:1">${v}</span></span></div>`).join('')}</div>
    <p style="top:1100px;font-size:36px;line-height:1.32">Chat Manager’s first year: $49 once + $6 a month for the server = $121, with no cap on people. ManyChat: their monthly prices × 12.</p>
    <div class="ab note" style="left:84px;top:1290px;font-size:50px;white-space:nowrap;color:${DENIM}">plus the Claude plan you already pay for</div>`, PALE],
  // 11 can't do
  [`<h1 style="top:100px;color:#fff">What it can’t do:</h1>
    <p style="top:260px;color:#fff;font-weight:500"><b style="font-weight:700">DMs on TikTok or WhatsApp.</b> TikTok comments land in your inbox, but you paste those replies in yourself.</p>
    <p style="top:580px;color:#fff;font-weight:500">And you need a paid Claude plan for the setup and any changes. The daily replies run without Claude.</p>
    <div class="ab note" style="left:84px;top:900px;font-size:52px;color:${POWDER}">need those DMs? stay on ManyChat</div>`, NAVY],
  // 12 CTA: the style she approved (Chocolate question + Magic Seventies Comment / CHATTY)
  [`<div class="ab" style="left:80px;top:230px;width:920px;text-align:center">
      <div class="ch" style="font-size:112px;white-space:nowrap;color:${DENIM}">want the full guide?</div>
      ${row('{C.curl}ommen{t.end}', 220, NAVY, 'margin-top:60px')}${row('{C.curl}HATTY', 230, NAVY, 'margin-top:10px')}
      <p style="position:static;width:auto;max-width:820px;margin:60px auto 0">I’ll DM you my guide to replacing ManyChat: what it does, what it costs and the setup traps.</p></div>
    <div class="ab note" style="left:0;top:1230px;width:1080px;text-align:center;font-size:66px">price goes up January first</div>`, PALE],
];
const html = `<!doctype html><meta charset="utf8">${fontCss()}<style>${css}</style>${slides.map(([h, bg], i) => `<div class="s" style="${bg && bg !== 'photo' ? 'background:' + bg : ''}">${bg === PALE || bg === WHITE ? ground(i) : ''}${h}</div>`).join('')}`;
const tmp = path.join(HERE, '.render.html');
writeFileSync(tmp, html); mkdirSync(OUT, { recursive: true });
const only = process.argv[2]?.split(',').map(Number);
const b = await launch(); const p = await b.newPage();
await p.setViewport({ width: 1080, height: 1440 });
await p.goto(fileUrl(tmp), { waitUntil: 'networkidle0', timeout: 120000 }); await p.evaluate(() => document.fonts.ready);
const els = await p.$$('.s');
for (let i = 0; i < els.length; i++) if (!only || only.includes(i + 1)) await els[i].screenshot({ path: path.join(OUT, `slide-${i + 1}.png`), omitBackground: OV });
console.log('problems:', await p.evaluate(() => {
  const out = [];
  const loaded = new Set([...document.fonts].filter((f) => f.status === 'loaded').map((f) => f.family.replace(/"/g, '')));
  ['Magic Seventies', 'Chocolate otf', 'Quicksand', 'Covered By Your Grace'].forEach((f) => { if (!loaded.has(f)) out.push('font not loaded: ' + f); });
  document.querySelectorAll('.s').forEach((s, i) => {
    const R = s.getBoundingClientRect();
    const els = [...s.querySelectorAll('h1,p,.note,.card,.ab')].filter((e) => e.tagName !== 'IMG' && !e.classList.contains('fade'));
    els.forEach((e) => { const r = e.getBoundingClientRect(); if (r.right > R.right - 20 || r.bottom > R.bottom - 20) out.push(`${i + 1} off-slide: ${e.textContent.trim().slice(0, 30)}`); });
    els.forEach((e, k) => els.slice(k + 1).forEach((o) => { if (e.contains(o) || o.contains(e)) return; const a = e.getBoundingClientRect(), c = o.getBoundingClientRect(); if (a.left < c.right && c.left < a.right && a.top < c.bottom - 6 && c.top < a.bottom - 6) out.push(`${i + 1} overlap: ${e.textContent.trim().slice(0, 20)} / ${o.textContent.trim().slice(0, 20)}`); }));
  });
  return out;
}));
console.log(OUT);
await b.close();
