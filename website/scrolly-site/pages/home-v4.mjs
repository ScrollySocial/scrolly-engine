// Homepage v4 "Copy my homework" (Mercedes 2026-12-29). LIVE on page 161 since 2026-12-29 (pages/home.mjs is the old one).
// 2026-12-30: personal hero (her photo) + soap section + "wholesale setup" are PREVIEW ONLY until she OKs them. Pictures: node shoot-home-v4.mjs <folder>.
// Build: node build.mjs home-v4, then node preview-home-v4.mjs (adds the new menu and the footer without the tiger).
// Before publishing: upload assets/hw-*.webp (upload-media.mjs) and try both waitlist boxes once with a real address.
// Waitlist forms were made with the MailerLite connector 2026-12-29 (account 2596740). They are double opt-in: people confirm by email
// before they join the list, so the thank-you line tells them to. When a kit goes live, replace its waitlist() with a buy button.
import { s3shell, media, img } from '../lib.mjs';

export const id = 161;
export const title = 'The Ambition Department: Copy my homework';
const WAIT = {
  wholesale: { form: '208207533236553200', group: '208206732046894275' }, // MailerLite group "Waitlist: Wholesale workflow"
  subscribe: { form: '208207533966362320', group: '208206731677796133' }, // MailerLite group "Waitlist: Subscription setup"
};
const waitlist = (k) => `<form class="hw-wait" id="hw-wait-${k}" method="post" action="${WAIT[k].form ? `https://assets.mailerlite.com/jsonp/2596740/forms/${WAIT[k].form}/subscribe` : ''}"><label class="s3-sr" for="hw-email-${k}">Your email</label><input id="hw-email-${k}" name="fields[email]" type="email" placeholder="Your email" autocomplete="email" required><input type="hidden" name="ml-submit" value="1"><input type="hidden" name="anticsrf" value="true"><button class="s3-btn" type="submit">Tell me first</button></form><p class="s3-fine hw-said" role="status">I’ll email you when it’s ready. Unsubscribe anytime.</p>`;
const pic = (n) => (media[n] ? img(n) : `../assets/${n}`);

// Prices read on manychat.com/pricing 2026-12-29. Paid yearly, the 25,000 plan is $1,668, so the saving is $1,547.
// ManyChat math (monthly billing): $199 x 12 = $2,388, minus $49 and 12 x $6 = $2,267. $39 plan: $468 - $121 = $347.
const CSS = `
.hw-hero{padding:16px 0 32px}
.hw-hero .s3-wrap{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:clamp(32px,4vw,80px);align-items:center}
.s3 .hw-hero h1{font-size:clamp(3.6rem,min(8vw,16vh),8rem);line-height:.92;letter-spacing:-.02em}
.s3 .hw-hero h1 em{display:block;width:fit-content}
.hw-hero .s3-lede{margin-top:28px;max-width:24em;text-wrap:balance}
.hw-act{display:flex;flex-wrap:wrap;align-items:center;gap:16px 32px;margin-top:32px}
.hw-pics{position:relative;width:fit-content;margin:0 auto;padding:0 0 28px clamp(60px,9vw,150px)}
.s3 .hw-pics .me{width:auto;max-width:100%;height:min(580px,calc(100vh - 200px));min-height:360px;aspect-ratio:4/5;object-fit:cover;border-radius:20px}
.s3 .hw-pics .book{position:absolute;left:0;bottom:0;width:52%;height:auto}
.hw-story .s3-wrap{row-gap:28px!important;display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:clamp(20px,5vw,96px);align-items:start}
.hw-story .who{display:flex;align-items:center;gap:clamp(18px,2vw,32px)}
.s3 .hw-story .face{flex:none;width:clamp(104px,11vw,168px);height:auto;aspect-ratio:1;border-radius:50%;object-fit:cover}
.hw-story figure{margin:0;grid-row:span 2;align-self:center;text-align:center}
.s3 .hw-story figure img{width:100%;height:auto;filter:drop-shadow(0 16px 20px rgba(10,25,48,.18))}
.hw-story figcaption{margin-top:22px}
.hw-story p{font-size:var(--s3-fs-body-serif);line-height:1.55;max-width:32em}
.hw-story p+p{margin-top:16px}
/* Chat Manager on the footer's Starry Night art. The scrim keeps text on near-solid navy (white and sky stay above AA). */
.hw-main{position:relative;display:grid;grid-template-columns:minmax(0,1.25fr) minmax(0,.75fr);margin-top:clamp(20px,2vw,32px);border-radius:20px;overflow:hidden;color:#fff;background:linear-gradient(90deg,rgba(7,15,35,.96) 0,rgba(7,15,35,.9) 46%,rgba(7,15,35,.1) 78%),url("${pic('hw-night.webp')}") center/cover #070f23}
.hw-main .txt{padding:clamp(24px,min(4vw,4.5vh),56px) clamp(24px,4vw,64px);align-self:center}
.s3 .hw-main h3{font-size:clamp(1.9rem,2.8vw,2.7rem);line-height:1.05;color:#fff}
.s3 .hw-main h3 b{display:block;font-weight:400;font-size:clamp(5rem,min(10.5vw,18vh),10rem);line-height:.9;letter-spacing:-.02em;color:var(--s3-sky)}
.hw-main p{margin-top:20px;max-width:30em}
.hw-main .s3-fine{margin-top:20px;max-width:34em}
.s3 .hw-main img{height:min(470px,56vh);width:auto;margin:32px auto;align-self:center;filter:drop-shadow(0 24px 40px rgba(0,0,0,.5))}
.hw-price{font-weight:700}
.hw-two{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:clamp(20px,2.5vw,36px)}
.hw-card{display:flex;flex-direction:column;background:#fff;border-radius:20px;overflow:hidden}
/* laptop: 16:10 screen, thin base */
.hw-card .shot{padding:clamp(24px,2.6vw,40px) clamp(20px,3vw,48px) 0;background:var(--s3-mist)}
.hw-lap{width:min(100%,calc(31vh * 1.6));margin:0 auto;padding-bottom:28px}
.hw-lap .scr{padding:9px 9px 11px;border-radius:14px 14px 0 0;background:#141518;box-shadow:inset 0 0 0 1px #3a3c42}
.s3 .hw-lap img{width:100%;aspect-ratio:16/10;object-fit:cover;object-position:top;border-radius:5px}
.hw-lap .base{position:relative;height:13px;margin:0 -5.5%;border-radius:2px 2px 12px 12px;background:linear-gradient(#e9ebf0,#aeb3bf);box-shadow:0 16px 22px rgba(10,25,48,.22)}
.hw-lap .base::after{content:"";position:absolute;left:43%;right:43%;top:0;height:5px;border-radius:0 0 6px 6px;background:#959ba8}
.hw-card .txt{display:flex;flex-direction:column;flex:1;padding:clamp(24px,2.4vw,36px)}
.hw-card p{margin-top:12px}
.hw-card .go{margin-top:auto;padding-top:22px}
.hw-wait{display:flex;gap:10px}
.hw-wait[hidden]{display:none}
.s3 .hw-card .hw-said{margin-top:12px}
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
#resources .s3-h2,.hw-free{text-align:center}
.hw-free{max-width:900px;margin-left:auto;margin-right:auto}
@media(max-width:900px){
 .hw-hero .s3-wrap,.hw-story .s3-wrap,.hw-main,.hw-two,.hw-calc .panel,.hw-free{grid-template-columns:minmax(0,1fr)}
 .hw-pics{width:min(100%,400px);padding:0 0 24px 56px}.s3 .hw-pics .me{width:100%;height:auto;min-height:0}
 .hw-story figure{grid-row:auto}
 .hw-main{background:linear-gradient(rgba(7,15,35,.94) 0,rgba(7,15,35,.9) 56%,rgba(7,15,35,.15) 78%),url("${pic('hw-night.webp')}") center/cover #070f23}
 .s3 .hw-main img{height:420px;margin:0 auto 36px}
}
@media(max-width:700px){.hw-hero .hw-act{justify-content:center}.hw-chal{text-align:center;justify-content:center}}
@media(max-width:480px){.hw-calc form{grid-template-columns:1fr}.hw-wait{flex-direction:column}.s3 .hw-wait .s3-btn{width:100%}.s3 .hw-wait input{flex:none}}
/* sizes for Berkshire Swash */
.s3 .hw-hero h1{font-size:clamp(2.7rem,min(5.2vw,10.4vh),5.4rem);line-height:1.05}
.s3 .hw-hero .hw-sub{margin-top:22px;font-family:var(--s3-serif);font-size:clamp(1.7rem,2.7vw,2.7rem);line-height:1.15}
.s3 .hw-main h3{font-size:clamp(1.5rem,2.1vw,2rem);line-height:1.2}.s3 .hw-main h3 b{font-size:clamp(4.2rem,min(8vw,14vh),7.4rem);line-height:1;margin:-.06em 0 .16em}
`;

// Keep '&' out of the script (WordPress mangles it). Card fee: 2.9% + $0.30, the usual US online card rate; it is shown beside the form.
const SCRIPT = `(function(){var r=document.querySelector('.hw-calc');if(!r||r.__i)return;r.__i=1;
var g=function(k){var x=parseFloat(r.querySelector('#hw-'+k).value);return x>0?x:0},m=function(n){return '$'+Math.abs(n).toFixed(2)};
function go(){var p=g('price'),fee=p>0?p*.029+.3:0,left=p-g('cost')-g('ship')-fee,ad=Math.round((left-g('keep'))*100)/100;
r.querySelector('#hw-num').textContent=ad>0?m(ad):'$0';
r.querySelector('#hw-cap').textContent=ad>0?'is the most you can spend to get this order.':'left to spend on getting this order.';
r.querySelector('#hw-note').textContent=ad<0?'You are '+m(ad)+' short of the profit you want. Try a higher price, or a bigger order.':'After materials, shipping and the '+m(fee)+' card fee, and with your profit set aside.'}
r.querySelector('form').addEventListener('submit',function(e){e.preventDefault()});r.addEventListener('input',go);go();
[].slice.call(document.querySelectorAll('.hw-wait')).forEach(function(f){var note=f.parentNode.querySelector('.hw-said'),b=f.querySelector('button');
f.addEventListener('submit',function(e){e.preventDefault();if(!f.getAttribute('action')){note.textContent='Signups open soon.';return}
b.disabled=true;fetch(f.action,{method:'POST',body:new FormData(f)}).then(function(x){return x.json()}).then(function(d){
if(d.success){f.hidden=true;note.textContent='Almost there! Check your inbox and confirm your email to join the list.'}else{b.disabled=false;note.textContent='That didn’t go through. Check your email address and try again.'}
}).catch(function(){b.disabled=false;note.textContent='That didn’t go through. Please try again.'})})});
})();`;

const field = (k, label, v) => `<div class="s3-field"><label for="hw-${k}">${label}</label><div class="in"><span aria-hidden="true">$</span><input id="hw-${k}" type="number" inputmode="decimal" min="0" step="0.01" value="${v}"></div></div>`;
const free = (h, p, href, l) => `<div><h3 class="s3-h3">${h}</h3><p>${p}</p><a class="s3-link" href="${href}">${l} <span aria-hidden="true">→</span></a></div>`;

export function build() {
  return s3shell(`
<section class="hw-hero"><div class="s3-wrap">
 <div><h1>Claude can replace your paid subscriptions.</h1>
  <div class="hw-sub">Copy my homework.</div>
  <div class="hw-act"><a class="s3-btn" href="#homework">See my projects</a><a class="s3-link" href="/chat-manager/">Replace ManyChat <span aria-hidden="true">→</span></a></div></div>
 <div class="hw-pics"><img class="me" src="${pic('hw-hero-me.webp')}" alt="Mercedes smiling behind her laptop" fetchpriority="high"><img class="book" src="${pic('hw-hero-notebook.webp')}" alt="A blue composition notebook labeled Homework, name Mercedes, subject Small Business, with an A+ paper behind it"></div>
</div></section>

<section class="s3-sec tight hw-story"><div class="s3-wrap">
 <div class="who"><img class="face" src="${pic('hw-me-circle.webp')}" alt="Mercedes" loading="lazy"><h2 class="s3-h2">I run a small, handmade business.</h2></div>
 <figure><img src="${pic('hw-soaps.webp')}" alt="Eight bars of my handmade soap in a row, from cream and red to green, purple and charcoal" loading="lazy"><figcaption><a class="s3-link" href="https://sudsyday.com/">Sudsy Day, my soap shop <span aria-hidden="true">→</span></a></figcaption></figure>
 <div class="say"><p>I have inventory, materials and shipping to pay for before I spend a dollar on marketing. I’ve had to be scrappy and learn things the hard way.</p>
  <p>So copy my homework, skip some of those mistakes, and keep more of your money.</p></div>
</div></section>

<section class="s3-sec tight" id="homework"><div class="s3-wrap">
 <h2 class="s3-h2">What I built for my own shop.</h2>
 <div class="hw-main s3-dark"><div class="txt"><h3>Save up to <b>$2,200</b> a year on ManyChat.</h3>
  <p class="s3-lede">I built Chat Manager so my DM bill stays the same as my audience grows. It turns comments into email signups.</p>
  <div class="hw-act"><a class="s3-btn" href="/chat-manager/">See Chat Manager</a><span class="hw-price">$49 once, about $6 a month to run</span></div>
  <p class="s3-fine">First-year savings compared with ManyChat’s $199 a month plan (25,000 people a month). On the $39 plan (2,500 people), you’d save about $347.</p></div>
  <img src="${pic('hw-phone.webp')}" alt="A phone showing a comment, the automatic DM, and a new email signup" loading="lazy"></div>
</div></section>

<section class="s3-sec tight" id="kits"><div class="s3-wrap"><div class="hw-two">
 <article class="hw-card"><div class="shot"><div class="hw-lap"><div class="scr"><img src="${pic('hw-screen-wholesale.webp')}" alt="My wholesale order form on a laptop, with plus and minus buttons for each soap" loading="lazy"></div><div class="base"></div></div></div>
  <div class="txt"><h3 class="s3-h3">Copy my wholesale setup</h3><p>Shops order and pay on my own website, with no marketplace commission. Claude sets it up on yours.</p>
  <p class="hw-price">$29, coming soon</p><div class="go">${waitlist('wholesale')}</div></div></article>
 <article class="hw-card"><div class="shot"><div class="hw-lap"><div class="scr"><img src="${pic('hw-screen-subscribe.webp')}" alt="A soap page from my shop on a laptop, with the subscribe and save box ticked" loading="lazy"></div><div class="base"></div></div></div>
  <div class="txt"><h3 class="s3-h3">Copy my subscription setup</h3><p>Subscribe and save for WooCommerce shops, without the $279 a year plugin.</p>
  <p class="hw-price">$49, coming soon</p><div class="go">${waitlist('subscribe')}</div></div></article>
</div></div></section>

<section class="s3-sec hw-calc" id="calculator"><div class="s3-wrap">
 <h2 class="s3-h2">What can you afford to spend to get an order?</h2>
 <div class="panel"><form novalidate>${field('price', 'Order total', 30)}${field('cost', 'Materials and packaging', 9)}${field('ship', 'Shipping you pay', 6)}${field('keep', 'Profit you want to keep', 8)}<p class="s3-fine">Includes a card fee of 2.9% + 30¢.</p></form>
 <div class="out s3-dark" aria-live="polite"><p class="s3-num" id="hw-num">$5.83</p><p class="s3-lede" id="hw-cap">is the most you can spend to get this order.</p><p class="s3-fine" id="hw-note">After materials, shipping and the $1.17 card fee, and with your profit set aside.</p></div></div>
</div></section>

<section class="s3-sec tight" id="resources"><div class="s3-wrap" id="clubs">
 <h2 class="s3-h2">Start with the free stuff.</h2>
 <div class="hw-free">${free('Next Steps quiz', 'Find out what to work on next.', '/next-move/', 'Take the quiz')}${free('Business calculators', 'Work out your prices, sales and views.', '/calculators/', 'Open the calculators')}</div>
 <div class="hw-chal"><div><h3 class="s3-h3">Working on your first $1,000?</h3><p>Take the $1K Challenge and earn the shirt.</p></div><a class="s3-btn" href="/1k-club/">See the Challenge</a></div>
</div></section>
`, CSS, SCRIPT);
}
