// Covers for the "1,000 email subscribers" Reels: flat Ambition colour, one cut-out or graphic, series fonts, taped handwritten note.
//   node cover.mjs [id]   -> <exports>/2027-01-01-1000-subscribers/<id>-cover.png   (words stay inside the 3:4 grid band, y 240-1680)
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { P, launch } from '../../reel-hf/lib/settings.mjs';
import { googleImport, siteFonts } from '../../../website/scrolly-site/site-fonts.mjs';

const HERE = import.meta.dirname, b64 = (f) => readFileSync(f).toString('base64');
const OUT = path.join(P.exports, '2027-01-01-1000-subscribers'), PH = path.join(P.exports, '../../photos');
const SKY = '#4da3ff', NAVY = '#0a1930', CREAM = '#f7f3ec', MIST = '#cfe3f7';
const img = (f, css) => `<img src="data:image/png;base64,${b64(f)}" style="${css}">`;
const cutEdge = [[7, 0], [-7, 0], [0, 7], [0, -7]].map(([x, y]) => `drop-shadow(${x}px ${y}px 0 ${CREAM})`).join(' '); // paper cut-out edge
// lines: [text, top px, font px, 'n' = big outlined]. note: [html, left, top]
const COVERS = {
  '06-can-i-get-1000': { bg: SKY, ink: NAVY, pop: CREAM, note: ["today's<br>day 1", 765, 950],
    art: () => img(path.join(PH, 'cutouts/couch-lookup-smile-01-clean.png'), `left:-8px;top:940px;width:1000px;filter:${cutEdge}`),
    lines: [['Can I get', 285, 120], ['1,000', 395, 270, 'n'], ['email subscribers', 690, 104], ['in 30 days?', 795, 104]] },
  '07-by-january-30': { bg: CREAM, ink: NAVY, pop: SKY, note: ["I'm<br>at 0", 745, 1425],
    art: () => img(path.join(PH, 'products/sudsy-all-bars-lineup-5.png'), 'left:30px;top:640px;width:1020px;mix-blend-mode:multiply'),
    lines: [['I need', 280, 116], ['1,000', 395, 270, 'n'], ['people on my email list', 722, 84], ['by January 30', 822, 104]] },
  '08-secret-product': { bg: NAVY, ink: CREAM, pop: SKY, note: ['wish<br>me luck', 735, 1380],
    art: () => `<div class="t" style="top:640px;font-size:960px;color:${SKY}">?</div>`,
    lines: [['I have a', 290, 116], ['secret product', 405, 134], ["and I can't make it yet", 560, 84]] },
  '09-zero-orders': { bg: MIST, ink: NAVY, pop: SKY,
    art: () => img(path.join(PH, 'products/sudsy-all-bars-circle-black.png'), 'left:150px;top:590px;width:780px'),
    lines: [['I sent free soap', 290, 112], ['to over 50 people', 410, 104], ['0', 815, 310, 'n'], ['orders', 1400, 190]] },
  '10-the-tool': { bg: SKY, ink: NAVY, pop: CREAM, note: ['comment<br>CHATTY', 735, 1390, 74],
    // her DM recording, from the chat header down: no links or other people on it
    art: () => `<div style="position:absolute;left:130px;top:850px;width:820px;height:1300px;box-sizing:border-box;border:16px solid ${NAVY};border-radius:80px;overflow:hidden;background:#fff">${img(path.join(OUT, '.work/10-phone.png'), 'left:0;top:-82px;width:788px')}</div>`,
    lines: [["The tool I'm using", 290, 106], ['to get', 398, 90], ['1,000', 492, 200, 'n'], ['subscribers', 722, 90]] },
};
const ids = process.argv[2] ? [process.argv[2]] : Object.keys(COVERS);
const b = await launch({}), page = await b.newPage();
await page.setViewport({ width: 1080, height: 1920 });
for (const id of ids) {
  const c = COVERS[id];
  await page.setContent(`<style>${googleImport}${siteFonts.split('\n')[0]}
@font-face{font-family:Hand;src:url(data:font/woff2;base64,${b64(path.join(HERE, '../../reel-hf/lib/assets/fonts/covered-by-your-grace.woff2'))})}
html,body{margin:0;background:${c.bg};overflow:hidden}
.t{position:absolute;left:0;width:1080px;text-align:center;white-space:nowrap;color:${c.ink};font-family:'Site Digits','Berkshire Swash';line-height:1.05}
.n{color:${c.pop};-webkit-text-stroke:26px ${NAVY};paint-order:stroke fill;stroke-linejoin:round}
img{position:absolute}
.note{position:absolute;width:262px;height:240px;box-sizing:border-box;padding-top:34px;background:#fffdf7;color:${NAVY};font:94px/.95 Hand;text-align:center;transform:rotate(4deg);box-shadow:0 10px 24px #0a193055}
.note i{position:absolute;left:82px;top:-20px;width:98px;height:38px;background:#a9cffbcc;transform:rotate(-5deg)}</style>
${c.art()}${c.lines.map(([t, y, s, k]) => `<div class="t w ${k || ''}" style="top:${y}px;font-size:${s}px"><span>${t}</span></div>`).join('')}
${c.note ? `<div class=note style="left:${c.note[1]}px;top:${c.note[2]}px;${c.note[3] ? `font-size:${c.note[3]}px;padding-top:48px` : ''}"><i></i>${c.note[0]}</div>` : ''}`, { waitUntil: 'load', timeout: 15000 });
  const ok = await page.evaluate(async () => { const f = await Promise.all([["60px 'Berkshire Swash'", 'a'], ["60px 'Site Digits'", '1'], ['60px Hand', 'a']].map(([x, t]) => document.fonts.load(x, t)));
    return f.every((x) => x.length) && [...document.images].every((i) => i.naturalWidth); });
  if (!ok) throw new Error(`${id}: a font or picture did not load`);
  const wide = await page.evaluate(() => [...document.querySelectorAll('.w span')].map((s) => [s.textContent, s.getBoundingClientRect()]).filter(([, r]) => r.left < 66 || r.right > 1014).map(([t]) => t));
  if (wide.length) console.log('TOO WIDE', id, wide);
  await page.screenshot({ path: path.join(OUT, `${id}-cover.png`) });
}
await b.close(); console.log('done', ids.length);
