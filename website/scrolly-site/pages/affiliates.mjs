// Chat Manager affiliate pages (2026-11-02): sign-up 2090, account 2091, terms 2092. SliceWP free renders the forms
// and the account dashboard from its shortcodes. Same restrained reading layout as pages/legal.mjs.
// Copy source: vault products/chat-manager/affiliate-launch-copy.md (decisions in affiliate-program.md).
import fs from 'fs';
import { s3shell } from '../lib.mjs';

const CSS = `
.s3 .af-h1{font-size:var(--s3-fs-h2)!important;line-height:1.02!important;letter-spacing:-.035em!important}
.s3 .af-head .s3-lede{margin-top:22px}
.s3 .af-body{margin-top:clamp(40px,5vw,64px)}
.s3 .af-video{position:relative;margin:clamp(32px,4vw,48px) 0 0;border-radius:18px;overflow:hidden;background:var(--s3-navy)}
.s3 .af-video video{display:block;width:100%;aspect-ratio:16/9}
.s3 .af-video .af-play{position:absolute;left:50%;top:74%;margin:-38px 0 0 -38px;width:76px;height:76px;padding:0;border:0;border-radius:50%;background:var(--s3-sky);color:var(--s3-navy);display:flex;align-items:center;justify-content:center;cursor:pointer;transition:background .2s,color .2s}
.s3 .af-video .af-play:hover{background:var(--s3-navy);color:#fff}
.s3 .af-video .af-play:focus-visible{outline:3px solid var(--s3-navy);outline-offset:3px;box-shadow:0 0 0 3px #fff}
.s3 .af-video .af-play[hidden]{display:none}
.s3 .af-video .af-play svg{width:30px;height:30px;margin-left:5px}
@media(max-width:600px){.s3 .af-video .af-play{width:56px;height:56px;margin:-28px 0 0 -28px}.s3 .af-video .af-play svg{width:22px;height:22px;margin-left:4px}}
.s3 .af-video+.af-body{margin-top:0}
.s3 .af-body table{width:100%;border-collapse:collapse;margin:16px 0 8px}
.s3 .af-body th,.s3 .af-body td{text-align:left;padding:10px 12px;border-bottom:1px solid var(--s3-line)}
.s3 .af-form{margin-top:clamp(40px,5vw,64px);padding-top:clamp(40px,5vw,64px);border-top:1px solid var(--s3-line)}
.s3 .af-form h2{font:400 var(--s3-fs-h3)/1.08 var(--s3-serif)!important}
.s3 .af-form>p{margin-top:12px}
.s3 .slicewp-field-wrapper{margin-top:18px}
.s3 .slicewp-field-wrapper input,.s3 .slicewp-field-wrapper textarea,.s3 .slicewp-field-wrapper select{font-size:16px;max-width:100%}
.s3 .slicewp-field-wrapper:has(#slicewp-website),.s3 .slicewp-field-wrapper:has(#slicewp-promotional-methods){display:none}
.s3 .af-us{margin:22px 0 0;padding:0;border:0;min-width:0}
.s3 .af-us legend{padding:0;margin-bottom:6px}
.s3 .af-us label{display:flex;gap:12px;align-items:flex-start;padding:9px 0;line-height:1.4;cursor:pointer}
.s3 .af-us input{flex:none;width:20px;height:20px;margin:2px 0 0;accent-color:var(--s3-navy)}
.s3 .af-us p{margin:6px 0 0}
.s3 .af-form .s3-btn{margin-top:26px}
.s3 .af-form{padding-bottom:clamp(48px,6vw,80px)}
`;

// SliceWP's form can't be edited in its settings: Mercedes doesn't want the website and "How will you promote us?" questions
// (hidden above; "required" is off in SliceWP), and "Payment Email" has to say PayPal (2026-12-26).
// The US taxpayer question is ours too: its answer is written into the hidden promotion box, which SliceWP saves, so it shows
// under "How will you promote us?" on the affiliate's page in SliceWP.
const SCRIPT = `(function(){
var v=document.getElementById('af-video'),b=document.getElementById('af-play');if(!v||!b){return;}
v.removeAttribute('controls');b.hidden=false;
b.addEventListener('click',function(){v.controls=true;v.focus();v.play();});
v.addEventListener('play',function(){b.hidden=true;v.controls=true;});
})();
(function(){
var d=document,l=d.querySelector('label[for="slicewp-payment-email"]');if(l){l.firstChild.nodeValue='PayPal email ';}
var a=d.querySelector('input[name="slicewp_action"][value="register_affiliate"]');if(!a){return;}
var b=a.form.querySelector('button[type="submit"]');if(b){b.textContent='Apply';b.classList.add('s3-btn');}
var t=a.form.querySelector('#slicewp-promotional-methods');if(!t){return;}
function el(n,c,x){var e=d.createElement(n);if(c){e.className=c;}if(x){e.textContent=x;}return e;}
var f=el('fieldset','af-us'),g=el('legend','','Are you a US taxpayer? *'),h=el('p','','This tells us which tax form to ask for later. You don\u2019t need to send anything now.');
h.id='af-us-note';f.setAttribute('aria-describedby',h.id);f.appendChild(g);
[['Yes','Yes, I\u2019m a US citizen, US resident or US business'],['No','No']].forEach(function(o){
var w=el('label'),r=el('input');r.type='radio';r.name='us_taxpayer';r.value=o[0];r.required=true;r.checked=t.value==='US taxpayer: '+o[0];
r.addEventListener('change',function(){t.value='US taxpayer: '+o[0];});w.appendChild(r);w.appendChild(d.createTextNode(o[1]));f.appendChild(w);});
f.appendChild(h);var p=t.closest('.slicewp-field-wrapper');p.parentNode.insertBefore(f,p);
})();`;

// Shortcodes must stay on their own lines, so they are put back after s3shell collapses newlines.
function page(key, id, title, html) {
  const keep = [];
  html = html.replace(/\[slicewp_[a-z_]+\]|\[contact-form[\s\S]*?\[\/contact-form\]/g, (sc) => { keep.push(sc); return `@@SC${keep.length - 1}@@`; });
  const out = s3shell(html, CSS, SCRIPT).replace(/@@SC(\d+)@@/g, (_, i) => `\n${keep[Number(i)]}\n`);
  return { key, id, title, meta: { _elementor_edit_mode: '' }, html: out };
}

// Payouts go out on the 1st, two months after the month of the sale (Mercedes, 2026-12-26), so refunds have time to show up.
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const payoutRows = MONTHS.map((m, i) => `<tr><td>${m}</td><td>${MONTHS[(i + 2) % 12]} 1${i >= 10 ? ', the next year' : ''}</td></tr>`).join('');

const head = (h1, lede) => `<header class="af-head"><h1 class="af-h1">${h1}</h1><p class="s3-lede">${lede}</p></header>`;
const wrap = (inner) => `<article class="af s3-sec tight"><div class="s3-read">${inner}</div></article>`;

// Mercedes's affiliate video (automation/customer-videos/affiliate, captions are in the picture). It says "$50" and "about $15 a sale":
// she re-films it when the intro price ends. media-map.json keys below; the smaller web copy is renders/affiliate-program-web.mp4.
const MEDIA = JSON.parse(fs.readFileSync(new URL('../media-map.json', import.meta.url), 'utf8'));
const video = `<figure class="af-video"><video id="af-video" src="${MEDIA['affiliate-program.mp4']?.url || '../assets/affiliate-program.mp4'}" poster="${MEDIA['affiliate-video-cover.webp']?.url || '../assets/affiliate-video-cover.webp'}" controls preload="none" playsinline aria-label="How the affiliate program works, 1 minute 14 seconds, with captions"></video><button id="af-play" class="af-play" type="button" aria-label="Play the video" hidden><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M5 3l16 9-16 9z"/></svg></button></figure>`;

const signup = wrap(`${head('Earn with Chat Manager', 'Already using Chat Manager? Share it, or anything else in the shop except merch, and earn 30% of every order placed within 30 days of a click on your link.')}
${video}
<div class="s3-prose af-body">
<h2>How it works</h2>
<table><thead><tr><th>What they buy</th><th>You earn</th></tr></thead>
<tbody><tr><td>Chat Manager or anything else in the shop</td><td>30% of what they pay, before tax</td></tr><tr><td>Physical merch, like shirts</td><td>No commission</td></tr></tbody></table>
<ul>
<li>Every order counts when it's placed within 30 days of clicking your link, even if they buy more than once.</li>
<li>Payouts go out by PayPal on the 1st of every month, once you've earned $15. See the dates below.</li>
<li>The program is open to anyone with a Chat Manager order. You get your link as soon as you sign up.</li>
</ul>
<h2>When you get paid</h2>
<p>Payouts are monthly, on the 1st. After each month ends, there's a 1-month hold for any refunds or disputes.</p>
<table><thead><tr><th>Sales made in</th><th>Paid on</th></tr></thead>
<tbody>${payoutRows}</tbody></table>
<p>If you've earned less than $15, your balance carries over to the next payout.</p>
<p>Read the <a href="/affiliate-terms/">Affiliate Terms</a> before you apply. Already an affiliate? <a href="/affiliate-account/">Go to your account</a>. Questions? <a href="#af-help">Send us a message</a>.</p>
</div>
<section class="af-form" aria-labelledby="af-apply"><h2 id="af-apply">Apply</h2><p>Use the email you bought Chat Manager with, so we can match your order. We pay by PayPal, so add your PayPal email where it asks. It can be different.</p><p>Already have an account with us? <a href="/my-account/">Log in</a> first, then come back here.</p>
[slicewp_affiliate_registration]
</section>
<section class="af-form" aria-labelledby="af-help"><h2 id="af-help">Questions or need help?</h2><p>Ask us anything about the affiliate program, your link or a payout. We reply by email.</p>
[contact-form to="hello@theambitiondepartment.com" subject="Affiliate program question" submit_button_text="Send message"]
[contact-field label="Name" type="name" required="1" /]
[contact-field label="Email" type="email" required="1" /]
[contact-field label="Message" type="textarea" required="1" /]
[/contact-form]
</section>`);

const account = wrap(`${head('Your affiliate account', 'Your link, visits, sales and payouts.')}
<div class="af-body">
[slicewp_affiliate_account]
</div>`);

const terms = wrap(`${head('Chat Manager Affiliate Terms', 'Effective November 2, 2026. These terms cover the Chat Manager affiliate program run by The Ambition Department (theambitiondepartment.com). By applying you agree to them.')}
<div class="s3-prose af-body">
<h2>Who can join</h2>
<p>The program is open to people who have bought Chat Manager, or who got a free copy from us. We may decline or close any account.</p>
<h2>What you earn</h2>
<table><thead><tr><th>What they buy</th><th>Commission</th></tr></thead>
<tbody><tr><td>Chat Manager or anything else in the shop</td><td>30% of what they pay, before tax</td></tr><tr><td>Physical merch, like shirts</td><td>None</td></tr></tbody></table>
<p>You earn 30% of what the buyer pays (before tax) on every order credited to you, for Chat Manager or any other product except physical merch. If an order mixes merch with other products, you earn on the other products only. We may change the rates with email notice; a change never lowers a commission you have already earned.</p>
<h2>How a sale is credited to you</h2>
<ul>
<li>Someone clicks your affiliate link and places an order within 30 days. Every order they place in those 30 days counts.</li>
<li>If they click more than one affiliate's link, the last link they clicked gets the sale.</li>
<li>Buying through your own link earns nothing.</li>
<li>Tracking uses a browser cookie, so a sale can be missed when the buyer blocks cookies, switches device or clears their browser. We can't add sales by hand.</li>
</ul>
<h2>When you get paid</h2>
<ul>
<li>A commission counts once the order is complete.</li>
<li>Payouts are monthly, by PayPal, on the 1st, once your balance reaches $15. A smaller balance carries over to the next payout.</li>
<li>After each month ends, there's a 1-month hold for any refunds or disputes. For example, March sales are paid on May 1. The <a href="/affiliates/">affiliate page</a> lists the payout date for every month.</li>
<li>We pay to the PayPal email in your affiliate account. Keep it up to date.</li>
<li>If an order is refunded or disputed, its commission is removed. If it was already paid, we take it off your next payout.</li>
</ul>
<h2>How to tell people (required by law in the US)</h2>
<p>When you share your link, say clearly and close to the link that you earn money when someone buys. For example: "I get a commission if you buy through my link." In a video, say it out loud and also put it next to the link in the description. "Affiliate link" on its own isn't clear enough to many people.</p>
<p>If we gave you Chat Manager free, say that too, including in any review you write. For example: "I got Chat Manager free, and I get a commission if you buy through my link."</p>
<h2>Not allowed</h2>
<ul>
<li>Bidding on "Chat Manager", "The Ambition Department" or similar names in ads.</li>
<li>Posting your link or codes on coupon or deal sites.</li>
<li>Promising income or results ("make $X with this").</li>
<li>Spam: unwanted DMs, comments or emails.</li>
<li>Speaking as The Ambition Department or suggesting you work for us.</li>
<li>Sharing, reselling or giving away the Chat Manager files. Your buyer licence still applies.</li>
</ul>
<p>We may withhold commissions earned by breaking these rules and close the account.</p>
<h2>Taxes</h2>
<p>You are responsible for taxes on your commissions. You join as an independent partner, not an employee.</p>
<ul>
<li><strong>US affiliates:</strong> once you've earned $1,000 in a calendar year, we'll ask you for a W-9. We'll hold your payouts until we receive it, then pay what you're owed in the next monthly payout.</li>
<li><strong>Affiliates outside the US:</strong> we need a W-8BEN before your first payout.</li>
</ul>
<p>We'll email you a private link to upload your form. Please don't send tax forms by email.</p>
<h2>Ending</h2>
<p>You can leave at any time from your affiliate account or by email. We can end the program or your account with email notice. Commissions you earned under these terms are still paid, unless they came from breaking them.</p>
<h2>Changes</h2>
<p>We'll email you before these terms change. Staying in the program after the change means you accept it.</p>
<p>Questions: reply to any affiliate email, or use the <a href="/contact/">contact page</a>.</p>
</div>`);

export function buildAll() {
  return [
    page('affiliates', 2090, 'Earn with Chat Manager', signup),
    page('affiliate-account', 2091, 'Affiliate Account', account),
    page('affiliate-terms', 2092, 'Affiliate Terms', terms),
  ];
}
