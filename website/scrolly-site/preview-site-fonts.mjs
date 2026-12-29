// The live pages with the new site fonts on top (site-fonts.mjs). Publishes nothing. Writes dist/font-<page>.html.
//   node preview-site-fonts.mjs chat-manager 1k-club ...    then open http://localhost:8934/scrolly-site/dist/font-chat-manager.html
import fs from 'fs';
import { googleImport, siteFonts, popupFonts, checkoutFonts } from './site-fonts.mjs';
const B = 'https://theambitiondepartment.com/';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
// Live pages are kept in dist/live-src/ (delete the folder to refresh). One at a time, with retries: the host drops busy connections.
const src = new URL('dist/live-src/', import.meta.url);
fs.mkdirSync(src, { recursive: true });
async function live(p) {
  const file = new URL(`${p.replace(/\//g, '_')}.html`, src);
  if (fs.existsSync(file)) return fs.readFileSync(file, 'utf8');
  for (let i = 1; ; i++) {
    try {
      const r = await fetch(B + (p === 'home' ? '' : p + '/'), { headers: { 'User-Agent': 'Mozilla/5.0 (preview)' } });
      const h = await r.text();
      if (!r.ok || !/<\/body>/i.test(h)) throw new Error(`${p}: ${r.status}, ${h.length} characters`);
      fs.writeFileSync(file, h);
      return h;
    } catch (e) { if (i === 5) throw e; await sleep(2500 * i); }
  }
}
for (const p of process.argv.slice(2)) {
  let h = await live(p);
  // same footer and menu as the new home page: no tiger, no Apparel or Digital Products (the footer columns are built from the menu)
  h = h.replace(/<img class="ftiger"[\s\S]*?async">/, '').replace(/<li[^>]*>\s*<a[^>]*>(?:Apparel|Digital Products)<\/a>\s*<\/li>/g, '');
  if (h.includes('class="ftiger"')) throw new Error(p + ': footer tiger still there');
  h = h.replace(/<head([^>]*)>/i, `<head$1><base href="${B}">`);
  h = h.replace(/<\/body>(?![\s\S]*<\/body>)/i, () => `<style id="site-fonts">${googleImport}${siteFonts}${popupFonts}${checkoutFonts}</style></body>`);
  if (!h.includes('id="site-fonts"')) throw new Error(p + ': no </body>');
  fs.writeFileSync(new URL(`dist/font-${p.replace(/\//g, '_')}.html`, import.meta.url), h);
  console.log(p);
}
