// Footer preview on the real live pages (changes nothing on the site). (from scrolly-site) node mockups/footer-2026-12-30/make.mjs [home]
import fs from 'node:fs';
import puppeteer from '../../../../automation/node_modules/puppeteer-core/lib/cjs/puppeteer/puppeteer-core.js';
const H = 'mockups/footer-2026-12-30/', css = fs.readFileSync(H + 'footer.css', 'utf8');
const uri = (f) => `data:image/webp;base64,${fs.readFileSync('assets/' + f).toString('base64')}`, art = [uri('ftr-layers.webp'), uri('ftr-foil.webp')];
const exe = ['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Google/Chrome/Application/chrome.exe'].find((x) => fs.existsSync(x));
const b = await puppeteer.launch({ executablePath: exe, headless: 'new' });
const pages = process.argv[2] === 'home' ? [''] : ['', 'chat-manager/', 'calculators/', 'about/', 'contact/', 'next-move/'];
const run = async (dev, width, height) => { const p = await b.newPage(); await p.setViewport({ width, height, isMobile: width < 600 });
  for (const u of pages) { try {
    await p.goto('https://theambitiondepartment.com/' + u, { waitUntil: 'domcontentloaded', timeout: 20000 }); await p.waitForSelector('.scxg-ftr.v3', { timeout: 15000 });
    await p.addStyleTag({ content: css });
    const r = await p.evaluate(async (art) => { const f = document.querySelector('.scxg-ftr'); f.style.setProperty('--ftr-strips', `url("${art[0]}")`); f.style.setProperty('--ftr-stars', `url("${art[1]}")`);
      document.querySelectorAll('#tad-signup-popup,[class*=cmplz-cookiebanner]').forEach((e) => e.remove()); await document.fonts.ready; await new Promise((x) => setTimeout(x, 500));
      const t = f.getBoundingClientRect(), aw = Math.max(innerWidth, 1150); let low = -1e9, who = '';
      const w = document.createTreeWalker(document.body, 4); while (w.nextNode()) { const e = w.currentNode.parentElement; if (!w.currentNode.textContent.trim() || f.contains(e) || !e.offsetWidth || e.closest('.scxg,script,style')) continue; const c = e.getBoundingClientRect(); if (c.bottom > low && c.bottom < t.bottom) { low = c.bottom; who = e.textContent.trim().slice(0, 24); } }
      const cs = getComputedStyle(f.querySelector('.fstars'), '::after');
      return { footer: Math.round(t.height), screen: innerHeight, textClearOfFooter: Math.round(t.top - low), last: who, logoBelowSecondEdge: Math.round(f.querySelector('.fnav').getBoundingClientRect().top - t.top - aw * .13), glimmer: cs.animationName, sideways: document.documentElement.scrollWidth - innerWidth, bg: getComputedStyle(document.body).backgroundColor, y: Math.round(t.top + scrollY), h: Math.round(t.height) }; }, art);
    console.log(dev, u || 'home', JSON.stringify({ ...r, s3: undefined, bg: undefined, y: undefined, h: undefined }));
    if (!u || u === 'contact/') await p.screenshot({ path: `${H}${u ? 'contact' : 'home'}-${dev}.jpg`, quality: 90, clip: { x: 0, y: r.y - 260, width, height: r.h + 260 }, captureBeyondViewport: true });
  } catch (e) { console.log(dev, u, 'FAILED', e.message.slice(0, 90)); } } await p.close(); };
await Promise.all([run('desktop', 1440, 900), run('laptop', 1280, 720), run('phone', 375, 812)]);
await b.close();
