// Copies this post's art (PNG + MP4 slides) to the exports folder and writes caption.txt + preview.html.
// build.mjs doesn't handle video slides yet, so this post exports itself.
// Usage (from automation/carousels): node posts/2026-12-10-claude-website-giveaways/export.mjs
import path from 'node:path';
import { copyFileSync, mkdirSync, writeFileSync, existsSync, readdirSync, rmSync } from 'node:fs';
import { cfg, loadPost, esc } from '../../lib/common.mjs';

const ID = '2026-12-10-claude-website-giveaways';
const post = loadPost(ID);
const P = cfg('media').photosDir;
const src = path.join(P, 'scrapbook', ID);
const out = path.join(path.dirname(P), 'exports/carousels', ID);
mkdirSync(out, { recursive: true });
for (const f of readdirSync(out)) if (/^slide-\d+\.(png|mp4)$/.test(f)) rmSync(path.join(out, f));

const files = post.slides.map((s, i) => {
  const n = i + 1, ext = s.video ? 'mp4' : 'png';
  const name = `slide-${String(n).padStart(2, '0')}.${ext}`;
  copyFileSync(path.join(src, `slide-${n}.${ext}`), path.join(out, name));
  return { name, video: !!s.video, text: s.text };
});
const caption = `${post.caption}\n\n${post.hashtags.join(' ')}`;
writeFileSync(path.join(out, 'caption.txt'), caption + '\n');

const media = (f) => (f.video ? `<video src="${f.name}" autoplay muted loop playsinline></video>` : `<img src="${f.name}">`);
writeFileSync(path.join(out, 'preview.html'), `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${ID}</title><style>
body{font:16px/1.5 system-ui,sans-serif;margin:0;background:#f4f4f5;color:#18181b}
main{max-width:1200px;margin:0 auto;padding:24px 16px}h1{font-size:20px;margin:0 0 16px}
.phone{width:min(390px,100%);background:#fff;border-radius:18px;overflow:hidden;box-shadow:0 2px 12px rgba(0,0,0,.08);margin-bottom:28px}
.rail{display:flex;overflow-x:auto;scroll-snap-type:x mandatory}.rail>*{width:100%;flex:none;scroll-snap-align:start;aspect-ratio:3/4;object-fit:cover}
.cap{padding:12px 14px;white-space:pre-wrap;font-size:15px}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:12px}
.grid figure{margin:0}.grid img,.grid video{width:100%;display:block;border-radius:8px}.grid figcaption{font-size:15px;color:#52525b}
</style></head><body><main><h1>${esc(ID)}</h1>
<div class="phone"><div class="rail">${files.map(media).join('')}</div><div class="cap">${esc(caption)}</div></div>
<div class="grid">${files.map((f, i) => `<figure>${media(f)}<figcaption>${i + 1}${f.video ? ' (video)' : ''}</figcaption></figure>`).join('')}</div>
</main></body></html>`);
console.log(path.join(out, 'preview.html'));
