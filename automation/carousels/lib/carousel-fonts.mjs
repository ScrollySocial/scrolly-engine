// Carousel type set (Mercedes picked 2026-12-18; see config/brand.json "carouselFonts" and vault
// brand/writing-and-content-rules.md → Carousels). Carousels only: the website and Reel covers keep their own fonts.
//   headline  Magic Seventies (her download, HansCo Studio) with swash letters, big and centered on covers like the font's poster
//   cursive   Chocolate (her download), the accent line
//   text      Quicksand 600 (Google), paragraphs, lists, labels
//   notes     Covered By Your Grace (Google) in CAPITALS, handwritten side notes; spell numbers out ("January first"), its 1 reads as I
// Magic Seventies and Chocolate are personal-use demos until the licences are bought: never post with them before that.
//
// Use in an art script:  import { fontCss, sw } from '../../lib/carousel-fonts.mjs';
//   `<head>${fontCss()}</head>`  and  sw('{M.curl}any{C.curl}ha{t.end}') for swash letters.
import path from 'node:path';
import { existsSync } from 'node:fs';
import { cfg, fileUrl, HERE } from './common.mjs';

export const CF = cfg('brand').carouselFonts;

// Magic Seventies alternates live in private-use code points (no OpenType swash feature), read with fontTools.
// .curl/.tail = swash capital, .end = curled last letter, .loop = big loop under the letter (one per cover at most).
export const SWASH = {
  'W.curl': 0xf063, 'M.curl': 0xf03b, 'C.curl': 0xf012, 'A.tail': 0xf00e, 'R.tail': 0xf054, 'S.curl': 0xf056, 'T.curl': 0xf057,
  'H.curl': 0xf027, 'N.curl': 0xf043, 'E.curl': 0xf01a, 'L.tail': 0xf037, 'D.curl': 0xf017, 'B.curl': 0xf011, 'F.curl': 0xf021,
  'P.curl': 0xf04c, 'K.curl': 0xf032, 'V.curl': 0xf05f, 'G.curl': 0xf024, 'Y.curl': 0xf06a,
  't.loop': 0xf0ad, 'n.loop': 0xf0a3, 'l.loop': 0xf09b, 'a.loop': 0xf074, 'u.loop': 0xf0b1, 'm.loop': 0xf09f, 'h.loop': 0xf08c,
  'i.loop': 0xf090, 'k.loop': 0xf092, 'r.loop': 0xf0a9, 'f.loop': 0xf081, 'y.loop': 0xf0f1,
  'e.end': 0xf07f, 'y.end': 0xf0be, 't.end': 0xf0b0, 's.end': 0xf0ab, 'h.end': 0xf08d, 'd.end': 0xf07d, 'n.end': 0xf0a4,
  'k.end': 0xf093, 'm.end': 0xf0a0, 'a.end': 0xf075, 'u.end': 0xf0b2, 'r.end': 0xf0a8, 'l.end': 0xf09a, 'o.end': 0xf0a5,
  'w.end': 0xf0b8, 'x.end': 0xf0bb, 'c.end': 0xf07a,
};
/** '{M.curl}any{C.curl}ha{t.end}' → the swash glyphs */
export const sw = (t) => t.replace(/\{([A-Za-z]\.\w+)\}/g, (m, k) => (SWASH[k] ? String.fromCodePoint(SWASH[k]) : m));

/** <link> for the Google fonts + @font-face for her local font files, and a .cf-* class per role */
export function fontCss() {
  const g = Object.values(CF.roles).filter((r) => r.google).map((r) => 'family=' + r.google.replace(/ /g, '+')).join('&');
  const local = Object.values(CF.roles).filter((r) => r.file).map((r) => {
    const f = path.join(HERE, r.file);
    if (!existsSync(f)) throw new Error(`carousel font missing: ${r.file} (her licensed font files stay out of git; copy them into fonts/)`);
    return `@font-face{font-family:'${r.family}';src:url('${fileUrl(f)}')}`;
  }).join('');
  const cls = Object.entries(CF.roles).map(([k, r]) => `.cf-${k}{font-family:'${r.family}';font-weight:${r.weight};${r.css || ''}}`).join('');
  return `<link rel="stylesheet" href="https://fonts.googleapis.com/css2?${g}&display=block"><style>${local}${cls}</style>`;
}
