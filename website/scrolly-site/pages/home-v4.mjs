// Homepage v4 "Copy my homework" (Mercedes 2026-12-29). LIVE on page 161 since 2026-12-29 (pages/home.mjs is the old one).
// 2026-12-30: folder hero, soap-cost section and Instagram series, approved from mockups/hero-folder-v8-2026-12-30 (right.html).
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
 .hw-two,.hw-calc .panel,.hw-free{grid-template-columns:minmax(0,1fr)}
}
@media(max-width:700px){.hw-chal{text-align:center;justify-content:center}}
@media(max-width:480px){.hw-calc form{grid-template-columns:1fr}.hw-wait{flex-direction:column}.s3 .hw-wait .s3-btn{width:100%}.s3 .hw-wait input{flex:none}}
/* sizes for Berkshire Swash */
/* Chat Manager section, white version picked by Mercedes 2026-12-30 (mockups/chat-manager-section-2026-12-30). Pacifico (free) stands in for
   Chocolate, which is personal use only until its commercial licence is bought. */
@font-face{font-family:Pacifico;font-display:swap;src:url(https://fonts.gstatic.com/s/pacifico/v23/FwZY7-Qmy14u9lezJ-6H6Mk.woff2) format('woff2')}
html body .s3 p.hx-fun:not(#x):not(#y){font:400 clamp(1.35rem,2vw,1.8rem)/1.5 Pacifico,cursive!important;font-variant-ligatures:normal!important;color:#3f7a12;margin:6px 0 0}
.hx-cm{position:relative;display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.08fr);gap:clamp(24px,3vw,52px);align-items:center;margin-top:clamp(18px,3vh,30px);border-radius:32px;padding:clamp(26px,4.2vh,44px) clamp(28px,4vw,60px)}
.hx-cm{background:#fff;color:#0a1930}
.s3 .hx-say h3{font-size:clamp(1.45rem,2vw,1.9rem)!important;line-height:1.2!important;color:inherit;margin:0}.s3 .hx-say h3 b{display:block;font-weight:400;font-size:clamp(4rem,min(7vw,12.5vh),6.6rem);line-height:1;margin:-.04em 0 .12em;color:#3f7a12}
.hx-say p{margin-top:16px;font-size:1.12rem;line-height:1.5;max-width:30em}.hx-do{display:flex;flex-wrap:wrap;align-items:center;gap:12px 24px;margin-top:22px;font-weight:700}
.s3 .hx-say .s3-fine{margin-top:16px;font-size:15px;line-height:1.45;color:#4a5568}
.hx-art{position:relative;container-type:inline-size;width:min(100%,60vh * 1.34);aspect-ratio:1.34;margin:0 auto}
.s3 .hx-art img{position:absolute;height:auto;max-width:none}
.s3 .hx-win{position:absolute;overflow:hidden;left:3%;top:28.5%;width:74%;background:#fff;transform:rotate(-4deg);border:5px solid #fff;border-radius:14px;box-shadow:0 14px 34px rgba(10,25,48,.24)}
.s3 .hx-win img{position:static;display:block;width:101.6%;margin:-.8%}.s3 .hx-tel{right:3%;top:4%;width:33%;transform:rotate(5deg);filter:drop-shadow(0 16px 22px rgba(10,25,48,.32))}
.hx-tag{position:absolute;border-radius:16px;padding:2.4cqw 2.8cqw 2.6cqw;box-shadow:0 12px 26px rgba(10,25,48,.2);color:#0a1930;line-height:1.15;font-weight:600}.hx-tag small,.hx-tag em{display:block;font-size:max(2.7cqw,15px);font-style:normal}.hx-tag s,.hx-tag strong{display:block;font-weight:600;font-size:9.6cqw;letter-spacing:-.05em;line-height:1.08;text-decoration-thickness:.7cqw}
.hx-t-old{left:12%;top:-2%;background:#dfe4f0;transform:rotate(-6deg)}.hx-t-new{left:42%;bottom:1%;background:#8fd14f;transform:rotate(-5deg)}
.s3 .hx-f1{left:-3%;top:12%;width:12%;transform:rotate(-14deg)}.s3 .hx-f2{left:48%;top:3%;width:10%;transform:rotate(12deg)}.s3 .hx-f3{left:12%;bottom:0;width:8%;transform:rotate(18deg)}.s3 .hx-foil{filter:drop-shadow(0 4px 6px rgba(10,25,48,.25))}
.hx-bub{position:absolute;display:grid;place-items:center;width:10cqw;height:10cqw;border-radius:50%;color:#0a1930;box-shadow:0 8px 16px rgba(10,25,48,.18)}.hx-bub svg{width:50%;height:50%}.hx-u1{left:-4%;top:62%;background:#4da3ff}.hx-u2{right:-3%;top:70%;background:#fff}.hx-u2{background:#dfe4f0}
@media(max-width:900px){.hx-cm{grid-template-columns:minmax(0,1fr);padding:28px 20px 34px;border-radius:26px}.hx-art{width:100%;aspect-ratio:1.02;margin-top:6px}.s3 .hx-win{top:32%;width:86%;left:-1%}.s3 .hx-tel{width:38%;right:0;top:3%}.hx-t-old{left:6%}.hx-t-new{left:26%;bottom:2%}.s3 .hx-f1{top:26%}.s3 .hx-f2{left:46%}.hx-do .s3-btn{width:100%}.hx-tag s,.hx-tag strong{font-size:12cqw}.hx-u1{top:76%}.hx-bub{width:12cqw;height:12cqw}}
/* Folder hero, soap section and Instagram series (approved by Mercedes 2026-12-30, from mockups/hero-folder-v8-2026-12-30).
   Classes start with hx- so they can't touch the header, footer or theme. Handwriting: Covered By Your Grace, free Google font. */
@font-face{font-family:'Covered By Your Grace';font-display:swap;src:url(https://fonts.gstatic.com/s/coveredbyyourgrace/v17/QGYwz-AZahWOJJI9kykWW9mD6opopoqXSOSEEQgs.woff2) format('woff2')}
.hx,.hx *{box-sizing:border-box}
.hx{font-family:Quicksand,sans-serif}
html body .s3 .hx-hand,html body .s3 .hx-fold span{font-family:'Covered By Your Grace',cursive!important;font-weight:400!important}
.hx .s3-wrap{display:block!important}
.hw-hero.hx{padding:14px 0 26px!important;overflow:visible;text-align:center}
.s3 .hx h1{font-size:clamp(2.35rem,min(4.4vw,7.4vh),4.4rem)!important;font-weight:400!important;line-height:1.08!important;letter-spacing:0!important;color:#0a1930;max-width:15.5em;margin:0 auto;text-wrap:balance}
.s3 .hx .hx-go{margin-top:clamp(14px,2.4vh,26px)}
.hx-scene{position:relative;container-type:inline-size;width:min(100%,calc((100vh - 384px)*1.62),900px);aspect-ratio:1.62;margin:clamp(40px,6.4vh,68px) auto 0}
.hx-c{position:absolute;transform:rotate(var(--r));border-radius:2cqw;overflow:hidden;box-shadow:0 1.6cqw 3.4cqw rgba(10,25,48,.2);background:#fff;text-align:left}
.s3 .hx-c img{display:block;width:100%;height:auto}
.hx-c.hx-scr{border:.6cqw solid #fff}
.hx-c.hx-ph{background:none;box-shadow:none;border-radius:0;overflow:visible;filter:drop-shadow(0 1.4cqw 2cqw rgba(10,25,48,.3))}
.hx-nb{left:8%;top:-6%;width:29%}
.hx-sub{left:73%;top:19%;width:31%}
.hx-dm{left:37.5%;top:-2%;width:22%}
.hx-sb{left:59%;top:0;width:21%}
.hx-who{left:-4%;top:40%;width:31%}
.hx-mk{left:78%;top:46%;width:21%}
.hx-inb{left:25%;top:27%;width:37%}
.hx-pho{left:58%;top:26%;width:19%}
.hx-pr{padding:1.8cqw 1.7cqw 7cqw}
.hx-pr small{display:block;white-space:nowrap;letter-spacing:-.02em;line-height:1.2;font-size:max(1.9cqw,15px);font-weight:600}
.hx-pr s{display:block;font-size:7.4cqw;font-weight:600;letter-spacing:-.05em;line-height:1.08;text-decoration-thickness:.55cqw}
.hx-pr em{display:block;line-height:1.2;font-style:normal;font-size:max(1.9cqw,15px);font-weight:500}
.hx-pink{background:#8fd14f;color:#0a1930}
.hx-yel{background:#4da3ff;color:#0a1930}
.hx-navy{background:#0a1930;color:#fff}
.hx-fold,.hx-shade{position:absolute;left:22.5%;right:22.5%;bottom:0;aspect-ratio:1318/834}
.hx-shade{aspect-ratio:auto;inset:auto 26% -2% 26%;height:30%;background:#0a1930;opacity:.28;filter:blur(3cqw)}
.s3 .hx-fold img{display:block;width:100%;height:auto}
.hx-fold span{position:absolute;left:0;right:0;top:56%;color:#0a1930;font-size:9.4cqw;line-height:.95;text-align:center;transform:translateY(-50%) rotate(-3deg)}
.hx-fold span u{display:block;text-decoration:none}
.hx-b{position:absolute;display:grid;place-items:center;width:8cqw;height:8cqw;border-radius:50%;color:#0a1930;box-shadow:0 1cqw 2cqw rgba(10,25,48,.16)}
.hx-b svg{width:50%;height:50%}
.hx-b1{left:-5%;top:10%;background:#4da3ff}
.hx-b2{left:84%;top:3%;background:#8fd14f}
.hx-b3{left:12%;top:79%;background:#fff}
.hx-b4{left:73%;top:86%;background:#8fd14f}
.hx-b5{left:101%;top:62%;background:#dfe4f0}
.s3 .hx-scene .hx-st{position:absolute;height:auto;filter:drop-shadow(0 .6cqw .8cqw rgba(10,25,48,.22))}
.s3 .hx-t1{left:-10%;top:29%;width:9.5%;transform:rotate(-14deg)}
.s3 .hx-t2{left:81%;top:-9%;width:7%;transform:rotate(10deg)}
.s3 .hx-t3{left:97%;top:3%;width:9%;transform:rotate(14deg)}
.s3 .hx-t4{left:17%;top:70%;width:8%;transform:rotate(-8deg)}
.s3 .hx-t5{left:92%;top:88%;width:7%;transform:rotate(18deg)}
.s3 .hx-t6{left:0;top:74%;width:5.5%;transform:rotate(22deg)}
.s3 .hw-story.hx{background:none;padding:clamp(40px,5vw,64px) 0 56px!important}
.hx-pan{border-radius:32px;background:#dfe4f0;padding:clamp(32px,3.4vw,52px)}
.hx-top{display:flex;justify-content:center;align-items:center;gap:clamp(40px,4.4vw,68px)}
.hx-who2{position:relative;flex:none;width:clamp(230px,20vw,290px)}
.hx-shopline{display:flex;align-items:center;gap:22px;margin-top:22px}
.s3 .hx-shopline .hx-logo{width:150px;height:auto}
.s3 .hx h2{font-size:clamp(2rem,3.4vw,3.1rem)!important;font-weight:400!important;line-height:1.08!important;color:#0a1930;margin:0;text-wrap:balance}
.s3 .hx .hx-mid p{font-size:1.1rem;line-height:1.5;margin:14px 0 0;max-width:27em}
.hx-talk{flex:none}
.s3 .hx-face{display:block;width:100%;height:auto;aspect-ratio:1;border-radius:50%;border:9px solid #8fd14f;box-shadow:0 0 0 12px rgba(255,255,255,.6)}
.hx-note{position:absolute;left:84%;top:-5%;width:264px;text-align:left;background:#fff;border-radius:22px;padding:18px 22px 14px;transform:rotate(5deg);box-shadow:0 16px 32px rgba(10,25,48,.18)}
.hx-pan{padding-top:clamp(74px,6.4vw,96px)}
.hw-story.hx{padding-top:clamp(64px,6vw,88px)!important}
.hx-side .hx-mid{flex:none}
.s3 .hx .hx-side h2{white-space:nowrap;text-wrap:nowrap}
.s3 .hx .hx-side .hx-mid p{max-width:35em}
.hx-side .hx-note{left:auto;right:70%;top:auto;bottom:calc(100% - 14px);width:268px;transform:rotate(4deg)}
.hx-top.hx-right{padding-right:90px}
.hx-right .hx-note{right:auto;left:62%;transform:rotate(-4deg)}
.s3 .hx-right .hx-note:before{right:auto;left:26px;transform:rotate(38deg) skew(12deg,12deg)}
.s3 .hx .hx-note p{text-wrap:balance}
.hx-note:before{content:'';position:absolute;right:26px;bottom:-9px;width:24px;height:24px;background:#fff;transform:rotate(52deg) skew(12deg,12deg);border-radius:4px}
.s3 .hx .hx-note p{color:#0a1930!important;font-size:1.1rem;line-height:1.42;margin:0 0 8px}
.hx .hx-note strong{color:#3f7a12;font-size:1.9rem;line-height:1;display:block}
.hx-row{position:relative;margin:clamp(26px,3.6vh,44px) 0 0}
.hx-row svg{position:absolute;left:calc(-1*clamp(32px,3.4vw,52px));right:0;top:0;width:calc(100% + 2*clamp(32px,3.4vw,52px));height:124px}
.hx-soaps{position:relative;list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(6,1fr);justify-items:center}
.hx-sp{text-align:center;width:118px}
.hx-sp:nth-child(even){--t:9deg}
.hx-sp .hx-ci{position:relative;display:block;overflow:hidden;width:100%;aspect-ratio:1;border-radius:50%;background:#fff;box-shadow:0 12px 26px rgba(10,25,48,.14)}
.s3 .hx-sp img{position:absolute;left:50%;top:50%;height:66%;width:auto;max-width:none;transform:translate(-50%,-50%) rotate(var(--t,-8deg))}
.hx-sp b{position:relative;display:inline-block;margin:-10px -30px 0;background:#0a1930;color:#fff;font-weight:600;font-size:1.02rem;line-height:1.2;border-radius:12px;padding:8px 14px 9px;white-space:nowrap}
.hx-sp b:before{content:'';position:absolute;left:50%;top:-4px;width:12px;height:12px;background:#0a1930;transform:translateX(-50%) rotate(45deg);border-radius:2px}
.hw-series.hx{padding:clamp(28px,3vw,48px) 0 clamp(48px,6vw,80px)}
.hx-sh{display:flex;align-items:center;justify-content:space-between;gap:24px;margin-bottom:26px}
.hx-igs{display:flex;flex-wrap:wrap;gap:6px 28px}
.s3 .hx .hx-ig{color:#0a1930;font-weight:700;font-size:1.12rem;text-decoration:underline;text-decoration-color:#8fd14f;text-decoration-thickness:3px;text-underline-offset:6px;padding:10px 0}
.hw-series ul{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(4,1fr);gap:20px}
.hx-pic2{position:relative;overflow:hidden;border-radius:24px;height:clamp(250px,40vh,330px)}
.hx-g .hx-pic2{background:#8fd14f}
.hx-y .hx-pic2{background:#fff3b0}
.hx-w .hx-pic2{background:#fff}
.hx-v .hx-pic2{background:#dfe4f0}
.hx-big{position:absolute;left:20px;top:18px;z-index:2}
.hx .hx-big strong{display:block;font:400 clamp(3rem,4.6vw,4.4rem)/1 'Site Digits','Berkshire Swash',serif;color:#0a1930}
.hx .hx-big span{display:block;font-size:1.8rem;line-height:1;color:#0a1930;margin-top:2px}
.s3 .hx-pic2 img{position:absolute;max-width:none;height:auto}
.s3 .hx-p1{width:112%;left:14%;top:50%;transform:rotate(-5deg);border:5px solid #fff;border-radius:12px;box-shadow:0 12px 26px rgba(10,25,48,.2)}
.s3 .hx-p2{width:112%;left:-6%;bottom:-6%}
.s3 .hx-p3{width:86%;right:-20%;bottom:-20%;mix-blend-mode:multiply}
.s3 .hx-p4{width:94%;right:-9%;bottom:0}
.hx .hx-se small{display:block;font-size:1.6rem;line-height:1;margin:16px 0 6px;color:#0a1930}
.s3 .hx .hx-se h3{font-family:Quicksand,sans-serif!important;font-weight:700!important;font-size:1.12rem!important;line-height:1.35!important;letter-spacing:0!important;color:#0a1930;margin:0}
@media(max-width:900px){
.s3 .hx-t1{left:-3%;top:-9%;width:13%}
.s3 .hx-t2{left:67%;top:-9%;width:10%}
.s3 .hx-t3{left:91%;top:44%;width:12%}
.s3 .hx-t4{left:-4%;top:70%;width:11%}
.s3 .hx-t5,.s3 .hx-t6{display:none}
.hx-scene{width:94%;aspect-ratio:.86;margin-top:52px}
.hx-c.hx-nb,.hx-c.hx-sub,.hx-c.hx-who{display:none}
.hx-inb{left:0;top:33%;width:66%}
.hx-pho{left:59%;top:30%;width:31%}
.hx-pr{padding:12px 11px 40px;border-radius:14px}
.hx-pr s{font-size:10.4cqw}
.hx-dm{left:-3%;top:1%;width:37%}
.hx-sb{left:32%;top:-3%;width:36%;--r:2deg!important}
.hx-mk{left:66%;top:2%;width:35%}
.hx-fold{left:4%;right:4%}
.hx-shade{inset:auto 10% -2% 10%}
.hx-fold span{font-size:15cqw}
.hx-b{width:13cqw;height:13cqw}
.hx-b1{left:-5%;top:50%}
.hx-b2{left:92%;top:27%}
.hx-b3{left:-3%;top:88%}
.hx-b4{left:89%;top:87%}
.hx-b5{display:none}
.hx-top{grid-template-columns:minmax(0,1fr)}
.hx-pan{padding:32px 20px}
.hx-pan{padding-top:104px}
.hx-top.hx-right{flex-direction:column-reverse;gap:26px;padding:0;text-align:center}
.s3 .hx .hx-side h2{white-space:normal;text-wrap:balance}
.hx-shopline{flex-direction:column;gap:18px}
.hx-shopline .s3-btn{width:100%}
.hx-who2{width:100%;display:flex;flex-direction:column-reverse;align-items:center;gap:26px}
.s3 .hx-face{width:200px}
.hx-side .hx-who2{width:200px;display:block}
.hx-right .hx-note{left:24%;right:auto;transform:rotate(-3deg)}
.hx-side .hx-note{bottom:calc(100% - 10px);width:216px}
.s3 .hx .hx-note p{font-size:1rem}
.hx-note:before{right:34px}
.hx-pr small{white-space:normal}
.hx-row svg{display:none}
.hx-soaps{grid-template-columns:repeat(3,1fr);gap:18px 0}
.hx-sp{width:86px}
.hx-sp b{font-size:15px;padding:7px 10px 8px}
.hx-sh{flex-direction:column;align-items:flex-start}
.hw-series ul{grid-template-columns:1fr 1fr;gap:26px 14px}
.hx-pic2{height:230px}
.hx-big{left:14px;top:14px}
.hx .hx-big span{font-size:1.5rem}
.s3 .hx-p1{top:50%}
}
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
<section class="hw-hero hx"><div class="s3-wrap"><h1>Replace your business subscriptions using Claude</h1><a class="s3-btn hx-go" href="/chat-manager/">Replace ManyChat</a><div class="hx-scene">
 <div class="hx-c hx-pic hx-scr hx-sub" style="--r:9deg"><img src="${pic('hw-screen-subscribe.webp')}" alt="My soap shop with subscribe and save"></div>
 <div class="hx-c hx-pr hx-pink hx-dm" style="--r:-3deg"><small>Instagram DMs</small><s>$199</s><em>a month</em></div>
 <div class="hx-c hx-ph hx-nb" style="--r:-5deg"><img src="${pic('hw-notebook.webp')}" alt="A homework notebook with Mercedes, Small Business on the label and a page graded A plus"></div>
 <div class="hx-c hx-pr hx-yel hx-sb" style="--r:8deg"><small>Subscriptions</small><s>$279</s><em>a year</em></div>
 <div class="hx-c hx-pic hx-scr hx-who" style="--r:-9deg"><img src="${pic('hw-screen-wholesale.webp')}" alt="My wholesale order page"></div>
 <div class="hx-c hx-pr hx-navy hx-mk" style="--r:11deg"><small>Wholesale</small><s>15%</s><em>an order</em></div>
 <div class="hx-c hx-pic hx-scr hx-inb" style="--r:-5deg"><img src="${pic('hw-inbox.webp')}" alt="The Chat Manager inbox"></div>
 <div class="hx-c hx-ph hx-pho" style="--r:5deg"><img src="${pic('hw-phone.webp')}" alt="An automatic DM on a phone"></div>
 <div class="hx-shade"></div><div class="hx-fold"><img src="${pic('hw-folder.webp')}" alt=""><span><u>Copy my </u><u>homework</u></span></div>
 <span class="hx-b hx-b1"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round"><path d="M4 5h16v11H10l-5 4v-4H4z"/></svg></span><span class="hx-b hx-b2"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round"><path d="M12 20S4 15 4 9a4 4 0 0 1 8-1 4 4 0 0 1 8 1c0 6-8 11-8 11z"/></svg></span><span class="hx-b hx-b3"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round"><path d="M21 3L3 10l7 3 3 8zM21 3L10 13"/></svg></span><span class="hx-b hx-b4"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round"><path d="M3 8l9-5 9 5v9l-9 5-9-5zM3 8l9 5 9-5M12 13v9"/></svg></span><span class="hx-b hx-b5"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round"><path d="M4 12a8 8 0 0 1 14-5l2 2M20 4v5h-5M20 12a8 8 0 0 1-14 5l-2-2M4 20v-5h5"/></svg></span><img class="hx-st hx-t1" src="${pic('hw-star-1.webp')}" alt=""><img class="hx-st hx-t2" src="${pic('hw-star-2.webp')}" alt=""><img class="hx-st hx-t3" src="${pic('hw-star-3.webp')}" alt=""><img class="hx-st hx-t4" src="${pic('hw-star-4.webp')}" alt=""><img class="hx-st hx-t5" src="${pic('hw-star-2.webp')}" alt=""><img class="hx-st hx-t6" src="${pic('hw-star-1.webp')}" alt=""></div></div></section>

<section class="hw-story hx" id="my-shop"><div class="s3-wrap"><div class="hx-pan">
 <div class="hx-top hx-side hx-right"><div class="hx-mid"><h2>I run a small, handmade business.</h2><p>I have inventory, materials and shipping to pay for before I spend a dollar on marketing. I’ve had to be scrappy and learn things the hard way.</p><div class="hx-shopline"><a class="s3-btn" href="https://sudsyday.com/">Check it out</a><img loading="lazy" class="hx-logo" src="${pic('hw-sudsy-logo.webp')}" alt="Sudsy Day"></div></div>
 <div class="hx-talk"><div class="hx-who2"><img loading="lazy" class="hx-face" src="${pic('hw-me-round.webp')}" alt="Mercedes smiling in a blue and white striped sweater"><div class="hx-note"><p>Copy my homework. Skip my mistakes, and keep more of YOUR money.</p><strong class="hx-hand">Mercedes</strong></div></div></div></div>
 <div class="hx-row"><svg viewBox="0 0 1200 120" preserveAspectRatio="none" aria-hidden="true"><path d="M1220,22 C1110,0 1020,108 906,108 S640,12 440,12 S140,104 -20,52" fill="none" stroke="#4da3ff" stroke-width="16" vector-effect="non-scaling-stroke"/></svg>
 <ul class="hx-soaps" aria-label="What a handmade business pays for"><li class="hx-sp hx-k1"><span class="hx-ci"><img loading="lazy" src="${pic('hw-bar-amber-glow.webp')}" alt=""></span><b>Inventory</b></li><li class="hx-sp hx-k2"><span class="hx-ci"><img loading="lazy" src="${pic('hw-bar-crimson-cinnamon.webp')}" alt=""></span><b>COGS</b></li><li class="hx-sp hx-k3"><span class="hx-ci"><img loading="lazy" src="${pic('hw-bar-amethyst-bloom.webp')}" alt=""></span><b>Shipping</b></li><li class="hx-sp hx-k4"><span class="hx-ci"><img loading="lazy" src="${pic('hw-bar-sunshine-splash.webp')}" alt=""></span><b>Packaging</b></li><li class="hx-sp hx-k5"><span class="hx-ci"><img loading="lazy" src="${pic('hw-bar-unscented.webp')}" alt=""></span><b>Fees</b></li><li class="hx-sp hx-k6"><span class="hx-ci"><img loading="lazy" src="${pic('hw-bar-indigo-tide.webp')}" alt=""></span><b>Taxes</b></li></ul></div>
 </div></div></section>

<section class="s3-sec tight hx-use" id="homework"><div class="s3-wrap">
<h2 class="s3-h2">Use what I’ve made.</h2><p class="hx-fun">Own your tools and stop paying for subscriptions.</p>
<div class="hx-cm"><div class="hx-say"><h3>Save up to <b>$2,200</b> a year on ManyChat.</h3>
<p>I built Chat Manager so my DM bill stays the same as my audience grows. It turns comments into email signups.</p>
<div class="hx-do"><a class="s3-btn" href="/chat-manager/">See Chat Manager</a><span>$49 once, about $6 a month to run</span></div>
<p class="s3-fine">First-year savings compared with ManyChat’s $199 a month plan (25,000 people a month). On the $39 plan (2,500 people), you’d save about $347.</p></div>
<div class="hx-art"><div class="hx-tag hx-t-old"><small>ManyChat</small><s>$199</s><em>a month</em></div><div class="hx-win"><img src="${pic('hw-inbox.webp')}" alt="The Chat Manager inbox" loading="lazy"></div><img class="hx-tel" src="${pic('hw-phone.webp')}" alt="A phone showing a comment, the automatic DM, and a new email signup" loading="lazy">
<div class="hx-tag hx-t-new"><small>Chat Manager</small><strong>$49</strong><em>once</em></div><img class="hx-foil hx-f1" src="${pic('hw-star-1.webp')}" alt=""><img class="hx-foil hx-f2" src="${pic('hw-star-4.webp')}" alt=""><img class="hx-foil hx-f3" src="${pic('hw-star-2.webp')}" alt=""><span class="hx-bub hx-u1" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round"><path d="M4 5h16v11H10l-5 4v-4H4z"/></svg></span><span class="hx-bub hx-u2" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round"><path d="M12 20S4 15 4 9a4 4 0 0 1 8-1 4 4 0 0 1 8 1c0 6-8 11-8 11z"/></svg></span></div></div></div></section>

<section class="s3-sec tight" id="kits"><div class="s3-wrap"><div class="hw-two">
 <article class="hw-card" id="wholesale" style="scroll-margin-top:110px"><div class="shot"><div class="hw-lap"><div class="scr"><img src="${pic('hw-screen-wholesale.webp')}" alt="My wholesale order form on a laptop, with plus and minus buttons for each soap" loading="lazy"></div><div class="base"></div></div></div>
  <div class="txt"><h3 class="s3-h3">Copy my wholesale setup</h3><p>Shops order and pay on my own website, with no marketplace commission. Claude sets it up on yours.</p>
  <p class="hw-price">$29, coming soon</p><div class="go">${waitlist('wholesale')}</div></div></article>
 <article class="hw-card" id="subscription" style="scroll-margin-top:110px"><div class="shot"><div class="hw-lap"><div class="scr"><img src="${pic('hw-screen-subscribe.webp')}" alt="A soap page from my shop on a laptop, with the subscribe and save box ticked" loading="lazy"></div><div class="base"></div></div></div>
  <div class="txt"><h3 class="s3-h3">Copy my subscription setup</h3><p>Subscribe and save for WooCommerce shops, without the $279 a year plugin.</p>
  <p class="hw-price">$49, coming soon</p><div class="go">${waitlist('subscribe')}</div></div></article>
</div></div></section>

<section class="hw-series hx"><div class="s3-wrap"><div class="hx-sh"><h2>Follow the journey on Instagram</h2><div class="hx-igs"><a class="hx-ig" href="https://www.instagram.com/ambitiondepthq">@ambitiondepthq</a><a class="hx-ig" href="https://www.instagram.com/sudsyday">@sudsyday</a></div></div><ul>
 <li class="hx-se hx-g"><div class="hx-pic2"><div class="hx-big"><strong>500</strong><span class="hx-hand">orders</span></div><img loading="lazy" class="hx-p1" src="${pic('hw-inbox.webp')}" alt=""></div><small class="hx-hand">Series #1</small><h3>Can I get 500 orders of Chat Manager in 30 days?</h3></li>
 <li class="hx-se hx-y"><div class="hx-pic2"><div class="hx-big"><strong>1,000</strong><span class="hx-hand">subscribers</span></div><img loading="lazy" class="hx-p2" src="${pic('hw-soaps.webp')}" alt=""></div><small class="hx-hand">Series #2</small><h3>Can I get 1,000 email subscribers in 30 days on Sudsy Day?</h3></li>
 <li class="hx-se hx-w"><div class="hx-pic2"><div class="hx-big"><strong>45</strong><span class="hx-hand">alternatives</span></div><img loading="lazy" class="hx-p3" src="${pic('hw-sunflower.webp')}" alt=""></div><small class="hx-hand">Series #3</small><h3>45 natural alternatives to Botox</h3></li>
 <li class="hx-se hx-v"><div class="hx-pic2"><div class="hx-big"><strong>30</strong><span class="hx-hand">days</span></div><img loading="lazy" class="hx-p4" src="${pic('hw-me-pink.webp')}" alt=""></div><small class="hx-hand">Series #4</small><h3>Can you tell a difference after 30 days of facial massage?</h3></li>
 </ul></div></section>

<section class="s3-sec hw-calc" id="calculator"><div class="s3-wrap">
 <h2 class="s3-h2">What can you afford to spend to get an order?</h2>
 <div class="panel"><form novalidate>${field('price', 'Order total', 30)}${field('cost', 'Materials and packaging', 9)}${field('ship', 'Shipping you pay', 6)}${field('keep', 'Profit you want to keep', 8)}<p class="s3-fine">Includes a card fee of 2.9% + 30¢.</p></form>
 <div class="out s3-dark" aria-live="polite"><p class="s3-num" id="hw-num">$5.83</p><p class="s3-lede" id="hw-cap">is the most you can spend to get this order.</p><p class="s3-fine" id="hw-note">After materials, shipping and the $1.17 card fee, and with your profit set aside.</p></div></div>
</div></section>

<section class="s3-sec tight" id="resources"><div class="s3-wrap" id="clubs">
 <h2 class="s3-h2">Start with the free stuff.</h2>
 <div class="hw-free">${free('Next Steps quiz', 'Find out what to work on next.', '/next-move/', 'Take the quiz')}${free('Business calculators', 'Work out your prices, sales and views.', '/calculators/', 'Open the calculators')}</div>
</div></section>
`, CSS, SCRIPT);
}
