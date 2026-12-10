// Full-page DESKTOP screenshots (1440 wide at 2x, so zoom-ins stay sharp) of the sites in the walkthrough video, plus the giveaways found on them.
// Usage (from automation/carousels): node posts/2026-12-10-claude-website-giveaways/video/capture.mjs
import path from 'node:path';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { launch, postDir } from '../../../lib/common.mjs';
const V = path.join(postDir('2026-12-10-claude-website-giveaways'), 'video'), W = path.join(V, 'work'); mkdirSync(W, { recursive: true });
const src = readFileSync(path.join(V, '..', 'deck', 'scan.mjs'), 'utf8');
const detect = src.slice(src.indexOf('function detect()'), src.indexOf('\n}\n', src.indexOf('function detect()')) + 2);
const SITES = { landearly: 'https://www.landearly.com/', wda: 'https://www.webdesignawards.io/rankings/websites/claude' };
const K = 2, browser = await launch();
for (const [name, url] of Object.entries(SITES)) {
  const p = await browser.newPage();
  await p.setViewport({ width: 1440, height: 900, deviceScaleFactor: K });
  try { await p.goto(url, { waitUntil: 'networkidle2', timeout: 45000 }); } catch {}
  await p.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 400) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 120)); } scrollTo(0, 0); });
  await p.addStyleTag({ content: '*{animation-play-state:paused!important;transition:none!important}' });
  await p.evaluate(() => document.querySelectorAll('body *').forEach((el) => { const cs = getComputedStyle(el);
    if (cs.position === 'fixed' || cs.position === 'sticky') { if (/^(NAV|HEADER)$/.test(el.tagName) || el.querySelector('nav')) el.style.position = 'absolute'; else el.remove(); }
    if (el.tagName === 'IFRAME') el.remove(); if (cs.opacity === '0') el.style.opacity = '1'; }));
  await new Promise((r) => setTimeout(r, 800));
  const res = await p.evaluate(`(${detect})()`);
  const h = Math.min(res.pageH, 9000);
  await p.screenshot({ path: path.join(W, `${name}.png`), clip: { x: 0, y: 0, width: 1440, height: h }, captureBeyondViewport: true });
  const heads = await p.evaluate(() => [...document.querySelectorAll('h1,h2,h3,section')].filter((e) => e.getBoundingClientRect().height > 0).map((e) => ({ tag: e.tagName, y: Math.round(e.getBoundingClientRect().top + scrollY), h: Math.round(e.getBoundingClientRect().height), t: (e.innerText || '').trim().replace(/\s+/g, ' ').slice(0, 70) })));
  writeFileSync(path.join(W, `${name}.json`), JSON.stringify({ url, pageH: res.pageH, finds: res.finds, heads }, null, 1));
  console.log(name, res.pageH, Object.fromEntries(Object.entries(res.finds).map(([k, v]) => [k, Array.isArray(v) ? v.length : v])));
  await p.close();
}
await browser.close();
