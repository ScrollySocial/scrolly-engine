// The new site fonts (Mercedes 2026-12-29): Berkshire Swash headings, Quicksand text. Both are free Google fonts, fine for websites.
// Her Instagram headline font, Magic Seventies, needs a paid licence; she'll buy it once there are sales. Don't put it on the site before that.
// LIVE from 2026-12-29: chrome/install-chrome.mjs adds liveCss to the end of the global stylesheet. The @import itself is the first line of chrome/v3.css.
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

// Cart + checkout. The blocks fall back to the computer's own font at 13px; the $1K checkout (WPCode "$1K checkout layout", style id scrolly-k1co) hard-codes the old fonts.
// When it goes live: move this into chrome.css, or change the two font names in that snippet.
// The email popup (style in the WPCode popup snippet, #tad-signup-popup) and the slide-out cart (chrome.css .scxg-cd) also name the old fonts.
export const popupFonts = `
html body #tad-signup-popup,html body #tad-signup-popup :is(p,label,input,button,a,span),html body .scxg-cd,html body .scxg-cd :is(p,a,b,span,button,div){font-family:'Quicksand',Arial,sans-serif!important}
html body #tad-signup-popup h2,html body .scxg-cd .hd span,html body .scxg-shirt-sec::before{font-family:'Site Digits','Berkshire Swash',Georgia,serif!important}
`;
export const checkoutFonts = `
html body .scxg b{font-family:'Quicksand',Arial,sans-serif}
html body:not(.scrolly-k1co) :is(.wc-block-components-express-payment__title,.wc-block-components-express-payment__title *,.wc-block-components-product-name,.wc-blocks-components-select__label){font-size:15px!important}
html body :is(.wp-block-woocommerce-cart,.wp-block-woocommerce-checkout,.wc-block-cart,.wc-block-checkout,.k1co),html body :is(.wp-block-woocommerce-cart,.wp-block-woocommerce-checkout,.k1co) :is(p,span,div,a,label,input,select,textarea,button,li,summary,legend,strong,b,del,ins,td,th):not(.wc-block-components-express-payment *,svg *){font-family:'Quicksand',Arial,sans-serif!important}
html body:not(.scrolly-k1co) :is(.wp-block-woocommerce-cart,.wp-block-woocommerce-checkout) :is(p,span,div,a,label,li,legend,del,ins,td,th,button):not(h1 *,h2 *,.wc-block-components-express-payment *,.wc-block-components-text-input label,.wc-blocks-components-select__label){font-size:max(15px,1em)!important}
html body :is(.wp-block-woocommerce-cart,.wp-block-woocommerce-checkout) h2:not(.screen-reader-text){font-family:'Quicksand',Arial,sans-serif!important;font-weight:700!important}
html body:not(.scrolly-k1co) :is(.wc-block-components-checkout-order-summary__title,.wc-block-components-checkout-order-summary__title *,.wc-block-components-totals-footer-item,.wc-block-components-totals-footer-item *,.wc-block-components-product-name){font-weight:700!important}
html body:not(.scrolly-k1co) :is(.wc-block-components-checkout-order-summary__title-text,.wc-block-components-totals-footer-item,.wc-block-components-totals-footer-item *){font-size:18px!important}
html body .wc-block-cart__totals-title{font-size:15px!important}
html body:not(#x) .wp-block-woocommerce-cart a.wc-block-cart__submit-button{background:#4da3ff!important;color:#0a1930!important}
@media(max-width:700px){html body .wp-block-woocommerce-cart .wc-block-cart-items .wc-block-cart-items__row{grid-template-columns:64px minmax(0,1fr) max-content!important}html body .wp-block-woocommerce-cart .wc-block-cart-items__row .wc-block-cart-item__total{padding-right:0!important}html body .wp-block-woocommerce-cart .wc-block-cart-items__row .wc-block-cart-item__image img{width:64px}}
html body.scrolly-k1co .k1co :is(h1,h2,.k1co-tracker-head,.k1co-tracker-head *,.wc-block-components-checkout-step__title){font-family:'Site Digits','Berkshire Swash',Georgia,serif!important;font-weight:400!important}
html body.scrolly-k1co .k1co .wc-block-components-checkout-step__title{font-size:26px!important}
html body.scrolly-k1co .k1co .wc-block-components-select-input-scrolly-shirt-size::before{font-family:'Site Digits','Berkshire Swash',Georgia,serif}
html body.scrolly-k1co .k1co .wc-block-components-totals-footer-item *{font-family:'Quicksand',Arial,sans-serif!important;font-weight:700}
`;
// The two quizzes are iframes: when it goes live this goes at the end of automation/wordpress/scrolly-offer-finder/theme.css (and its first-line @import).
export const quizFonts = `
:root{--s3-serif:'Site Digits','Berkshire Swash',Georgia,serif;--s3-sans:'Quicksand',Arial,sans-serif}
body{font-weight:500}body *{font-variant-ligatures:none!important}
h1,h2,h3,legend{letter-spacing:0!important}h1 em,h2 em{font-style:normal}
.intro,input,select,textarea{font-family:var(--s3-sans)!important}
body .locator legend{font:700 1.3rem/1.3 var(--s3-sans)!important}
`;

export const liveCss = siteFonts + popupFonts + checkoutFonts;
