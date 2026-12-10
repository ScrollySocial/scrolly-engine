// Full-page screenshots of the public example sites used in this carousel (Mercedes 2026-12-09: public sites, no blur).
// Usage (from automation/carousels): node posts/2026-12-10-claude-website-giveaways/capture.mjs [name,name]
// Writes posts/<id>/shots/<name>.png at 1440 wide. The ClaudeCMS demo pages carry a floating editor widget; it's removed.
import path from 'node:path';
import { mkdirSync } from 'node:fs';
import { launch, postDir } from '../../lib/common.mjs';

const ID = '2026-12-10-claude-website-giveaways';
export const SITES = {
  restaurant: 'https://claudecms.com/uploads/examples/04-restaurant.html',
  fintech: 'https://claudecms.com/uploads/examples/02-fintech.html',
  saas: 'https://claudecms.com/uploads/examples/01-saas-analytics.html',
  museum: 'https://claudecms.com/uploads/examples/27-museum-exhibition.html',
  tea: 'https://claudecms.com/uploads/examples/28-tea-house.html',
  verdacert: 'https://www.verdacert.com/',
  abarank: 'https://www.abarank.com/',
  casework: 'https://www.getcasework.com/',
  migaru: 'https://www.migaru.ai/',
  hireaiscore: 'https://www.hireaiscore.com/',
  raven: 'https://www.ravenhealth.com/',
  landearly: 'https://www.landearly.com/',
  outlink: 'https://www.outlinkai.com/',
};

const out = path.join(postDir(ID), 'shots');
mkdirSync(out, { recursive: true });
const only = process.argv[2]?.split(',');
const browser = await launch();
for (const [name, url] of Object.entries(SITES).filter(([n]) => !only || only.includes(n))) {
  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900 });
  try {
    await page.goto(url, { waitUntil: 'networkidle2', timeout: 60000 });
  } catch (e) { console.log('slow load', name); }
  // scroll through so lazy images and reveal-on-scroll sections show, then back to top
  await page.evaluate(async () => {
    for (let y = 0; y < document.body.scrollHeight; y += 600) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 120)); }
    window.scrollTo(0, 0);
  });
  await page.addStyleTag({ content: '*{animation-play-state:paused!important;transition:none!important}' });
  await page.evaluate(() => {
    document.querySelectorAll('body *').forEach((el) => {
      const cs = getComputedStyle(el);
      const t = (el.innerText || '').toLowerCase();
      if ((cs.position === 'fixed' || cs.position === 'sticky') && /claudecms|all 3\d examples|get claudecms|cookie|accept/.test(t) && !el.querySelector('nav')) el.remove();
      if (/^(iframe)$/i.test(el.tagName) && /claudecms|intercom|crisp/.test(el.src || '')) el.remove();
      if (cs.opacity === '0' && el.children.length < 40) el.style.opacity = '1';
    });
  });
  await new Promise((r) => setTimeout(r, 800));
  const f = path.join(out, `${name}.png`);
  await page.screenshot({ path: f, fullPage: true });
  console.log(f);
  await page.close();
}
await browser.close();
