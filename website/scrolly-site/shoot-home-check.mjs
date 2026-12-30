// Checks the home page at computer, laptop and phone size. node shoot-home-check.mjs <outFolder> [url]   (default: local preview dist/home-v4.full.html)
// The waitlist boxes are tested with a stand-in reply, so nobody is ever added to MailerLite.
import fs from 'node:fs';
import { pathToFileURL } from 'node:url';
import puppeteer from '../../automation/node_modules/puppeteer-core/lib/cjs/puppeteer/puppeteer-core.js';
const [out, url = pathToFileURL('dist/home-v4.full.html').href] = process.argv.slice(2);
const exe = ['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Google/Chrome/Application/chrome.exe'].find((x) => fs.existsSync(x));
const b = await puppeteer.launch({ executablePath: exe, headless: 'new' });
await Promise.all([['desktop', 1440, 900], ['laptop', 1280, 720], ['phone', 375, 812]].map(async ([dev, width, height]) => {
  const p = await b.newPage(), errs = []; p.on('pageerror', (e) => errs.push(e.message.slice(0, 120)));
  await p.setViewport({ width, height, isMobile: width < 600 });
  await p.goto(url, { waitUntil: 'load', timeout: 45000 });
  const r = await p.evaluate(async () => {
    document.querySelectorAll('img').forEach((i) => { i.loading = 'eager'; }); await document.fonts.ready; await Promise.all([...document.querySelectorAll('.s3 img')].map((i) => i.decode().catch(() => 0)));
    const root = document.querySelector('.s3'), vis = (e) => e.offsetWidth && getComputedStyle(e).visibility !== 'hidden';
    const own = (e) => [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim());
    const f = document.querySelector('#hw-wait-wholesale'), real = window.fetch; let sent = '';
    window.fetch = (u) => { sent = String(u); return Promise.resolve({ json: () => ({ success: true }) }); };
    f.querySelector('input[type=email]').value = 'test@example.com'; f.requestSubmit(); await new Promise((x) => setTimeout(x, 200)); window.fetch = real;
    const said = f.parentNode.querySelector('.hw-said').textContent; f.hidden = false; f.parentNode.querySelector('.hw-said').textContent = 'I’ll email you when it’s ready. Unsubscribe anytime.';
    const pr = document.querySelector('#hw-price'), before = document.querySelector('#hw-num').textContent; pr.value = 40; pr.dispatchEvent(new Event('input', { bubbles: true })); const after = document.querySelector('#hw-num').textContent; pr.value = 30; pr.dispatchEvent(new Event('input', { bubbles: true }));
    const q = (s) => document.querySelector(s).getBoundingClientRect();
    return { sections: [...root.querySelectorAll('section')].map((s) => (s.id || s.className.split(' ')[0]) + ':' + Math.round(s.getBoundingClientRect().height)).join(' '),
      sideways: document.documentElement.scrollWidth - innerWidth, broken: [...root.querySelectorAll('img')].filter((i) => !i.naturalWidth).length, noAlt: [...root.querySelectorAll('img:not([alt])')].length,
      small: [...root.querySelectorAll('*')].filter((e) => vis(e) && own(e) && parseFloat(getComputedStyle(e).fontSize) < 15).map((e) => e.className + ':' + getComputedStyle(e).fontSize).slice(0, 5),
      photoVsDip: Math.round(q('.hx-who2').left + q('.hx-who2').width / 2 - q('.hx-row svg').left - q('.hx-row svg').width * .755), noteToHead: Math.round(q('.hx-mid h2').top - q('.hx-note').bottom), panel: Math.round(q('.hx-pan').height),
      hand: document.fonts.check("20px 'Covered By Your Grace'"), handUsed: getComputedStyle(document.querySelector('.hx-note strong')).fontFamily.slice(0, 24), h1s: document.querySelectorAll('h1').length,
      waitlist: (sent.includes('/208207533236553200/') ? 'right form, ' : 'WRONG FORM ') + said.slice(0, 13), calc: before + ' -> ' + after,
      links: [...new Set([...root.querySelectorAll('a')].map((a) => a.getAttribute('href')))].join(' ') };
  });
  console.log(dev, JSON.stringify({ ...r, errs }, null, 0)); await p.screenshot({ path: `${out}/home-${dev}.jpg`, quality: 88, fullPage: true }); await p.close();
}));
await b.close();
