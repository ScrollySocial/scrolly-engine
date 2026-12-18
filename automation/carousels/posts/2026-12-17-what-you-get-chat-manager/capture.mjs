// Real Chat Manager screens for "What you actually get": runs the demo shop (n8n-comments/demo/seed.mjs, made-up data)
// locally in blue and white and saves screens into shots/. Nothing is sent and the live server isn't touched.
// Usage (from automation/carousels): node posts/2026-12-17-what-you-get-chat-manager/capture.mjs [full]
//   full = whole-page screenshots of every tab (to pick crops); without it, the crops the slides use.
import { spawn } from 'node:child_process';
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { launch } from '../../lib/common.mjs';
import { seed } from '../../../n8n-comments/demo/seed.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const SHOTS = path.join(HERE, 'shots');
const FULL = process.argv[2] === 'full';
const tmp = mkdtempSync(path.join(os.tmpdir(), 'cm-shots-'));
const cfg = path.join(tmp, 'config'), data = path.join(tmp, 'data');
seed(cfg, data);
const edit = (f, fn) => writeFileSync(f, fn(readFileSync(f, 'utf8')));
edit(path.join(cfg, 'profile.json'), (t) => { const p = JSON.parse(t); p.look = { background: '#eef3f8', card: '#ffffff', text: '#1b335a', muted: '#4a5a75', button: '#1b335a', buttonText: '#ffffff', headingFont: 'Jost', bodyFont: 'Jost', fontsUrl: 'https://fonts.googleapis.com/css2?family=Jost:wght@400;500;600;700&display=swap' }; return JSON.stringify(p); });
edit(path.join(data, 'inbox.json'), (t) => t.replace(/\.demo"/g, '"').replace(/colour/g, 'color'));
const srv = spawn(process.execPath, [path.resolve(HERE, '../../../n8n-comments/inbox/server.mjs')], { stdio: 'inherit', env: { ...process.env, PORT: '5699', DATA_DIR: data, CONFIG_DIR: cfg, INBOX_API_SECRET: 'x', INBOX_SETUP_CODE: 'x', INBOX_SECURE_COOKIE: 'false', INBOX_DEMO: 'true', N8N_HOST: 'bloom.duckdns.org', EMAIL_LIST: 'builtin', DMS_ENABLED: 'true', MAILERLITE_API_KEY: '', RUN_SECRET: '' } });
const b = await launch();
try {
  await new Promise((r) => setTimeout(r, 1500));
  const p = await b.newPage();
  const open = async (url, w, h = 900, s = 2) => {
    await p.setViewport({ width: w, height: h, deviceScaleFactor: s }); await p.goto('about:blank');
    await p.goto(url.startsWith('file:') ? url : 'http://localhost:5699/inbox' + url); await new Promise((r) => setTimeout(r, 1200));
    await p.evaluate(() => { const d = [...document.querySelectorAll('body *')].find((e) => e.children.length < 3 && e.textContent.startsWith('Demo: a made-up shop')); if (d) d.style.display = 'none'; for (const e of document.querySelectorAll('body *')) { const m = getComputedStyle(e).color.match(/\d+/g); if (!m) continue; const [r, g, bl] = m.map(Number); if (g > r + 30 && g > bl + 15) e.style.color = '#3f6da3'; } return document.fonts.ready.then(() => 1); });
  };
  const box = async (name, texts) => {
    const h = await p.evaluateHandle((ts) => [...document.querySelectorAll('body *')].filter((e) => ts.every((t) => e.textContent.includes(t)) && e.offsetWidth > 250).sort((a, c) => a.offsetWidth * a.offsetHeight - c.offsetWidth * c.offsetHeight)[0], texts);
    const el = h.asElement(); if (!el) return console.log('MISSING', name);
    await el.screenshot({ path: path.join(SHOTS, name + '.png') }); console.log(name, await el.evaluate((e) => `${e.tagName}.${e.className} ${e.offsetWidth}x${e.offsetHeight}`));
  };
  const guide = pathToFileURL(path.resolve(HERE, '../../../n8n-comments/kit/guide/index.html')).href;
  if (FULL) {
    for (const [name, url, w] of [['full-inbox', '#inbox', 600], ['full-keywords', '#keywords', 600], ['full-new', '#k/new', 600], ['full-kw', '#k/PATTERN', 600], ['full-flows', '#flows', 1200], ['full-stats', '#stats', 600], ['full-emails', '#emails', 600], ['full-signup', '/s/PATTERN', 390], ['full-guide', guide, 1000]]) {
      await open(url, w); await p.screenshot({ path: path.join(SHOTS, name + '.png'), fullPage: true }); console.log(name);
    }
  } else {
    await open('#k/new', 600); await box('templates', ['Freebie by email', 'Start from scratch']);
    await open('#emails', 600); await box('emails', ['people on your list', 'Download CSV']);
    await open('#stats', 600); await box('tiles', ['keyword uses', 'got the link']);
    await open('#inbox', 600); await box('inbox', ['@maya.makes', '@rosie']);
    await open(guide, 760, 900, 2); await box('guide-trap', ['Meta pre-selects', 'quietly stops']);
  }
} finally { await b.close(); srv.kill(); }
