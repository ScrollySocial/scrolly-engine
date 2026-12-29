// Local preview of pages/home-v4.mjs with the live header/footer, the two menu items removed and no footer tiger. Publishes nothing.
//   node build.mjs home-v4 && node preview-home-v4.mjs   -> dist/home-v4.full.html
import fs from 'fs';
const R = (f) => fs.readFileSync(new URL(f, import.meta.url), 'utf8');
const live = await (await fetch('https://theambitiondepartment.com/', { headers: { 'User-Agent': 'Mozilla/5.0 (preview)' } })).text();
let header = live.match(/<div class="scxg scxg-head"[\s\S]*?<\/aside><\/div>/)[0];
const footer = live.match(/<div class="scxg"><footer class="scxg-ftr">[\s\S]*?<\/footer><\/div>/)[0];
for (const n of ['Apparel', 'Digital Products']) {
  const before = header.length;
  header = header.replace(new RegExp(`<li[^>]*>\\s*<a[^>]*>${n}</a>\\s*</li>`, 'g'), '');
  if (header.length === before) throw new Error('menu item not found: ' + n);
}
const js = R('chrome/chrome.js').replace(/<img class="ftiger"[^\n]*?async">/, '');
if (js.includes('class="ftiger"')) throw new Error('footer tiger still there');
const css = R('chrome/v3.css') + R('chrome/chrome.css');
const page = R('dist/home-v4.html').replace(/<!-- \/?wp:html -->/g, '');
fs.writeFileSync(new URL('dist/home-v4.full.html', import.meta.url), `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Home preview, not live</title><style>${css}</style></head><body style="margin:0">${header}<main id="content">${page}</main>${footer}<script>${js}</script></body></html>`);
console.log('ok');
