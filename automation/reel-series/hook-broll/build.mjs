// Short b-roll Reels: one of her clips, one hook on screen from the first frame, the rest in the caption.
//   node build.mjs still <id>    before/after colour + text placement  (<exports>/<id>/.work/still.png)
//   node build.mjs plain <id>    the same clip with no text, for her to edit herself (<id>-no-text.mp4)
//   node build.mjs render <id>   <exports>/<id>/<id>.mp4 + cover.png (silent: she adds the sound when posting)
import { mkdirSync, readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { P, tool, launch } from '../../reel-hf/lib/settings.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const FONTS = path.join(HERE, '../../reel-hf/lib/assets/fonts');
const W = 1080, H = 1920, FPS = 30;
const NAVY = '#0a1930';

const REELS = {
  '2026-12-16-6-expenses': {
    clip: 'broll/IMG_2078.MOV', from: 35.8, secs: 5,
    logo: 'delogo=x=470:y=1015:w=170:h=170', // the HP badge, so the words sit on a clean lid
    // yellow room light pulled back to neutral, then brighter and a little warm (her pick for indoor takes)
    grade: "huesaturation=saturation=-0.55:colors=b+c+m,colorchannelmixer=rr=1.0:gg=1.045:bb=1.12,format=yuv420p,curves=master='0/0 0.12/0.1 0.35/0.46 0.6/0.78 0.8/0.94 1/1',format=yuv420p,vibrance=intensity=0.1",
    main: `<div class=c style="top:765px;font:262px/0.95 InstSerif;letter-spacing:-5px">6 expenses</div>
      <div class=c style="top:1066px;font:106px/1.1 InstSerif;letter-spacing:-1.5px">Claude replaced for me<br>as a small business owner:</div>`,
    aside: `<div class=c style="top:1452px;font:74px/1 Hand;color:#fff">the list is in the caption</div>
      <svg style="position:absolute;left:470px;top:1530px" width=140 height=110 fill=none stroke=#fff stroke-width=7 stroke-linecap=round stroke-linejoin=round>
      <path d="M78 8 C 60 34, 92 52, 66 94"/><path d="M42 70 L 65 96 L 94 76"/></svg>`,
  },
};

const [, , mode, id] = process.argv;
const r = REELS[id];
if (!r || !['still', 'render', 'plain'].includes(mode)) { console.error('node build.mjs still|render|plain ' + Object.keys(REELS).join('|')); process.exit(1); }
const OUT = path.join(P.exports, id), TMP = path.join(OUT, '.work');
mkdirSync(TMP, { recursive: true });
const src = path.join(P.footage, r.clip);
const ff = (a) => execFileSync(tool('ffmpeg'), ['-v', 'error', '-y', ...a], { stdio: ['ignore', 'inherit', 'inherit'] });
// her iPhone clips are HDR: bring them to normal colour first or the Reel plays dark
const SDR = 'zscale=t=linear:npl=203,format=gbrpf32le,zscale=p=bt709,tonemap=hable:desat=0,zscale=t=bt709:m=bt709:r=tv,format=yuv420p';
const BT709 = ['-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv'];
const b64 = (f) => readFileSync(path.join(FONTS, f)).toString('base64');

// HOOK_BROWSER: another browser when Edge won't start headless (2026-12-16)
const b = await launch(process.env.HOOK_BROWSER ? { executablePath: process.env.HOOK_BROWSER } : {}); const page = await b.newPage();
await page.setViewport({ width: W, height: H });
for (const k of ['main', 'aside']) {
  await page.setContent(`<style>@font-face{font-family:InstSerif;src:url(data:font/ttf;base64,${b64('instrument-serif.ttf')})}
    @font-face{font-family:Hand;src:url(data:font/woff2;base64,${b64('covered-by-your-grace.woff2')})}
    html,body{margin:0;background:transparent}.c{position:absolute;left:0;width:${W}px;text-align:center;white-space:nowrap;color:${NAVY}}</style>${mode === 'plain' ? '' : r[k]}`);
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: path.join(TMP, `${k}${mode === 'plain' ? '-blank' : ''}.png`), omitBackground: true });
}
await b.close();
const sfx = mode === 'plain' ? '-blank' : '';
const main = path.join(TMP, `main${sfx}.png`), aside = path.join(TMP, `aside${sfx}.png`);
const look = `scale=${W}:${H},${r.logo},${r.grade},format=yuv420p`;

if (mode === 'still') {
  ff(['-ss', `${r.from + 3.8}`, '-i', src, '-i', main, '-i', aside, '-filter_complex',
    `[0:v]${SDR},split[x][y];[x]scale=${W}:${H}[before];[y]${look}[g];[g][1:v]overlay[h];[h][2:v]overlay,format=yuv420p[after];[before][after]hstack`,
    '-frames:v', '1', '-update', '1', path.join(TMP, 'still.png')]);
} else {
  const N = r.secs * FPS, m = `0.05*in/${N}`; // slow push in, sub-pixel so it doesn't jitter
  const X = `(W*${m}/2)`, Y = `(H*${m}/2)`;
  const push = `perspective=x0='${X}':y0='${Y}':x1='W-${X}':y1='${Y}':x2='${X}':y2='H-${Y}':x3='W-${X}':y3='H-${Y}':interpolation=cubic:sense=source:eval=frame`;
  const mp4 = path.join(OUT, `${id}${mode === 'plain' ? '-no-text' : ''}.mp4`);
  ff(['-ss', `${r.from}`, '-t', `${r.secs}`, '-i', src, '-loop', '1', '-t', `${r.secs}`, '-i', main, '-loop', '1', '-t', `${r.secs}`, '-i', aside,
    '-f', 'lavfi', '-t', `${r.secs}`, '-i', 'anullsrc=r=48000:cl=stereo', '-filter_complex',
    `[0:v]fps=${FPS},${SDR},${look}[g];[2:v]format=rgba,fade=in:st=0.9:d=0.35:alpha=1[a];[g][1:v]overlay=shortest=1[h];[h][a]overlay=shortest=1,${push},format=yuv420p[v]`,
    '-map', '[v]', '-map', '3:a', '-t', `${r.secs}`, '-r', `${FPS}`, '-c:v', 'libx264', '-crf', '17', '-preset', 'medium', ...BT709, '-c:a', 'aac', '-movflags', '+faststart', mp4]);
  if (mode === 'render') ff(['-ss', '3.8', '-i', mp4, '-frames:v', '1', '-update', '1', path.join(OUT, 'cover.png')]);
  console.log(mp4);
}
