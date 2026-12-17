// Close-ups of the Subscribe & Save box on a live bar page, before and after ticking Subscribe (read-only: no add to bag).
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { launch } from '../../lib/common.mjs';
const HERE = path.dirname(fileURLToPath(import.meta.url));
const b = await launch();
try {
  const p = await b.newPage();
  await p.setViewport({ width: 430, height: 932, deviceScaleFactor: 3 });
  await p.goto('https://sudsyday.com/product/crimson-cinnamon/', { waitUntil: 'networkidle2', timeout: 60000 });
  await new Promise((r) => setTimeout(r, 1200));
  const box = async (name, texts) => {
    const h = await p.evaluateHandle((ts) => [...document.querySelectorAll('body *')].filter((e) => ts.every((t) => e.innerText && e.innerText.includes(t)) && e.offsetWidth > 250).sort((a, c) => a.offsetWidth * a.offsetHeight - c.offsetWidth * c.offsetHeight)[0], texts);
    const el = h.asElement(); if (!el) return console.log('MISSING', name);
    await el.scrollIntoView(); await new Promise((r) => setTimeout(r, 400));
    await el.screenshot({ path: path.join(HERE, 'shots', name + '.png') }); console.log(name, await el.evaluate((e) => e.innerText.slice(0, 600)));
  };
  const t = await p.evaluate(() => { const i = document.body.innerText.indexOf('SCENT'); return document.body.innerText.slice(i, i + 1200); });
  console.log(t); console.log('-----');
  await box('buy-off', ['SCENT', 'Subscribe']);
  const clicked = await p.evaluate(() => { const el = [...document.querySelectorAll('input[type=checkbox],label,button')].find((e) => /subscribe/i.test(e.innerText || e.name || e.id || '')); if (!el) return 'none'; el.click(); return el.outerHTML.slice(0, 200); });
  console.log('clicked', clicked); await new Promise((r) => setTimeout(r, 800));
  await box('buy-on', ['SCENT', 'Subscribe']);
  await box('sub-only', ['Subscribe', 'month']);
} finally { await b.close(); }
