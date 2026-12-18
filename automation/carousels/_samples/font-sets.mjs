// Font set samples for carousels (Mercedes 2026-12-18: "continually unhappy with the fonts").
// Each set = 4 free Google Fonts: a bubbly/bold headline, a paragraph font, a handwriting font for side notes,
// and an optional fun headline for the odd big word or number. Every set is shown on the same 3 slides
// (cover, checklist, side-comment slide) on plain light grounds, then all sets go on one numbered sheet.
// Round 2 (ROUND=2): she found round 1 too boring (2 and 8 closest; handwriting shortlist Gaegu, Delicious Handrawn,
// Covered By Your Grace). Louder display headlines, shown with the white sticker outline of her approved Dec 9 collage look.
// Usage (from automation/carousels):  [ROUND=2] node _samples/font-sets.mjs [3,5]
// Output: _samples/font-sets[-2]/set-N-slide-M.png, set-N.jpg (3 slides side by side) and sheet.jpg.
import path from 'node:path';
import { mkdirSync, writeFileSync } from 'node:fs';
import { fileUrl, launch, HERE } from '../lib/common.mjs';

const NAVY = '#1b335a', DENIM = '#3f93f2', POWDER = '#a6cffc', PALE = '#d9ebff', WHITE = '#ffffff', OFF = '#f6f9fd';
const ROUND = Number(process.env.ROUND || 1);
const OUT = path.join(HERE, '_samples', ROUND === 1 ? 'font-sets' : `font-sets-${ROUND}`);
mkdirSync(OUT, { recursive: true });

// [name, headline, body, hand, fun]; each font: [family, weight, google spec, extra css]
const ROUND1 = [
  ['Friendly round', ['Baloo 2', 800, 'Baloo+2:wght@500;800'], ['Nunito Sans', 500, 'Nunito+Sans:wght@400;500;700'], ['Patrick Hand', 400, 'Patrick+Hand'], ['Shrikhand', 400, 'Shrikhand']],
  ['Chunky sticker', ['Lilita One', 400, 'Lilita+One'], ['DM Sans', 500, 'DM+Sans:wght@400;500;700'], ['Gochi Hand', 400, 'Gochi+Hand'], ['Bagel Fat One', 400, 'Bagel+Fat+One']],
  ['Soft serif', ['Fraunces', 800, 'Fraunces:opsz,wght,SOFT@9..144,800,100', "font-variation-settings:'SOFT' 100,'opsz' 144"], ['Outfit', 400, 'Outfit:wght@400;500;700'], ['Kalam', 700, 'Kalam:wght@700'], ['Cherry Bomb One', 400, 'Cherry+Bomb+One']],
  ['Bold modern', ['Gabarito', 800, 'Gabarito:wght@500;800'], ['Plus Jakarta Sans', 500, 'Plus+Jakarta+Sans:wght@400;500;700'], ['Shantell Sans', 600, 'Shantell+Sans:wght@600'], ['Titan One', 400, 'Titan+One']],
  ['Playful pop', ['Grandstander', 800, 'Grandstander:wght@500;800'], ['Manrope', 500, 'Manrope:wght@400;500;700'], ['Gaegu', 700, 'Gaegu:wght@700'], ['Chango', 400, 'Chango']],
  ['Puffy', ['DynaPuff', 600, 'DynaPuff:wght@600'], ['Lexend', 400, 'Lexend:wght@400;500;700'], ['Delicious Handrawn', 400, 'Delicious+Handrawn'], ['Paytone One', 400, 'Paytone+One']],
  ['Clean heavy', ['Rubik', 800, 'Rubik:wght@400;500;800'], ['Rubik', 400, 'Rubik:wght@400;500;700'], ['Sriracha', 400, 'Sriracha'], ['Bowlby One', 400, 'Bowlby+One']],
  ['Bouncy', ['Sniglet', 800, 'Sniglet:wght@800'], ['Mulish', 500, 'Mulish:wght@400;500;700'], ['Covered By Your Grace', 400, 'Covered+By+Your+Grace'], ['Dela Gothic One', 400, 'Dela+Gothic+One']],
];

// round 2: [name, headline, text, handwriting, fun]
const GAEGU = ['Gaegu', 700, 'Gaegu:wght@700'], DELISH = ['Delicious Handrawn', 400, 'Delicious+Handrawn'], GRACE = ['Covered By Your Grace', 400, 'Covered+By+Your+Grace'];
const DMS = ['DM Sans', 500, 'DM+Sans:wght@400;500;700'], MUL = ['Mulish', 500, 'Mulish:wght@400;500;700'];
const ROUND2 = [
  ['Bagel', ['Bagel Fat One', 400, 'Bagel+Fat+One'], DMS, DELISH, ['Lilita One', 400, 'Lilita+One']],
  ['Cherry bomb', ['Cherry Bomb One', 400, 'Cherry+Bomb+One'], MUL, GAEGU, ['Dela Gothic One', 400, 'Dela+Gothic+One']],
  ['Chewy', ['Chewy', 400, 'Chewy'], DMS, GRACE, ['Bagel Fat One', 400, 'Bagel+Fat+One']],
  ['Gluten', ['Gluten', 900, 'Gluten:wght@900'], MUL, DELISH, ['Titan One', 400, 'Titan+One']],
  ['Luckiest', ['Luckiest Guy', 400, 'Luckiest+Guy'], DMS, GAEGU, ['Cherry Bomb One', 400, 'Cherry+Bomb+One']],
  ['Rammetto', ['Rammetto One', 400, 'Rammetto+One'], MUL, GRACE, ['Chewy', 400, 'Chewy']],
  ['Modak', ['Modak', 400, 'Modak'], DMS, DELISH, ['Luckiest Guy', 400, 'Luckiest+Guy']],
  ['Coiny', ['Coiny', 400, 'Coiny'], MUL, GAEGU, ['Shrikhand', 400, 'Shrikhand']],
];
export const SETS = ROUND === 1 ? ROUND1 : ROUND2;
// round 2 headlines wear the approved sticker look: thick white outline + soft drop shadow, on soft blue grounds
const STICK = ROUND === 1 ? '' : '-webkit-text-stroke:18px #fff;paint-order:stroke fill;letter-spacing:.03em;word-spacing:.16em;text-shadow:0 8px 0 rgba(27,51,90,.14);';
const G1 = ROUND === 1 ? WHITE : PALE, G2 = ROUND === 1 ? OFF : '#e9f3fe';
const COVER = ROUND === 1 ? 'What you actually get with my ManyChat alternative' : `What you actually get with my <span style="color:${DENIM}">ManyChat alternative</span>`;

const ff = ([fam, w, , extra = '']) => `font-family:'${fam}',sans-serif;font-weight:${w};${extra}`;
const arrow = (w, rot = 0, color = DENIM) => `<svg style="flex:none;rotate:${rot}deg" width="${w}" height="${w * 0.6}" viewBox="0 0 100 60"><path d="M4 44 C 30 54, 62 46, 88 18" fill="none" stroke="${color}" stroke-width="5" stroke-linecap="round"/><path d="M70 16 L90 15 L86 34" fill="none" stroke="${color}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

function slides([, H, B, Hd, F]) {
  const h = ff(H) + STICK, b = ff(B), hand = ff(Hd), fun = ff(F);
  // flowing column layout: blocks stack with gaps, so a bigger font pushes the rest down instead of colliding
  const col = (bg, inner) => `<div class="s" style="background:${bg}"><div class="col">${inner}</div></div>`;
  const note = (text, size, color, arrowRot = -10) => `<div class="t hand" style="display:flex;align-items:center;gap:22px;${hand};font-size:${size}px;line-height:1.12;color:${color}"><span style="white-space:nowrap">${text}</span>${arrow(150, arrowRot, DENIM)}</div>`;
  return [
    // 1 cover: headline + fun word on a sticker + handwritten line
    col(G1, `<div class="t" style="${h};font-size:110px;line-height:1.08">${COVER}</div>
      <div><div class="t fit" style="display:inline-block;white-space:nowrap;background:${NAVY};color:#fff;border-radius:44px;padding:34px 56px 40px;${fun};font-size:116px;line-height:1;rotate:-3deg">$6 a month</div></div>
      ${note('all in one download', 76, DENIM)}
      <div class="t" style="margin-top:auto;${b};font-size:42px;line-height:1.3">Swipe for the full list →</div>`),
    // 2 checklist
    col(G2, `<div class="t" style="${h};font-size:92px;line-height:1.05">What you’ll set up, with Claude’s help:</div>
      <div>${[
        ['Your own reply bot', 'answers comments with a DM, day and night'],
        ['An inbox dashboard', 'every comment and DM in one place'],
        ['Email signups', 'each keyword adds people to your list'],
        ['A $6 server', 'that keeps it all running'],
      ].map(([t, s]) => `<div style="display:flex;gap:30px;align-items:flex-start;padding:24px 0;border-bottom:3px solid rgba(27,51,90,.12)"><span style="flex:none;width:62px;height:62px;margin-top:6px;border-radius:50%;background:${POWDER};color:${NAVY};display:flex;align-items:center;justify-content:center;font:800 38px/1 sans-serif">✓</span><span class="t" style="${b};font-size:48px;line-height:1.22"><strong style="font-weight:700">${t}</strong><br><span style="font-size:40px;opacity:.82">${s}</span></span></div>`).join('')}</div>
      <div style="margin-top:auto">${note('no code to write', 72, DENIM, 0)}</div>`),
    // 3 paragraph + side comment on a card
    col(PALE, `<div class="t" style="${h};font-size:96px;line-height:1.05">What it can’t do:</div>
      <div class="t" style="${b};font-size:48px;line-height:1.34">DMs on TikTok or WhatsApp. TikTok comments land in your inbox, but you paste those replies in yourself.</div>
      <div class="t" style="${b};font-size:48px;line-height:1.34">You also need a paid Claude plan for the setup and any changes.</div>
      <div style="margin-top:auto;background:#fff;border-radius:34px;padding:44px 52px;box-shadow:0 18px 40px rgba(27,51,90,.12)">
        <div class="t hand" style="${hand};font-size:76px;line-height:1.15;color:${NAVY}">need those DMs?<br>stay on ManyChat</div></div>`),
  ];
}

const only = process.argv[2]?.split(',').map(Number);
const fams = [...new Set(SETS.flatMap((s) => s.slice(1).map((f) => f[2])))];
const css = `*{margin:0;padding:0;box-sizing:border-box}body{background:#fff}
.s{position:relative;width:1080px;height:1440px;overflow:hidden;color:${NAVY}}.col{position:absolute;inset:100px 80px 90px;display:flex;flex-direction:column;gap:56px}`;
const html = `<!doctype html><meta charset="utf8"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?${fams.map((f) => 'family=' + f).join('&')}&display=block"><style>${css}</style>${SETS.map((s, i) => `<div data-set="${i + 1}">${slides(s).join('')}</div>`).join('')}`;
const tmp = path.join(OUT, '.render.html');
writeFileSync(tmp, html);

const br = await launch(); const p = await br.newPage();
await p.setViewport({ width: 1080, height: 1440 });
await p.goto(fileUrl(tmp), { waitUntil: 'networkidle0', timeout: 120000 }); await p.evaluate(() => document.fonts.ready);
await p.evaluate(() => document.querySelectorAll('.fit').forEach((e) => { let fs = parseFloat(e.style.fontSize); while (e.getBoundingClientRect().width > 900 && fs > 60) e.style.fontSize = (fs -= 4) + 'px'; }));

// checks: every font actually loaded; handwriting never overlaps other text; nothing runs off the slide
const report = await p.evaluate((sets) => {
  const loaded = new Set([...document.fonts].filter((f) => f.status === 'loaded').map((f) => f.family.replace(/"/g, '')));
  const missing = sets.flatMap((s, i) => s.slice(1).filter((f) => !loaded.has(f[0])).map((f) => `set ${i + 1}: ${f[0]}`));
  const problems = [];
  document.querySelectorAll('.s').forEach((sl, k) => {
    const R = sl.getBoundingClientRect(), tag = `set ${Math.floor(k / 3) + 1} slide ${k % 3 + 1}`;
    const ts = [...sl.querySelectorAll('.t')].map((e) => [e, e.getBoundingClientRect()]);
    for (const [e, r] of ts) if (r.right > R.right - 40 || r.bottom > R.bottom - 40 || r.left < R.left + 40) problems.push(`${tag}: off-slide "${e.textContent.trim().slice(0, 25)}"`);
    for (const [e, r] of ts.filter(([e]) => e.classList.contains('hand')))
      for (const [o, q] of ts) if (o !== e && !o.contains(e) && !e.contains(o) && r.left < q.right && q.left < r.right && r.top < q.bottom && q.top < r.bottom) problems.push(`${tag}: hand overlaps "${o.textContent.trim().slice(0, 25)}"`);
  });
  return { missing, problems };
}, SETS);
console.log(JSON.stringify(report, null, 1));

const els = await p.$$('.s');
for (let k = 0; k < els.length; k++) { const n = Math.floor(k / 3) + 1; if (!only || only.includes(n)) await els[k].screenshot({ path: path.join(OUT, `set-${n}-slide-${k % 3 + 1}.png`) }); }

// per-set strip + the numbered comparison sheet (2 columns x 4 rows, three slides per set)
const img = (n, m) => fileUrl(path.join(OUT, `set-${n}-slide-${m}.png`));
const label = (s, i) => `<div class="lab"><span class="num">${i + 1}</span><span class="nm">${s[0]}</span><div class="fl">Headline: <b>${s[1][0]}</b> · Text: <b>${s[2][0]}</b><br>Notes: <b>${s[3][0]}</b> · Fun: <b>${s[4][0]}</b></div></div>`;
const block = (s, i, tw) => `<div class="blk">${label(s, i)}<div class="row">${[1, 2, 3].map((m) => `<img src="${img(i + 1, m)}" style="width:${tw}px">`).join('')}</div></div>`;
const sheetCss = `*{margin:0;padding:0;box-sizing:border-box}body{background:#eef3f9;font-family:Arial,sans-serif;color:${NAVY}}
.blk{background:#fff;border-radius:22px;padding:22px}.row{display:flex;gap:12px}.row img{display:block;border-radius:10px;border:1px solid #dde6f0}
.lab{display:flex;flex-wrap:wrap;align-items:center;gap:6px 16px;margin-bottom:16px}.num{width:64px;height:64px;border-radius:50%;background:${NAVY};color:#fff;display:flex;align-items:center;justify-content:center;font:700 38px Arial}
.nm{font:700 34px Arial}.fl{width:100%;font-size:24px;line-height:1.35}`;
const shot = async (file, body, width) => {
  const f = path.join(OUT, '.sheet.html'); writeFileSync(f, `<!doctype html><meta charset="utf8"><style>${sheetCss}</style>${body}`);
  await p.setViewport({ width, height: 800 }); await p.goto(fileUrl(f), { waitUntil: 'load' });
  await p.screenshot({ path: path.join(OUT, file), fullPage: true, type: 'jpeg', quality: 88 });
};
for (let i = 0; i < SETS.length; i++) if (!only || only.includes(i + 1)) await shot(`set-${i + 1}.jpg`, `<div style="padding:24px">${block(SETS[i], i, 540)}</div>`, 1740);
await shot('sheet.jpg', `<div style="padding:30px;display:grid;grid-template-columns:1fr 1fr;gap:28px">${SETS.map((s, i) => block(s, i, 300)).join('')}</div>`, 2070);
await br.close();
console.log(OUT);
