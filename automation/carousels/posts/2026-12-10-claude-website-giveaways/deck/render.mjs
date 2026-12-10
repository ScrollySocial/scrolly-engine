// Instagram carousel slides (1080x1440, 3:4) for the examples deck: every slide is a full-bleed PHONE screenshot
// (site opened at 390px wide), the giveaway left bright while the rest dims, and a white label card on top.
// Reads deck/picks.json + deck/finds (desktop finds give the text to look for); writes deck/slides/NN.png + notes.json.
// Usage (from automation/carousels): node posts/2026-12-10-claude-website-giveaways/deck/render.mjs
import path from 'node:path';
import { readFileSync, writeFileSync, mkdirSync, rmSync, existsSync } from 'node:fs';
import { fileUrl, launch, postDir } from '../../../lib/common.mjs';

const DIR = path.join(postDir('2026-12-10-claude-website-giveaways'), 'deck');
const NAVY = '#0a1930', SKY = '#4da3ff', PAPER = '#f1efea';
const W = 1080, H = 1440, PW = 390, PH = 520, K = W / PW; // phone viewport 390 wide; one slide shows 390x520 of it
export const G = {
  eyebrow: { n: 1, title: 'Eyebrow text', sub: 'Tiny spaced-out capitals on top of a heading.' },
  lines: { n: 2, title: 'Decorative lines', sub: "Little dividers that don't separate anything." },
  word: { n: 3, title: 'One word set apart', sub: 'In italics, in a new colour, or both.' },
  heroButtons: { n: 4, title: 'Two buttons in the hero', sub: 'One filled, one outlined.' },
  dashes: { n: 5, title: 'Em dashes', sub: 'Long dashes in sentence after sentence.' },
  arrows: { n: 6, title: 'An arrow on every button', sub: 'Even when it goes nowhere new.' },
  boxes: { n: 7, title: 'A box around everything', sub: 'Every point gets its own card.' },
  over: { n: 8, title: 'Over-explaining', sub: 'A little reassurance tucked into every sentence.' },
  tall: { n: 9, title: 'Sections taller than your screen', sub: 'You keep scrolling and it still hasn’t ended.' },
  checks: { n: 10, title: 'Checkmark promises', sub: 'A row of tiny reassurances under the buttons.' },
};
const fonts = 'https://fonts.googleapis.com/css2?family=Jost:wght@400;600;700&family=Anton&display=block';
const css = `*{margin:0;padding:0;box-sizing:border-box}body{width:${W}px;height:${H}px;overflow:hidden;position:relative;font-family:Jost,sans-serif}.ab{position:absolute}`;
const picks = JSON.parse(readFileSync(path.join(DIR, 'picks.json'), 'utf8'));
const finds = (s) => JSON.parse(readFileSync(path.join(DIR, 'finds', `${s}.json`), 'utf8'));
const domain = (u) => u.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '').replace('/uploads/examples/', '/').replace('.html', '');

// ---- slide pieces
const spot = ([x, y, w, h]) => {
  const l = Math.max(-20, x - 14), t = Math.max(-20, y - 12), r = Math.min(W + 20, x + w + 14), b = Math.min(H + 20, y + h + 12);
  return `<div class="ab" style="left:${l}px;top:${t}px;width:${r - l}px;height:${b - t}px;border-radius:16px;box-shadow:0 0 0 4000px rgba(10,25,48,.38)"></div>`;
};
const card = (inner, top) => `<div class="ab" style="left:44px;right:44px;${top ? 'top:44px' : 'bottom:44px'};background:#fff;border-radius:22px;padding:24px 32px;box-shadow:0 12px 44px rgba(0,0,0,.28)">${inner}</div>`;
// small corner tag so the website stays the focus: number + name only (extra = one short line for the tall slides)
const label = (g, dom, top, extra = '') => `<div class="ab" style="left:36px;${top ? 'top:36px' : 'bottom:36px'};background:${NAVY};border-radius:14px;padding:10px 22px 12px 18px;box-shadow:0 6px 20px rgba(0,0,0,.25)">
  <div style="display:flex;align-items:baseline;gap:14px"><span style="font-family:Anton;font-size:46px;line-height:1;color:${SKY}">${g.n}</span>
  <span style="font-family:Anton;font-size:40px;line-height:1;color:#fff;text-transform:uppercase">${g.title}</span></div>
  ${extra ? `<div style="font-weight:600;font-size:26px;color:#fff;margin-top:6px">${extra}</div>` : ''}</div>`;
const img = (f) => `<img class="ab" src="${fileUrl(f)}" style="left:0;top:0;width:${W}px;height:${H}px">`;

// ---- runs in the page: find the giveaway again in the phone layout
function locate(q) {
  const sy = scrollY, R = (r) => [r.left, r.top + sy, r.width, r.height];
  const vis = (el) => { const r = el.getBoundingClientRect(), cs = getComputedStyle(el); return r.width > 2 && r.height > 1 && cs.display !== 'none' && cs.visibility !== 'hidden'; };
  const norm = (s) => (s || '').replace(/\s+/g, ' ').trim().toLowerCase();
  const els = [...document.querySelectorAll('body *')].filter(vis);
  const byText = (t, tags) => {
    t = norm(t); if (!t) return null;
    const pool = tags ? els.filter((e) => tags.test(e.tagName)) : els;
    const hit = pool.filter((e) => norm(e.innerText) === t);
    const hit2 = hit.length ? hit : pool.filter((e) => norm(e.innerText).startsWith(t.slice(0, 40)) && norm(e.innerText).length < t.length * 1.6 + 20);
    hit2.sort((a, b) => a.querySelectorAll('*').length - b.querySelectorAll('*').length);
    return hit2[0] || null;
  };
  if (q.key === 'dashes') {
    const want = norm(q.note).slice(0, 40), w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    let n; while ((n = w.nextNode())) {
      if (!n.parentElement || !vis(n.parentElement) || !norm(n.data).startsWith(want)) continue;
      const i = n.data.indexOf('—'); if (i < 0) continue;
      const g = document.createRange(); g.setStart(n, i); g.setEnd(n, i + 1); const r = g.getBoundingClientRect();
      if (r.width) return R(r);
    }
    return null;
  }
  if (q.key === 'word') {
    const h = [...document.querySelectorAll('h1,h2,h3')].find((x) => vis(x) && norm(x.innerText).startsWith(norm(q.note).slice(0, 25)));
    if (!h) return null;
    const c = [...h.querySelectorAll('*')].find((x) => norm(x.innerText) === norm(q.text));
    return R((c || h).getBoundingClientRect());
  }
  if (q.key === 'heroButtons') {
    const bs = q.text.split(' | ').map((t) => byText(t, /^(A|BUTTON)$/)).filter(Boolean);
    if (!bs.length) return null;
    const rs = bs.map((b) => b.getBoundingClientRect()), l = Math.min(...rs.map((r) => r.left)), t = Math.min(...rs.map((r) => r.top));
    return [l, t + sy, Math.max(...rs.map((r) => r.right)) - l, Math.max(...rs.map((r) => r.bottom)) - t];
  }
  if (q.key === 'boxes') {
    // n-th grid of 3+ cards, same rule as the scanner
    const grids = els.filter((p) => { const kids = [...p.children].filter(vis); if (kids.length < 3 || p.closest('nav,footer,form')) return false;
      const ps = getComputedStyle(p); const c = kids.filter((k) => { const cs = getComputedStyle(k), r = k.getBoundingClientRect();
        return r.width > 150 && r.height > 60 && (parseFloat(cs.borderTopWidth) >= 1 || cs.boxShadow !== 'none' || (cs.backgroundColor !== ps.backgroundColor && cs.backgroundColor !== 'rgba(0, 0, 0, 0)')) && norm(k.innerText).length > 20; });
      return c.length >= 3 && c.length >= kids.length * 0.7; });
    const g = grids[q.i] || grids[0]; return g ? R(g.getBoundingClientRect()) : null;
  }
  if (q.key === 'tall') {
    const H = document.documentElement.scrollHeight;
    const secs = [...document.querySelectorAll('section, main > div, [class*=section]')].filter((s) => vis(s) && !s.closest('footer'))
      .map((s) => s.getBoundingClientRect()).filter((r) => r.width > 300 && r.height < H * 0.5 && r.height < 7000);
    secs.sort((a, b) => b.height - a.height); return secs[0] ? R(secs[0]) : null;
  }
  const tags = q.key === 'arrows' ? /^(A|BUTTON)$/ : null;
  const el = byText(q.text, tags); return el ? R(el.getBoundingClientRect()) : null;
}

// desktop text for an explicitly boxed pick (no stored text): read it off the desktop page
async function textAt(browser, url, [x, y, w, h]) {
  const p = await browser.newPage(); await p.setViewport({ width: 1440, height: 900 });
  try { await p.goto(url, { waitUntil: 'networkidle2', timeout: 45000 }); } catch {}
  const t = await p.evaluate(async (x, y, w, h) => {
    scrollTo(0, y - 300); await new Promise((r) => setTimeout(r, 400));
    document.querySelectorAll('*').forEach((e) => { if (getComputedStyle(e).opacity === '0') e.style.opacity = '1'; });
    let el = document.elementFromPoint(x + w / 2, y + h / 2 - scrollY);
    while (el && el.parentElement && el.getBoundingClientRect().width < w * 0.75) el = el.parentElement;
    return (el?.innerText || '').trim();
  }, x, y, w, h);
  await p.close(); return t;
}

const SH = path.join(DIR, 'phone'); if (existsSync(SH)) rmSync(SH, { recursive: true }); mkdirSync(SH);
const browser = await launch();
let shotN = 0;
async function openPhone(url) {
  const p = await browser.newPage();
  await p.setViewport({ width: PW, height: 844, deviceScaleFactor: K, isMobile: true, hasTouch: true });
  try { await p.goto(url, { waitUntil: 'networkidle2', timeout: 45000 }); } catch { console.log('slow load', url); }
  await p.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 500) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 90)); } scrollTo(0, 0); });
  await p.addStyleTag({ content: '*{animation-play-state:paused!important;transition:none!important}' });
  await p.evaluate(() => document.querySelectorAll('body *').forEach((el) => { const cs = getComputedStyle(el);
    if ((cs.position === 'fixed' || cs.position === 'sticky') && !/^(NAV|HEADER)$/.test(el.tagName) && !el.querySelector('nav')) el.remove();
    else if (cs.position === 'fixed' || cs.position === 'sticky') el.style.position = 'absolute';
    if (el.tagName === 'IFRAME') el.remove(); if (cs.opacity === '0') el.style.opacity = '1'; }));
  await new Promise((r) => setTimeout(r, 600));
  p.pageH = await p.evaluate(() => document.documentElement.scrollHeight);
  return p;
}
async function shot(p, x, y, w, h) {
  const f = path.join(SH, `${String(++shotN).padStart(3, '0')}.png`);
  await p.screenshot({ path: f, clip: { x, y, width: w, height: h }, captureBeyondViewport: true });
  return f;
}
// one example slide: phone screen around the giveaway
async function exampleSlide(p, key, box, url) {
  const g = G[key], [x, y, w, h] = box;
  const top = Math.max(0, Math.min(p.pageH - PH, h > PH * 0.7 ? y - 60 : Math.round(y + h / 2 - PH * 0.42)));
  const f = await shot(p, 0, top, PW, PH);
  const s = [x * K, (y - top) * K, w * K, h * K], mid = s[1] + s[3] / 2;
  return `${img(f)}${spot(s)}${label(g, domain(url), mid > H * 0.55)}`;
}
async function tallSlide(p, box, url) {
  const [, y, , h] = box, screens = +(h / 844).toFixed(1), n = Math.ceil(h / 844), gap = 18, top0 = 170, avail = H - top0 - gap;
  // pick the column count that gives the biggest phone screens
  let best = { w2: 0 };
  for (let cols = 1; cols <= n; cols++) { const rows = Math.ceil(n / cols);
    const w2 = Math.floor(Math.min((W - gap * (cols + 1)) / cols, ((avail - gap * rows) / rows) * PW / 844));
    if (w2 > best.w2) best = { w2, cols, rows }; }
  const { w2, cols } = best, h2 = Math.round(w2 * 844 / PW);
  const f = await shot(p, 0, y, PW, h);
  let tiles = '';
  for (let i = 0; i < n; i++) {
    const c = i % cols, r = Math.floor(i / cols), left = gap + c * (w2 + gap) + Math.round((W - (cols * w2 + (cols + 1) * gap)) / 2), tp = top0 + gap + r * (h2 + gap);
    tiles += `<div class="ab" style="left:${left}px;top:${tp}px;width:${w2}px;height:${h2}px;overflow:hidden;border-radius:10px;background:#fff"><img src="${fileUrl(f)}" style="position:absolute;left:0;top:${-i * h2}px;width:${w2}px"></div>
      <div class="ab" style="left:${left + 10}px;top:${tp + 10}px;background:${NAVY};color:#fff;font-weight:700;font-size:24px;padding:4px 12px;border-radius:8px">${i + 1}</div>`;
  }
  return `<div class="ab" style="inset:0;background:${PAPER}"></div>${tiles}${label(G.tall, domain(url), true, `This one section is ${screens} phone screens tall.`)}`;
}
const titleSlide = (f, big, small) => `${img(f)}<div class="ab" style="inset:0;background:rgba(10,25,48,.45)"></div>${card(`<div style="font-family:Anton;font-size:118px;line-height:.98;color:${NAVY};text-transform:uppercase">${big}</div><div style="font-weight:600;font-size:36px;color:${NAVY};margin-top:16px">${small}</div>`, false)}`;

const slides = [], notes = [], add = (h, n) => { slides.push(h); notes.push(n); };
const query = async (site, key, ex) => {
  const fd = finds(site);
  if (ex.box) return { key, text: await textAt(browser, fd.url, ex.box), note: '' };
  const f = fd.finds[key][ex.i];
  return { key, i: ex.i, text: key === 'word' ? f.text : f.text || f.note || '', note: f.note || '' };
};
const fails = [];
async function render(p, site, key, ex) {
  const url = finds(site).url, q = await query(site, key, ex);
  if (key === 'lines' && !q.text) q.key = 'lines'; // lines carry their label text
  const box = await p.evaluate(locate, q);
  if (!box) { fails.push(`${key} ${site} #${ex.i ?? 'box'} "${(q.text || q.note).slice(0, 40)}"`); return; }
  add(key === 'tall' ? await tallSlide(p, box, url) : await exampleSlide(p, key, box, url), `${G[key].n} ${key}: ${url}`);
}

// cover
{ const p = await openPhone(finds(picks.tours[0].site).url);
  add(titleSlide(await shot(p, 0, 0, PW, PH), '10 signs Claude built your website', `Real examples from ${picks.siteCount} Claude-built sites`), 'cover'); await p.close(); }
for (const tour of picks.tours) {
  const url = finds(tour.site).url, p = await openPhone(url);
  add(titleSlide(await shot(p, 0, 0, PW, PH), 'One site. Count the giveaways.', domain(url)), `tour: ${url}`);
  for (const it of tour.items) await render(p, tour.site, it.key, it);
  await p.close();
}
for (const sec of picks.sections) for (const ex of sec.examples) { const p = await openPhone(finds(ex.site).url); await render(p, ex.site, sec.key, ex); await p.close(); }

const out = path.join(DIR, 'slides'); if (existsSync(out)) rmSync(out, { recursive: true }); mkdirSync(out);
const pg = await browser.newPage(); await pg.setViewport({ width: W, height: H });
for (let i = 0; i < slides.length; i++) {
  const f = path.join(out, 'tmp.html');
  writeFileSync(f, `<!doctype html><html><head><meta charset="utf-8"><link rel="stylesheet" href="${fonts}"><style>${css}</style></head><body>${slides[i]}</body></html>`);
  await pg.goto(fileUrl(f), { waitUntil: 'networkidle0' }); await pg.evaluate(() => document.fonts.ready);
  await pg.screenshot({ path: path.join(out, `${String(i + 1).padStart(2, '0')}.png`) });
}
rmSync(path.join(out, 'tmp.html'));
writeFileSync(path.join(out, 'notes.json'), JSON.stringify(notes, null, 1));
await browser.close();
console.log(slides.length, 'slides ->', out); if (fails.length) console.log('NOT FOUND on phone:\n' + fails.join('\n'));
