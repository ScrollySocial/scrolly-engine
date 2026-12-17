// Cuts Mercedes's recording and her own clips into frames in work/ (not in git) for art.mjs.
// Usage (from automation/carousels): node posts/2026-12-16-goodbye-faire/setup.mjs [--me]   (--me = only her faces)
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
const cut = (dir, src, vf, pre = [], post = []) => { mkdirSync(path.join(W, dir), { recursive: true }); execFileSync(FF, ['-v', 'error', '-y', ...pre, '-i', src, '-vf', vf, '-q:v', '2', ...post, path.join(W, dir, '%04d.jpg')]); };
if (!process.argv.includes('--me')) cut('rec', REC, 'fps=30,scale=1284:2778');

// ONLY the three faces Mercedes picked from the numbered sheet, as single frames: 1 = cover, 5 = slide 2, 6 = slide 3.
// Never add another face or a moving clip of her here without showing her first (she hated the ones I added, 2026-12-16).
const COLOR = "zscale=t=linear:npl=203,format=gbrpf32le,zscale=p=bt709,tonemap=hable:desat=0,zscale=t=bt709:m=bt709:r=full,curves=master='0/0.03 0.3/0.38 0.6/0.7 1/1'";
const face = (dir, at, x, y) => cut(dir, HER, `${COLOR},scale=1905:-2,crop=1620:2160:${x * 1.5}:${y * 1.5}`, ['-ss', String(at)], ['-frames:v', '1']);
face('face1', 235.5, 188, 664);
face('face5', 129.6, 188, 619);
face('face6', 84.6, 190, 739);
// her soap-making clips (hands only)
const SOAP = path.join(os.homedir(), 'OneDrive/Sudsy Day/Videos - Making Soap');
if (!process.argv.includes('--me')) {
  cut('cut', path.join(SOAP, 'cutting clips.mp4'), 'fps=30,crop=1080:1440');
}
