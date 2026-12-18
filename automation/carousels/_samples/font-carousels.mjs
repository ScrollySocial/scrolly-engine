// "Real-looking carousels with all four fonts" (Mercedes 2026-12-18): the same 6-slide Chat Manager carousel
// in several font sets, each = bold headline + cursive accent + Quicksand text + handwriting note, so she can
// pick a set by number. Her own downloads (Magic Seventies, Chocolate, bromello, Baby Aletha) load from fonts/;
// they're personal-use demos, so these are samples only until she buys the licences.
// Magic Seventies' swashes are alternate letters in the font's private-use slots: swash() switches on a curly first
// capital and a curled last letter per headline, like the font's own "The Magic Seventies" cover.
// Uses (read-only) the inbox screenshot and smartwatch photo from posts/2026-12-17-what-you-get-chat-manager/shots.
// Usage (from automation/carousels):  node _samples/font-carousels.mjs → _samples/font-carousels/set-N-slide-M.png, sheet.jpg
import path from 'node:path';
import { mkdirSync, writeFileSync, readdirSync } from 'node:fs';
import { fileUrl, launch, HERE } from '../lib/common.mjs';

const NAVY = '#1b335a', DENIM = '#3f93f2', POWDER = '#a6cffc', PALE = '#d9ebff', WHITE = '#ffffff';
const OUT = path.join(HERE, '_samples', process.env.SET ? 'font-carousels-' + process.env.SET : 'font-carousels'), FONTS = path.join(HERE, 'fonts');
const SHOT = (f) => fileUrl(path.join(HERE, 'posts', '2026-12-17-what-you-get-chat-manager', 'shots', f));
mkdirSync(OUT, { recursive: true });

// Magic Seventies alternates (glyph code points read from the font with fontTools, 2026-12-18)
const CAP = { W: 0xf061, M: 0xf03b, C: 0xf014, G: 0xf024, Y: 0xf06a, T: 0xf057, H: 0xf027, R: 0xf054, S: 0xf056, N: 0xf043, A: 0xf00e, E: 0xf01a, L: 0xf037, D: 0xf017, B: 0xf011, F: 0xf021, P: 0xf04c, K: 0xf032, V: 0xf05f };
const END = { e: 0xf07f, s: 0xf0ab, t: 0xf0b0, n: 0xf0a4, h: 0xf08d, m: 0xf0a0, a: 0xf075, d: 0xf07d, u: 0xf0b2, y: 0xf0be, k: 0xf093, l: 0xf09a, w: 0xf0b8, x: 0xf0bb, c: 0xf07a };
const swash = (text) => {
  // curly first capital of the headline, curled last letter of each line
  let t = text.replace(/^([A-Z])/, (m) => (CAP[m] ? String.fromCodePoint(CAP[m]) : m));
  return t.split('<br>').map((line) => line.replace(/([a-z])(?=[^a-z]*$)/, (m) => (END[m] ? String.fromCodePoint(END[m]) : m))).join('<br>');
};
const plain = (t) => t;

// font sets: [name, bold, cursive, hand]; font = [family, weight, size scale, extra css, text transform]
const MS = ['Magic Seventies', 400, 1.1, '', swash];
const SETS = [
  ['Magic Seventies + Chocolate', MS, ['Chocolate otf', 400, 1], ['Covered By Your Grace', 400, 1, 'word-spacing:.12em']],
  ['Magic Seventies + Allura', MS, ['Allura', 400, 1.05], ['Delicious Handrawn', 400, 1.05, 'word-spacing:.32em;letter-spacing:.01em']],
  ['Modak + Chocolate', ['Modak', 400, 0.95, 'letter-spacing:.01em', plain], ['Chocolate otf', 400, 1], ['Delicious Handrawn', 400, 1.05, 'word-spacing:.32em;letter-spacing:.01em']],
  ['Sniglet + bromello', ['Sniglet', 800, 0.9, '', plain], ['bromello-Regular', 400, 0.95], ['Gaegu', 700, 1, 'letter-spacing:-.03em;word-spacing:.05em']],
  ['Sniglet + Baby Aletha', ['Sniglet', 800, 0.9, '', plain], ['Baby Aletha', 400, 1.05], ['Covered By Your Grace', 400, 1, 'word-spacing:.12em']],
  ['Modak + Dancing Script', ['Modak', 400, 0.95, 'letter-spacing:.01em', plain], ['Dancing Script', 600, 1], ['Gaegu', 700, 1, 'letter-spacing:-.03em;word-spacing:.05em']],
];
// SET=seventies: she "100% loves" Magic Seventies (2026-12-18), so it's fixed as the headline and every other
// download gets a turn as the cursive or the notes (Little works as notes: handwritten caps).
const COV = ['Covered By Your Grace', 400, 1, 'word-spacing:.12em'], DEL = ['Delicious Handrawn', 400, 1.05, 'word-spacing:.32em;letter-spacing:.01em'];
const GAE = ['Gaegu', 700, 1, 'letter-spacing:-.03em;word-spacing:.05em'], LIT = ['Little', 400, 1.0, 'letter-spacing:.02em'], ALE = ['Baby Aletha', 400, 1.3, 'word-spacing:.1em'];
const SEVENTIES = [
  ['Chocolate + Covered By Your Grace', MS, ['Chocolate otf', 400, 1], COV],
  ['bromello + Little', MS, ['bromello-Regular', 400, 0.95], LIT],
  ['Baby Aletha + Delicious Handrawn', MS, ['Baby Aletha', 400, 1.05], DEL],
  ['Christmas + Gaegu', MS, ['Christmas', 400, 0.95], GAE],
  ['Breathing + Covered By Your Grace', MS, ['Breathing Personal Use Only', 400, 0.9], COV],
  ['Farmhouse + Little', MS, ['Farmhouse', 400, 0.9], LIT],
  ['Shorelines Script + Delicious Handrawn', MS, ['Shorelines Script Bold', 400, 0.9], DEL],
  ['Chocolate + Baby Aletha', MS, ['Chocolate otf', 400, 1], ALE],
];
// SET=picks: from her downloads she marked 1 Awesome Lathusca, 2 Baby Aletha, 3 Breathing, 10 Shorelines, 11 bromello
// (2026-12-18). Magic Seventies stays the headline. Lathusca (light caps, demo has no ? or $) gets the comment word.
// Breathing and Shorelines are sized up so they stay readable on a phone. The Shorelines demo has no capitals.
const LAT = ['Awesome Lathusca', 400, 1.05, 'letter-spacing:.02em'], BRO = ['bromello-Regular', 400, 1.05, 'word-spacing:.08em'];
const PICKS = [
  ['Breathing + Baby Aletha + Lathusca', MS, ['Breathing Personal Use Only', 400, 1.15], ALE, LAT],
  ['Shorelines + bromello + Lathusca', MS, ['Shorelines Script Bold', 400, 1.15], BRO, LAT],
  ['bromello + Baby Aletha', MS, ['bromello-Regular', 400, 1], ALE],
  ['Baby Aletha + bromello', MS, ['Baby Aletha', 400, 1.15], BRO],
  ['Breathing + bromello', MS, ['Breathing Personal Use Only', 400, 1.15], BRO],
  ['Shorelines + Baby Aletha + Lathusca', MS, ['Shorelines Script Bold', 400, 1.15], ALE, LAT],
];
// SET=decide: her shortlist 2026-12-18. Cursive = Chocolate, bromello or Baby Aletha; notes = Little or Covered By Your Grace.
const CHO = ['Chocolate otf', 400, 1], BRC = ['bromello-Regular', 400, 0.95], BAC = ['Baby Aletha', 400, 1.05];
const DECIDE = [
  ['Chocolate + Little', MS, CHO, LIT], ['Chocolate + Covered By Your Grace', MS, CHO, COV],
  ['bromello + Little', MS, BRC, LIT], ['bromello + Covered By Your Grace', MS, BRC, COV],
  ['Baby Aletha + Little', MS, BAC, LIT], ['Baby Aletha + Covered By Your Grace', MS, BAC, COV],
];
// SET=notes: she likes Little's readability and Covered By Your Grace's handwritten feel (2026-12-18), so: mixed-case
// handwriting fonts that stay readable. SET=para: Quicksand against three other rounded/soft paragraph fonts.
const NOTES = [
  ['Little (now)', MS, CHO, LIT], ['Covered By Your Grace (now)', MS, CHO, COV],
  ['Playpen Sans', MS, CHO, ['Playpen Sans', 500, 0.85]], ['Caveat', MS, CHO, ['Caveat', 600, 1.05]],
  ['Gloria Hallelujah', MS, CHO, ['Gloria Hallelujah', 400, 0.8]], ['Mynerve', MS, CHO, ['Mynerve', 400, 0.95]],
  ['Kalam', MS, CHO, ['Kalam', 400, 0.9]], ['Shantell Sans', MS, CHO, ['Shantell Sans', 500, 0.82]],
];
const PARA = [
  ['Quicksand (now)', MS, CHO, COV, null, ['Quicksand', 600, 700]], ['Nunito', MS, CHO, COV, null, ['Nunito', 600, 800]],
  ['Varela Round', MS, CHO, COV, null, ['Varela Round', 400, 400]], ['Outfit', MS, CHO, COV, null, ['Outfit', 400, 600]],
];
// SET=caps: she asked for Covered By Your Grace in all caps (2026-12-18), next to the other finalists.
const CAPS = [
  ['Covered By Your Grace, all caps', MS, CHO, ['Covered By Your Grace', 400, 1.08, 'text-transform:uppercase;letter-spacing:.02em;word-spacing:-.02em']],
  ['Little', MS, CHO, LIT], ['Covered By Your Grace', MS, CHO, COV], ['Mynerve', MS, CHO, ['Mynerve', 400, 0.95]],
];
const LIST = { caps: CAPS, seventies: SEVENTIES, picks: PICKS, decide: DECIDE, notes: NOTES, para: PARA }[process.env.SET] || SETS;
const css = (f, px) => `font-family:'${f[0]}';font-weight:${f[1]};font-size:${Math.round(px * f[2])}px;${f[3] || ''}`;
const arrow = (w, rot = 0, color = DENIM) => `<svg style="flex:none;rotate:${rot}deg" width="${w}" height="${w * 0.6}" viewBox="0 0 100 60"><path d="M4 44 C 30 54, 62 46, 88 18" fill="none" stroke="${color}" stroke-width="5" stroke-linecap="round"/><path d="M70 16 L90 15 L86 34" fill="none" stroke="${color}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

function carousel([, B, C, Hd, CAPF, P = ['Quicksand', 600, 700]]) {
  const bold = (text, px, extra = '') => `<div class="t fit" style="${css(B, px)};line-height:1.06;${extra}">${B[4](text)}</div>`;
  const cur = (text, px, color = DENIM, extra = '') => `<div class="t fit" style="${css(C, px)};line-height:1.05;color:${color};${extra}">${text}</div>`;
  const body = (text, px = 46, extra = '') => `<div class="t" style="font-family:'${P[0]}';font-weight:${P[1]};font-size:${px}px;line-height:1.36;${extra}">${text}</div>`;
  const hand = (text, px, color = DENIM, rot = -10, extra = '') => `<div class="t fit hand" style="display:flex;align-items:center;gap:20px;${css(Hd, px)};line-height:1.12;color:${color};${extra}"><span style="white-space:nowrap">${text}</span>${rot === null ? '' : arrow(140, rot, color)}</div>`;
  const s = (bg, inner, ink = NAVY) => `<div class="s" style="background:${bg};color:${ink}"><div class="col">${inner}</div></div>`;
  return [
    // 1 cover
    s(PALE, `${bold('What you actually<br>get with my', 118)}${cur('ManyChat<br>&nbsp;&nbsp;alternative', 160, DENIM, 'margin-top:-18px')}
      <div style="margin-top:auto;display:flex;align-items:flex-end;gap:34px">
        <img src="${SHOT('watch.jpg')}" style="width:470px;height:560px;object-fit:cover;border-radius:28px;box-shadow:0 22px 44px rgba(27,51,90,.22);rotate:-3deg">
        <div style="padding-bottom:40px">${hand('all in one<br>download', 74, NAVY, null)}${arrow(150, 150, NAVY)}</div></div>`),
    // 2 second hook
    s(WHITE, `${body('Tired of ManyChat’s price going up every time you grow?', 52, 'max-width:820px')}
      ${bold('Replace it<br>for $6 a month', 132, 'margin-top:20px')}
      ${cur('the setup is all yours', 120, DENIM, 'margin-top:-6px')}
      <div style="margin-top:auto">${hand('swipe, I’ll show you', 68, DENIM, -8)}</div>`),
    // 3 checklist
    s(PALE, `${bold('What you’ll set up', 104)}
      <div>${[['Your own reply bot', 'answers comments with a DM, day and night'], ['An inbox', 'every comment and DM in one place'], ['Email signups', 'each keyword adds people to your list'], ['A $6 server', 'that keeps it all running']].map(([t, sub]) => `<div style="display:flex;gap:28px;align-items:flex-start;padding:22px 0;border-bottom:3px solid rgba(27,51,90,.12)"><span style="flex:none;width:60px;height:60px;margin-top:4px;border-radius:50%;background:${WHITE};color:${NAVY};display:flex;align-items:center;justify-content:center;font:800 36px/1 Quicksand">✓</span><div>${body(`<b style="font-weight:${P[2]}">${t}</b>`, 50)}${body(sub, 40, 'opacity:.8')}</div></div>`).join('')}</div>
      <div style="margin-top:auto">${hand('no code to write', 72, DENIM, -6)}</div>`),
    // 4 real screen
    s(WHITE, `${bold('Every comment<br>and DM, one place', 100)}
      <div style="position:relative;margin-top:10px"><img src="${SHOT('inbox.png')}" style="display:block;width:760px;height:760px;object-fit:cover;object-position:top;border-radius:28px;box-shadow:0 22px 50px rgba(27,51,90,.2)"></div>
      ${hand('the ones that need you are dark blue', 58, DENIM, -150, 'margin-top:-6px')}`),
    // 5 side comment, navy
    s(NAVY, `${bold('What it can’t do', 104, 'color:#fff')}
      ${body('DMs on TikTok or WhatsApp. TikTok comments land in your inbox, but you paste those replies in yourself.', 48, 'color:#fff')}
      ${body('You also need a paid Claude plan for the setup and any changes.', 48, 'color:#fff')}
      <div style="margin-top:auto">${hand('need those DMs?<br>stay on ManyChat', 78, POWDER, null)}</div>`, '#fff'),
    // 6 CTA
    s(PALE, `${cur('want the full guide?', 130, DENIM)}
      ${CAPF ? `${bold('Comment', 170, 'margin-top:10px')}<div class="t fit" style="${css(CAPF, 190)};line-height:1;margin-top:-20px">CHATTY</div>` : bold('Comment<br>CHATTY', 170, 'margin-top:10px')}
      ${body('I’ll DM you my guide to replacing ManyChat: what it does, what it costs and the setup traps.', 48, 'max-width:860px')}
      <div style="margin-top:auto">${hand('price goes up January 1st', 70, NAVY, null)}</div>`),
  ];
}

const google = ['Quicksand:wght@500;600;700', 'Modak', 'Sniglet:wght@800', 'Allura', 'Dancing+Script:wght@600', 'Gaegu:wght@700', 'Delicious+Handrawn', 'Covered+By+Your+Grace', 'Playpen+Sans:wght@500', 'Caveat:wght@600', 'Gloria+Hallelujah', 'Mynerve', 'Kalam', 'Shantell+Sans:wght@500', 'Nunito:wght@600;800', 'Varela+Round', 'Outfit:wght@400;600'];
const local = readdirSync(FONTS).filter((f) => /\.(otf|ttf)$/i.test(f)).map((f) => `@font-face{font-family:'${f.replace(/\.(otf|ttf)$/i, '')}';src:url('${fileUrl(path.join(FONTS, f))}')}`).join('');
const tmp = path.join(OUT, '.render.html');
writeFileSync(tmp, `<!doctype html><meta charset="utf8"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?${google.map((f) => 'family=' + f).join('&')}&display=block">
<style>${local}*{margin:0;padding:0;box-sizing:border-box}.s{position:relative;width:1080px;height:1440px;overflow:hidden}
.col{position:absolute;inset:96px 80px 86px;display:flex;flex-direction:column;gap:44px}.t{width:fit-content;max-width:100%}</style>${LIST.map((x) => carousel(x).join('')).join('')}`);

const br = await launch(); const p = await br.newPage();
await p.setViewport({ width: 1080, height: 1440 });
await p.goto(fileUrl(tmp), { waitUntil: 'networkidle0', timeout: 120000 }); await p.evaluate(() => document.fonts.ready);
// shrink any line wider than the slide, then check: fonts loaded, nothing overlaps, nothing runs off
await p.evaluate(() => document.querySelectorAll('.fit').forEach((e) => { const max = 920; let fs = parseFloat(getComputedStyle(e).fontSize); e.style.whiteSpace = 'nowrap'; while (e.scrollWidth > max && fs > 30) e.style.fontSize = (fs -= 3) + 'px'; e.style.whiteSpace = ''; }));
const per = 6;
console.log(JSON.stringify(await p.evaluate((per) => {
  const loaded = new Set([...document.fonts].filter((f) => f.status === 'loaded').map((f) => f.family.replace(/"/g, '')));
  const out = [];
  document.querySelectorAll('.s').forEach((sl, k) => {
    const tag = `set ${Math.floor(k / per) + 1} slide ${k % per + 1}`, R = sl.getBoundingClientRect();
    const ts = [...sl.querySelectorAll('.t, img')].filter((e) => !e.parentElement.closest('.t')).map((e) => [e, e.getBoundingClientRect()]);
    ts.forEach(([e, r], i) => {
      if (e.tagName !== 'IMG') { const fam = getComputedStyle(e).fontFamily.split(',')[0].replace(/"/g, '').trim(); if (!loaded.has(fam)) out.push(`${tag}: font not loaded ${fam}`); }
      if (r.right > R.right - 24 || r.bottom > R.bottom - 24 || r.left < R.left + 24) out.push(`${tag}: off-slide ${e.textContent?.slice(0, 20) || 'img'}`);
      ts.slice(i + 1).forEach(([o, q]) => { if (!e.contains(o) && !o.contains(e) && r.left < q.right && q.left < r.right && r.top < q.bottom - 10 && q.top < r.bottom - 10) out.push(`${tag}: overlap "${(e.textContent || 'img').slice(0, 14)}" / "${(o.textContent || 'img').slice(0, 14)}"`); });
    });
  });
  return out;
}, per)));
const els = await p.$$('.s');
for (let k = 0; k < els.length; k++) await els[k].screenshot({ path: path.join(OUT, `set-${Math.floor(k / per) + 1}-slide-${k % per + 1}.png`) });
// comparison sheet: one row per set, numbered
const img = (n, m) => fileUrl(path.join(OUT, `set-${n}-slide-${m}.png`));
const sheet = path.join(OUT, '.sheet.html');
writeFileSync(sheet, `<!doctype html><meta charset="utf8"><style>*{margin:0;box-sizing:border-box}body{background:#eef3f9;font-family:Arial,sans-serif;color:${NAVY};padding:24px}
.r{background:#fff;border-radius:22px;padding:18px 20px;margin-bottom:22px}.l{display:flex;align-items:center;gap:14px;margin-bottom:14px;font:700 30px Arial}.l small{font:400 20px Arial;color:#4a5f7f}
.n{width:56px;height:56px;border-radius:50%;background:${NAVY};color:#fff;display:flex;align-items:center;justify-content:center}.row{display:flex;gap:12px}.row img{width:300px;border-radius:10px;border:1px solid #dde6f0}</style>
${LIST.map(([name, b, c, h, cp], i) => `<div class="r"><div class="l"><span class="n">${i + 1}</span>${name}<small>bold ${b[0]} · cursive ${c[0].replace(/ otf|-Regular/, '')} · text Quicksand · notes ${h[0].replace(/-Regular/, '')}${cp ? ` · comment word ${cp[0]}` : ''}</small></div><div class="row">${[1, 2, 3, 4, 5, 6].map((m) => `<img src="${img(i + 1, m)}">`).join('')}</div></div>`).join('')}`);
await p.setViewport({ width: 1950, height: 800 }); await p.goto(fileUrl(sheet), { waitUntil: 'load' });
await p.screenshot({ path: path.join(OUT, 'sheet.jpg'), fullPage: true, type: 'jpeg', quality: 86 });
await br.close();
console.log(OUT);
