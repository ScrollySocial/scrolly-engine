// "Copy my wholesale setup" sales page. PREVIEW ONLY, not live (2027-01-01). Kit: automation/wholesale-kit (WooCommerce only, $29).
// Build: node build.mjs wholesale-setup && node preview-page.mjs wholesale-setup   -> dist/wholesale-setup.full.html
// Before publishing: Mercedes's OK, WordPress page id, WooCommerce product (BUY_URL), upload assets/ws-*.webp, the live-shop and Stripe test
// done, server/wholesale-updates.php installed (the FAQ promises the update button), and the facts below read again that day.
// Facts:
//  - Faire, North American brands: 15% on marketplace orders, plus $10 once on a new shop's first order; 0% on shops the brand brings through
//    Faire Direct. faire.com/support/articles/360015893392 and faire.com/forbrands, via search 2027-01-01. Card fees are left out: both have them.
//  - Shopify: the page only says no. Mercedes 2027-01-01: don't suggest it works there (the old table is in the vault's sales-page-notes.md).
//  - Minimums: per product (Wholesale tab), per category, and for the whole order (sets or dollars): plugin includes/rules.php, whose
//    messages the demo repeats word for word. Checked on the page and again at checkout.
//  - Themes and catalog size: automation/wholesale-kit/test/README.md.
//  - Never promise a line sheet PDF (parked). No dates for price or updates.
// The demo is a small copy of both sides of the kit that runs in the page: nothing is sent or saved. Its two sides share one state, so a
// minimum changed on the owner's side changes the shop's side. Mercedes's real page (linked) is her own earlier version, not this kit.
// Hero: assets/ws-box.webp, her own soap photos in a CC0 box photo (OneDrive/Scrolly Media/stock/objects/credits.json).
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

// Hero: a box of her soaps with the two minimums as tags, like the homepage's price tags.
const hero = `
<div class="ws-art">
 <img class="box" src="${pic('ws-box.webp')}" alt="An open shipping box packed with a dozen of my soap bars, seen from above" width="1196" height="1200">
 <div class="ws-tag t1"><small>Each product</small><strong>12</strong><em>or more</em></div>
 <div class="ws-tag t2"><small>Whole order</small><strong>$150</strong><em>or more</em></div>
 <img class="st s1" src="${pic('hw-star-1.webp')}" alt=""><img class="st s2" src="${pic('hw-star-2.webp')}" alt=""><img class="st s3" src="${pic('hw-star-3.webp')}" alt="">
</div>`;

const MINS = [
  ['Each product', '24 Crimson Cinnamon', 50, '12 picked. Add 12 more.'],
  ['The whole order', '$150', 72, '$108 so far. Add $42 more.'],
];

// Demo: both sides of a made-up shop. The script below fills it in.
const BARS = [['crimson-cinnamon', 'Crimson Cinnamon', 1, 24], ['amber-glow', 'Amber Glow', 1, 12], ['sunshine-splash', 'Sunshine Splash', 0, 12], ['indigo-tide', 'Indigo Tide', 0, 12]];
const num = (k, label, v, max, pre = '', post = '') => `<label>${label}<span>${pre}<input type="number" inputmode="numeric" data-k="${k}" value="${v}" min="0" max="${max}">${post}</span></label>`;
const demo = `
<div class="ws-demo" data-side="shop">
 <div class="ws-sides" role="group" aria-label="Choose a side"><button type="button" data-go="shop" aria-pressed="true">What shops see</button><button type="button" data-go="owner" aria-pressed="false">What you see</button></div>
 <div class="ws-pane shop">
  <div class="bar"><b>What shops see</b><a href="https://sudsyday.com/wholesale/" target="_blank" rel="noopener"><span>See my real one&nbsp;→</span><span class="s3-sr"> (opens in a new tab)</span></a></div>
  <div class="in" data-view="pick">
   <ul>${BARS.map(([f, n, q], i) => `<li data-i="${i}"><img src="${pic(`hw-bar-${f}.webp`)}" alt="" width="252" height="360"><div><b>${n}</b><small></small></div><div class="q" role="group" aria-label="Sets of ${n}"><button type="button" data-d="-1" aria-label="One set less of ${n}">−</button><output>${q}</output><button type="button" data-d="1" aria-label="One set more of ${n}">+</button></div></li>`).join('')}</ul>
   <div class="why" aria-live="polite"></div>
   <div class="tot"><b></b><button type="button" data-act="review">Check out</button></div>
  </div>
  <form class="in" data-view="pay" hidden>
   <label>Business name<input name="biz" maxlength="40" autocomplete="off" value="Maple Street Gifts"></label>
   <label>PO number (optional)<input name="po" maxlength="20" autocomplete="off" value="1042"></label>
   <label class="ck"><input type="checkbox" name="cert"> Add a pretend resale certificate</label>
   <div class="tot"><b></b><button type="submit">Place the demo order</button></div>
   <button class="ws-plainbtn" type="button" data-act="back">Back to the products</button>
  </form>
  <div class="in done" data-view="done" hidden tabindex="-1"><h3>Order placed</h3><p>It’s on your side now. Nothing was charged.</p><button class="flip" type="button" data-go="owner">See it on your side</button><button class="ws-plainbtn" type="button" data-act="again">Place another</button></div>
 </div>
 <div class="ws-pane owner">
  <div class="bar"><b>What you see</b><div class="tabs" role="group" aria-label="Your screens"><button type="button" data-tab="rules" aria-pressed="true">Minimums</button><button type="button" data-tab="orders" aria-pressed="false">Orders</button></div></div>
  <div class="in" data-view="rules">
   <h3>Your whole shop</h3>
   <div class="nums">${num('total', 'Minimum order total', 150, 5000, '$')}${num('set', 'How many in a set', 12, 100)}${num('off', 'Percent off retail', 50, 90, '', '%')}</div>
   <h3>Each product’s minimum</h3>
   <div class="each">${BARS.map(([, n, , m], i) => num('m' + i, n, m, 1000)).join('')}</div>
   <p class="tip">Change a number and watch the shop’s side.</p>
  </div>
  <div class="in" data-view="orders" hidden><table><thead><tr><th scope="col">Order</th><th scope="col">Wholesale</th><th scope="col">Total</th></tr></thead><tbody><tr><td>#98 Chris Lowe</td><td><b>Wholesale</b><br>The Blue Door Inn</td><td>$216</td></tr><tr><td>#97 Ann Moss</td><td>Regular order</td><td>$18</td></tr></tbody></table></div>
 </div>
</div>`;

const FLOW = [
  ['grid', 'They pick', 'Your products, in sets, at your wholesale price.'],
  ['form', 'They add their certificate', 'Sales tax comes off. Optional.'],
  ['card', 'They pay', 'At your normal checkout.'],
  ['list', 'You pack', 'It’s marked wholesale in your order list.'],
];
const DOES = [
  ['tag', 'Your prices', 'A percent off everything, by category, or one by one'],
  ['box', 'Sets', 'Sell by the 6, the 12 or any number you like'],
  ['sizes', 'Sizes and colors', 'Mix them in one set if you like'],
  ['grid', 'Big catalogs', 'Search, sorting, photos or a quick list'],
  ['sheet', 'Spreadsheet', 'Change hundreds of products in one go'],
  ['form', 'PO numbers', 'Plus the business name, on every order'],
  ['again', 'Order again', 'Shops with an account refill a past order in one click'],
  ['spark', 'Your look', 'It uses your theme’s fonts and colors'],
];
const GET = ['The WordPress plugin', 'The setup instructions for Claude', 'A step-by-step guide, if you’d rather do it yourself', 'A wholesale price calculator', 'Wholesale terms and emails to shops, ready to edit'];
const NEED = ['A WordPress website with WooCommerce, already taking payments', 'Your admin login', 'A paid Claude plan, if you want Claude to set it up'];
const FAQS = [
  ['Can minimums be different for each product?', 'Yes. Set one for a product, a category or the whole order, in any mix. Orders that are too small can’t check out.'],
  ['Does it work on Shopify?', 'No. It’s a WordPress plugin, so you need WooCommerce.'],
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
.s3 .ws-link{display:inline-flex;align-items:center;min-height:44px;color:var(--s3-ink);font-weight:700;text-decoration:underline;text-underline-offset:4px}
.s3 .ws-price{margin-top:14px;font-weight:700}
html body .s3 .ws-art{position:relative;width:min(100%,calc((100vh - 190px)*1.02),560px);margin:0 auto;container-type:inline-size}
.s3 .ws-art .box{display:block;width:88%;height:auto;margin:0 auto;transform:rotate(-5deg);filter:drop-shadow(0 18px 22px rgba(10,25,48,.25))}
.s3 .ws-tag{position:absolute;padding:3.2cqw 3.8cqw 3.4cqw;border-radius:3.2cqw;color:var(--s3-ink);box-shadow:0 1.6cqw 3.4cqw rgba(10,25,48,.22);line-height:1.15}
.s3 .ws-tag :is(small,em){display:block;font-size:max(3.4cqw,15px);font-style:normal;font-weight:700}
.s3 .ws-tag strong{display:block;font:400 max(13cqw,40px)/1.05 var(--s3-serif)}
.s3 .ws-tag.t1{left:0;top:4%;background:#8fd14f;transform:rotate(-7deg)}
.s3 .ws-tag.t2{right:0;bottom:5%;background:var(--s3-sky);transform:rotate(5deg)}
.s3 .ws-art .st{position:absolute;height:auto}
.s3 .ws-art .s1{width:12%;right:1%;top:6%;transform:rotate(12deg)}.s3 .ws-art .s2{width:9%;left:3%;bottom:12%;transform:rotate(-12deg)}.s3 .ws-art .s3{width:7%;right:16%;top:-1%}
.s3 .ws-mins{display:grid;grid-template-columns:1fr 1fr;gap:clamp(16px,2vw,28px);margin-top:clamp(24px,2.6vw,38px)}
.s3 .ws-mins>div{padding:clamp(24px,2.8vw,42px);border-radius:20px;background:#dff0cb}
.s3 .ws-mins>div+div{background:var(--s3-mist)}
.s3 .ws-mins small{display:block;font-size:var(--s3-fs-ui);font-weight:700}
.s3 .ws-mins strong{display:block;margin:6px 0 20px;font:400 clamp(1.9rem,3.4vw,3rem)/1.1 var(--s3-serif)}
.s3 .ws-mins i{display:block;height:16px;border-radius:9px;background:#fff;overflow:hidden}
.s3 .ws-mins i::before{content:"";display:block;width:var(--w);height:100%;border-radius:9px;background:var(--s3-navy)}
.s3 .ws-mins span{display:block;margin-top:12px;font-weight:600}
.s3 .ws-after{margin:22px auto 0;text-align:center;font-weight:600}
.s3 .ws-sides{display:none}
html body .s3 #demo.s3-sec{padding-top:8px;padding-bottom:clamp(40px,4vw,60px)}
.s3 .ws-demo{display:grid;grid-template-columns:1fr 1fr;gap:22px;margin-top:18px;align-items:stretch}
.s3 .ws-pane{display:flex;flex-direction:column;min-width:0;border-radius:18px;overflow:hidden;background:#fff;box-shadow:0 0 0 1px var(--s3-line)}
.s3 .ws-pane.owner{background:#f0f0f1}
.s3 .ws-pane .bar{display:flex;align-items:center;justify-content:space-between;gap:12px;min-height:56px;padding:6px 18px;background:var(--s3-mist)}
.s3 .ws-pane.owner .bar{background:var(--s3-navy);color:#fff}
.s3 .ws-pane .bar a{display:flex;align-items:center;min-height:44px;color:var(--s3-ink);font-weight:700;text-decoration:underline;text-underline-offset:3px}
.s3 .ws-pane .in{flex:1;display:flex;flex-direction:column;padding:12px 18px 16px;text-align:left}
@media(min-width:901px){.s3 .ws-pane{min-height:482px}}
.s3 .ws-pane [hidden]{display:none!important}
.s3 .ws-demo button{min-height:44px;border:0;cursor:pointer;font:700 var(--s3-fs-label)/1.2 var(--s3-sans);color:var(--s3-ink)}
.s3 .ws-demo ul{display:grid;margin:0;padding:0;list-style:none}
.s3 .ws-demo li{display:flex;align-items:center;gap:12px;padding:5px 0;border-bottom:1px solid var(--s3-line)}
.s3 .ws-demo li img{width:36px;height:50px;object-fit:cover;border-radius:4px}
.s3 .ws-demo li>div:nth-child(2){flex:1;min-width:0}
.s3 .ws-demo li b{display:block;line-height:1.25}
.s3 .ws-demo li small{display:block;font-size:var(--s3-fs-label);line-height:1.35}
.s3 .ws-demo .q{display:flex;align-items:center}
.s3 .ws-demo .q button{width:44px;padding:0;border-radius:50%;background:var(--s3-mist);font-size:22px}
.s3 .ws-demo .q output{width:34px;text-align:center;font-weight:700}
.s3 .ws-demo .why{min-height:66px;margin:10px 0;padding:9px 14px;border-radius:10px;background:#fdf1b0;font-size:var(--s3-fs-label);font-weight:600;line-height:1.5}
.s3 .ws-demo .why.ok{background:#dff0cb}
.s3 .ws-demo .tot{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-top:auto;padding:8px 8px 8px 16px;border-radius:12px;background:var(--s3-navy);color:#fff}
.s3 .ws-demo .tot button,.s3 .ws-demo .flip{padding:0 20px;border-radius:999px;background:var(--s3-sky)}
.s3 .ws-demo .tot button[aria-disabled=true]{background:#3a4861;color:#fff;cursor:not-allowed}
.s3 .ws-demo .ws-plainbtn{align-self:center;margin-top:6px;background:none;text-decoration:underline;text-underline-offset:3px}
.s3 .ws-demo form.in>label{display:block;margin-bottom:12px;font-weight:700}
.s3 .ws-demo form input:not([type=checkbox]){display:block;width:100%;min-height:48px;margin-top:4px;padding:8px 14px;border:1px solid #6b7690;border-radius:10px;background:#fff;color:var(--s3-ink);font:500 16px/1.3 var(--s3-sans)}
.s3 .ws-demo form .ck{display:flex!important;align-items:center;gap:10px;min-height:44px}
.s3 .ws-demo form .ck input{width:22px;height:22px;margin:0;accent-color:#2f7fd6}
.s3 .ws-demo .done{align-items:center;justify-content:center;text-align:center;gap:14px;outline:0}
.s3 .ws-demo h3{margin:0;font:400 1.3rem/1.25 var(--s3-serif)}
.s3 .ws-demo .tabs{display:flex;gap:6px}
.s3 .ws-demo .tabs button{padding:0 14px;border-radius:999px;background:transparent;color:#fff}
.s3 .ws-demo .tabs button[aria-pressed=true]{background:#fff;color:var(--s3-ink)}
.s3 .ws-demo .nums{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin:8px 0 16px}
.s3 .ws-demo .owner label{font-size:var(--s3-fs-label);font-weight:600;line-height:1.3}
.s3 .ws-demo .nums label{display:flex;flex-direction:column;justify-content:space-between;gap:6px}
.s3 .ws-demo .owner label span{display:flex;align-items:center;gap:5px;font-weight:700}
.s3 .ws-demo .owner input{width:86px;min-height:44px;padding:4px 8px;border:1px solid #6b7690;border-radius:6px;background:#fff;color:var(--s3-ink);font:600 16px/1.2 var(--s3-sans)}
.s3 .ws-demo .nums label:first-child input{border:3px solid #2f7fd6}
.s3 .ws-demo .each{margin-top:6px;border-radius:10px;background:#fff}
.s3 .ws-demo .each label{display:flex;align-items:center;justify-content:space-between;padding:4px 14px;border-bottom:1px solid var(--s3-line)}
.s3 .ws-demo .tip{margin:auto 0 0;padding-top:10px;font-weight:600;font-size:var(--s3-fs-label)}
.s3 .ws-demo table{width:100%;border-collapse:collapse;background:#fff;border-radius:10px;overflow:hidden;font-size:var(--s3-fs-label)}
.s3 .ws-demo :is(th,td){padding:11px 12px;border-bottom:1px solid var(--s3-line);text-align:left;vertical-align:top;overflow-wrap:anywhere}
.s3 .ws-demo :is(th,td):last-child{white-space:nowrap;overflow-wrap:normal;text-align:right}
.s3 .ws-demo .tot button{white-space:nowrap;flex:none}
.s3 .ws-demo tr.new{background:#dff0cb}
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
.s3 .ws-faq .s3-faq{display:grid;grid-template-columns:1fr 1fr;gap:0 48px;margin-top:20px}
.s3 .ws-end{background:var(--s3-mist);text-align:center;padding-bottom:clamp(90px,9vw,150px)}
.s3 .ws-end .s3-lede{margin:16px auto 26px}
.s3 .ws-plain+.ws-plain{padding-top:0}
@media(max-width:900px){
 .s3 :is(.ws-hero .s3-wrap,.ws-mins,.ws-demo,.ws-fee,.ws-claude,.ws-box,.ws-faq .s3-faq){grid-template-columns:minmax(0,1fr)}
 .s3 :is(.ws-flow,.ws-does){grid-template-columns:1fr 1fr;row-gap:28px}
 .s3 .ws-does{row-gap:12px}
 .s3 .ws-art{width:min(100%,440px)}
 .s3 .ws-pane .bar>b{display:none}
 .s3 .ws-sides{display:grid;grid-template-columns:1fr 1fr;gap:6px;padding:6px;border-radius:999px;background:var(--s3-mist)}
 .s3 .ws-sides button{border-radius:999px;background:transparent}
 .s3 .ws-sides button[aria-pressed=true]{background:var(--s3-navy);color:#fff}
 .s3 .ws-demo[data-side=shop] .owner,.s3 .ws-demo[data-side=owner] .shop{display:none}
 .s3 .ws-flow::before{display:none}
 .s3 .ws-faq .s3-faq>div+div details:first-child{border-top:0}
}
@media(min-width:901px){.s3 .ws-demo .flip{display:none}}
@media(max-width:700px){
 .s3 .ws-pane .in{padding:12px 14px 16px}
 .s3 .ws-demo .nums{gap:8px}
 .s3 .ws-demo .owner .nums input{width:100%;min-width:0}
}
@media(max-width:460px){
 .s3 .ws-does li{padding:16px 14px}
 .s3 .ws-does b{font-size:1.3rem}
}
`;

// No ampersands in here: WordPress can mangle them.
const SCRIPT = `(function(){
var D=document.querySelector('.ws-demo');if(D){
var P=${JSON.stringify(BARS.map(([, n, q]) => [n, q]))},Q=P.map(function(p){return p[1]}),N=99,$=function(s){return D.querySelector(s)},A=function(s){return [].slice.call(D.querySelectorAll(s))};
var usd=function(v){return '$'+v.toLocaleString('en-US',{minimumFractionDigits:v%1?2:0,maximumFractionDigits:2})};
var val=function(k){var i=$('[data-k="'+k+'"]'),v=Math.floor(Number(i.value));if(!(v>0))v=0;return Math.min(v,Number(i.max))};
var R={};
function draw(){var set=Math.max(1,val('set')),price=Math.round(900*(100-val('off'))/100)/100,min=val('total'),sets=0,bad=[];
A('.shop li').forEach(function(li,i){var m=val('m'+i),n=Q[i]*set;sets+=Q[i];li.querySelector('output').textContent=Q[i];
li.querySelector('small').textContent=(set>1?'Set of '+set+' for ':'')+usd(price*set)+(m>1?'. Minimum '+m:'');
if(n>0)if(m>n)bad.push('The minimum for '+P[i][0]+' is '+m+'. You picked '+n+'.')});
var t=Math.round(sets*set*price*100)/100;if(min>t)bad.push('The wholesale minimum is '+usd(min)+' before shipping. Your order is '+usd(t)+'.');if(!sets)bad=['Pick your first set.'];
var w=$('.why');w.className=bad.length?'why':'why ok';w.textContent='';(bad.length?bad:['You met every minimum.']).slice(0,3).forEach(function(x){var d=document.createElement('div');d.textContent=x;w.appendChild(d)});
A('.tot b').forEach(function(b){b.textContent=sets+(sets===1?' set':' sets')+' · '+sets*set+' bars · '+usd(t)});$('[data-act=review]').setAttribute('aria-disabled',bad.length?'true':'false');R={ok:!bad.length,total:t}}
function view(p,v){A(p+' [data-view]').forEach(function(x){x.hidden=x.getAttribute('data-view')!==v})}
function side(s){D.setAttribute('data-side',s);A('.ws-sides button').forEach(function(b){b.setAttribute('aria-pressed',b.getAttribute('data-go')===s?'true':'false')})}
function tab(v){view('.owner',v);A('[data-tab]').forEach(function(b){b.setAttribute('aria-pressed',b.getAttribute('data-tab')===v?'true':'false')})}
D.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;var d=b.getAttribute('data-d'),a=b.getAttribute('data-act');
if(d){var i=Number(b.closest('li').getAttribute('data-i'));Q[i]=Math.max(0,Math.min(50,Q[i]+Number(d)));draw()}
if(b.getAttribute('data-go'))side(b.getAttribute('data-go'));if(b.getAttribute('data-tab'))tab(b.getAttribute('data-tab'));
if(a==='review')if(R.ok){view('.shop','pay');$('[name=biz]').focus({preventScroll:true})}
if(a==='back')view('.shop','pick');if(a==='again'){Q=P.map(function(p){return p[1]});draw();view('.shop','pick')}});
D.addEventListener('input',function(e){if(e.target.hasAttribute('data-k')){draw();if(!$('[data-view=pay]').hidden)view('.shop','pick')}});
$('form').addEventListener('submit',function(e){e.preventDefault();var f=e.target,r=document.createElement('tr'),c=[0,1,2].map(function(){return r.appendChild(document.createElement('td'))}),h=document.createElement('b');
if(!f.biz.value.trim()){f.biz.focus();return}
A('tr.new').forEach(function(x){x.className=''});r.className='new';c[0].textContent='#'+(N++)+' Dana Reed';h.textContent='Wholesale';c[1].appendChild(h);
[f.biz.value.trim(),f.po.value.trim()?'PO '+f.po.value.trim():'',f.cert.checked?'Certificate added, no sales tax':'No resale certificate'].forEach(function(x){if(x){c[1].appendChild(document.createElement('br'));c[1].appendChild(document.createTextNode(x))}});
c[2].textContent=usd(R.total);var tb=$('tbody');tb.insertBefore(r,tb.firstChild);while(tb.children.length>4)tb.removeChild(tb.lastChild);tab('orders');view('.shop','done');$('.done').focus({preventScroll:true})});
draw()}
var r=document.getElementById('ws-order');function fee(){var v=Number(r.value);document.getElementById('ws-total').textContent='$'+v;document.getElementById('ws-cut').textContent='$'+(v*.15+10).toFixed(2).replace('.00','')}r.addEventListener('input',fee);fee()})();`;

export function build() {
  const body = `
<section class="ws-hero"><div class="s3-wrap">
 <div>
  <h1>Sell wholesale on your own website.</h1>
  <p class="s3-lede">You set the minimum for each product and for the whole order. Shops order and pay on your WooCommerce site.</p>
  <div class="ws-buy">${buyBtn}<a class="ws-link" href="#demo">Try the demo →</a></div>
  <p class="ws-price">$29, one time</p>
 </div>
 ${hero}
</div></section>
<section class="s3-sec"><div class="s3-wrap ws-mid">
 <h2 class="s3-h2">No more tiny wholesale orders</h2>
 <div class="ws-mins">${MINS.map(([a, b, w, c]) => `<div><small>${a}</small><strong>${b}</strong><i style="--w:${w}%"></i><span>${c}</span></div>`).join('')}</div>
 <p class="ws-after">Shops can’t check out until they meet your minimums.</p>
</div></section>
<section class="s3-sec ws-plain" id="demo"><div class="s3-wrap ws-mid">
 <h2 class="s3-h2">Try both sides</h2>
 <p class="s3-lede" style="margin:10px auto 0;text-align:center">A demo with my soaps. Nothing is charged or sent.</p>
 ${demo}
</div></section>
<section class="ws-navy s3-sec"><div class="s3-wrap ws-mid">
 <h2 class="s3-h2">No invoices. No back and forth.</h2>
 <ol class="ws-flow">${steps(FLOW)}</ol>
</div></section>
<section class="s3-sec"><div class="s3-wrap ws-fee">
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
