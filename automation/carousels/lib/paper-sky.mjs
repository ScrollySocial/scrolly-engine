// Torn-paper sky shared by the pinned-2026-12 covers (panorama) and their inside slides (scrapbook.mjs), so the cover
// and every swipe sit in ONE continuous sky (Mercedes 2026-12-08; top clouds off: "too distracting", bottom only). Art = Mercedes's own ChatGPT paper clouds and foil
// stars, cropped into OneDrive "Scrolly Media/stock/paper". Coordinates are GLOBAL (panorama x): a strip that starts
// at panorama x0 passes x0 so its clouds line up with the cover's.
import path from 'node:path';
import { fileUrl, cfg } from './common.mjs';

const DIR = path.join(path.dirname(cfg('media').photosDir), 'stock/paper');
export const paper = (f) => fileUrl(path.join(DIR, f));

const STEP = 2100; // one cloud tile; alternate tiles are mirrored, ends fade out under the next tile so no straight edge shows
const FADE = '-webkit-mask-image:linear-gradient(90deg,transparent,#000 14%,#000 86%,transparent);mask-image:linear-gradient(90deg,transparent,#000 14%,#000 86%,transparent)';
export function paperSky(x0, width, { top = false, bottom = true } = {}) {
  let h = '';
  for (let k = Math.floor((x0 - 300) / STEP); k * STEP - 300 < x0 + width; k++) {
    const x = k * STEP - 500 - x0, flip = k % 2 ? 'scale(-1,1)' : 'none';
    if (top) h += `<img class="ab" src="${paper('cloud-top-thin.png')}" style="left:${x}px;top:-46px;width:${STEP + 700}px;transform:${flip};${FADE};z-index:-1;pointer-events:none">`;
    if (bottom) h += `<img class="ab" src="${paper('cloud-bottom.png')}" style="left:${x + 700}px;bottom:-30px;width:${STEP + 700}px;transform:${flip};${FADE};z-index:-1;pointer-events:none">`;
  }
  return h;
}

// One foil star (1..16), real gold/silver foil from her art.
export const foil = (n, x, y, w, rot = 0, z = 3) =>
  `<img class="ab" src="${paper(`foil-star-${n}.png`)}" style="left:${x}px;top:${y}px;width:${w}px;rotate:${rot}deg;z-index:${z};filter:drop-shadow(0 6px 8px rgba(10,25,48,.25))">`;
