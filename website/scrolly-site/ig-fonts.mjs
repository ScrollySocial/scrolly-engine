// Mercedes's Instagram fonts for the site (her pick 2026-12-29): Magic Seventies headings, Quicksand text. PREVIEW ONLY.
// Magic Seventies here is the personal-use demo: never upload, publish or commit the font file until she buys a licence that covers websites.
// When it goes live, move these rules into chrome/v3.css + chrome/chrome.css and swap the data: URL for the licensed webfont.
import fs from 'fs';
export const fontFace = () => `@font-face{font-family:'Magic Seventies';font-display:swap;src:url(data:font/ttf;base64,${fs.readFileSync(new URL('../../automation/carousels/fonts/Magic Seventies.ttf', import.meta.url)).toString('base64')})}`;
export const googleImport = "@import url('https://fonts.googleapis.com/css2?family=Quicksand:wght@500;600;700&display=swap');";
export const siteFonts = `:root,body{--s3-serif:'Magic Seventies',Georgia,serif;--s3-sans:'Quicksand',Arial,sans-serif;--s3-fs-h2:clamp(2.3rem,4vw,3.9rem);--s3-fs-h3:clamp(1.75rem,2.3vw,2.3rem)}
.scxg{--serif:'Magic Seventies',Georgia,serif;--sans:'Quicksand',Arial,sans-serif;font-weight:600}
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
@media(min-width:901px){html body .s3 #clients{padding-top:44px!important;padding-bottom:44px!important}html body .s3 #clients .cm-clients{margin-top:20px}html body .s3 #clients .cm-clients>div{padding-top:12px;padding-bottom:12px}html body .s3 #clients .cm-clients b{font-size:1.4rem;line-height:1.15}}/* Chat Manager: keeps this section on one 720px screen */
.s3 .s3-num{font-size:clamp(3.2rem,5vw,4.6rem)!important;line-height:1!important}`;
