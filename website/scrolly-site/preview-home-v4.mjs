// Local preview of pages/home-v4.mjs with the live header/footer, the two menu items removed and no footer tiger. Publishes nothing.
//   --ig  tries Mercedes's Instagram fonts (dist/home-v4-ig.full.html). Magic Seventies is a personal-use demo: local preview only,
//         never publish or commit the font until she buys a licence that covers websites.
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
let page = R('dist/home-v4.html').replace(/<!-- \/?wp:html -->/g, '');
const ig = process.argv.includes('--ig');
let igCss = '';
if (ig) {
  const b64 = fs.readFileSync(new URL('../../automation/carousels/fonts/Magic Seventies.ttf', import.meta.url)).toString('base64');
  igCss = `@import url('https://fonts.googleapis.com/css2?family=Quicksand:wght@500;600;700&display=swap');@font-face{font-family:'Magic Seventies';src:url(data:font/ttf;base64,${b64})}
:root{--s3-serif:'Magic Seventies',Georgia,serif;--s3-sans:'Quicksand',Arial,sans-serif;--s3-fs-h2:clamp(2.3rem,4vw,3.9rem);--s3-fs-h3:clamp(1.75rem,2.3vw,2.3rem)}
.scxg{--serif:'Magic Seventies',Georgia,serif;--sans:'Quicksand',Arial,sans-serif;font-weight:600}
.s3{font-weight:500}.s3 .s3-lede{font-weight:600}
.s3 :is(h1,h2,h3){letter-spacing:0!important;font-variant-ligatures:none}.s3 .s3-h2{line-height:1.15!important}.s3 .s3-h3{line-height:1.2!important}
.s3 .hw-hero h1{font-size:clamp(3.9rem,min(8.6vw,17vh),8.4rem);line-height:1.02}.s3 .hw-hero h1 em{font-style:normal;background:none;padding:0;margin:0}.hw-hero .s3-lede{margin-top:clamp(40px,8.5vh,72px)}.s3-btn,.scxg-join,.s3-link{font-weight:700!important}
.s3 .hw-main h3{font-size:clamp(1.7rem,2.4vw,2.3rem);line-height:1.2}.s3 .hw-main h3 b{font-size:clamp(4.6rem,min(9vw,16vh),8.4rem);line-height:.95;margin:.09em 0 -.1em}
.s3 .s3-num{font-size:clamp(3.2rem,5vw,4.6rem)!important;line-height:1!important}`;
  // swash letters (code points from automation/carousels/lib/carousel-fonts.mjs): curled C, big loop under the k
  const h1 = 'Copy my <em class="or">homework.</em>';
  if (!page.includes(h1)) throw new Error('hero headline changed');
  page = page.replace(h1, `<span class="s3-sr">Copy my homework.</span><span aria-hidden="true">${String.fromCodePoint(0xf012)}opy my <em class="or">homewor${String.fromCodePoint(0xf092)}.</em></span>`);
}
// the @import has to come first and the overrides last (v3.css sets the same variables)
const [imp, ...rest] = igCss.split(/(?<=display=swap'\);)/);
const css2 = ig ? imp + css.replace(/@import url\([^)]*\);/, '') : css;
if (ig) page += `<style>${rest.join('')}</style>`;
fs.writeFileSync(new URL(`dist/home-v4${ig ? '-ig' : ''}.full.html`, import.meta.url), `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Home preview, not live</title><style>${css2}</style></head><body style="margin:0">${header}<main id="content">${page}</main>${footer}<script>${js}</script></body></html>`);
console.log('ok');
