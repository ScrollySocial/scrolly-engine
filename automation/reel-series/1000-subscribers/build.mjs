// "1,000 email subscribers in 30 days": Day 1 short Reels, her clips + words on screen, silent (she adds the sound).
//   node build.mjs still <id>    one frame per line of text, side by side (<out>/.work/<id>/still.jpg)
//   node build.mjs render <id>   <exports>/2027-01-01-1000-subscribers/<id>.mp4
import { mkdirSync, readFileSync, rmSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { P, tool, launch } from '../../reel-hf/lib/settings.mjs';
import { googleImport, siteFonts } from '../../../website/scrolly-site/site-fonts.mjs'; // The Ambition Department's fonts

const HERE = path.dirname(fileURLToPath(import.meta.url));
const HOME = process.env.USERPROFILE;
const SOAP = path.join(HOME, 'OneDrive/Sudsy Day/Videos - Making Soap');
const DL = path.join(HOME, 'Downloads');
const W = 1080, H = 1920, FPS = 30;
const FILL = `scale=${W}:${H}:force_original_aspect_ratio=increase,crop=${W}:${H}`;
// line: [class, top px, font px, html, appears at, leaves at]. Text stays in her safe box (x 66-1014, y 270-1245).
const REELS = {
  '06-can-i-get-1000': {
    look: { fill: '#f7f3ec', line: '#0a1930', pop: '#4da3ff' },
    segs: [{ f: path.join(P.footage, 'broll/couch-writing-01.mp4'), from: 4.2, s: 3.4, vf: FILL, plain: true },
      { f: path.join(P.footage, 'broll/couch-lookup-smile-01.mp4'), from: 0.1, s: 2.8, vf: FILL, plain: true }],
    lines: [['t', 775, 96, 'Can I get', 0, 3.4], ['n', 880, 200, '1,000', 0, 3.4], ['t', 1140, 76, 'email subscribers', 0, 3.4],
      ['n', 860, 150, 'in 30 days', 3.4, 9], ['t', 1060, 104, 'with no ads?', 3.4, 9], ['note', 290, 104, "today's<br>day 1", 4.2, 9]],
  },
  '07-by-january-30': {
    look: { fill: '#f7f3ec', line: '#0a1930', pop: '#4da3ff' },
    segs: [{ f: path.join(SOAP, 'Orange (Amber Glow) - stick blending, adding colorant, pouring into slab mold, texturing - IMG_0073.MP4'), from: 453.2, s: 2.9, vf: `scale=1350:2400:force_original_aspect_ratio=increase,crop=${W}:${H}:iw-ow:ih-oh` },
      { f: path.join(SOAP, 'All colors - panning finished bars 1 - IMG_9931.MOV'), from: 3.2, s: 4.2, vf: FILL }], // the green wall is her dining room series, never this one
    lines: [['t', 905, 84, 'I need', 0, 2.9], ['n', 996, 136, '1,000 people', 0, 2.9], ['t', 1168, 72, 'on my email list', 0, 2.9],
      ['t', 905, 88, 'by January 30', 2.9, 9], ['n', 1005, 136, "and I'm at 0", 3.7, 9], ['h', 1168, 78, 'follow to see if I make it', 4.7, 9]],
  },
  '08-secret-product': {
    look: { fill: '#f7f3ec', line: '#0a1930', pop: '#4da3ff' },
    segs: [{ f: path.join(SOAP, 'Red (Crimson Cinnamon), orange and purple - cutting loaves, cutting bars - IMG_0072.MP4'), from: 84.2, s: 4.6, vf: FILL },
      { f: path.join(SOAP, 'Red (Crimson Cinnamon), orange and purple - cutting loaves, cutting bars - IMG_0072.MP4'), from: 92.4, s: 3.2, vf: FILL }],
    lines: [['t', 800, 104, 'I have a', 0, 2.1], ['n', 905, 136, 'secret product', 0, 2.1], ['t', 1070, 84, "and I can't make it", 0.7, 2.1],
      ['t', 790, 92, 'until I get', 2.1, 4.6], ['n', 880, 226, '1,000', 2.1, 4.6], ['t', 1100, 92, 'email subscribers', 2.1, 4.6],
      ['t', 285, 116, 'I have 30 days', 4.6, 9], ['h', 420, 110, 'wish me luck', 5.2, 9]],
  },
  '09-zero-orders': {
    look: { fill: '#f7f3ec', line: '#0a1930', pop: '#4da3ff' },
    segs: [[2.0, 1.3], [7.6, 1.3], [17.8, 1.3], [26.0, 1.4], [29.9, 1.3]].map(([from, s]) => ({ f: path.join(HOME, 'iCloudPhotos/Photos/IMG_0074.MOV'), from, s, hdr: true, vf: FILL })),
    lines: [['t', 290, 88, 'I sent free soap', 0, 2.6], ['t', 388, 88, 'to over 50 people', 0, 2.6], ['n', 500, 150, '0 orders', 1.3, 2.6],
      ['t', 290, 84, "now I'm trying to get", 2.6, 9], ['n', 370, 214, '1,000', 2.6, 9], ['t', 590, 86, 'subscribers for free', 2.6, 9], ['h', 700, 88, 'follow to see what works', 4.6, 9]],
  },
  // her own test of SPLASH, recorded 2026-12-17; the personal signup link is cropped out
  '10-the-tool': {
    words: true, // words bounce in one at a time
    look: { fill: '#0a1930', line: '#f7f3ec', pop: '#4da3ff', popLine: '#0a1930' },
    segs: [[63.9, 3.2, 1.5, 850], [80.4, 3.0, 1.5, 700], [84.6, 1.6, 1, 700], [88.55, 1.1, 1, 800], [102.2, 2.6, 1, 400]].map(([from, s, sp, y]) => ({ f: path.join(DL, 'OUQB7092.MP4'), from, s: +(s / sp).toFixed(2), take: s, sp, vf: `crop=1284:1821:0:${y},scale=860:1220,pad=${W}:${H}:110:700`, plain: true })),
    lines: [['f', 0, 10, '', 0, 99], ['t', 285, 92, "I'm trying to get", 0, 3.4], ['n', 372, 190, '1,000', 0, 3.4], ['t', 568, 80, 'email subscribers', 0, 3.4],
      ['n', 285, 150, 'in 30 days', 3.4, 6.83], ['t', 455, 82, 'and this is the tool', 3.4, 6.83], ['t', 548, 82, "I'm using", 3.4, 6.83],
      ['n', 340, 122, 'comment <b>CHATTY</b>', 6.83, 99], ['h', 490, 110, 'if you want it', 6.83, 99]],
  },
};
const [, , mode, id] = process.argv, r = REELS[id];
if (!r || !['still', 'render'].includes(mode)) { console.error('node build.mjs still|render ' + Object.keys(REELS).join('|')); process.exit(1); }
const OUT = path.join(P.exports, '2027-01-01-1000-subscribers'), TMP = path.join(OUT, '.work', id);
rmSync(TMP, { recursive: true, force: true }); mkdirSync(TMP, { recursive: true });
const total = r.segs.reduce((a, s) => a + s.s, 0);
const ff = (a) => execFileSync(tool('ffmpeg'), ['-v', 'error', '-y', ...a], { stdio: ['ignore', 'inherit', 'inherit'] });
const SDR = 'zscale=t=linear:npl=203,format=gbrpf32le,zscale=p=bt709,tonemap=hable:desat=0,zscale=t=bt709:m=bt709:r=tv,format=yuv420p,';
const WARM = "curves=master='0/0.02 0.3/0.36 0.6/0.68 1/1',vibrance=intensity=0.1"; // brighter, her pick for indoor clips
const lines = !r.words ? r.lines : r.lines.flatMap((l, i, all) => { // one layer per word, 0.13 s apart, in reading order
  if (l[0] === 'f') return [l];
  const words = l[3].split(' '), before = all.slice(0, i).filter((x) => x[0] !== 'f' && x[4] === l[4]).reduce((a, x) => a + x[3].split(' ').length, 0);
  return words.map((_, k) => [l[0], l[1], l[2], words.map((w, j) => (j === k ? w : `<s>${w}</s>`)).join(' '), +(l[4] + (before + k) * 0.13).toFixed(2), l[5]]);
});
const b = await launch(process.env.HOOK_BROWSER ? { executablePath: process.env.HOOK_BROWSER } : {}), page = await b.newPage();
await page.setViewport({ width: W, height: H });
const { fill, line, pop } = r.look;
for (const [i, [c, top, size, html]] of lines.entries()) {
  // each line is drawn twice: thick outline behind, solid colour in front (she couldn't read polka dots, 2027-01-01)
  if (c === 'f') { // phone frame: sky ground with a rounded window for the recording
    await page.setContent(`<style>html,body{margin:0;background:transparent;overflow:hidden}div{position:absolute;box-sizing:border-box;left:98px;top:688px;width:884px;height:1400px;border:14px solid #0a1930;border-radius:72px;box-shadow:0 0 0 2000px #f7f3ec}</style><div></div>`);
    await page.screenshot({ path: path.join(TMP, `${i}.png`), omitBackground: true }); continue;
  }
  if (c === 'note') { // her handwritten note: a taped scrap of paper in the empty top right corner
    await page.setContent(`<style>@font-face{font-family:Hand;src:url(data:font/woff2;base64,${readFileSync(path.join(HERE, '../../reel-hf/lib/assets/fonts/covered-by-your-grace.woff2')).toString('base64')})}
     html,body{margin:0;background:transparent}div{position:absolute;left:716px;top:${top}px;width:284px;height:264px;box-sizing:border-box;padding-top:38px;background:#fffdf7;color:#0a1930;font:${size}px/.95 Hand;text-align:center;transform:rotate(4deg);box-shadow:0 10px 24px #0a193055}
     i{position:absolute;left:92px;top:-22px;width:100px;height:40px;background:#a9cffbcc;transform:rotate(-5deg)}</style><div><i></i>${html}</div>`);
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: path.join(TMP, `${i}.png`), omitBackground: true }); continue;
  }
  const edge = c === 'n' ? r.look.popLine || line : line;
  await page.setContent(`<style>${googleImport}${siteFonts.split('\n')[0]}
   html,body{margin:0;background:transparent}div{position:absolute;left:0;width:${W}px;top:${top}px;text-align:center;white-space:nowrap;letter-spacing:.01em;font:${c === 'h' ? `700 ${Math.round(size * 0.68)}px/1.25 Quicksand` : `${size}px/1.05 'Site Digits','Berkshire Swash'`}}
   .o{color:${edge};-webkit-text-stroke:${{ n: 24, t: 18, h: 14 }[c]}px ${edge};stroke-linejoin:round}
   s{visibility:hidden} /* the other words of an animated line, kept for spacing */
   b{font:700 .9em/1 Quicksand} /* swash capitals are hard to read */
   .i{color:${c === 'n' ? pop : fill}}</style>
   <div class=o><span>${html}</span></div><div class=i><span>${html}</span></div>`, { waitUntil: 'load', timeout: 15000 });
  const missing = await page.evaluate(async () => (await Promise.all([['700 60px Quicksand', 'a'], ["60px 'Berkshire Swash'", 'a'], ["60px 'Site Digits'", '1']].map(([f, t]) => document.fonts.load(f, t)))).some((x) => !x.length));
  if (missing) throw new Error('fonts did not load, check the internet connection');
  await page.evaluate(async (max) => { await document.fonts.ready; // shrink a line that is too wide for the safe box
    const wide = document.querySelector('.i span').getBoundingClientRect().width;
    if (wide > max) for (const d of document.querySelectorAll('div')) d.style.fontSize = `${Math.floor(parseFloat(getComputedStyle(d).fontSize) * max / wide)}px`; }, 920);
  const w = await page.evaluate(() => { const q = document.querySelector('.i span').getBoundingClientRect(); return [Math.round(q.left), Math.round(q.right), Math.round(q.bottom)]; });
  if (w[0] < 66 || w[1] > 1014 || w[2] > 1255) console.log('OUTSIDE SAFE BOX', html, w);
  await page.screenshot({ path: path.join(TMP, `${i}.png`), omitBackground: true });
}
await b.close();
const inputs = r.segs.flatMap((s) => ['-ss', `${s.from}`, '-t', `${s.take || s.s}`, '-i', s.f]);
const n = r.segs.length;
const pngs = lines.flatMap((_, i) => ['-framerate', `${FPS}`, '-i', path.join(TMP, `${i}.png`)]);
let g = r.segs.map((s, i) => `[${i}:v]sidedata=mode=delete:type=DISPLAYMATRIX,setpts=(PTS-STARTPTS)/${s.sp || 1},fps=${FPS},${s.hdr ? SDR : ''}${s.vf},${s.plain ? '' : WARM + ','}setsar=1,format=yuv420p,trim=duration=${s.s},setpts=PTS-STARTPTS[s${i}]`).join(';')
  + `;${r.segs.map((_, i) => `[s${i}]`).join('')}concat=n=${n}:v=1:a=0[v0]`;
lines.forEach(([, , , , at, end], i) => { // pop in: quick fade + slide up; first line is there from frame one
  const hold = `format=rgba,loop=loop=-1:size=1:start=0,setpts=N/${FPS}/TB,trim=duration=${total}`; // decoded once, held
  const a = at === 0 && !r.words ? hold : `${hold},fade=in:st=${at}:d=${r.words ? 0.07 : 0.1}:alpha=1`;
  const y = r.words ? (lines[i][0] === 'f' ? '0' : `if(lt(t,${at + 0.6}),80*exp(-8*(t-${at}))*cos(15*(t-${at})),0)`) : at === 0 ? '0' : `if(lt(t,${at + 0.22}),38*(1-(t-${at})/0.22),0)`;
  g += `;[${n + i}:v]${a}[l${i}];[v${i}][l${i}]overlay=y='${y}':eval=frame:enable='between(t,${at},${end - 0.001})'[v${i + 1}]`;
});
g += `;[v${lines.length}]format=yuv420p[v]`;
const mp4 = path.join(mode === 'render' ? OUT : TMP, `${id}.mp4`);
ff([...inputs, ...pngs, '-f', 'lavfi', '-t', `${total}`, '-i', 'anullsrc=r=48000:cl=stereo', '-filter_complex', g, '-map', '[v]', '-map', `${n + lines.length}:a`,
  '-t', `${total}`, '-r', `${FPS}`, '-c:v', 'libx264', '-crf', mode === 'render' ? '18' : '28', '-preset', mode === 'render' ? 'medium' : 'ultrafast',
  '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv', '-c:a', 'aac', '-movflags', '+faststart', mp4]);
if (mode === 'still') ff(['-i', mp4, '-vf', `fps=6/${total},scale=300:-2,tile=6x1`, '-frames:v', '1', '-update', '1', path.join(TMP, 'still.jpg')]);
console.log(mp4, total.toFixed(1) + 's');
