// "Copy my wholesale setup" sales page. PREVIEW ONLY, not live (2027-01-01). Kit: automation/wholesale-kit (WooCommerce only, $29).
// Build: node build.mjs wholesale-setup && node preview-page.mjs wholesale-setup   -> dist/wholesale-setup.full.html
// Before publishing: Mercedes's OK, WordPress page id, WooCommerce product (BUY_URL), upload assets/ws-*.webp, the live-shop and Stripe test
// done, server/wholesale-updates.php installed (the FAQ promises the update button), and the facts below read again that day.
// Facts:
//  - Faire, North American brands: 15% on marketplace orders, plus $10 once on a new shop's first order; 0% on shops the brand brings through
//    Faire Direct. faire.com/support/articles/360015893392 and faire.com/forbrands, via search 2027-01-01. Card fees are left out: both have them.
//  - Shopify column: vault products/wholesale-kit/shopify-feasibility.md (Shopify's own pages, 2026-12-30, not tried in a store).
//  - Themes and catalog size: automation/wholesale-kit/test/README.md.
//  - Never promise a line sheet PDF (parked). No dates for price or updates.
// The pictures are the real kit in a practice shop, with Mercedes's soaps and made-up orders.
import { s3shell, media, img } from '../lib.mjs';

export const id = null; // no WordPress page yet
export const title = 'Copy my wholesale setup, The Ambition Department';
const BUY_URL = '#buy'; // becomes /?add-to-cart=<id> once the product exists
const pic = (n) => (media[n] ? img(n) : `../assets/${n}`);

const I = {
  grid: '<rect x="6" y="6" width="15" height="15" rx="3"/><rect x="27" y="6" width="15" height="15" rx="3"/><rect x="6" y="27" width="15" height="15" rx="3"/><rect x="27" y="27" width="15" height="15" rx="3"/>',
  tag: '<path d="M6 24V8a2 2 0 0 1 2-2h16l18 18-18 18z"/><circle cx="15" cy="15" r="3"/>',
  box: '<path d="M24 5l18 9v20l-18 9-18-9V14z"/><path d="M6 14l18 9 18-9M24 23v20"/>',
  form: '<path d="M11 5h18l8 8v30H11z"/><path d="M28 5v9h9M17 24h14M17 32h9"/>',
  card: '<rect x="5" y="10" width="38" height="28" rx="4"/><path d="M5 19h38M12 30h8"/>',
  list: '<path d="M18 12h24M18 24h24M18 36h24"/><path d="M6 12l3 3 5-6M6 24l3 3 5-6M6 36l3 3 5-6"/>',
  again: '<path d="M40 24a16 16 0 1 1-5-11.5"/><path d="M36 5v9h-9"/>',
  sheet: '<rect x="6" y="8" width="36" height="32" rx="3"/><path d="M6 18h36M6 29h36M19 8v32"/>',
  sizes: '<path d="M17 7L5 14l5 9 4-2v20h20V21l4 2 5-9-12-7c-2 5-12 5-14 0z"/>',
  spark: '<path d="M24 5l4 13 13 4-13 4-4 13-4-13-13-4 13-4z"/>',
};
const icon = (k) => `<svg viewBox="0 0 48 48" aria-hidden="true">${I[k]}</svg>`;
const steps = (rows) => rows.map(([k, b, p]) => `<li>${icon(k)}<b>${b}</b><span>${p}</span></li>`).join('');

// Hero: a working order form with Mercedes's own numbers (sudsyday.com/wholesale: $4.50 a bar, sets of 12, 2-set minimum).
const BARS = [['crimson-cinnamon', 'Crimson Cinnamon', 2], ['amber-glow', 'Amber Glow', 1], ['unscented', 'Unscented', 0], ['amethyst-bloom', 'Amethyst Bloom', 0]];
const demo = `
<div class="ws-try" id="try">
 <p class="ws-hand">Go on, place an order</p>
 <ul>${BARS.map(([f, n, q]) => `<li><img src="${pic(`hw-bar-${f}.webp`)}" alt="" width="252" height="360"><div><b>${n}</b><small>12 for $54</small></div><div class="q" role="group" aria-label="Sets of ${n}"><button type="button" data-d="-1" aria-label="One set less of ${n}">−</button><output>${q}</output><button type="button" data-d="1" aria-label="One set more of ${n}">+</button></div></li>`).join('')}</ul>
 <div class="sum" aria-live="polite"><b></b><span></span></div>
</div>`;

const FLOW = [
  ['grid', 'They pick', 'Your products, in sets, at your wholesale price.'],
  ['form', 'They add their certificate', 'Sales tax comes off. Optional.'],
  ['card', 'They pay', 'At your normal checkout.'],
  ['list', 'You pack', 'It’s marked wholesale in your order list.'],
];
const DOES = [
  ['tag', 'Your prices', 'A percent off everything, by category, or one by one'],
  ['box', 'Sets and minimums', 'Checked on the page and again at checkout'],
  ['sizes', 'Sizes and colors', 'Mix them in one set if you like'],
  ['grid', 'Big catalogs', 'Search, sorting, photos or a quick list'],
  ['sheet', 'Spreadsheet', 'Change hundreds of products in one go'],
  ['form', 'PO numbers', 'Plus the business name, on every order'],
  ['again', 'Order again', 'Shops with an account refill a past order in one click'],
  ['spark', 'Your look', 'It uses your theme’s fonts and colors'],
];
const GET = ['The WordPress plugin', 'The setup instructions for Claude', 'A step-by-step guide, if you’d rather do it yourself', 'A wholesale price calculator', 'Wholesale terms and emails to shops, ready to edit'];
const NEED = ['A WordPress website with WooCommerce, already taking payments', 'Your admin login', 'A paid Claude plan, if you want Claude to set it up'];
const COMPARE = [
  ['Open wholesale page, no accounts to approve', 'Yes', 'Yes'],
  ['Sets with a live total', 'Yes', 'Yes'],
  ['Wholesale price shoppers can’t change', 'Yes', 'Yes'],
  ['Made-to-order items and wholesale shipping', 'Yes', 'Yes'],
  ['Minimum order checked again at checkout', 'Yes', 'Only on the page'],
  ['Sales tax comes off the same order when a shop adds its resale certificate', 'Yes', 'You turn it off by hand for each shop first'],
];
const FAQS = [
  ['Will it change my retail shop?', 'No. Regular customers keep seeing your regular prices. You can also hide products that only shops should buy.'],
  ['Do I need to code?', 'No. Claude asks about your products and fills in the settings. You sign in to your website yourself, and the page stays a draft until you publish it.'],
  ['Can I set it up without Claude?', 'Yes. Everything is on one settings screen, and the guide walks you through it.'],
  ['Will it work with my theme?', 'It’s tested with Astra, Kadence, Storefront and Twenty Twenty-Five, and it’s made to fit others. The page is a draft first, so you can look before shops do.'],
  ['How many products can it handle?', 'It’s tested with 1,200.'],
  ['Where do the resale certificates go?', 'To your email, then they’re deleted from your website. Or keep an encrypted copy for 1 to 3 years, so repeat shops don’t have to send it again.'],
  ['Do shops need an account?', 'Your choice. They can order as a guest, or you can require an account.'],
  ['Does it find shops for me?', 'No. It gives them a place to order. The kit includes emails to send to shops you’d love to be in.'],
  ['How do updates work?', 'New versions show up in WordPress with an update button.'],
  ['Can I use it for clients?', 'Yes, for every client whose shop you manage.'],
];
const half = Math.ceil(FAQS.length / 2);
const faqCol = (rows) => `<div>${rows.map(([q, a]) => `<details><summary>${q}</summary><div>${a}</div></details>`).join('')}</div>`;
const buyBtn = `<a class="s3-btn" href="${BUY_URL}">Get the wholesale kit</a>`;

const CSS = `
.s3 .ws-hero{padding:clamp(20px,2.6vw,44px) 0 clamp(40px,4vw,64px)}
.s3 .ws-hero .s3-wrap{display:grid;grid-template-columns:minmax(0,1.05fr) minmax(0,.95fr);align-items:center;gap:clamp(32px,5vw,88px)}
.s3 .ws-hero h1{font-size:clamp(2.6rem,min(4.6vw,8.4vh),5rem)!important;line-height:1.05!important}
.s3 .ws-hero .s3-lede{margin-top:22px;max-width:27em}
.s3 .ws-buy{display:flex;flex-wrap:wrap;align-items:center;gap:16px 26px;margin-top:30px}
.s3 .ws-buy p{font-weight:700}
.s3 .ws-try{position:relative;padding:clamp(18px,1.8vw,26px);border-radius:24px;background:var(--s3-mist)}
html body .s3 p.ws-hand{font:400 1.9rem/1 'Covered By Your Grace',cursive!important;color:#2f6b12;transform:rotate(-2deg);margin:2px 0 12px 6px}
.s3 .ws-try ul{display:grid;gap:8px;margin:0;padding:0;list-style:none}
.s3 .ws-try li{display:flex;align-items:center;gap:14px;padding:8px 14px 8px 10px;border-radius:14px;background:#fff}
.s3 .ws-try li img{width:44px;height:60px;object-fit:cover;border-radius:5px}
.s3 .ws-try li>div:nth-child(2){flex:1;min-width:0}
.s3 .ws-try b{display:block;font-weight:700;line-height:1.25}
.s3 .ws-try small{display:block;font-size:var(--s3-fs-label);color:var(--s3-muted)}
.s3 .ws-try .q{display:flex;align-items:center;gap:4px}
.s3 .ws-try button{width:44px;height:44px;padding:0;border:0;border-radius:50%;background:var(--s3-mist);color:var(--s3-ink);font:700 22px/1 var(--s3-sans);cursor:pointer}
.s3 .ws-try button:hover{background:var(--s3-sky)}
.s3 .ws-try output{width:30px;text-align:center;font-weight:700;font-size:var(--s3-fs-body-serif)}
.s3 .ws-try .sum{display:flex;align-items:center;justify-content:space-between;gap:4px 16px;flex-wrap:wrap;min-height:60px;margin-top:10px;padding:10px 18px;border-radius:14px;background:var(--s3-navy);color:#fff}
.s3 .ws-try .sum span{color:#8fd14f;font-weight:700}
.s3 .ws-try .sum.short span{color:var(--s3-mist)}
.s3 .ws-navy{background:var(--s3-navy);color:#fff}
.s3 .ws-navy .s3-h2{color:#fff!important}
.s3 .ws-mid>.s3-h2{text-align:center}
.s3 .ws-flow{position:relative;display:grid;grid-template-columns:repeat(4,1fr);gap:clamp(16px,2vw,32px);margin:clamp(28px,3vw,44px) 0 0;padding:0;list-style:none;text-align:center}
.s3 .ws-flow::before{content:"";position:absolute;top:38px;left:12.5%;right:12.5%;border-top:2px dashed var(--s3-sky);opacity:.6}
.s3 :is(.ws-flow,.ws-does) svg{width:42px;height:42px;fill:none;stroke:currentColor;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round}
.s3 .ws-flow li{position:relative}
.s3 .ws-flow svg{position:relative;box-sizing:content-box;padding:16px;border-radius:50%;background:var(--s3-navy);box-shadow:0 0 0 2px var(--s3-sky);color:var(--s3-sky)}
.s3 :is(.ws-flow,.ws-does) b{display:block;margin-top:12px;font:400 1.5rem/1.2 var(--s3-serif)}
.s3 :is(.ws-flow,.ws-does) span{display:block;margin-top:6px}
.s3 .ws-flow span{color:var(--s3-mist)}
.s3 .ws-real{display:grid;grid-template-columns:1fr 1fr;gap:clamp(20px,2.5vw,36px);margin-top:clamp(24px,2.6vw,36px)}
.s3 .ws-real figure{padding:clamp(22px,2.4vw,36px) clamp(20px,2.6vw,40px) 24px;border-radius:20px;background:var(--s3-mist)}
.s3 .ws-real figure+figure{background:#fdf1b0}
.s3 .ws-real figcaption{margin-top:16px;text-align:center;font-weight:700}
.s3 .ws-lap{width:min(100%,calc(46vh * 1.6));margin:0 auto}
.s3 .ws-lap .scr{padding:9px 9px 11px;border-radius:14px 14px 0 0;background:#141518}
.s3 .ws-lap img{width:100%;aspect-ratio:16/10;object-fit:cover;object-position:top;border-radius:5px}
.s3 .ws-lap .base{height:13px;margin:0 -4.5%;border-radius:2px 2px 12px 12px;background:linear-gradient(#e9ebf0,#aeb3bf)}
.s3 .ws-fee{display:grid;grid-template-columns:minmax(0,.95fr) minmax(0,1.05fr);gap:clamp(28px,4vw,72px);align-items:center}
.s3 .ws-fee .s3-lede{margin-top:16px}
.s3 .ws-fee .s3-fine{margin-top:18px}
.s3 .ws-calc{padding:clamp(22px,2.4vw,34px);border-radius:20px;background:#fff}
.s3 .ws-calc label{display:flex;justify-content:space-between;align-items:baseline;font-weight:700}
.s3 .ws-calc label output{font:400 1.75rem/1 var(--s3-serif)}
.s3 .ws-calc input{display:block;width:100%;height:44px;margin:6px 0 14px;accent-color:#2f7fd6;cursor:pointer}
.s3 .ws-cuts{display:grid;grid-template-columns:1fr 1fr;gap:14px}
.s3 .ws-cuts>div{padding:22px 20px;border-radius:16px;background:var(--s3-mist)}
.s3 .ws-cuts>div+div{background:#8fd14f}
.s3 .ws-cuts strong{display:block;margin:6px 0 4px;font:400 clamp(2.5rem,4vw,3.6rem)/1 var(--s3-serif)}
.s3 .ws-does{display:grid;grid-template-columns:repeat(4,1fr);gap:clamp(12px,1.5vw,22px);margin:clamp(24px,2.6vw,40px) 0 0;padding:0;list-style:none}
.s3 .ws-does li{padding:20px 22px;border-radius:18px;background:#fff}
.s3 .ws-claude{display:grid;grid-template-columns:minmax(0,.85fr) minmax(0,1.15fr);gap:clamp(24px,4vw,72px);align-items:center}
.s3 .ws-claude .s3-lede{margin-top:16px}
.s3 .ws-chat{display:flex;flex-direction:column;gap:10px;padding:clamp(20px,2.4vw,32px);border-radius:20px;background:#fff}
.s3 .ws-chat p{max-width:82%;padding:12px 17px;border-radius:18px}
.s3 .ws-chat p:nth-child(odd){align-self:flex-end;background:var(--s3-navy);color:#fff}
.s3 .ws-chat p:nth-child(even){align-self:flex-start;background:var(--s3-mist)}
.s3 .ws-box{display:grid;grid-template-columns:1.15fr .85fr;border-radius:20px;overflow:hidden}
.s3 .ws-box>div{padding:clamp(26px,3vw,48px)}
.s3 .ws-box>div:first-child{background:#fff}
.s3 .ws-box>div+div{background:var(--s3-mist)}
.s3 .ws-box ul{display:grid;gap:12px;margin:20px 0 0;padding:0;list-style:none}
.s3 .ws-box li{position:relative;padding-left:34px}
.s3 .ws-box li::before{content:"";position:absolute;left:3px;top:.28em;width:15px;height:8px;border:solid #3f8a1a;border-width:0 0 3px 3px;transform:rotate(-45deg)}
.s3 .ws-shop table{width:100%;margin-top:clamp(20px,2.4vw,32px);border-collapse:collapse;border-radius:16px;overflow:hidden;background:#fff}
.s3 .ws-shop :is(th,td){padding:12px 20px;border-bottom:1px solid var(--s3-line);text-align:left;vertical-align:top}
.s3 .ws-shop tr:last-child :is(th,td){border-bottom:0}
.s3 .ws-shop tbody th{width:46%;font-weight:500}
.s3 .ws-shop thead th{font-weight:700}
.s3 .ws-shop thead th:nth-child(2){background:var(--s3-sky)}
.s3 .ws-shop td:nth-child(2){font-weight:700}
.s3 .ws-shop .s3-fine{margin-top:16px;text-align:center}
.s3 .ws-faq .s3-faq{display:grid;grid-template-columns:1fr 1fr;gap:0 48px;margin-top:20px}
.s3 .ws-end{background:var(--s3-mist);text-align:center;padding-bottom:clamp(90px,9vw,150px)}
.s3 .ws-end .s3-lede{margin:16px auto 26px}
.s3 .ws-plain+.ws-plain{padding-top:0}
@media(max-width:900px){
 .s3 :is(.ws-hero .s3-wrap,.ws-real,.ws-fee,.ws-claude,.ws-box,.ws-faq .s3-faq){grid-template-columns:minmax(0,1fr)}
 .s3 :is(.ws-flow,.ws-does){grid-template-columns:1fr 1fr;row-gap:28px}
 .s3 .ws-does{row-gap:12px}
 .s3 .ws-flow::before{display:none}
 .s3 .ws-faq .s3-faq>div+div details:first-child{border-top:0}
}
@media(max-width:700px){
 .s3 .ws-shop thead{display:none}
 .s3 .ws-shop table,.s3 .ws-shop tbody{display:block}
 .s3 .ws-shop tr{display:grid;grid-template-columns:1fr 1fr;gap:2px 14px;padding:13px 18px;border-bottom:1px solid var(--s3-line)}
 .s3 .ws-shop tr:last-child{border:0}
 .s3 .ws-shop :is(tbody th,td){width:auto;padding:0;border:0}
 .s3 .ws-shop tbody th{grid-column:1/-1;font-weight:700}
 .s3 .ws-shop td:nth-child(2){font-weight:500}
 .s3 .ws-shop td::before{content:attr(data-l) ": ";color:var(--s3-muted)}
 .s3 .ws-try li{gap:10px;padding-right:8px}
 .s3 .ws-real figure{padding:20px 22px}
}
@media(max-width:460px){
 .s3 .ws-does li{padding:16px 14px}
 .s3 .ws-does b{font-size:1.3rem}
}
@font-face{font-family:'Covered By Your Grace';font-display:swap;src:url(https://fonts.gstatic.com/s/coveredbyyourgrace/v17/QGYwz-AZahWOJJI9kykWW9mD6opopoqXSOSEEQgs.woff2) format('woff2')}
`;

// No ampersands in here: WordPress can mangle them.
const SCRIPT = `(function(){var t=document.querySelector('.ws-try');if(!t)return;var o=[].slice.call(t.querySelectorAll('li output')),s=t.querySelector('.sum');
function up(){var n=0;o.forEach(function(x){n+=Number(x.textContent)});var left=2-n;s.querySelector('b').textContent=n+(n===1?' set':' sets')+', '+n*12+' bars, $'+(n*54).toLocaleString('en-US');s.querySelector('span').textContent=left>0?'Add '+left+(left===1?' more set':' sets'):'Minimum met';s.classList.toggle('short',left>0)}
t.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;var x=b.parentNode.querySelector('output');x.textContent=Math.max(0,Math.min(20,Number(x.textContent)+Number(b.getAttribute('data-d'))));up()});up();
var r=document.getElementById('ws-order');function fee(){var v=Number(r.value);document.getElementById('ws-total').textContent='$'+v;document.getElementById('ws-cut').textContent='$'+(v*.15+10).toFixed(2).replace('.00','')}r.addEventListener('input',fee);fee()})();`;

const laptop = (f, alt) => `<div class="ws-lap"><div class="scr"><img src="${pic(f)}" alt="${alt}" width="1600" height="1000" loading="lazy"></div><div class="base"></div></div>`;

export function build() {
  const body = `
<section class="ws-hero"><div class="s3-wrap">
 <div>
  <h1>Sell wholesale on your own website.</h1>
  <p class="s3-lede">Shops order in sets, at your wholesale price, and pay at your WooCommerce checkout. I built it for my own soap shop first.</p>
  <div class="ws-buy">${buyBtn}<p>$29, one time</p></div>
 </div>
 ${demo}
</div></section>
<section class="ws-navy s3-sec"><div class="s3-wrap ws-mid">
 <h2 class="s3-h2">No invoices. No back and forth.</h2>
 <ol class="ws-flow">${steps(FLOW)}</ol>
</div></section>
<section class="s3-sec ws-plain"><div class="s3-wrap ws-mid">
 <h2 class="s3-h2">Here it is with my soaps</h2>
 <div class="ws-real">
  <figure>${laptop('ws-order-page.webp', 'The wholesale order page: photos of soap bars with a price for a set of 12, plus and minus buttons and a running total')}<figcaption>What shops see</figcaption></figure>
  <figure>${laptop('ws-orders.webp', 'The WooCommerce order list with a Wholesale column showing each business name and PO number')}<figcaption>What you see (example orders)</figcaption></figure>
 </div>
</div></section>
<section class="s3-sec ws-plain"><div class="s3-wrap ws-fee">
 <div><h2 class="s3-h2">Keep the commission.</h2>
  <p class="s3-lede">When a new shop finds you on Faire, Faire takes 15% plus $10. On your own page, nobody takes a cut.</p>
  <p class="s3-fine">Faire’s rate for North American brands, January 2027. It’s 15% on reorders, and 0% for shops you bring to Faire yourself. Card fees not included.</p></div>
 <div class="ws-calc">
  <label for="ws-order">A new shop’s first order <output id="ws-total" for="ws-order">$300</output></label>
  <input id="ws-order" type="range" min="100" max="1000" step="20" value="300">
  <div class="ws-cuts" aria-live="polite"><div>Faire’s cut<strong id="ws-cut">$55</strong></div><div>Your own page<strong>$0</strong></div></div>
 </div>
</div></section>
<section class="s3-sec ws-plain"><div class="s3-wrap ws-mid">
 <h2 class="s3-h2">Made for your shop, not just mine</h2>
 <ul class="ws-does">${steps(DOES)}</ul>
</div></section>
<section class="ws-navy s3-sec"><div class="s3-wrap ws-claude">
 <div><h2 class="s3-h2">Claude sets it up with you.</h2><p class="s3-lede">It asks about your products, checks that your prices leave you a profit, and fills in the settings. Change your mind later? Just ask.</p></div>
 <div class="ws-chat" style="color:var(--s3-ink)"><p>Set up my wholesale page.</p><p>How many do you make at once? That’s a good set size.</p><p>12 bars. Half off retail.</p><p>Done. Your page is a draft, ready for you to look at.</p><p>Take 40% off everything in Candles.</p></div>
</div></section>
<section class="s3-sec ws-plain"><div class="s3-wrap">
 <div class="ws-box">
  <div><h2 class="s3-h3">What you get</h2><ul>${GET.map((x) => `<li>${x}</li>`).join('')}</ul></div>
  <div><h2 class="s3-h3">What you need</h2><ul>${NEED.map((x) => `<li>${x}</li>`).join('')}</ul></div>
 </div>
</div></section>
<section class="s3-sec ws-plain ws-shop"><div class="s3-wrap ws-mid">
 <h2 class="s3-h2">Does it work on Shopify?</h2>
 <p class="s3-lede" style="margin:14px auto 0;text-align:center">This kit is for WooCommerce. Shopify can do a lot of it, but two parts need an extra app there.</p>
 <table><thead><tr><th scope="col"><span class="s3-sr">Feature</span></th><th scope="col">WooCommerce, with this kit</th><th scope="col">Shopify, without an app</th></tr></thead>
 <tbody>${COMPARE.map(([a, b, c]) => `<tr><th scope="row">${a}</th><td data-l="This kit">${b}</td><td data-l="Shopify">${c}</td></tr>`).join('')}</tbody></table>
 <p class="s3-fine">Regular Shopify plans, from Shopify’s own pages, December 2026. You’d build the Shopify version yourself.</p>
</div></section>
<section class="s3-sec ws-plain ws-faq"><div class="s3-wrap ws-mid">
 <h2 class="s3-h2">Questions</h2>
 <div class="s3-faq">${faqCol(FAQS.slice(0, half))}${faqCol(FAQS.slice(half))}</div>
</div></section>
<section class="ws-end s3-sec" id="buy"><div class="s3-wrap">
 <h2 class="s3-h2">Copy my wholesale setup</h2>
 <p class="s3-lede">$29, one time. For WooCommerce shops.</p>
 ${buyBtn}
</div></section>`;
  return s3shell(body, CSS, SCRIPT);
}
