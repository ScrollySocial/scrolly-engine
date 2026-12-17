// Three stills-only directions after Mercedes called v2 "kind of boring" and didn't love the fades ("the glow"), 2026-12-16.
// A = her video + her own Reel-cover lettering, B = breaking up with FAIRE by text, C = her popping out of the phone.
// Usage (from automation/carousels): node posts/2026-12-16-goodbye-faire/directions.mjs   -> work/dir-*.png
import path from 'node:path';
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { fileUrl, launch } from '../../lib/common.mjs';
const HERE = path.dirname(fileURLToPath(import.meta.url)), W = fileUrl(path.join(HERE, 'work')) + '/';
const NAVY = '#0a1930', SKY = '#4da3ff';
const img = (src, w, x, y, extra = '') => `<img src="${W}${src}" style="position:absolute;width:${w}px;left:${x}px;top:${y}px;${extra}">`;
const rec = (n, y, w = 1080, x = 0) => img(`rec/${String(n).padStart(4, '0')}.jpg`, w, x, y);
// chunky sticker lettering: fill, navy edge, white edge (hard edges, no blur)
const st = (t, size, x, y, o = {}) => `<div class="st" style="left:${x}px;top:${y}px;font-size:${size}px;color:${o.c ?? SKY};rotate:${o.r ?? 0}deg;--n:${o.n ?? size * .1}px;--w:${o.w ?? size * .2}px" data-t="${t}"><i>${t}</i><b>${t}</b><u>${t}</u></div>`;
const loop = (y, x = 0, s = 1) => `<svg style="position:absolute;left:${x}px;top:${y}px;scale:${s};transform-origin:0 0" width="1080" height="420" fill="none" stroke="#fff" stroke-width="17" stroke-linecap="round"><path d="M-20 330C90 340 210 260 220 150S120 20 90 120s90 190 230 150 250-110 420-90 250-20 250-120-130-60-110 50 120 110 240 60"/></svg>`;
const dots = (a) => a.map(([x, y, c]) => `<i class="dot" style="left:${x}px;top:${y}px;background:${c}"></i>`).join('');
const b = (t, me) => `<div class="b ${me ? 'me' : 'th'}">${t}</div>`;
const chat = (top, rows, o = '') => `<div class="chat" style="top:${top}px;${o}">${rows.join('')}</div>`;
const head = `<div class="hd"><div class="av">F</div><span>FAIRE</span></div>`;
const phone = (n, x, y, w, sy, inner = '') => `<div class="ph" style="left:${x}px;top:${y}px;width:${w}px;height:${w * 2}px">${rec(n, sy, w - 36)}${inner}</div>`;
const awn = `<div class="awn"></div>`;
const S = {
  a1: `${img('me/2508_103.png', 1260, -130, -690)}${dots([[70, 90, SKY], [960, 130, '#fff'], [130, 330, '#fff'], [1000, 480, SKY], [60, 620, NAVY], [1010, 760, '#fff']])}
     ${st('CLAUDE REPLACED', 138, 100, 846, { c: '#fff', w: 0, n: 26, r: -3 })}${st('FAIRE', 380, 150, 1000, { r: -3, n: 30, w: 58 })}`,
  a2: `${img('me/2508_133.png', 1180, -90, -560)}${st('GOODBYE', 150, 60, 66, { c: '#fff', w: 0, n: 26, r: -3 })}${st('FAIRE', 210, 560, 22, { r: -3, n: 26, w: 46 })}
     ${st('YOU DON’T NEED IT', 118, 130, 1070, { c: '#fff', w: 0, n: 24, r: -2 })}${st('HERE’S WHY...', 170, 140, 1216, { r: -2, n: 22, w: 38 })}`,
  a3: `${rec(262, -330)}<div class="ab" style="inset:0 0 auto;height:330px;background:${NAVY}"></div>${st('SHOPS PICK THEIR', 96, 60, 40, { c: '#fff', w: 0, n: 0 })}${st('OWN SCENTS', 150, 60, 146, { n: 0, w: 0 })}
     <div class="bub">${img('me/2508_3.png', 560, -60, -270)}</div>`,
  b1: `${img('me/2506_213.png', 1340, -250, -720)}<div class="ttl">I broke up with FAIRE</div>${chat(880, [b('We take 15% commission'), b('we need to talk', 1), b('And $10 for every new shop'), b('it’s not me, it’s you', 1)])}`,
  b2: `${img('me/2508_123.png', 1090, -8, -420)}${head}${chat(780, [b('Is there someone else?'), b('yes', 1), b('Who'), b('Claude. It built a checkout<br>on my own site', 1)])}`,
  b3: `${rec(262, -330)}${head}${chat(1010, [b('But who’s going to pick<br>the scents??'), b('the shop does. in sets of 12', 1)], 'left:0;right:0;bottom:0;padding:44px;background:' + NAVY)}`,
};
// C: awning-stripe ground; she stands inside the phone with her head out over the top edge; the words sit on the phone's lower half
const C = (n, sy, cut, cw, cx, cy, words, [px, py, pw] = [150, 400, 780]) => `${awn}${phone(n, px, py, pw, sy)}
  <div class="ab" style="left:0;top:0;width:1080px;height:${py + 130}px;overflow:hidden">${img(`me/${cut}.png`, cw, cx, cy)}</div>
  <div class="ab" style="left:${px + 18}px;top:${py + 130}px;width:${pw - 36}px;height:1000px;overflow:hidden">${img(`me/${cut}.png`, cw, cx - px - 18, cy - py - 130)}</div>${words}`;
S.c1 = C(150, 0, 'cut_2508_113', 1080, -60, -590, `${st('CLAUDE REPLACED', 150, 56, 860, { c: '#fff', n: 28, w: 0, r: -3 })}${st('FAIRE', 370, 160, 1010, { n: 30, w: 58, r: -3 })}`, [150, 300, 780]);
S.c2 = C(978, -300, 'cut_2508_133', 1080, 0, -400, `${st('GOODBYE', 150, 60, 66, { c: '#fff', n: 28, w: 0, r: -3 })}${st('FAIRE', 210, 560, 22, { n: 30, w: 50, r: -3 })}${st('YOU DON’T NEED IT', 118, 130, 1070, { c: '#fff', w: 0, n: 26, r: -2 })}${st('HERE’S WHY...', 170, 140, 1216, { r: -2, n: 22, w: 38 })}`, [150, 480, 780]);
S.c3 = `${awn}${phone(262, 60, 330, 800, -330)}${st('SHOPS PICK THEIR', 110, 50, 34, { c: '#fff', n: 26, w: 0 })}${st('OWN SCENTS', 150, 50, 160, { n: 26, w: 46 })}${img('me/cut_2506_223.png', 760, 400, 420)}`;

// Cover face options (her pick decides the cover clip): [centre x, centre y] of her face as fractions of the frame
const FACES = [[.59, .489], [.598, .468], [.562, .485], [.604, .502], [.58, .54], [.604, .54]];
FACES.forEach(([cx, cy], i) => { const w = 1270, h = w * 16 / 9, fx = Math.max(540, 1082 - (1 - cx) * w);
  S['f' + (i + 1)] = img(`me/face${i + 1}.png`, w, fx - cx * w, 440 - cy * h) + st('CLAUDE REPLACED', 138, 100, 866, { c: '#fff', w: 0, n: 26, r: -3 }) + st('FAIRE', 360, 170, 1020, { r: -3, n: 30, w: 58 }); });

const html = `<!doctype html><meta charset="utf8"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Anton&family=Jost:wght@500;600;700&display=block"><style>
*{margin:0;padding:0;box-sizing:border-box}.s{position:relative;width:1080px;height:1440px;overflow:hidden;background:${SKY};font-family:Jost}.ab{position:absolute}
.st{position:absolute;font-family:Anton;line-height:1;white-space:nowrap;letter-spacing:.005em}.st>*{font-style:normal;font-weight:400;text-decoration:none;-webkit-text-stroke-linejoin:round;paint-order:stroke fill}
.st i{position:absolute;inset:0;color:#fff;-webkit-text-stroke:var(--w) #fff;stroke-linejoin:round}.st b{position:absolute;inset:0;color:${NAVY};-webkit-text-stroke:var(--n) ${NAVY}}.st u{position:relative}
.dot{position:absolute;width:30px;height:30px;border-radius:50%}
.bub{position:absolute;right:40px;bottom:40px;width:470px;height:470px;border-radius:50%;overflow:hidden;border:14px solid #fff;background:${SKY}}
.chat{position:absolute;left:44px;right:44px;display:flex;flex-direction:column;gap:20px}
.b{max-width:860px;padding:22px 40px 26px;border-radius:52px;font-size:60px;line-height:1.12;font-weight:500}.th{align-self:flex-start;background:#fff;color:${NAVY};border-bottom-left-radius:12px}.me{align-self:flex-end;background:${SKY};color:${NAVY};border-bottom-right-radius:12px;font-weight:600}
.hd{position:absolute;left:0;right:0;top:0;height:190px;background:#fff;display:flex;align-items:center;justify-content:center;gap:24px;font-size:64px;font-weight:700;color:${NAVY}}.av{width:112px;height:112px;border-radius:50%;background:${NAVY};color:#fff;display:grid;place-items:center;font-size:62px}
.ttl{position:absolute;left:44px;top:44px;font:400 116px/1.02 Anton;white-space:nowrap;color:#fff;-webkit-text-stroke:26px ${NAVY};paint-order:stroke fill}
.awn{position:absolute;inset:0;background:repeating-linear-gradient(90deg,${SKY} 0 135px,#fff 135px 270px)}
.ph{position:absolute;border:18px solid ${NAVY};border-radius:80px;overflow:hidden;background:#fff}.lip{position:absolute;height:18px;background:${NAVY};border-radius:9px}
</style>${Object.entries(S).map(([k, h]) => `<div class="s" id="${k}">${h}</div>`).join('')}`;
const tmp = path.join(HERE, '.directions.html'); writeFileSync(tmp, html);
const br = await launch(), p = await br.newPage(); await p.setViewport({ width: 1080, height: 1440 });
await p.goto(fileUrl(tmp), { waitUntil: 'networkidle0' }); await p.evaluate(() => document.fonts.ready);
for (const k of Object.keys(S)) await (await p.$('#' + k)).screenshot({ path: path.join(HERE, 'work', `dir-${k}.png`) });
await br.close();
