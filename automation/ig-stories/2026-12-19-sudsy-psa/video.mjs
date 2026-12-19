// Turns each slide into an Instagram Story video: the slide with no sun (bg-N.png) plus her Sudsy Day sun badge
// spinning in its spot (out/sun.json). The sun is the ONLY thing that moves (Mercedes 2026-12-19).
// One full turn in 8 seconds, so the video loops without a jump. Writes out/story-N.mp4 (1080x1920, 30 fps, H.264).
// Usage (from this folder, after `node art.mjs` and `NOSUN=1 node art.mjs`):  node video.mjs [1,5]
import path from 'node:path';
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.join(HERE, 'out');
const FFMPEG = path.resolve(HERE, '../../hyperframes-test/bin/ffmpeg.exe');
const SUN = 'C:/Users/merce/OneDrive/Provincial Goods/brand/sudsy-day-sun-icon.png';
const SECONDS = 8;
const suns = JSON.parse(readFileSync(path.join(OUT, 'sun.json'), 'utf8'));
const pick = process.argv[2] ? process.argv[2].split(',').map(Number) : Object.keys(suns).map(Number);
for (const n of pick) {
  const { x, y, size } = suns[n];
  execFileSync(FFMPEG, ['-y', '-loglevel', 'error', '-loop', '1', '-framerate', '30', '-i', path.join(OUT, `bg-${n}.png`),
    '-loop', '1', '-framerate', '30', '-i', SUN,
    '-filter_complex', `[1]scale=${size}:${size}:flags=lanczos,format=rgba,rotate=a=2*PI*t/${SECONDS}:c=none:ow=iw:oh=ih[s];[0][s]overlay=${x}:${y}:format=auto,format=yuv420p`,
    '-t', String(SECONDS), '-r', '30', '-c:v', 'libx264', '-crf', '18', '-preset', 'slow', '-movflags', '+faststart',
    path.join(OUT, `story-${n}.mp4`)], { stdio: 'inherit' });
  console.log('story', n);
}
