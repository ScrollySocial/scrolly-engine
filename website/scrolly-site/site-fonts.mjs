// The new site fonts (Mercedes 2026-12-29): Berkshire Swash headings, Quicksand text. Both are free Google fonts, fine for websites.
// Her Instagram headline font, Magic Seventies, needs a paid licence; she'll buy it once there are sales. Don't put it on the site before that.
// PREVIEW ONLY until she approves. When it goes live, move these rules into chrome/v3.css + chrome/chrome.css.
export const googleImport = "@import url('https://fonts.googleapis.com/css2?family=Berkshire+Swash&family=Quicksand:wght@500;600;700&display=swap');";
// Berkshire's 1 looks like a small capital I ("$IK"), so digits and $ in headings come from Yeseva One (also a free Google font).
export const siteFonts = `@font-face{font-family:'Site Digits';font-display:swap;unicode-range:U+24,U+30-39;src:url(https://fonts.gstatic.com/s/yesevaone/v24/OpNJno4ck8vc-xYpwWWxli1VWw.woff2) format('woff2')}
:root,body{--s3-serif:'Site Digits','Berkshire Swash',Georgia,serif;--s3-sans:'Quicksand',Arial,sans-serif;--s3-fs-h2:clamp(2rem,3.3vw,3.2rem);--s3-fs-h3:clamp(1.5rem,1.9vw,1.85rem)}
.scxg{--serif:'Site Digits','Berkshire Swash',Georgia,serif;--sans:'Quicksand',Arial,sans-serif;font-weight:600}
.s3{font-weight:500}.s3 .s3-lede{font-weight:600}
/* joined letters (it, up, rt) read as typos; the font shorthands in v3.css turn them back on, hence !important */
html body *:not(#x){font-variant-ligatures:none!important}
html body :is(h1,h2,h3):not(#x){letter-spacing:0!important}
/* no fake slant (the font has no italic) and no highlighter strokes on headings (Mercedes 2026-12-29) */
html body .s3 :is(h1,h2,h3) em{font-style:normal!important}html body .s3 :is(h1,h2,h3) .or{background:none!important;padding:0;margin:0}
/* small text, questions and typed numbers stay in Quicksand: the headline font is hard to read under about 24px */
html body .s3 :is(p,summary),html body .s3 :is(.cdir-in,.cl-in) :is(input,span){font-family:var(--s3-sans)!important}.s3 .s3-faq summary{font-weight:700;font-size:1.25rem}
html body .s3 p.s3-num{font-family:var(--s3-serif)!important}
.s3 .s3-h2{line-height:1.15!important}.s3 .s3-h3{line-height:1.2!important}
.s3-btn,.scxg-join,.s3-link{font-weight:700!important}
@media(min-width:901px){html body .s3 .cm-hero h1{font-size:clamp(2.8rem,min(4.3vw,8vh),4.8rem)!important}html body .s3 #clients{padding-top:44px!important;padding-bottom:44px!important}html body .s3 #clients .cm-clients{margin-top:20px}html body .s3 #clients .cm-clients>div{padding-top:12px;padding-bottom:12px}html body .s3 #clients .cm-clients b{font-size:1.4rem;line-height:1.15}}/* Chat Manager: keeps this section on one 720px screen */
.s3 .s3-num{font-size:clamp(3.2rem,5vw,4.6rem)!important;line-height:1!important}`;
