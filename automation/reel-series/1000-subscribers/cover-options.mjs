// Cover OPTIONS in her carousel cover style (photo, navy fade, Magic Seventies title in powder blue), for Mercedes to pick from.
// Model: automation/carousels/posts/2026-12-17-what-you-get-chat-manager/art.mjs slide 1. Magic Seventies is a demo font: licence before posting.
//   node cover-options.mjs final   -> the rejected Chocolate cursive version (do not use), saved as <exports>/2027-01-01-1000-subscribers/<id>-cover.png
//   node cover-options.mjs   -> <exports>/2027-01-01-1000-subscribers/cover-options/<reel><a|b|c>.png + board.jpg   (needs .work/*-bg.png from cover.mjs)
import { readFileSync, mkdirSync } from 'node:fs';
import path from 'node:path';
import { P, launch } from '../../reel-hf/lib/settings.mjs';
import { sw } from '../../carousels/lib/carousel-fonts.mjs';

const OUT = path.join(P.exports, '2027-01-01-1000-subscribers'), OPT = path.join(OUT, 'cover-options'), TMP = path.join(OUT, '.work');
mkdirSync(OPT, { recursive: true });
const font = (f) => readFileSync(path.join(import.meta.dirname, f)).toString('base64');
const FONTS = `<style>@font-face{font-family:'Magic Seventies';src:url(data:font/ttf;base64,${font('../../carousels/fonts/Magic Seventies.ttf')})}@font-face{font-family:Chocolate;src:url(data:font/otf;base64,${font('../../carousels/fonts/Chocolate otf.otf')})}@font-face{font-family:'Covered By Your Grace';src:url(data:font/woff2;base64,${font('../../reel-hf/lib/assets/fonts/covered-by-your-grace.woff2')})}</style>`;
const pic = (f) => `data:image/png;base64,${readFileSync(f).toString('base64')}`;
// lead = small white lines, big = title rows (powder blue, one curl at the start and end), note = handwritten line
const O = {
  '6a': { bg: '06-can-i-get-1000', lead: ['Can I get 1,000'], big: ['{E.curl}mai{l.end}', '{S.curl}ubscribers'], note: 'in thirty days with no ads?' },
  '6b': { bg: '06-can-i-get-1000', lead: ['Starting from 0'], big: ['1,000', '{S.curl}ubscriber{s.end}'], note: 'thirty days, no ads' },
  '6c': { bg: '06-can-i-get-1000', lead: ['30 days to grow', 'my email list'], big: ['{N.curl}o {A.tail}d{s.end}'], note: 'day one' },
  '7a': { bg: '07-by-january-30', lead: ['My email list has'], big: ['0 {P.curl}eopl{e.end}'], note: 'I need 1,000 by January 30' },
  '7b': { bg: '07-by-january-30', lead: ['I have until'], big: ['{J}anuar{y.end}', '30'], note: 'to get 1,000 subscribers' },
  '7c': { bg: '07-by-january-30', lead: ['Growing my soap shop’s'], big: ['{E.curl}mail {L.tail}is{t.end}'], note: 'from 0 to 1,000' },
  '8a': { bg: '08-secret-product', lead: ['I can’t make my'], big: ['{S.curl}ecre{t.end}', '{P.curl}roduct'], note: 'until I get 1,000 subscribers' },
  '8b': { bg: '08-secret-product', lead: ['1,000 subscribers', 'before I make my'], big: ['{N.curl}ext {P.curl}roduc{t.end}'], note: 'and it’s a secret' },
  '8c': { bg: '08-secret-product', lead: ['I’m making something'], big: ['{T.curl}op {S.curl}ecre{t.end}'], note: 'if 1,000 people sign up' },
  '9a': { bg: '09-zero-orders', lead: ['I sent free soap', 'to over 50 people'], big: ['0 {O}rder{s.end}'], note: 'so I’m trying this instead' },
  '9b': { bg: '09-zero-orders', lead: ['What I got from', 'over 50 free samples'], big: ['{N.curl}othin{g}'], note: '0 orders' },
  '9c': { bg: '09-zero-orders', lead: ['What happened when', 'I sent out'], big: ['{F.curl}ree {S.curl}oa{p}'], note: 'over 50 sent, 0 orders' },
  '10a': { bg: '10-the-tool', lead: ['The tool I’m using to', 'get 1,000 email'], big: ['{S.curl}ubscriber{s.end}'], note: 'comment CHATTY' },
  '10b': { bg: '10-the-tool', lead: ['How a comment', 'turns into an'], big: ['{E.curl}mail {S.curl}ignu{p}'], note: 'comment CHATTY for the tool' },
  '10c': { bg: '10-the-tool', lead: ['My DMs collect'], big: ['{E.curl}mail{s.end}'], note: 'while I make soap' },
};
// REJECTED 2027-01-01 ("nope terrible, revert"): the covers in use are options 6a, 7c, 8c, 9a, 10a, copied as they are.
// '~' rows are Chocolate, the cursive of the carousel set. Title rows stay one colour (her rule, 2026-12-18).
const FINAL = {
  '06-can-i-get-1000': { lead: ['Can I get 1,000'], big: ['{E.curl}mail', '~subscribers'], note: 'in thirty days with no ads?', gap: 28 },
  '07-by-january-30': { lead: ['Growing my soap shop’s'], big: ['{E.curl}mail', '~list'], note: 'from 0 to 1,000', gap: 42 },
  '08-secret-product': { lead: ['I’m making something'], big: ['{T.curl}op', '~secret'], note: 'if 1,000 people sign up', gap: 22 },
  '09-zero-orders': { lead: ['I sent free soap', 'to over 50 people'], big: ['0', '~orders'], size: 320, note: 'so I’m trying this instead', gap: -6 },
  '10-the-tool': { lead: ['The tool I’m using to get'], big: ['1,000 {E.curl}mail', '~subscribers'], note: 'comment CHATTY', gap: 28 },
};
for (const [k, v] of Object.entries(FINAL)) v.bg = k;
const fin = process.argv[2] === 'final';
const shot = path.join(TMP, '10-phone.png');
const bubble = ([x, y, w, h], left, top, k, r) => `<div style="position:absolute;left:${left}px;top:${top}px;width:${w * k}px;height:${h * k}px;border-radius:${r}px;overflow:hidden;box-shadow:0 12px 30px #0a193066"><img src="${pic(shot)}" style="left:${-x * k}px;top:${-y * k}px;width:${1284 * k}px;height:auto"></div>`;
// the grid cuts the top and bottom 240 px: 6 moves down (its curtain stretched to fill the top), 9 moves up so the soap boxes show
const art = (bg) => { const src = pic(path.join(TMP, bg + '-bg.png')), at = (y, css = '') => `<img src="${src}" style="top:${y}px;${css}">`;
  if (bg.startsWith('06')) return `<div style="position:absolute;left:0;top:0;width:1080px;height:320px;overflow:hidden"><img src="${src}" style="height:${1920 * 3}px"></div>${at(200, '-webkit-mask-image:linear-gradient(transparent,#000 110px)')}`;
  return at(bg.startsWith('09') ? -330 : 0); };
const plain = (t) => sw(t).replace(/[{}]/g, '');
const b = await launch({}), page = await b.newPage();
await page.setViewport({ width: 1080, height: 1920 });
for (const [id, o] of Object.entries(fin ? FINAL : O)) {
  const one = o.big.length === 1;
  await page.setContent(`${FONTS}<style>html,body{margin:0;overflow:hidden;background:#1b335a}img{position:absolute;left:0;top:0;width:1080px}
.fade{position:absolute;left:0;top:${fin ? 620 : 760}px;width:1080px;height:${fin ? 1300 : 1160}px;background:linear-gradient(rgba(27,51,90,0),rgba(27,51,90,.93) 42%,rgb(27,51,90) 70%)}
.box{position:absolute;left:0;width:1080px;bottom:310px;text-align:center;color:#fff}
.box div{width:fit-content;margin:0 auto;white-space:nowrap}
.ms{font-family:'Magic Seventies';text-shadow:0 4px 22px rgba(15,30,58,.45)}.ch{font-family:Chocolate;color:#a6cffc;font-size:250px;line-height:.9;text-shadow:0 4px 22px rgba(15,30,58,.45)}.lead{font-size:88px;line-height:1.05}.big{line-height:.86;color:#a6cffc}
.note{font-family:'Covered By Your Grace';font-size:70px;line-height:1;text-transform:uppercase;letter-spacing:.02em}</style>
${art(o.bg)}${id.startsWith('10') ? bubble([169, 592, 865, 177], 70, 330, 0.98, 58) + bubble([1112, 808, 147, 117], 810, 540, 1.25, 72) : ''}<div class=fade></div>
<div class=box>${o.lead.map((t) => `<div class="ms lead">${t}</div>`).join('')}<div style="height:34px"></div>${o.big.map((t) => t[0] === '~' ? `<div class="ch fit" style="margin-top:${o.gap}px">${t.slice(1)}</div>` : `<div class="ms big fit" style="font-size:${o.size || (one ? 300 : 250)}px">${plain(t)}</div>`).join('')}<div style="height:44px"></div><div class="note fit">${o.note}</div></div>`, { waitUntil: 'load', timeout: 15000 });
  const ok = await page.evaluate(async () => { const f = await Promise.all([["60px 'Magic Seventies'", 'a'], ['60px Chocolate', 'a'], ["60px 'Covered By Your Grace'", 'a']].map(([x, t]) => document.fonts.load(x, t)));
    for (const e of document.querySelectorAll('.fit')) { const w = e.getBoundingClientRect().width; if (w > 900) e.style.fontSize = `${Math.floor(parseFloat(getComputedStyle(e).fontSize) * 900 / w)}px`; }
    return f.every((x) => x.length); });
  if (!ok) throw new Error('fonts did not load');
  await page.screenshot({ path: fin ? path.join(OUT, `${id}-cover.png`) : path.join(OPT, `${id}.png`) });
}
if (fin) { await b.close(); console.log('finals done'); process.exit(0); }
// one board: a row per Reel, options a b c, cropped to what the grid shows (3:4)
await page.setViewport({ width: 1500, height: 3340 });
await page.setContent(`<style>body{margin:0;background:#fff;font:700 40px Arial}.g{display:grid;grid-template-columns:repeat(3,1fr);gap:16px;padding:16px}.c{position:relative;height:650px;overflow:hidden}.c img{width:100%;position:absolute;top:-109px}.c b{position:absolute;left:12px;top:12px;background:#fff;padding:4px 14px;border-radius:10px}</style><div class=g>${Object.keys(O).map((i) => `<div class=c><img src="${pic(path.join(OPT, i + '.png'))}"><b>${i.toUpperCase()}</b></div>`).join('')}</div>`, { waitUntil: 'load' });
await page.screenshot({ path: path.join(OPT, 'board.jpg'), type: 'jpeg', quality: 88 });
await b.close(); console.log('done');
