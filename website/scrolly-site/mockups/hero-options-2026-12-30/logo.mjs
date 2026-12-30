// Draws the yellow Sudsy Day logo from her own script font. node logo.mjs <font.ttf>
import fs from 'node:fs';
import puppeteer from '../../../../automation/node_modules/puppeteer-core/lib/cjs/puppeteer/puppeteer-core.js';
const f = fs.readFileSync(process.argv[2]).toString('base64');
const exe = ['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Google/Chrome/Application/chrome.exe'].find((x) => fs.existsSync(x));
const b = await puppeteer.launch({ executablePath: exe, headless: 'new' }); const p = await b.newPage(); await p.setViewport({ width: 1400, height: 500 });
await p.setContent(`<style>@font-face{font-family:SS;src:url(data:font/ttf;base64,${f})}body{margin:0}span{display:inline-block;padding:40px;font:230px/1.2 SS;color:#ffd23f;-webkit-text-stroke:38px #cb7505;paint-order:stroke fill;stroke-linejoin:round}</style><span>Sudsy Day</span>`);
await p.evaluate(() => document.fonts.ready); await new Promise((r) => setTimeout(r, 300));
await (await p.$('span')).screenshot({ path: new URL('sudsy-logo.png', import.meta.url).pathname.slice(1).replaceAll('%20', ' '), omitBackground: true }); await b.close();
