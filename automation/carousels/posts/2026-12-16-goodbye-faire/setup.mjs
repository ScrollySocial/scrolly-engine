// Cuts Mercedes's recording and her own clips into frames in work/ (not in git) for art.mjs.
// Usage (from automation/carousels): node posts/2026-12-16-goodbye-faire/setup.mjs [--me]   (--me = only her clips)
import path from 'node:path';
import os from 'node:os';
import { mkdirSync, readdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { HERE as ROOT, cfg } from '../../lib/common.mjs';
const W = path.join(path.dirname(fileURLToPath(import.meta.url)), 'work');
const bin = path.join(ROOT, '.venv/Lib/site-packages/imageio_ffmpeg/binaries'), FF = path.join(bin, readdirSync(bin).find((f) => /^ffmpeg.*exe$/.test(f)));
const REC = path.join(path.dirname(cfg('media').photosDir), 'videos/wholesale-portal-recording-MPNT9117.mp4');
const HER = path.join(os.homedir(), 'Downloads/IMG_2508.MOV'); // her 2026-12-14 striped-sweater take
const cut = (dir, src, vf, pre = []) => { mkdirSync(path.join(W, dir), { recursive: true }); execFileSync(FF, ['-v', 'error', '-y', ...pre, '-i', src, '-vf', vf, '-q:v', '3', path.join(W, dir, '%04d.jpg')]); };
if (!process.argv.includes('--me')) cut('rec', REC, 'fps=30,scale=1284:2778');

// Her clips: HDR to normal colour, a little brighter, then cropped. Faces 1, 5 and 6 are her picks (cover, slide 2, slide 3).
const COLOR = "fps=30,zscale=t=linear:npl=203,format=gbrpf32le,zscale=p=bt709,tonemap=hable:desat=0,zscale=t=bt709:m=bt709:r=full,curves=master='0/0.03 0.3/0.38 0.6/0.7 1/1'";
const me = (dir, at, len, w, cw, ch, x, y, slow = 1) => cut(dir, HER, `setpts=${slow}*PTS,${COLOR},scale=${w}:-2,crop=${cw}:${ch}:${x}:${y}`, ['-ss', String(at), '-t', String(len)]);
me('me1', 235.5, 2, 1270, 1080, 1440, 188, 664);
me('me2', 129.2, 0.9, 1270, 1080, 1440, 188, 619, 2); // half speed, stops before she blinks
me('me3', 84.6, 3.2, 1270, 1080, 1440, 190, 739);
me('me10', 24.5, 1, 1200, 1080, 1440, 120, 610, 2);
me('me11', 86.4, 1.7, 1500, 1080, 1440, 400, 1030);
// the little reaction circles
me('b1', 235.5, 2, 760, 400, 400, 250, 440);
me('b2', 129.2, 0.9, 720, 400, 400, 218, 480, 2);
me('b3', 86.4, 1.7, 860, 400, 400, 340, 600);
me('b4', 24.5, 1, 740, 400, 400, 220, 450, 2);
