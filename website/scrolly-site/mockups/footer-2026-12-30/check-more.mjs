// Same footer preview on pages with other layouts: quizzes (iframe), shop, cart, account, legal. One tab, one page at a time.
import fs from 'node:fs';
import puppeteer from '../../../../automation/node_modules/puppeteer-core/lib/cjs/puppeteer/puppeteer-core.js';
const css = fs.readFileSync('mockups/footer-2026-12-30/footer.css', 'utf8');
const exe = ['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Google/Chrome/Application/chrome.exe'].find((x) => fs.existsSync(x));
const b = await puppeteer.launch({ executablePath: exe, headless: 'new' });
await Promise.all([[1440, 900], [375, 812]].map(async ([width, height]) => { const p = await (await b.createIncognitoBrowserContext()).newPage(); await p.setViewport({ width, height, isMobile: width < 600 });
  for (const u of ['next-move/', 'quiz/', 'shop/', 'cart/', 'my-account/', 'privacy-policy/']) { try {
    const res = await p.goto('https://theambitiondepartment.com/' + u, { waitUntil: 'load', timeout: 25000 }); await new Promise((r) => setTimeout(r, 900)); await p.addStyleTag({ content: css });
    console.log(width, u, res.status(), JSON.stringify(await p.evaluate(() => { const f = document.querySelector('.scxg-ftr'); if (!f) return 'no footer'; const t = f.getBoundingClientRect().top; let low = -1e9, who = '';
      document.querySelectorAll('iframe,button,input,p,a,li,h1,h2,h3,td').forEach((e) => { const c = e.getBoundingClientRect(); if (f.contains(e) || !c.height || e.closest('.scxg,[class*=cmplz],#tad-signup-popup') || getComputedStyle(e).position === 'fixed') return; if (c.bottom > low) { low = c.bottom; who = e.tagName + ' ' + (e.textContent || '').trim().slice(0, 20); } });
      return { v3: f.classList.contains('v3'), clear: Math.round(t - low), who, sideways: document.documentElement.scrollWidth - innerWidth }; })));
  } catch (e) { console.log(width, u, 'FAILED', e.message.slice(0, 80)); } } }));
await b.close();
