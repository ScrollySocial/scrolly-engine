// Real Chat Manager screens for this carousel: runs the demo shop (n8n-comments/demo/seed.mjs, made-up data) locally
// in blue and white and takes close-ups into shots/. Nothing is sent and the live server isn't touched.
// Usage (from automation/carousels): node posts/2026-12-16-replaced-manychat/capture.mjs
import { spawn } from 'node:child_process';
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { launch } from '../../lib/common.mjs';
import { seed } from '../../../n8n-comments/demo/seed.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const tmp = mkdtempSync(path.join(os.tmpdir(), 'cm-shots-'));
const cfg = path.join(tmp, 'config'), data = path.join(tmp, 'data');
seed(cfg, data);
const edit = (f, fn) => writeFileSync(f, fn(readFileSync(f, 'utf8')));
edit(path.join(cfg, 'profile.json'), (t) => { const p = JSON.parse(t); p.look = { background: '#edf4fb', card: '#ffffff', text: '#1b335a', muted: '#4a5a75', button: '#3f6da3', buttonText: '#ffffff', headingFont: 'Jost', bodyFont: 'Jost', fontsUrl: 'https://fonts.googleapis.com/css2?family=Jost:wght@400;500;600;700&display=swap' }; return JSON.stringify(p); });
edit(path.join(data, 'inbox.json'), (t) => t.replace(/\.demo"/g, '"').replace(/colour/g, 'color'));
// the YouTube box ticked, the way Mercedes runs hers
edit(path.join(cfg, 'keywords-all.json'), (t) => { const k = JSON.parse(t); k.keywords[0].where.ytComments = true; k.keywords[0].yt = { text: 'Here you go! Grab it here: {link}' }; return JSON.stringify(k); });
const srv = spawn(process.execPath, [path.resolve(HERE, '../../../n8n-comments/inbox/server.mjs')], { stdio: 'inherit', env: { ...process.env, PORT: '5698', DATA_DIR: data, CONFIG_DIR: cfg, INBOX_API_SECRET: 'x', INBOX_SETUP_CODE: 'x', INBOX_SECURE_COOKIE: 'false', INBOX_DEMO: 'true', N8N_HOST: 'bloom.duckdns.org', EMAIL_LIST: 'builtin', DMS_ENABLED: 'true', MAILERLITE_API_KEY: '', RUN_SECRET: '' } });
const b = await launch();
try {
  await new Promise((r) => setTimeout(r, 1500));
  const p = await b.newPage();
  const open = async (url, w, h = 900, s = 3) => { await p.setViewport({ width: w, height: h, deviceScaleFactor: s }); await p.goto('about:blank'); await p.goto('http://localhost:5698/inbox' + url); await new Promise((r) => setTimeout(r, 1200)); await p.evaluate(() => { for (const e of document.querySelectorAll('span')) if (/: signed up$/.test(e.textContent) && !e.children.length) Object.assign(e.style, { background: '#dcebff', color: '#1b335a' }); for (const e of document.querySelectorAll('body *')) { const [r, g, b] = getComputedStyle(e).color.match(/\d+/g).map(Number); if (g > r + 30 && g > b + 15) e.style.color = '#3f6da3'; } return document.fonts.ready.then(() => 1); }); };
  // smallest element whose box holds all these texts
  const box = async (name, texts) => {
    const h = await p.evaluateHandle((ts) => [...document.querySelectorAll('body *')].filter((e) => ts.every((t) => e.textContent.includes(t)) && e.offsetWidth > 250).sort((a, c) => a.offsetWidth * a.offsetHeight - c.offsetWidth * c.offsetHeight)[0], texts);
    const el = h.asElement(); if (!el) return console.log('MISSING', name);
    await el.screenshot({ path: path.join(HERE, 'shots', name + '.png') }); console.log(name, await el.evaluate((e) => `${e.tagName}.${e.className} ${e.offsetWidth}x${e.offsetHeight}`));
  };
  const sel = async (name, css) => { const el = await p.$(css); if (!el) return console.log('MISSING', name); await el.screenshot({ path: path.join(HERE, 'shots', name + '.png') }); console.log(name); };
  await open('#inbox', 600); await box('inbox', ['@maya.makes', '@rosie']); await box('yt-row', ['@quiltquinn', 'What fabric weight']);
  await open('#k/PATTERN', 600); await sel('dm', '.pv-ig'); await box('where', ['Where it works', 'Instagram comments', 'YouTube comments']);
  await p.evaluate(() => [...document.querySelectorAll('[role=tab]')].find((b) => b.textContent === 'YouTube comment').click()); await sel('yt', '.pv-yt');
  await open('#flows', 1500, 900, 3); { const g = await (await p.$('.flow-grid')).boundingBox(); await p.screenshot({ path: path.join(HERE, 'shots/flow.png'), clip: { x: g.x - 14, y: g.y + await p.evaluate(() => scrollY) - 14, width: 570, height: 310 }, captureBeyondViewport: true }); }
  await open('/s/PATTERN', 390, 760); await box('signup', ['Get your free tote bag', 'Your email', 'privacy policy']);
  // the same dashboard in two looks, the way Claude changes it
  const hide = () => p.evaluate(() => { const d = [...document.querySelectorAll('body *')].find((e) => e.children.length < 3 && e.textContent.startsWith('Demo: a made-up shop')); if (d) d.style.display = 'none'; });
  const base = { buttonText: '#ffffff', headingFont: 'Jost', bodyFont: 'Jost', fontsUrl: 'https://fonts.googleapis.com/css2?family=Jost:wght@400;500;600;700&display=swap' };
  for (const [name, look] of Object.entries({
    'look-light': { background: '#edf4fb', card: '#ffffff', text: '#1b335a', muted: '#4a5a75', button: '#3f6da3' },
    'look-sky': { background: '#a9cdea', card: '#ffffff', text: '#1b335a', muted: '#4a5a75', button: '#1b335a' },
  })) {
    edit(path.join(cfg, 'profile.json'), (t) => JSON.stringify({ ...JSON.parse(t), look: { ...base, ...look } }));
    await open('#stats', 400, 775, 3); await hide(); await p.screenshot({ path: path.join(HERE, 'shots', name + '.png') });
  }
} finally { await b.close(); srv.kill(); }
