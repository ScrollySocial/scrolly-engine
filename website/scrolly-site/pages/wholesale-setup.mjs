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
// The demos are the plugin's real screens, captured from a practice shop (automation/wholesale-kit/demo: capture.mjs, then build.mjs), in
//   website/scrolly-site/demo-wholesale/. They keep their state in the visitor's browser and send nothing. WordPress won't host .html files, so
//   before publishing put that folder on the demo server (like demo.scrollyseo.com) and set DEMO to its address.
// Other plugins, first year, all read 2027-01-01 on their own pages; recheck before publishing:
//   Wholesale Suite bundle $299, renews at full price, struck $598 (wholesalesuiteplugin.com/bundle); B2BKing 1 site $199, struck $299.50, renews at full
//   price (kingsplugins.com); Barn2 Wholesale Pro 1 site $199 (barn2.com, a sale banner was up); B2B for WooCommerce $179 and Wholesale for WooCommerce $129
//   (woocommerce.com). Wholesale Suite and B2BKing also have free versions without an order form or minimums, so never say "no free option".
// Certificates: plugin includes/certificates.php (encrypted on upload, emailed once the order is paid, then deleted or kept 1 to 3 years).
// Mercedes's real page (linked) is her own earlier version, not this kit.
// Hero: assets/ws-box.webp, her own soap photos in a CC0 box photo (OneDrive/Scrolly Media/stock/objects/credits.json).
import { s3shell, media, img } from '../lib.mjs';

export const id = null; // no WordPress page yet
export const title = 'Copy my wholesale setup, The Ambition Department';
const BUY_URL = '#buy'; // becomes /?add-to-cart=<id> once the product exists
const DEMO = '../demo-wholesale/';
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
 <div class="ws-tag t1"><small>Each product</small><strong>Set product minimum</strong></div>
 <div class="ws-tag t2"><small>The whole order</small><strong>Set order minimum</strong></div>
 <img class="st s1" src="${pic('hw-star-1.webp')}" alt=""><img class="st s2" src="${pic('hw-star-2.webp')}" alt=""><img class="st s3" src="${pic('hw-star-3.webp')}" alt="">
</div>`;

const MINS = [
  ['Each product', 'Set product minimum', 'Like 24 of one soap.'],
  ['The whole order', 'Set order minimum', 'Like $150, or 3 sets.'],
];
// [id, name, first-year price, after the price]. Faire's price follows the slider.
const SAVE = [['faire', 'Faire', 800, 'a year'], ['suite', 'Wholesale Suite', 299, 'a year'], ['king', 'B2BKing', 199, 'a year'], ['barn', 'Wholesale Pro', 199, 'a year'], ['b2b', 'B2B for WooCommerce', 179, 'a year'], ['plug', 'Wholesale for WooCommerce', 129, 'a year'], ['mine', 'This kit', 29, 'once']];
const LIVES = [
  ['The plugin', 'On your WordPress site. You upload it like any other plugin.'],
  ['Resale certificates', 'Encrypted when a shop adds one, emailed to you once the order is paid, then deleted from your site.'],
  ['Repeat shops', 'You can keep an encrypted copy for 1 to 3 years, so shops with an account don’t send it every time.'],
  ['Orders', 'In WooCommerce with the rest of your orders, marked wholesale.'],
  ['Payments', 'Through the checkout you already use.'],
  ['Prices and minimums', 'In your WordPress settings. Change them any time.'],
];
const demo = `
<div class="ws-demo">
 <div class="ws-top"><div class="ws-sides" role="group" aria-label="Choose a demo"><button type="button" data-go="shop" aria-pressed="true">Customer side</button><button type="button" data-go="owner" aria-pressed="false">Back end</button></div>
 <p><a data-full href="${DEMO}shop.html" target="_blank" rel="noopener">Open full screen</a><a href="https://sudsyday.com/wholesale/" target="_blank" rel="noopener">See my real page</a></p></div>
 <div class="ws-win"><div class="dots" aria-hidden="true"><i></i><i></i><i></i></div>
  <iframe data-side="shop" src="${DEMO}shop.html" title="Customer side demo: a wholesale order page"></iframe>
  <iframe data-side="owner" data-src="${DEMO}orders.html" title="Back end demo: orders, minimums and certificates in WordPress" hidden></iframe></div>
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
  ['What happens if I remove the plugin?', 'Your orders and products stay. The wholesale page stops working.'],
  ['Do I need one of the bigger plugins instead?', 'If you want price levels for different kinds of customers, or quotes, yes. This one does one job: a wholesale order page with your prices and minimums.'],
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
.s3 .ws-tag strong{display:block;max-width:6.4em;margin-top:4px;font:400 max(6.6cqw,23px)/1.08 var(--s3-serif)}
.s3 .ws-tag.t1{left:0;top:4%;background:#8fd14f;transform:rotate(-7deg)}
.s3 .ws-tag.t2{right:0;bottom:5%;background:var(--s3-sky);transform:rotate(5deg)}
.s3 .ws-art .st{position:absolute;height:auto}
.s3 .ws-art .s1{width:12%;right:1%;top:6%;transform:rotate(12deg)}.s3 .ws-art .s2{width:9%;left:3%;bottom:12%;transform:rotate(-12deg)}.s3 .ws-art .s3{width:7%;right:16%;top:-1%}
.s3 .ws-mins{display:grid;grid-template-columns:1fr 1fr;gap:clamp(16px,2vw,28px);margin-top:clamp(24px,2.6vw,38px)}
.s3 .ws-mins>div{padding:clamp(24px,2.8vw,42px);border-radius:20px;background:#dff0cb}
.s3 .ws-mins>div+div{background:var(--s3-mist)}
.s3 .ws-mins small{display:block;font-size:var(--s3-fs-ui);font-weight:700}
.s3 .ws-mins strong{display:block;margin:6px 0 20px;font:400 clamp(1.9rem,3.4vw,3rem)/1.1 var(--s3-serif)}
.s3 .ws-mins strong{margin-bottom:12px}
.s3 .ws-mins span{display:block;font-weight:600}
.s3 .ws-after{margin:22px auto 0;text-align:center;font-weight:600}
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
.s3 .ws-top{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px 24px;margin-top:16px}
.s3 .ws-top p{display:flex;flex-wrap:wrap;gap:0 24px}
.s3 .ws-top a{display:flex;align-items:center;min-height:44px;color:var(--s3-ink);font-weight:700;text-decoration:underline;text-underline-offset:4px}
.s3 .ws-sides{display:flex;gap:6px;padding:6px;border-radius:999px;background:var(--s3-mist)}
.s3 .ws-sides button{min-height:46px;padding:0 26px;border:0;border-radius:999px;background:transparent;color:var(--s3-ink);font:700 var(--s3-fs-ui)/1.2 var(--s3-sans);cursor:pointer}
.s3 .ws-sides button[aria-pressed=true]{background:var(--s3-navy);color:#fff}
.s3 .ws-win{margin-top:12px;border-radius:14px;overflow:hidden;background:#fff;box-shadow:0 0 0 1px #c5cbd9,0 18px 40px rgba(10,25,48,.14)}
.s3 .ws-win .dots{display:flex;gap:7px;padding:10px 14px;background:#dfe4f0}.s3 .ws-win .dots i{width:11px;height:11px;border-radius:50%;background:#9aa5bd}
.s3 .ws-win iframe{display:block;width:100%;height:clamp(440px,calc(100vh - 262px),680px);border:0}
.s3 .ws-win iframe[hidden]{display:none}
.s3 .ws-save{display:grid;grid-template-columns:minmax(0,.8fr) minmax(0,1.2fr);gap:clamp(24px,3.4vw,56px);align-items:center;margin-top:clamp(20px,2.4vw,34px);padding:clamp(22px,2.8vw,42px);border-radius:22px;background:#fff}
.s3 .ws-save label{display:block;font-weight:700}
.s3 .ws-save label output{display:block;margin-top:4px;font:400 clamp(2.2rem,3.6vw,3.2rem)/1.1 var(--s3-serif)}
.s3 .ws-save input{display:block;width:100%;height:44px;margin:4px 0 8px;accent-color:#2f7fd6;cursor:pointer}
.s3 .ws-save .keep{margin-top:16px;padding:16px 20px;border-radius:14px;background:#8fd14f;font-weight:700}
.s3 .ws-save .keep b{display:block;font:400 clamp(2.2rem,3.6vw,3.2rem)/1.1 var(--s3-serif)}
.s3 .ws-bars{display:grid;gap:14px}
.s3 .ws-bars>div{display:grid;grid-template-columns:minmax(0,13.5em) minmax(60px,1fr) 7.6em;align-items:center;gap:16px}
.s3 .ws-bars b{font-weight:700;line-height:1.25}
.s3 .ws-bars i{display:block;height:20px;border-radius:10px;background:var(--s3-mist);overflow:hidden}
.s3 .ws-bars i::before{content:"";display:block;width:var(--w);min-width:8px;height:100%;border-radius:10px;background:var(--s3-navy)}
.s3 .ws-bars .mine i::before{background:#8fd14f}
.s3 .ws-bars .mine{margin:4px -14px -6px;padding:8px 14px;border-radius:12px;background:#dff0cb}
.s3 .ws-bars .mine i{background:#fff}
.s3 .ws-bars span{white-space:nowrap;font-size:var(--s3-fs-label)}
.s3 .ws-bars strong{font:400 1.5rem/1.1 var(--s3-serif)}
.s3 .ws-note{margin:16px auto 0;max-width:68em;text-align:center}
.s3 .ws-where{display:grid;grid-template-columns:minmax(0,.7fr) minmax(0,1.3fr);gap:clamp(20px,5vw,90px);align-items:start}
.s3 .ws-where dl{margin:0}
.s3 .ws-where dl>div{display:grid;grid-template-columns:11em minmax(0,1fr);gap:4px 24px;padding:15px 0;border-top:1px solid #c5cbd9}
.s3 .ws-where dl>div:last-child{border-bottom:1px solid #c5cbd9}
.s3 .ws-where dt{font-weight:700}
.s3 .ws-where dd{margin:0}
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
 .s3 :is(.ws-hero .s3-wrap,.ws-mins,.ws-save,.ws-where,.ws-claude,.ws-box,.ws-faq .s3-faq){grid-template-columns:minmax(0,1fr)}
 .s3 :is(.ws-flow,.ws-does){grid-template-columns:1fr 1fr;row-gap:28px}
 .s3 .ws-does{row-gap:12px}
 .s3 .ws-art{width:min(100%,440px)}
 .s3 .ws-flow::before{display:none}
 .s3 .ws-faq .s3-faq>div+div details:first-child{border-top:0}
}
@media(max-width:700px){
 .s3 .ws-sides{width:100%}.s3 .ws-sides button{flex:1;padding:0 10px}
 .s3 .ws-win iframe{height:600px}
}
@media(max-width:560px){
 .s3 .ws-bars>div{grid-template-columns:minmax(0,1fr) auto;gap:4px 12px}
 .s3 .ws-bars i{grid-row:2;grid-column:1/-1;height:14px}
 .s3 .ws-where dl>div{grid-template-columns:1fr}
}
@media(max-width:460px){
 .s3 .ws-does li{padding:16px 14px}
 .s3 .ws-does b{font-size:1.3rem}
}
`;

// No ampersands in here: WordPress can mangle them.
const SCRIPT = `(function(){
var D=document.querySelector('.ws-demo'),all=function(s){return [].slice.call(D.querySelectorAll(s))},full=D.querySelector('[data-full]');
function side(s,fresh){all('.ws-sides button').forEach(function(b){b.setAttribute('aria-pressed',b.getAttribute('data-go')===s?'true':'false')});
all('iframe').forEach(function(f){var on=f.getAttribute('data-side')===s;f.hidden=!on;if(on)if(fresh)f.src=(f.getAttribute('data-src')||f.src).split('#')[0];else if(!f.getAttribute('src'))f.src=f.getAttribute('data-src')});
full.href='${DEMO}'+(s==='shop'?'shop':'orders')+'.html'}
all('.ws-sides button').forEach(function(b){b.addEventListener('click',function(){side(b.getAttribute('data-go'),true)})});
window.addEventListener('message',function(e){var mine=all('iframe').some(function(f){return f.contentWindow===e.source});if(!mine)return;if(e.data==='wsd-shop')side('shop',true);if(e.data==='wsd-owner')side('owner',true)});
var r=document.getElementById('ws-sales'),usd=function(n){return '$'+Math.round(n).toLocaleString('en-US')};
var PAY=${JSON.stringify(Object.fromEntries(SAVE.map((x) => [x[0], x[2]])))};
function save(){var v=Number(r.value);PAY.faire=v*.15+50;var top=Math.max.apply(null,Object.keys(PAY).map(function(k){return PAY[k]}));document.getElementById('ws-sold').textContent=usd(v);document.getElementById('ws-kept').textContent=usd(PAY.faire-PAY.mine);
Object.keys(PAY).forEach(function(k){var x=document.querySelector('.ws-bars .'+k);x.querySelector('strong').textContent=usd(PAY[k]);x.querySelector('i').style.setProperty('--w',PAY[k]/top*100+'%')})}
r.addEventListener('input',save);save()})();`;

export function build() {
  const body = `
<section class="ws-hero"><div class="s3-wrap">
 <div>
  <h1>Sell wholesale on your own website.</h1>
  <p class="s3-lede">A WordPress plugin that adds a wholesale order page to your WooCommerce shop. You set the prices and minimums. Shops order and pay on your site.</p>
  <div class="ws-buy">${buyBtn}<a class="ws-link" href="#demo">Try the demo →</a></div>
  <p class="ws-price">$29, one time</p>
 </div>
 ${hero}
</div></section>
<section class="s3-sec ws-plain"><div class="s3-wrap ws-mid">
 <h2 class="s3-h2">No more commissions &amp; fees on wholesale orders</h2>
 <div class="ws-save">
  <div><label for="ws-sales">Your wholesale sales in a year <output id="ws-sold" for="ws-sales">$5,000</output></label><input id="ws-sales" type="range" min="1000" max="20000" step="500" value="5000">
   <div class="keep" aria-live="polite">You save<b id="ws-kept">$771</b>in your first year, compared with Faire</div></div>
  <div class="ws-bars">${SAVE.map(([k, n, p, d]) => `<div class="${k}"><b>${n}</b><i style="--w:${p / 8}%"></i><span><strong>$${p}</strong> ${d}</span></div>`).join('')}</div>
 </div>
 <p class="s3-fine ws-note">First-year prices, January 2027. Some plugins cost more after that. Faire: 15% plus $10 for each of 5 new shops, or 0% for shops you bring yourself. Card fees not included.</p>
</div></section>
<section class="s3-sec ws-plain" id="demo"><div class="s3-wrap">
 <h2 class="s3-h2">Try both sides</h2>
 ${demo}
</div></section>
<section class="s3-sec ws-plain"><div class="s3-wrap ws-mid">
 <h2 class="s3-h2">You set the minimums</h2>
 <div class="ws-mins">${MINS.map(([a, b, c]) => `<div><small>${a}</small><strong>${b}</strong><span>${c}</span></div>`).join('')}</div>
 <p class="ws-after">Shops can’t check out until they meet them.</p>
</div></section>
<section class="ws-navy s3-sec"><div class="s3-wrap ws-mid">
 <h2 class="s3-h2">No invoices. No back and forth.</h2>
 <ol class="ws-flow">${steps(FLOW)}</ol>
</div></section>
<section class="s3-sec"><div class="s3-wrap ws-where">
 <h2 class="s3-h2">It’s a plugin on your own website</h2>
 <dl>${LIVES.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>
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
