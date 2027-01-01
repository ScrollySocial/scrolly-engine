// Covers for the "1,000 email subscribers" Reels: a moment from the Reel's own footage with the Reel's own lettering.
// She rejected flat-colour graphic covers ("static canva stuff", 2027-01-01): covers must look like the Reels.
//   node cover.mjs [id]   -> <exports>/2027-01-01-1000-subscribers/<id>-cover.png   (words stay inside the 3:4 grid band, y 240-1680)
import { readFileSync, mkdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { P, tool, launch } from '../../reel-hf/lib/settings.mjs';
import { googleImport, siteFonts } from '../../../website/scrolly-site/site-fonts.mjs';

const HERE = import.meta.dirname, HOME = process.env.USERPROFILE, SOAP = path.join(HOME, 'OneDrive/Sudsy Day/Videos - Making Soap');
const OUT = path.join(P.exports, '2027-01-01-1000-subscribers'), TMP = path.join(OUT, '.work');
mkdirSync(TMP, { recursive: true });
const b64 = (f) => readFileSync(f).toString('base64');
const FILL = 'scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920';
const WARM = ",curves=master='0/0.02 0.3/0.36 0.6/0.68 1/1',vibrance=intensity=0.1"; // same as build.mjs
const SDR = 'zscale=t=linear:npl=203,format=gbrpf32le,zscale=p=bt709,tonemap=hable:desat=0,zscale=t=bt709:m=bt709:r=tv,format=yuv420p,';
// lines as in build.mjs: [class t|n|h, top px, font px, text]; n = the blue line
const COVERS = {
  '06-can-i-get-1000': { f: path.join(P.footage, 'broll/couch-lookup-smile-01.mp4'), at: 1.6, vf: FILL, note: ["today's<br>day 1", 290],
    lines: [['t', 745, 116, 'Can I get'], ['n', 865, 260, '1,000'], ['t', 1160, 104, 'email subscribers'], ['t', 1275, 116, 'in 30 days?']] },
  '07-by-january-30': { f: path.join(SOAP, 'Orange (Amber Glow) - stick blending, adding colorant, pouring into slab mold, texturing - IMG_0073.MP4'), at: 455.3, vf: `scale=1350:2400:force_original_aspect_ratio=increase,crop=1080:1920:iw-ow:ih-oh${WARM}`,
    lines: [['t', 1010, 112, 'I need'], ['n', 1125, 250, '1,000'], ['t', 1410, 96, 'email subscribers'], ['t', 1520, 104, 'by January 30']] },
  '08-secret-product': { f: path.join(SOAP, 'Red (Crimson Cinnamon), orange and purple - cutting loaves, cutting bars - IMG_0072.MP4'), at: 88.5, vf: FILL + WARM,
    lines: [['t', 1000, 130, 'I have a'], ['n', 1145, 148, 'secret product'], ['t', 1345, 100, "and I can't"], ['t', 1458, 100, 'make it yet']] },
  '09-zero-orders': { f: path.join(HOME, 'iCloudPhotos/Photos/IMG_0074.MOV'), at: 26.2, vf: SDR + FILL + WARM,
    lines: [['t', 290, 116, 'I sent free soap'], ['t', 415, 116, 'to over 50 people'], ['n', 560, 220, '0 orders']] },
  // her finished bars, with the real DMs cut out of her recording (no links) popped on top
  '10-the-tool': { f: path.join(SOAP, 'All colors - panning finished bars 1 - IMG_9931.MOV'), at: 5.6, vf: FILL + WARM, dms: true,
    lines: [['t', 860, 116, 'This is the tool'], ['t', 985, 116, "I'm using to get"], ['n', 1115, 260, '1,000'], ['t', 1412, 104, 'email subscribers']] },
};
const shot = path.join(TMP, '10-phone.png'); // one frame of Downloads/OUQB7092.MP4 at 82.2 s, 1284 x 2778
const bubble = ([x, y, w, h], left, top, k, r) => `<div style="position:absolute;left:${left}px;top:${top}px;width:${w * k}px;height:${h * k}px;border-radius:${r}px;overflow:hidden;box-shadow:0 12px 30px #0a193066"><img src="data:image/png;base64,${b64(shot)}" style="left:${-x * k}px;top:${-y * k}px;width:${1284 * k}px;height:auto"></div>`;
const ids = process.argv[2] ? [process.argv[2]] : Object.keys(COVERS);
const b = await launch({}), page = await b.newPage();
await page.setViewport({ width: 1080, height: 1920 });
for (const id of ids) {
  const c = COVERS[id], bg = path.join(TMP, `${id}-bg.png`);
  if (c.dms) execFileSync(tool('ffmpeg'), ['-v', 'error', '-y', '-ss', '82.2', '-i', path.join(HOME, 'Downloads/OUQB7092.MP4'), '-frames:v', '1', '-update', '1', shot]);
  execFileSync(tool('ffmpeg'), ['-v', 'error', '-y', '-ss', `${c.at}`, '-i', c.f, '-vf', `${c.vf},setsar=1`, '-frames:v', '1', '-update', '1', bg]);
  await page.setContent(`<style>${googleImport}${siteFonts.split('\n')[0]}
@font-face{font-family:Hand;src:url(data:font/woff2;base64,${b64(path.join(HERE, '../../reel-hf/lib/assets/fonts/covered-by-your-grace.woff2'))})}
html,body{margin:0;overflow:hidden}img{position:absolute;left:0;top:0;width:1080px;height:1920px}
.w{position:absolute;left:0;width:1080px;text-align:center;white-space:nowrap;letter-spacing:.01em;font-family:'Site Digits','Berkshire Swash';line-height:1.05;color:#f7f3ec;-webkit-text-stroke:22px #0a1930;paint-order:stroke fill;stroke-linejoin:round}
.n{color:#4da3ff;-webkit-text-stroke-width:30px}
.note{position:absolute;left:716px;width:284px;height:264px;box-sizing:border-box;padding-top:38px;background:#fffdf7;color:#0a1930;font:104px/.95 Hand;text-align:center;transform:rotate(4deg);box-shadow:0 10px 24px #0a193055}
.note i{position:absolute;left:92px;top:-22px;width:100px;height:40px;background:#a9cffbcc;transform:rotate(-5deg)}</style>
<img src="data:image/png;base64,${b64(bg)}">${c.dms ? bubble([169, 592, 865, 177], 70, 350, 0.98, 58) + bubble([1112, 808, 147, 117], 810, 560, 1.25, 72) : ''}${c.lines.map(([k, y, s, t]) => `<div class="w ${k}" style="top:${y}px;font-size:${s}px"><span>${t}</span></div>`).join('')}
${c.note ? `<div class=note style="top:${c.note[1]}px"><i></i>${c.note[0]}</div>` : ''}`, { waitUntil: 'load', timeout: 15000 });
  const ok = await page.evaluate(async () => { const f = await Promise.all([["60px 'Berkshire Swash'", 'a'], ["60px 'Site Digits'", '1'], ['60px Hand', 'a']].map(([x, t]) => document.fonts.load(x, t)));
    return f.every((x) => x.length) && document.images[0].naturalWidth === 1080; });
  if (!ok) throw new Error(`${id}: a font or picture did not load`);
  const wide = await page.evaluate(() => [...document.querySelectorAll('.w span')].map((s) => [s.textContent, s.getBoundingClientRect()]).filter(([, r]) => r.left < 66 || r.right > 1014).map(([t]) => t));
  if (wide.length) console.log('TOO WIDE', id, wide);
  await page.screenshot({ path: path.join(OUT, `${id}-cover.png`) });
}
await b.close(); console.log('done', ids.length);
