// Local preview of pages/home-v4.mjs with the live header/footer, the two menu items removed and no footer tiger. Publishes nothing.
//   node build.mjs home-v4 && node preview-home-v4.mjs   -> dist/home-v4.full.html
import fs from 'fs';
import { googleImport, siteFonts } from './site-fonts.mjs';
const R = (f) => fs.readFileSync(new URL(f, import.meta.url), 'utf8');
// menu and footer come from the live site; if it drops the connection, from the copy preview-site-fonts.mjs keeps
const live = await fetch('https://theambitiondepartment.com/', { headers: { 'User-Agent': 'Mozilla/5.0 (preview)' }, signal: AbortSignal.timeout(15000) }).then((r) => { if (!r.ok) throw new Error(r.status); return r.text(); })
  .catch((e) => { console.log('live site not reachable (' + (e.cause?.code || e.message) + '), using the kept copy'); return R('dist/live-src/chat-manager.html'); });
let header = live.match(/<div class="scxg scxg-head"[\s\S]*?<\/aside><\/div>/)[0];
const footer = live.match(/<div class="scxg"><footer class="scxg-ftr">[\s\S]*?<\/footer><\/div>/)[0];
for (const n of ['Apparel', 'Digital Products']) {
  // Apparel left the live menu on 2026-12-29 (hide-merch.mjs), so a missing item is fine; a leftover one is not
  header = header.replace(new RegExp(`<li[^>]*>\\s*<a[^>]*>${n}</a>\\s*</li>`, 'g'), '');
  if (header.includes(`>${n}</a>`)) throw new Error('menu item still there: ' + n);
}
const js = R('chrome/chrome.js').replace(/<img class="ftiger"[^\n]*?async">/, '');
if (js.includes('class="ftiger"')) throw new Error('footer tiger still there');
const css = R('chrome/v3.css') + R('chrome/chrome.css');
let page = R('dist/home-v4.html').replace(/<!-- \/?wp:html -->/g, '');
// the font @import has to come first and the overrides last (v3.css sets the same variables)
const css2 = googleImport + css.replace(/@import url\([^)]*\);/, '');
page += `<style>${siteFonts}
.s3 .hw-hero h1{font-size:clamp(3.2rem,min(7.4vw,15vh),7.2rem);line-height:1.02}.s3 .hw-hero h1 em{font-style:normal;background:none;padding:0;margin:0}
.s3 .hw-main h3{font-size:clamp(1.5rem,2.1vw,2rem);line-height:1.2}.s3 .hw-main h3 b{font-size:clamp(4.2rem,min(8vw,14vh),7.4rem);line-height:1;margin:-.06em 0 .16em}
</style>`;
fs.writeFileSync(new URL(`dist/home-v4.full.html`, import.meta.url), `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Home preview, not live</title><style>${css2}</style></head><body style="margin:0">${header}<main id="content">${page}</main>${footer}<script>${js}</script></body></html>`);
console.log('ok');
