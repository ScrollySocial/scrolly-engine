// Example deck (Mercedes 2026-12-10): full-page screenshots of public Claude-built sites from the two lists she sent
// (claudecms.com/examples and webdesignawards.io/rankings/websites/claude), plus where each of the 10 giveaways shows up.
// Usage (from automation/carousels): node posts/2026-12-10-claude-website-giveaways/deck/scan.mjs [name,name]
// Writes deck/shots/<name>.png (1440 wide, full page) and deck/finds/<name>.json (page-pixel boxes per giveaway).
// The finds are leads only: every example is checked by eye before it goes in the deck.
import path from 'node:path';
import { mkdirSync, writeFileSync } from 'node:fs';
import { launch, postDir } from '../../../lib/common.mjs';

const DIR = path.join(postDir('2026-12-10-claude-website-giveaways'), 'deck');
const CMS = ['01-saas-analytics', '02-fintech', '03-fitness', '04-restaurant', '05-travel', '06-mobile-app', '07-agency', '08-product', '09-realestate', '10-event', '11-lawfirm', '12-education', '13-podcast', '14-devtool', '15-nonprofit', '16-architecture', '17-coffee', '18-wedding', '19-health', '20-skincare', '21-photography-modernist', '22-photography-portrait', '23-photography-street', '24-film-studio', '25-auction-house', '26-audio-hardware', '27-museum-exhibition', '28-tea-house', '29-ski-resort', '30-sailmaker', '31-private-aviation', '32-bespoke-tailoring', '33-fusion-energy', '34-hardware-store', '35-glide', '36-ashcombe-vale', '37-arc'];
export const SITES = {
  ...Object.fromEntries(CMS.map((n) => [`cms-${n}`, `https://claudecms.com/uploads/examples/${n}.html`])),
  landearly: 'https://www.landearly.com/', outlink: 'https://www.outlinkai.com/', verdacert: 'https://www.verdacert.com/',
  migaru: 'https://www.migaru.ai/', abarank: 'https://www.abarank.com/', oneprom: 'https://oneprom.ru/en/',
  saints: 'https://www.livesofthesaintscalendar.com/', dental: 'https://dentistapalamos.com/', nomads: 'https://www.nomadsicehockey.com/',
  dibsen: 'https://dibsen.io/', hireaiscore: 'https://www.hireaiscore.com/', iranwar: 'https://www.iranwarsparknotes.com/',
  casework: 'https://www.getcasework.com/', cuomo: 'https://www.studiolegalecuomogiuseppe.it/', raven: 'https://www.ravenhealth.com/',
  ecavo: 'https://ecavo.in/',
};

// Runs in the page. Returns { pageH, finds: { key: [{ box:[x,y,w,h], text, note }] } } in page pixels.
function detect() {
  const sy = window.scrollY;
  const B = (el) => { const r = el.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top + sy), Math.round(r.width), Math.round(r.height)]; };
  const vis = (el) => { const r = el.getBoundingClientRect(); const cs = getComputedStyle(el); return r.width > 4 && r.height > 1 && cs.visibility !== 'hidden' && cs.display !== 'none' && +cs.opacity > 0.05; };
  const txt = (el) => (el.innerText || '').trim().replace(/\s+/g, ' ');
  const inChrome = (el) => !!el.closest('nav, header nav, footer, form, [role=navigation]');
  const all = [...document.querySelectorAll('body *')].filter(vis);
  const f = { eyebrow: [], lines: [], word: [], heroButtons: [], dashes: [], arrows: [], boxes: [], over: [], tall: [], checks: [] };
  const btnLike = (el) => {
    if (!/^(A|BUTTON)$/.test(el.tagName)) return false;
    const cs = getComputedStyle(el), r = el.getBoundingClientRect(), t = txt(el);
    const filled = cs.backgroundColor !== 'rgba(0, 0, 0, 0)' && cs.backgroundColor !== 'transparent';
    const bordered = parseFloat(cs.borderTopWidth) >= 1 && cs.borderTopStyle !== 'none';
    return (filled || bordered) && r.height >= 30 && r.height <= 80 && t.length > 1 && t.length < 40;
  };
  // 1 eyebrow: small, spaced capitals right above a heading
  for (const el of all) {
    const t = txt(el);
    if (t.length < 3 || t.length > 45 || el.children.length > 3 || inChrome(el)) continue;
    const cs = getComputedStyle(el), fs = parseFloat(cs.fontSize), ls = parseFloat(cs.letterSpacing) || 0;
    const caps = cs.textTransform === 'uppercase' || (t === t.toUpperCase() && /[A-Z]{3}/.test(t));
    if (!caps || fs > 16 || ls / fs < 0.06) continue;
    const r = el.getBoundingClientRect();
    const h = [...document.querySelectorAll('h1,h2,h3')].find((h) => { const q = h.getBoundingClientRect(); return q.top >= r.bottom - 2 && q.top - r.bottom < 90 && Math.abs(q.left - r.left) < 400; });
    if (h && !el.contains(h)) f.eyebrow.push({ box: B(el), text: t, head: B(h), note: txt(h).slice(0, 60) });
  }
  // 2 decorative lines: thin short bars or hr, not borders of big boxes
  for (const el of all) {
    if (inChrome(el)) continue;
    const r = el.getBoundingClientRect(), cs = getComputedStyle(el);
    const bar = r.height >= 1 && r.height <= 4 && r.width >= 16 && r.width <= 420 && el.children.length === 0 && !txt(el) && (cs.backgroundColor !== 'rgba(0, 0, 0, 0)' || parseFloat(cs.borderTopWidth) > 0);
    const hr = el.tagName === 'HR' && r.width <= 600;
    if (bar || hr) f.lines.push({ box: B(el), w: Math.round(r.width) });
    // lines drawn with ::before / ::after (the usual way): report the element they hang off
    for (const pe of ['::before', '::after']) {
      const ps = getComputedStyle(el, pe);
      if (ps.content === 'none' || ps.content === 'normal') continue;
      const ph = parseFloat(ps.height), pw = parseFloat(ps.width);
      const coloured = ps.backgroundColor !== 'rgba(0, 0, 0, 0)' || parseFloat(ps.borderTopWidth) > 0;
      if (ph >= 1 && ph <= 4 && pw >= 16 && pw <= 420 && coloured) { f.lines.push({ box: B(el), w: Math.round(pw), pseudo: pe, text: txt(el).slice(0, 50) }); break; }
    }
  }
  // 3 one word set apart inside a heading (italic, other colour, other font, highlight)
  for (const h of document.querySelectorAll('h1,h2,h3')) {
    if (!vis(h) || inChrome(h)) continue;
    const hs = getComputedStyle(h), ht = txt(h);
    for (const c of h.querySelectorAll('em,i,span,strong,mark,b')) {
      const cs = getComputedStyle(c), ct = txt(c);
      if (!ct || ct.length > ht.length * 0.6 || ct.split(' ').length > 4) continue;
      const diff = (cs.fontStyle === 'italic' && hs.fontStyle !== 'italic') || cs.color !== hs.color || cs.fontFamily !== hs.fontFamily || (cs.backgroundColor !== 'rgba(0, 0, 0, 0)' && cs.backgroundColor !== hs.backgroundColor) || cs.backgroundImage.includes('gradient');
      if (diff) { f.word.push({ box: B(h), word: B(c), text: ct, note: ht.slice(0, 80) }); break; }
    }
  }
  // 4 two buttons side by side in the first screen
  const firstBtns = all.filter((el) => btnLike(el) && el.getBoundingClientRect().top + sy < 1000 && !el.closest('nav,header'));
  for (let i = 0; i < firstBtns.length; i++) for (let j = i + 1; j < firstBtns.length; j++) {
    const a = firstBtns[i].getBoundingClientRect(), b = firstBtns[j].getBoundingClientRect();
    if (Math.abs(a.top - b.top) < 12 && Math.abs(b.left - a.right) < 60 && !f.heroButtons.length) {
      const x = Math.min(a.left, b.left), y = Math.min(a.top, b.top) + sy;
      f.heroButtons.push({ box: [Math.round(x), Math.round(y), Math.round(Math.max(a.right, b.right) - x), Math.round(Math.max(a.bottom, b.bottom) + sy - y)], text: txt(firstBtns[i]) + ' | ' + txt(firstBtns[j]) });
    }
  }
  // 5 em dashes in the copy
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  let n, count = 0;
  while ((n = w.nextNode())) {
    const p = n.parentElement;
    if (!p || !vis(p) || /SCRIPT|STYLE|NOSCRIPT/.test(p.tagName)) continue;
    let i = -1;
    while ((i = n.data.indexOf('—', i + 1)) >= 0) {
      count++;
      const rg = document.createRange(); rg.setStart(n, i); rg.setEnd(n, i + 1);
      const r = rg.getBoundingClientRect();
      if (r.width) f.dashes.push({ box: [Math.round(r.left), Math.round(r.top + sy), Math.round(r.width), Math.round(r.height)], line: B(p), note: n.data.trim().slice(0, 90) });
    }
  }
  f.dashCount = count;
  // 6 arrows on buttons and links that look like buttons
  for (const el of all) {
    if (!/^(A|BUTTON)$/.test(el.tagName) || el.closest('nav')) continue;
    const t = txt(el);
    const arrowText = /[→↗➜⟶➔]|->/.test(t);
    const lastSvg = el.lastElementChild && el.lastElementChild.tagName.toLowerCase() === 'svg' && t.length > 1;
    if ((arrowText || lastSvg) && t.length < 45) f.arrows.push({ box: B(el), text: t, button: btnLike(el) });
  }
  // 7 boxes: a row/grid of 3+ cards (border or shadow or own background, rounded) inside one parent
  for (const p of all) {
    const kids = [...p.children].filter(vis);
    if (kids.length < 3 || inChrome(p)) continue;
    const ps = getComputedStyle(p);
    const cardy = kids.filter((k) => { const cs = getComputedStyle(k), r = k.getBoundingClientRect();
      return r.width > 150 && r.height > 90 && (parseFloat(cs.borderTopWidth) >= 1 || cs.boxShadow !== 'none' || (cs.backgroundColor !== ps.backgroundColor && cs.backgroundColor !== 'rgba(0, 0, 0, 0)')) && txt(k).length > 20; });
    if (cardy.length >= 3 && cardy.length >= kids.length * 0.7) f.boxes.push({ box: B(p), n: cardy.length });
  }
  // 8 overexplaining: reassurance and qualifier phrases
  const OVER = /\b(don't worry|no stress|it's that simple|that's it|no fluff|no catch|no strings|no jargon|no surprises|no hidden|we've got you|you're in good hands|simply|seriously|literally|truly|genuinely|actually|honestly|huge|zero (risk|hassle|guesswork)|hassle-free|in (just )?minutes|without (the|any) (hassle|headache|guesswork|stress))\b/i;
  for (const el of all) {
    if (el.children.length > 2 || inChrome(el)) continue;
    const t = txt(el);
    if (t.length < 12 || t.length > 260) continue;
    const m = t.match(OVER);
    if (m) f.over.push({ box: B(el), text: t, hit: m[0] });
  }
  // 9 sections taller than the screen
  const secs = [...document.querySelectorAll('section, main > div, body > div > section, [class*=section]')].filter((s) => vis(s) && !s.closest('footer'));
  for (const s of secs) { const r = s.getBoundingClientRect(); if (r.height > 900 * 1.35 && r.height < 9000 && r.width > 1000) f.tall.push({ box: B(s), screens: +(r.height / 900).toFixed(1) }); }
  // 10 checkmark promises: a row of short ticked lines near the top
  for (const el of all) {
    const r = el.getBoundingClientRect();
    if (r.top + sy > 1400 || inChrome(el)) continue;
    const t = txt(el);
    const ticks = (t.match(/[✓✔✅]/g) || []).length;
    const svgKids = [...el.children].filter((k) => k.querySelector && k.querySelector('svg') && txt(k).length < 40 && txt(k).length > 2).length;
    if ((ticks >= 2 && t.length < 160) || (svgKids >= 2 && el.children.length <= 5 && t.length < 140 && r.height < 80)) f.checks.push({ box: B(el), text: t });
  }
  return { pageH: document.documentElement.scrollHeight, finds: f };
}

mkdirSync(path.join(DIR, 'shots'), { recursive: true });
mkdirSync(path.join(DIR, 'finds'), { recursive: true });
const only = process.argv[2]?.split(',');
const browser = await launch();
for (const [name, url] of Object.entries(SITES).filter(([n]) => !only || only.includes(n))) {
  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900 });
  try {
    try { await page.goto(url, { waitUntil: 'networkidle2', timeout: 45000 }); } catch { console.log('slow load', name); }
    await page.evaluate(async () => {
      for (let y = 0; y < document.body.scrollHeight; y += 600) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 100)); }
      window.scrollTo(0, 0);
    });
    await page.addStyleTag({ content: '*{animation-play-state:paused!important;transition:none!important}' });
    await page.evaluate(() => {
      document.querySelectorAll('body *').forEach((el) => {
        const cs = getComputedStyle(el), t = (el.innerText || '').toLowerCase();
        if ((cs.position === 'fixed' || cs.position === 'sticky') && /claudecms|all 3\d examples|get claudecms|cookie|accept|consent/.test(t) && !el.querySelector('nav')) el.remove();
        if (el.tagName === 'IFRAME' && /claudecms|intercom|crisp|hubspot/.test(el.src || '')) el.remove();
        if (cs.opacity === '0' && el.children.length < 40) el.style.opacity = '1';
      });
    });
    await new Promise((r) => setTimeout(r, 700));
    const res = await page.evaluate(detect);
    const h = Math.min(res.pageH, 16000);
    await page.screenshot({ path: path.join(DIR, 'shots', `${name}.png`), clip: { x: 0, y: 0, width: 1440, height: h }, captureBeyondViewport: true });
    writeFileSync(path.join(DIR, 'finds', `${name}.json`), JSON.stringify({ name, url, ...res }, null, 1));
    const c = Object.fromEntries(Object.entries(res.finds).map(([k, v]) => [k, Array.isArray(v) ? v.length : v]));
    console.log(name, JSON.stringify(c));
  } catch (e) { console.log('FAILED', name, e.message.slice(0, 120)); }
  await page.close();
}
await browser.close();
