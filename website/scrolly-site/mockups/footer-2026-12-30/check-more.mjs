// Footer check on the other page layouts. One page at a time with a pause: the site answers 429 after many quick page loads.
// (from scrolly-site) node mockups/footer-2026-12-30/check-more.mjs <live|preview> page/ page/ ...
import fs from 'node:fs';
import puppeteer from '../../../../automation/node_modules/puppeteer-core/lib/cjs/puppeteer/puppeteer-core.js';
const [mode, ...pages] = process.argv.slice(2), css = fs.readFileSync('mockups/footer-2026-12-30/footer.css', 'utf8');
const exe = ['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Google/Chrome/Application/chrome.exe'].find((x) => fs.existsSync(x));
const b = await puppeteer.launch({ executablePath: exe, headless: 'new' }), p = await b.newPage();
for (const u of pages) { try {
  await p.setViewport({ width: 1440, height: 900 });
  const res = await p.goto('https://theambitiondepartment.com/' + u, { waitUntil: 'load', timeout: 25000 }); await new Promise((r) => setTimeout(r, 1500));
  if (mode === 'preview') await p.addStyleTag({ content: css });
  for (const [width, height] of [[1440, 900], [375, 812]]) { await p.setViewport({ width, height }); await new Promise((r) => setTimeout(r, 500));
    console.log(width, u, res.status(), JSON.stringify(await p.evaluate(() => { const f = document.querySelector('.scxg-ftr'); if (!f) return 'no footer'; const t = f.getBoundingClientRect().top; let low = -1e9, who = '';
      document.querySelectorAll('iframe,button,input,p,a,li,h1,h2,h3,td,label').forEach((e) => { const c = e.getBoundingClientRect(); if (f.contains(e) || !c.height || !c.width || e.closest('.scxg-head,.scxg-drawer,.scxg-cd,#cmplz-cookiebanner-container,#cmplz-manage-consent,#tad-signup-popup,[class*=widget-wrap]')) return; for (let n = e; n; n = n.parentElement) if (getComputedStyle(n).position === 'fixed') return; if (c.bottom > low) { low = c.bottom; who = e.tagName + ' ' + (e.textContent || '').trim().slice(0, 22); } });
      return { v3: f.classList.contains('v3'), clear: Math.round(t - low), who, sideways: document.documentElement.scrollWidth - innerWidth, outsideNotNewTab: [...document.querySelectorAll('a[href^=http]')].filter((a) => !/theambitiondepartment\.com$/.test(a.hostname) && a.target !== '_blank').length }; }))); }
} catch (e) { console.log(u, 'FAILED', e.message.slice(0, 80)); } }
await b.close();
