// Cuts Mercedes's recording and soap clips into frames in work/ (not in git) for art.mjs.
// Usage (from automation/carousels): node posts/2026-12-16-goodbye-faire/setup.mjs
import path from 'node:path';
import os from 'node:os';
import { mkdirSync, readdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { HERE as ROOT, cfg } from '../../lib/common.mjs';
const W = path.join(path.dirname(fileURLToPath(import.meta.url)), 'work');
const bin = path.join(ROOT, '.venv/Lib/site-packages/imageio_ffmpeg/binaries'), FF = path.join(bin, readdirSync(bin).find((f) => /^ffmpeg.*exe$/.test(f)));
const REC = path.join(path.dirname(cfg('media').photosDir), 'videos/wholesale-portal-recording-MPNT9117.mp4');
const SOAP = path.join(os.homedir(), 'OneDrive/Sudsy Day/Videos - Making Soap');
const cut = (dir, src, vf, pre = []) => { mkdirSync(path.join(W, dir), { recursive: true }); execFileSync(FF, ['-v', 'error', '-y', ...pre, '-i', src, '-vf', vf, '-q:v', '3', path.join(W, dir, '%04d.jpg')]); };
cut('rec', REC, 'fps=30,scale=1284:2778');
cut('small', REC, 'fps=30,scale=1284:2778,crop=1284:2560:0:125,scale=440:-2'); // the cover wall, status bar cropped off
cut('cut', path.join(SOAP, 'cutting clips.mp4'), 'fps=30,crop=1080:1440');
cut('bars', path.join(SOAP, 'Red (Crimson Cinnamon), orange and purple - cutting loaves, cutting bars - IMG_0072.MP4'),
  'fps=30,scale=1080:-2:flags=lanczos,crop=1080:1440:0:ih-1440,eq=saturation=1.12:contrast=1.06,unsharp=5:5:0.5', ['-ss', '349', '-t', '6.5']);
