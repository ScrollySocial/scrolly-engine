// Product roundup carousel template: "small businesses I loved so much I had to share".
// Fill a roundup.json (copy sample.json), then render. One account per slide; past 17 accounts the extras pair up
// two to a slide so the post stays inside Instagram's 20-slide limit (cover + hook + picks + CTA).
// Look: the zine look approved 2026-12-10 (Anton caps, big numbers, bar labels, clean framed images with a flat offset
// shadow, paper / navy / sky backgrounds, paper grain). Clean edges only, no handwriting, no italic accent words.
//
// Usage (from automation/carousels):
//   node templates/roundup/render.mjs templates/roundup/sample.json        (preview with placeholders)
//   node templates/roundup/render.mjs posts/<id>/roundup.json [2,5]        (a real post; optional slide numbers)
// Writes slide-NN.png + overview.png + preview.html to OneDrive/Scrolly Media/exports/carousels/<id>/.
import path from 'node:path';
import { mkdirSync, writeFileSync, readdirSync, rmSync, existsSync, readFileSync } from 'node:fs';
import { fileUrl, launch, readJson, esc, cfg } from '../../lib/common.mjs';

const file = path.resolve(process.argv[2] || 'templates/roundup/sample.json');
const R = readJson(file);
const base = path.dirname(file);
const only = process.argv[3] ? process.argv[3].split(',').map(Number) : null;

const NAVY = '#0a1930', SKY = '#4da3ff', PAPER = '#f1efea';
const fonts = 'https://fonts.googleapis.com/css2?family=Jost:wght@400;500;600;700;800;900&family=Anton&display=block';
const AN = "font-family:Anton,sans-serif;line-height:.9;letter-spacing:.005em";
const T = {
  paper: { bg: PAPER, num: SKY, title: NAVY, sub: NAVY, barBg: NAVY, barC: '#fff', line: NAVY, shad: SKY, blob: SKY, card: '#fff', cardC: NAVY },
  navy: { bg: NAVY, num: SKY, title: '#fff', sub: '#fff', barBg: SKY, barC: NAVY, line: '#fff', shad: SKY, blob: '#1d335a', card: PAPER, cardC: NAVY },
  sky: { bg: SKY, num: NAVY, title: NAVY, sub: NAVY, barBg: NAVY, barC: '#fff', line: NAVY, shad: NAVY, blob: 'color-mix(in srgb,#fff 38%,#4da3ff)', card: '#fff', cardC: NAVY },
};
const ROTATE = ['paper', 'navy', 'sky'];

const css = `*{margin:0;padding:0;box-sizing:border-box}body{background:#fff}
.s{position:relative;width:1080px;height:1440px;overflow:hidden;font-family:Jost,sans-serif;color:${NAVY}}
.ab{position:absolute}.fit{overflow:hidden}
.ph{width:100%;height:100%;display:flex;align-items:center;justify-content:center;text-align:center;padding:30px;
  background:repeating-linear-gradient(45deg,#dfe7f1 0 28px,#eef2f7 28px 56px);color:#5a6b85;font-weight:600;font-size:38px;line-height:1.2}`;
const grain = `<svg class="ab" style="inset:0;width:100%;height:100%;z-index:20;pointer-events:none;mix-blend-mode:multiply;opacity:.22"><filter id="g"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="3" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 .5  0 0 0 0 .45  0 0 0 0 .4  0 0 0 .6 0"/></filter><rect width="100%" height="100%" filter="url(#g)"/></svg>`;
const aster = (x, y, w, c) => `<svg class="ab" viewBox="0 0 100 100" style="left:${x}px;top:${y}px;width:${w}px;z-index:7"><g stroke="${c}" stroke-width="9" stroke-linecap="round"><path d="M50 8V92M14 29L86 71M14 71L86 29"/></g></svg>`;
const blob = (x, y, w, c) => `<div class="ab" style="left:${x}px;top:${y}px;width:${w}px;height:${w}px;border-radius:50%;background:${c};z-index:1"></div>`;
const tag = (x, y, text, bg, c, rot = 0) => `<div class="ab" style="left:${x}px;top:${y}px;rotate:${rot}deg;background:${bg};color:${c};font-weight:700;font-size:46px;letter-spacing:.02em;text-transform:uppercase;padding:12px 28px;z-index:9;white-space:nowrap">${esc(text)}</div>`;
const slide = (t, html) => `<div class="s" style="background:${t.bg}">${html}${grain}</div>`;

// An image (path relative to the roundup.json, or absolute), or a striped placeholder that says what goes there.
const img = (src, focus, hint) => {
  if (!src) return `<div class="ph">${esc(hint)}</div>`;
  const p = path.isAbsolute(src) ? src : path.join(base, src);
  if (!existsSync(p)) return `<div class="ph">missing file:<br>${esc(src)}</div>`;
  return `<img src="${fileUrl(p)}" style="width:100%;height:100%;object-fit:cover;object-position:${focus || '50% 0%'};display:block">`;
};
const frame = (x, y, w, h, t, inner, { rot = 0, z = 3 } = {}) =>
  `<div class="ab" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px;rotate:${rot}deg;border:6px solid ${t.line};box-shadow:14px 14px 0 ${t.shad};background:#fff;overflow:hidden;z-index:${z}">${inner}</div>`;
const polaroid = (x, y, w, inner, rot) =>
  `<div class="ab" style="left:${x}px;top:${y}px;width:${w}px;rotate:${rot}deg;background:#fff;padding:22px 22px 80px;box-shadow:0 20px 34px rgba(10,25,48,.3);z-index:4"><div style="width:100%;aspect-ratio:1;overflow:hidden">${inner}</div></div>`;
const tape = (x, y, rot = -6, w = 170) => `<span class="ab" style="left:${x}px;top:${y}px;width:${w}px;height:52px;rotate:${rot}deg;background:color-mix(in srgb,${SKY} 60%,transparent);z-index:8"></span>`;
// Phone with a screenshot of their Instagram profile or a post (tall screenshot, shown from the top).
const phone = (x, y, w, t, inner, rot = 3) => {
  const h = Math.round(w * 2.05);
  return `<div class="ab" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px;rotate:${rot}deg;background:${NAVY};border-radius:${w * 0.15}px;padding:${w * 0.045}px;box-shadow:14px 14px 0 ${t.shad};z-index:4;${t === T.navy ? 'outline:5px solid #fff;outline-offset:-1px' : ''}">
    <div style="position:relative;width:100%;height:100%;border-radius:${w * 0.11}px;overflow:hidden;background:#fff">${inner}
      <div style="position:absolute;left:50%;top:${w * 0.03}px;translate:-50% 0;width:${w * 0.3}px;height:${w * 0.075}px;border-radius:99px;background:${NAVY}"></div></div></div>`;
};
// Heading: big number + @handle (shrinks to fit one line) + business name under it.
const head = (n, p, t, { x = 60, y = 50, w = 960, numSize = 300, handleSize = 104 } = {}) => `<div class="ab" style="left:${x}px;top:${y}px;width:${w}px;z-index:5;display:flex;gap:30px;align-items:flex-start">
    <div style="${AN};font-size:${numSize}px;line-height:.8;color:${t.num}">${n}</div>
    <div style="flex:1;min-width:0;padding-top:4px">
      <div class="handle" style="${AN};font-size:${handleSize}px;color:${t.title};white-space:nowrap">@${esc(p.handle || 'handle')}</div>
      ${p.name ? `<div style="font-weight:700;font-size:${Math.round(handleSize * 0.44)}px;line-height:1.15;color:${t.sub};margin-top:14px">${esc(p.name)}</div>` : ''}
    </div></div>`;
const bar = (x, y, w, text, t) => `<div class="ab fit" style="left:${x}px;top:${y}px;max-width:${w}px;background:${t.barBg};color:${t.barC};font-weight:600;font-size:42px;line-height:1.2;padding:14px 28px;z-index:6" data-fit="what">${esc(text)}</div>`;
const why = (x, y, w, h, text, t, fs = 50) => `<div class="ab fit" style="left:${x}px;top:${y}px;width:${w}px;max-height:${h}px;background:${t.card};color:${t.cardC};padding:36px 42px;font-weight:600;font-size:${fs}px;line-height:1.18;box-shadow:14px 14px 0 ${t.shad};z-index:6" data-fit="why">${esc(text)}</div>`;

const LAYOUTS = {
  // One big framed photo or screenshot.
  frame: (n, p, t) => `${head(n, p, t)}
    ${bar(60, 340, 960, p.what, t)}
    ${blob(560, 760, 680, t.blob)}
    ${frame(60, 460, 960, 600, t, img(p.images?.[0], p.focus, `photo of @${p.handle || 'handle'}'s product\n(4:3, landscape)`))}
    ${why(60, 1120, 960, 280, p.why, t, 48)}`,
  // Their Instagram on a phone (a profile or post screenshot), reason on the left.
  phone: (n, p, t) => `${head(n, p, t)}
    ${blob(480, 520, 760, t.blob)}
    ${phone(580, 380, 440, t, img(p.images?.[0], p.focus || '50% 0%', `screenshot of @${p.handle || 'handle'}'s Instagram`))}
    ${bar(60, 420, 470, p.what, t)}
    ${why(60, 760, 480, 560, p.why, t, 50)}
    ${aster(80, 1340, 70, t.num)}`,
  // Two or three product photos as polaroids.
  polaroids: (n, p, t) => {
    const ims = (p.images?.length ? p.images : [null, null, null]).slice(0, 3);
    const spots = ims.length === 3 ? [[50, 470, 380, -5], [370, 520, 380, 3], [690, 460, 360, -2]] : ims.length === 2 ? [[70, 470, 480, -4], [530, 500, 480, 3]] : [[250, 450, 580, -2]];
    return `${head(n, p, t)}
      ${bar(60, 340, 960, p.what, t)}
      ${ims.map((s, i) => polaroid(...spots[i].slice(0, 3), img(s, p.focus, 'product photo\n(square)'), spots[i][3]) + tape(spots[i][0] + spots[i][2] / 2 - 85, spots[i][1] - 22, i % 2 ? 5 : -5)).join('')}
      ${why(60, 1110, 960, 290, p.why, t, 48)}`;
  },
};
// Two accounts on one slide (used only when there are more than 17).
const pairSlide = (n1, p1, n2, p2, t) => {
  const half = (n, p, y) => `${head(n, p, t, { y, numSize: 200, handleSize: 76 })}
    ${frame(60, y + 200, 430, 430, t, img(p.images?.[0], p.focus, `photo of @${p.handle || 'handle'}`))}
    <div class="ab fit" style="left:540px;top:${y + 200}px;width:480px;height:440px;color:${t.title};font-weight:600;font-size:46px;line-height:1.2;z-index:5" data-fit="why">${esc(p.why)}</div>`;
  return `${half(n1, p1, 40)}<div class="ab" style="left:60px;top:718px;width:960px;height:6px;background:${t.line};opacity:.25"></div>${half(n2, p2, 760)}`;
};

// ---------- build the slide list ----------
const picks = R.picks || [];
const MAX_SINGLE = 17;
const singles = Math.max(0, Math.min(picks.length, 2 * MAX_SINGLE - picks.length));
if (picks.length > 2 * MAX_SINGLE) throw new Error(`${picks.length} picks: 34 is the most that fits in 20 slides.`);
const N = R.cover?.big ?? String(picks.length);
const pickImgs = (R.cover?.images || picks.flatMap((p) => p.images || [])).slice(0, 3);
const coverShots = [0, 1, 2].map((i) => img(pickImgs[i], null, ''));
const slides = [];

// 1 Cover: giant number, the promise, three of the picks' photos.
slides.push(slide(T.paper, `
  ${blob(520, 830, 700, SKY)}
  <div class="ab" style="left:60px;top:60px;${AN};font-size:400px;line-height:.8;color:${SKY};z-index:4">${esc(N)}</div>
  <div class="ab" style="left:62px;top:${400 + 20}px;width:960px;${AN};font-size:150px;line-height:.92;color:${NAVY};text-transform:uppercase;z-index:4">${(R.cover?.lines || ['small shops', "I can't stop", 'sharing']).map(esc).join('<br>')}</div>
  ${frame(80, 960, 400, 400, T.paper, coverShots[0], { rot: -5, z: 3 })}
  ${frame(420, 900, 360, 360, T.paper, coverShots[1], { rot: 4, z: 4 })}
  ${frame(680, 1020, 340, 340, T.paper, coverShots[2], { rot: -3, z: 5 })}
  ${R.cover?.bar ? tag(60, 870, R.cover.bar, NAVY, '#fff', -2).replace('z-index:9', 'z-index:9') : ''}
  ${aster(900, 110, 90, NAVY)}`));

// 2 Second hook: her words, as a format change.
slides.push(slide(T.navy, `
  <div class="ab" style="left:60px;top:110px;width:960px;${AN};font-size:132px;line-height:.95;color:#fff;text-transform:uppercase;z-index:4">${esc(R.hook2?.top || 'I spend hours every week on small business accounts')}</div>
  <div class="ab fit" style="left:60px;top:840px;width:900px;max-height:400px;background:${PAPER};color:${NAVY};padding:52px 58px;font-weight:700;font-size:62px;line-height:1.12;z-index:4;box-shadow:14px 14px 0 ${SKY}" data-fit="hook2">${esc(R.hook2?.card || 'These are the ones I loved SO much I had to share with you.')}</div>
  ${tag(500, 1290, R.hook2?.tag || 'swipe + go follow', SKY, NAVY, -3)}
  ${aster(900, 700, 90, SKY)}`));

// 3 .. : one account per slide, layouts rotate so no two in a row match; backgrounds rotate paper / navy / sky.
const autoLayout = (p, prev) => {
  if (p.layout) return p.layout;
  const want = (p.images?.length || 0) >= 2 ? 'polaroids' : p.kind === 'screenshot' ? 'phone' : 'frame';
  if (want !== prev) return want;
  return ['frame', 'phone', 'polaroids'].find((l) => l !== prev && (l !== 'polaroids' || (p.images?.length || 0) !== 1));
};
let prev = null, k = 0;
for (let i = 0; i < singles; i++) {
  const lay = autoLayout(picks[i], prev);
  slides.push(slide(T[ROTATE[k++ % 3]], LAYOUTS[lay](i + 1, picks[i], T[ROTATE[(k - 1) % 3]])));
  prev = lay;
}
for (let i = singles; i < picks.length; i += 2) {
  const t = T[ROTATE[k++ % 3]];
  slides.push(slide(t, pairSlide(i + 1, picks[i], i + 2, picks[i + 1] || {}, t)));
}

// Last: follow CTA (Mercedes 2026-12-10: "follow me for more small business content"). Set cta.keyword to swap the
// Follow button for a comment-word box instead. cta.ask = the card asking for shops to feature next (false hides it).
const cta = R.cta || {};
const followBtn = `<div class="ab" style="left:60px;top:1250px;display:flex;align-items:center;gap:30px;z-index:5">
    <div style="background:${NAVY};color:#fff;font-weight:700;font-size:72px;line-height:1;padding:30px 80px 34px;border-radius:24px;box-shadow:12px 12px 0 #fff">Follow</div>
    ${aster(0, 0, 80, NAVY).replace('class="ab" ', '').replace(/left:0px;top:0px;/, '')}</div>`;
const keywordBox = `<div class="ab" style="left:60px;top:1230px;background:${NAVY};color:#fff;padding:22px 34px 26px;z-index:5">
    <div style="${AN};font-size:96px;line-height:1">Comment ${esc(cta.keyword)}</div>
    <div style="font-weight:600;font-size:40px;margin-top:8px">${esc(cta.line || '')}</div></div>`;
slides.push(slide(T.sky, `
  <div class="ab" style="left:60px;top:80px;width:960px;${AN};font-size:130px;line-height:.92;color:${NAVY};text-transform:uppercase;z-index:4">${esc(cta.title || 'Follow me for more small business content')}</div>
  ${frame(160, 470, 760, 440, T.sky, `<div style="display:grid;grid-template-columns:repeat(3,1fr);grid-auto-rows:1fr;height:100%;gap:6px;background:${NAVY}">${picks.slice(0, 6).map((p) => `<div style="overflow:hidden">${img(p.images?.[0], p.focus, '')}</div>`).join('')}</div>`, { rot: -2 })}
  ${cta.ask === false ? '' : `<div class="ab fit" style="left:60px;top:990px;width:960px;max-height:200px;background:#fff;color:${NAVY};rotate:-1.5deg;padding:30px 42px;font-weight:700;font-size:52px;line-height:1.15;box-shadow:14px 14px 0 ${NAVY};z-index:6" data-fit="ask">${esc(cta.ask || 'Who should I share next? Comment a handmade shop you love.')}</div>`}
  ${cta.keyword ? keywordBox : followBtn}`));

if (slides.length > 20) throw new Error(`${slides.length} slides: Instagram allows 20.`);

// ---------- render ----------
const id = R.id || path.basename(base);
const P = cfg('media').photosDir;
const out = path.join(path.dirname(P), 'exports/carousels', id);
const work = path.join(P, 'scrapbook', id);
mkdirSync(out, { recursive: true });
mkdirSync(work, { recursive: true });
if (!only) for (const f of readdirSync(out)) if (/^slide-\d+\.png$/.test(f)) rmSync(path.join(out, f));

const browser = await launch();
const problems = [];
const names = [];
for (const [i, body] of slides.entries()) {
  const n = i + 1, name = `slide-${String(n).padStart(2, '0')}.png`;
  names.push(name);
  if (only && !only.includes(n)) continue;
  const f = path.join(work, `slide-${n}.html`);
  writeFileSync(f, `<!doctype html><html><head><meta charset="utf-8"><link rel="stylesheet" href="${fonts}"><style>${css}</style></head><body>${body}</body></html>`);
  const p = await browser.newPage();
  await p.setViewport({ width: 1080, height: 1440 });
  await p.goto(fileUrl(f), { waitUntil: 'networkidle0' });
  await p.evaluate(() => document.fonts.ready);
  const issues = await p.evaluate(() => {
    for (const h of document.querySelectorAll('.handle')) { let fs = parseFloat(getComputedStyle(h).fontSize); while (h.scrollWidth > h.clientWidth && fs > 56) h.style.fontSize = (fs -= 2) + 'px'; }
    const bad = [];
    for (const h of document.querySelectorAll('.handle')) if (h.scrollWidth > h.clientWidth + 1) bad.push('handle too long: ' + h.textContent);
    for (const e of document.querySelectorAll('.fit')) if (e.scrollHeight > e.clientHeight + 2 || e.scrollWidth > e.clientWidth + 2) bad.push(`${e.dataset.fit} text doesn't fit: "${e.textContent.trim().slice(0, 50)}..."`);
    return bad;
  });
  issues.forEach((m) => problems.push(`slide ${n}: ${m}`));
  await p.screenshot({ path: path.join(out, name), clip: { x: 0, y: 0, width: 1080, height: 1440 } });
  await p.screenshot({ path: path.join(work, name.replace('.png', '.jpg')), type: 'jpeg', quality: 80, clip: { x: 0, y: 0, width: 1080, height: 1440 } }); // embedded in preview.html
  await p.close();
}

// overview.png (all slides in a grid) + preview.html (phone swipe + caption)
const cols = 5, tw = 270, th = 360, rows = Math.ceil(names.length / cols);
const ov = await browser.newPage();
await ov.setViewport({ width: cols * (tw + 12) + 12, height: rows * (th + 12) + 12 });
const ovFile = path.join(work, 'overview.html');
writeFileSync(ovFile, `<body style="margin:0;background:#ddd;display:grid;grid-template-columns:repeat(${cols},${tw}px);gap:12px;padding:12px">${names.map((f) => `<img src="${fileUrl(path.join(out, f))}" style="width:${tw}px;height:${th}px">`).join('')}</body>`);
await ov.goto(fileUrl(ovFile), { waitUntil: 'networkidle0' });
await new Promise((r) => setTimeout(r, 300));
await ov.screenshot({ path: path.join(out, 'overview.png'), fullPage: true });
await browser.close();

const inline = (f) => { const j = path.join(work, f.replace('.png', '.jpg')); return existsSync(j) ? 'data:image/jpeg;base64,' + readFileSync(j).toString('base64') : f; };
const list = picks.map((p, i) => `${i + 1}. @${p.handle}: ${p.what}`).join('\n');
R.caption = (R.caption || '').replaceAll('{n}', String(picks.length)).replaceAll('{list}', list);
const caption = [R.caption, (R.hashtags || []).join(' ')].filter(Boolean).join('\n\n');
writeFileSync(path.join(out, 'caption.txt'), caption + '\n');
writeFileSync(path.join(out, 'preview.html'), `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(id)}</title><style>
body{font:16px/1.5 system-ui,sans-serif;margin:0;background:#f4f4f5;color:#18181b}main{max-width:1200px;margin:0 auto;padding:24px 16px}
.phone{width:min(390px,100%);background:#fff;border-radius:18px;overflow:hidden;box-shadow:0 2px 12px rgba(0,0,0,.08);margin-bottom:28px}
.rail{display:flex;overflow-x:auto;scroll-snap-type:x mandatory}.rail img{width:100%;flex:none;scroll-snap-align:start}
.cap{padding:12px 14px;white-space:pre-wrap;font-size:15px}.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:12px}.grid img{width:100%;border-radius:8px}
</style></head><body><main><h1>${esc(id)}</h1><div class="phone"><div class="rail">${names.map((f) => `<img src="${inline(f)}">`).join('')}</div><div class="cap">${esc(caption)}</div></div>
<div class="grid">${names.map((f) => `<img src="${inline(f)}">`).join('')}</div></main></body></html>`);

console.log(`${slides.length} slides (${singles} single, ${picks.length - singles} paired) -> ${out}`);
if (problems.length) { console.log('FIX (split or shorten, never shrink):'); problems.forEach((m) => console.log('  ' + m)); process.exitCode = 1; }
