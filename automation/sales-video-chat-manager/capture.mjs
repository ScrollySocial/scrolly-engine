// Screenshots of the blue demo dashboard (demo-blue.mjs must be running) for the sales video inserts.
//   node capture.mjs  → shots/*.png at 2x
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const HERE = dirname(fileURLToPath(import.meta.url));
const require = createRequire(join(HERE, '..', 'hyperframes-test', 'package.json'));
const puppeteer = require('puppeteer');
const OUT = join(HERE, 'shots'); mkdirSync(OUT, { recursive: true });
const BASE = 'http://localhost:5698';
const browser = await puppeteer.launch({ headless: 'shell', timeout: 90000 });
const page = await browser.newPage();

async function shot(name, url, { w = 1440, h = 900, full = false, wait = 900 } = {}) {
  await page.setViewport({ width: w, height: h, deviceScaleFactor: 2 });
  await page.goto(BASE + url, { waitUntil: 'networkidle0' });
  await page.evaluate(() => document.fonts.ready);
  await new Promise((r) => setTimeout(r, wait));
  await page.screenshot({ path: join(OUT, `${name}.png`), fullPage: full });
  console.log(name);
}
await shot('inbox', '/inbox#inbox');
await shot('conversation', '/inbox#c/Instagram:maya.makes.demo', { full: true });
await shot('keywords', '/inbox#keywords');
await shot('keyword-pattern', '/inbox#k/PATTERN', { full: true });
await shot('flows', '/inbox#flows', { full: true });
await shot('emails', '/inbox#emails');
await shot('stats', '/inbox#stats', { full: true });
await shot('signup-phone', '/inbox/f/demo58x0', { w: 390, h: 844 });
await browser.close();
