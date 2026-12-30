// Pictures + quick checks of the local home preview (dist/home-v4.full.html). Publishes nothing.
//   node shoot-home-v4.mjs <out folder>
import puppeteer from '../../automation/node_modules/puppeteer-core/lib/cjs/puppeteer/puppeteer-core.js';
import { existsSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
const out = process.argv[2];
const exe = ['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Google/Chrome/Application/chrome.exe'].find((x) => existsSync(x));
const b = await puppeteer.launch({ executablePath: exe, headless: 'new' });
await Promise.all([['desktop', 1440, 900], ['laptop', 1280, 720], ['phone', 375, 812]].map(async ([name, width, height]) => {
  const p = await b.newPage();
  const errs = [];
  p.on('pageerror', (e) => errs.push(String(e)));
  p.on('requestfailed', (r) => errs.push('FAILED ' + r.url().slice(0, 120)));
  await p.setViewport({ width, height, isMobile: width < 600, hasTouch: width < 600 });
  await p.goto(pathToFileURL('dist/home-v4.full.html').href, { waitUntil: 'load', timeout: 30000 });
  const info = await p.evaluate(async () => {
    document.querySelectorAll('img[loading]').forEach((i) => i.removeAttribute('loading'));
    await document.fonts.ready;
    await Promise.all([...document.images].map((i) => i.complete || new Promise((r) => { i.onload = i.onerror = r; setTimeout(r, 6000); })));
    const box = (s) => { const r = document.querySelector(s).getBoundingClientRect(); return [Math.round(r.top + scrollY), Math.round(r.height)]; };
    const small = [...document.querySelectorAll('.hw-hero *, .hw-story *')].filter((e) => e.innerText && parseFloat(getComputedStyle(e).fontSize) < 15).length;
    return { sideways: document.documentElement.scrollWidth - innerWidth, hero: box('.hw-hero'), story: box('.hw-story'), small, broken: [...document.images].filter((i) => !i.naturalWidth).map((i) => i.src.slice(-60)), h1Font: getComputedStyle(document.querySelector('.hw-hero h1')).fontFamily, kit: document.querySelector('#kits h3').innerText };
  });
  console.log(name, JSON.stringify(info), errs);
  await p.screenshot({ path: `${out}/home-${name}.jpg`, quality: 88, clip: { x: 0, y: 0, width, height: info.story[0] + info.story[1] }, captureBeyondViewport: true });
  await p.close();
}));
await b.close();
