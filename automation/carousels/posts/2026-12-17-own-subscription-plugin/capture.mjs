// Real Sudsy Day screens for this carousel, read-only (nothing is added to the bag).
// Usage (from automation/carousels): node posts/2026-12-17-own-subscription-plugin/capture.mjs [url]
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { launch } from '../../lib/common.mjs';
const HERE = path.dirname(fileURLToPath(import.meta.url));
const url = process.argv[2] || 'https://sudsyday.com/product/crimson-cinnamon/';
const b = await launch();
try {
  const p = await b.newPage();
  await p.setViewport({ width: 430, height: 932, deviceScaleFactor: 3 });
  await p.goto(url, { waitUntil: 'networkidle2', timeout: 60000 });
  await new Promise((r) => setTimeout(r, 1500));
  await p.screenshot({ path: path.join(HERE, 'shots/page-top.png') });
  await p.screenshot({ path: path.join(HERE, 'shots/page-full.png'), fullPage: true });
  console.log(await p.evaluate(() => document.body.innerText.slice(0, 2500)));
} finally { await b.close(); }
