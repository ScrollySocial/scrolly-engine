// Homepage v4 "Copy my homework" (Mercedes 2026-12-29). PREVIEW ONLY until she approves it: page 161 is still built by pages/home.mjs.
// Build: node build.mjs home-v4, then node preview-home-v4.mjs (adds the new menu and the footer without the tiger).
// Before publishing: upload assets/hw-*.webp (upload-media.mjs), set WHOLESALE_URL, connect the subscription waitlist to its own MailerLite form.
import { s3shell, media, img } from '../lib.mjs';

export const title = 'The Ambition Department: Copy my homework';
const WHOLESALE_URL = '#homework'; // TODO: the wholesale kit's sales page or add-to-cart link
const pic = (n) => (media[n] ? img(n) : `../assets/${n}`);

const CSS = `
.hw-hero{padding:clamp(20px,2.4vw,40px) 0 clamp(48px,5vw,80px)}
.hw-hero .s3-wrap{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:clamp(32px,4vw,80px);align-items:center}
.s3 .hw-hero h1{font-size:clamp(3.6rem,min(8vw,16vh),8rem);line-height:.92;letter-spacing:-.02em}
.s3 .hw-hero h1 em{display:block;width:fit-content}
.hw-hero .s3-lede{margin-top:28px;max-width:24em;text-wrap:balance}
.hw-act{display:flex;flex-wrap:wrap;align-items:center;gap:16px 32px;margin-top:32px}
.s3 .hw-hero .photo{width:100%;height:min(560px,calc(100vh - 210px));min-height:360px;object-fit:cover;border-radius:20px}
.hw-story .s3-wrap{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:clamp(32px,5vw,96px);align-items:center}
.hw-story p{margin-top:24px;font-size:var(--s3-fs-body-serif);line-height:1.55;max-width:32em}
.hw-story p+p{margin-top:16px}
.s3 .hw-story img{width:100%;border-radius:20px}
.hw-main{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);margin-top:clamp(28px,3vw,44px);background:var(--s3-mist);border-radius:20px;overflow:hidden}
.hw-main .txt{padding:clamp(28px,4vw,64px);align-self:center}
.hw-main p{margin-top:18px;max-width:27em}
.s3 .hw-main img{height:min(430px,58vh);width:auto;margin:36px auto;align-self:center}
.hw-price{font-weight:700}
.hw-two{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:clamp(20px,2.5vw,36px)}
.hw-card{display:flex;flex-direction:column;background:#fff;border-radius:20px;overflow:hidden}
.hw-card .shot{height:min(270px,36vh);background:#fff;display:flex;align-items:center;justify-content:center;overflow:hidden;border-bottom:1px solid var(--s3-line)}
.s3 .hw-card .shot img{width:100%;height:100%;object-fit:cover;object-position:top}
.s3 .hw-card .shot.sub img{height:auto;width:88%}
.hw-card .txt{display:flex;flex-direction:column;flex:1;padding:clamp(24px,2.4vw,36px)}
.hw-card p{margin-top:12px}
.hw-card .go{margin-top:auto;padding-top:22px}
.hw-wait{display:flex;gap:10px}
.s3 .hw-wait input{flex:1;min-width:0;border-radius:999px;padding-left:22px;min-height:56px}
.s3 .hw-wait .s3-btn{width:auto;padding:17px 24px}
.hw-calc .panel{display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,.9fr);margin-top:clamp(24px,3vw,40px);border-radius:20px;overflow:hidden;background:var(--s3-mist)}
.hw-calc form{display:grid;grid-template-columns:1fr 1fr;gap:22px clamp(16px,2vw,28px);padding:clamp(24px,3.4vw,52px);align-items:end}
.hw-calc .in{position:relative}.hw-calc .in span{position:absolute;left:16px;top:50%;transform:translateY(-50%);font-size:var(--s3-fs-ui)}
.s3 .hw-calc .in input{padding-left:32px;background:#fff}
.hw-calc .s3-fine{grid-column:1/-1}
.hw-calc .out{display:flex;flex-direction:column;justify-content:center;padding:clamp(28px,3.4vw,52px)}
.hw-calc .out p+p{margin-top:16px}
.hw-chal{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:20px 40px;margin-top:clamp(32px,4vw,56px);padding:clamp(24px,2.6vw,40px) clamp(24px,4vw,64px);background:var(--s3-mist);border-radius:20px}
.hw-chal p{margin-top:8px}
#resources{padding-bottom:clamp(72px,8vw,128px)}
.hw-free{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:clamp(24px,3vw,56px);margin-top:clamp(28px,3vw,44px)}
.hw-free p{margin:12px 0 10px}
@media(max-width:900px){
 .hw-hero .s3-wrap,.hw-story .s3-wrap,.hw-main,.hw-two,.hw-calc .panel,.hw-free{grid-template-columns:minmax(0,1fr)}
 .s3 .hw-hero .photo{height:auto;min-height:0;aspect-ratio:4/3}
 .s3 .hw-main img{height:420px;margin:0 auto 32px}
}
@media(max-width:480px){.hw-calc form{grid-template-columns:1fr}.hw-wait{flex-direction:column}.s3 .hw-wait .s3-btn{width:100%}.s3 .hw-wait input{flex:none}}
`;

// Keep '&' out of the script (WordPress mangles it). Card fee: 2.9% + $0.30, the usual US online card rate; it is shown beside the form.
const SCRIPT = `(function(){var r=document.querySelector('.hw-calc');if(!r||r.__i)return;r.__i=1;
var g=function(k){var x=parseFloat(r.querySelector('#hw-'+k).value);return x>0?x:0},m=function(n){return '$'+Math.abs(n).toFixed(2)};
function go(){var p=g('price'),fee=p>0?p*.029+.3:0,left=p-g('cost')-g('ship')-fee,ad=Math.round((left-g('keep'))*100)/100;
r.querySelector('#hw-num').textContent=ad>0?m(ad):'$0';
r.querySelector('#hw-cap').textContent=ad>0?'is the most you can spend to get this order.':'left to spend on getting this order.';
r.querySelector('#hw-note').textContent=ad<0?'You are '+m(ad)+' short of the profit you want. Try a higher price, or a bigger order.':'After materials, shipping and the '+m(fee)+' card fee, and with your profit set aside.'}
r.querySelector('form').addEventListener('submit',function(e){e.preventDefault()});r.addEventListener('input',go);go();
})();`;

const field = (k, label, v) => `<div class="s3-field"><label for="hw-${k}">${label}</label><div class="in"><span aria-hidden="true">$</span><input id="hw-${k}" type="number" inputmode="decimal" min="0" step="0.01" value="${v}"></div></div>`;
const free = (h, p, href, l) => `<div><h3 class="s3-h3">${h}</h3><p>${p}</p><a class="s3-link" href="${href}">${l} <span aria-hidden="true">→</span></a></div>`;

export function build() {
  return s3shell(`
<section class="hw-hero"><div class="s3-wrap">
 <div><h1>Copy my <em class="or">homework.</em></h1>
  <p class="s3-lede">Tools and shortcuts from my handmade business to yours.</p>
  <div class="hw-act"><a class="s3-btn" href="#homework">See what I use</a><a class="s3-link" href="#resources">Start with the free stuff <span aria-hidden="true">→</span></a></div></div>
 <img class="photo" src="${pic('hw-hero-rack.webp')}" alt="Rows of handmade soap bars curing on a wire rack" fetchpriority="high">
</div></section>

<section class="s3-sec tight hw-story"><div class="s3-wrap">
 <img src="${pic('hw-soap-lineup.webp')}" alt="Eight bars of handmade soap in a row, from cream to dark blue" loading="lazy">
 <div><h2 class="s3-h2">I run a small, <em class="or">handmade</em> business.</h2>
  <p>I have inventory, materials and shipping to pay for before I spend a dollar on marketing. I’ve had to be scrappy and learn things the hard way.</p>
  <p>So copy my homework, skip some of those mistakes, and keep more of your money.</p></div>
</div></section>

<section class="s3-sec" id="homework"><div class="s3-wrap">
 <h2 class="s3-h2">What I built <em class="or">for my own shop.</em></h2>
 <div class="hw-main"><div class="txt"><h3 class="s3-h3">Turn comments into email signups.</h3>
  <p>I didn’t want a DM bill that grows with my audience, so I built Chat Manager. Someone comments a word, gets a DM, and joins my email list.</p>
  <p class="hw-price">$49 once, then about $6 a month for hosting</p>
  <div class="hw-act"><a class="s3-btn" href="/chat-manager/">See Chat Manager</a></div></div>
  <img src="${pic('hw-phone.webp')}" alt="A phone showing a comment, the automatic DM, and a new email signup" loading="lazy"></div>
</div></section>

<section class="s3-sec tight" id="kits"><div class="s3-wrap"><div class="hw-two">
 <article class="hw-card"><div class="shot"><img src="${pic('hw-wholesale.webp')}" alt="My wholesale order form, with plus and minus buttons for each soap" loading="lazy"></div>
  <div class="txt"><h3 class="s3-h3">Copy my wholesale workflow</h3><p>Shops order and pay on my own website, with no marketplace commission. Claude sets it up on yours.</p>
  <p class="hw-price">$29</p><div class="go"><a class="s3-btn" href="${WHOLESALE_URL}">Get the wholesale kit</a></div></div></article>
 <article class="hw-card"><div class="shot sub"><img src="${pic('hw-subscribe.webp')}" alt="The subscribe and save box from my shop, with a choice of how often it ships" loading="lazy"></div>
  <div class="txt"><h3 class="s3-h3">Copy my subscription setup</h3><p>Subscribe and save for WooCommerce shops, without the $279 a year plugin.</p>
  <p class="hw-price">$49, coming soon</p><div class="go"><form class="hw-wait" id="hw-wait" onsubmit="return false"><label class="s3-sr" for="hw-email">Your email</label><input id="hw-email" type="email" placeholder="Your email" autocomplete="email"><button class="s3-btn" type="submit">Tell me first</button></form></div></div></article>
</div></div></section>

<section class="s3-sec hw-calc" id="calculator"><div class="s3-wrap">
 <h2 class="s3-h2">What can you afford to spend <em class="or">to get an order?</em></h2>
 <div class="panel"><form novalidate>${field('price', 'Order total', 30)}${field('cost', 'Materials and packaging', 9)}${field('ship', 'Shipping you pay', 6)}${field('keep', 'Profit you want to keep', 8)}<p class="s3-fine">Includes a card fee of 2.9% + 30¢.</p></form>
 <div class="out s3-dark" aria-live="polite"><p class="s3-num" id="hw-num">$5.83</p><p class="s3-lede" id="hw-cap">is the most you can spend to get this order.</p><p class="s3-fine" id="hw-note">After materials, shipping and the $1.17 card fee, and with your profit set aside.</p></div></div>
</div></section>

<section class="s3-sec tight" id="resources"><div class="s3-wrap" id="clubs">
 <h2 class="s3-h2">Start with the <em class="or">free stuff.</em></h2>
 <div class="hw-free">${free('Next Steps quiz', 'Find out what to work on next.', '/next-move/', 'Take the quiz')}${free('Business calculators', 'Work out your prices, sales and views.', '/calculators/', 'Open the calculators')}</div>
 <div class="hw-chal"><div><h3 class="s3-h3">Working on your first $1,000?</h3><p>Take the $1K Challenge and earn the shirt.</p></div><a class="s3-btn" href="/1k-club/">See the Challenge</a></div>
</div></section>
`, CSS, SCRIPT);
}
