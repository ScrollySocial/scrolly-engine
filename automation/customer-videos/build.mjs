// Builds index.html + compositions (captions, cards) for one customer video, in the sales video's style.
// Usage: node build.mjs <folder>   (needs <folder>/video.json and <folder>/work/master.json from transcribe.py)
import { readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
const dir = process.argv[2], v = JSON.parse(readFileSync(path.join(dir, 'video.json'), 'utf8'));
let words = JSON.parse(readFileSync(path.join(dir, 'work/master.json'), 'utf8')).flatMap((s) => s.words).map((w) => ({ t: w.w.trim(), s: w.s, e: w.e }));
// Whisper splits "30 %" and "30 -day": glue them, then apply the name fixes.
words = words.reduce((a, w) => { if (/^[%-]/.test(w.t) && a.length) { a.at(-1).t += w.t; a.at(-1).e = w.e; } else a.push(w); return a; }, []);
for (const [from, to] of v.fixes) {
  const f = from.split(' ');
  for (let i = 0; i + f.length <= words.length; i++) {
    const hit = words.slice(i, i + f.length);
    if (hit.map((w) => w.t.toLowerCase().replace(/[.,?!]/g, '')).join(' ') !== from) continue;
    const tail = hit.at(-1).t.match(/[.,?!]$/)?.[0] || '';
    words.splice(i, f.length, { t: to + tail, s: hit[0].s, e: hit.at(-1).e });
  }
}
const groups = []; let g = [];
words.forEach((w, i) => { g.push(w); const n = words[i + 1], len = g.map((x) => x.t).join(' ').length;
  if (!n || /[.,?!]$/.test(w.t) || n.s - w.e > 0.5 || len + n.t.length > 24 || g.length === 5) { groups.push(g); g = []; } });
// no caption with one leftover word: borrow from the caption before it
for (let i = 1; i < groups.length; i++) while (groups[i].length < 2 && groups[i - 1].length > 2 && !/[.,?!]$/.test(groups[i - 1].at(-1).t) && groups[i][0].s - groups[i - 1].at(-1).e < 0.5) groups[i].unshift(groups[i - 1].pop());
const hl = (t) => (v.highlight.includes(t.toLowerCase().replace(/[.,?!]/g, '')) ? t.replace(/^(.*?)([.,?!]?)$/, '<b>$1</b>$2') : t);
const FONT = `@font-face { font-family: "Jost"; src: url("assets/fonts/jost.woff2") format("woff2"); font-weight: 400 700; }
    @font-face { font-family: "Instrument Serif"; src: url("assets/fonts/instrument-serif.ttf") format("truetype"); }`;
const comp = (id, css, html, js) => `<template>
  <style>
    ${FONT}
    ${css}
  </style>
  <div id="root" data-composition-id="${id}" data-width="1920" data-height="1080" data-layout-allow-overlap>
${html}
  </div>
  <script>
    window.__timelines = window.__timelines || {};
    const tl = gsap.timeline({ paused: true });
${js}
    window.__timelines["${id}"] = tl;
  </script>
</template>
`;
writeFileSync(path.join(dir, 'compositions/captions.html'), comp('captions', `#root { position: absolute; inset: 0; pointer-events: none; }
    .cg { position: absolute; left: 0; right: 0; bottom: 64px; text-align: center; opacity: 0; }
    .cg span { display: inline-block; background: #fff; color: #0a1930; font: 600 46px/1.2 "Jost", sans-serif; padding: 14px 30px; border-radius: 18px; box-shadow: 0 6px 24px rgba(10,25,48,.18); white-space: nowrap; }
    .cg b { position: relative; z-index: 0; isolation: isolate; font-weight: 700; }
    .cg b::before { content: ""; position: absolute; z-index: -1; left: -8px; right: -8px; top: 39%; height: 42%; background: rgba(77,163,255,.5); border-radius: 10px 16px 12px 18px / 14px 10px 16px 12px; transform: rotate(-1.2deg); }`,
  groups.map((x, i) => `    <div class="cg" id="cg${i}"><span>${x.map((w) => hl(w.t)).join(' ')}</span></div>`).join('\n'),
  groups.map((x, i) => { const s = Math.max(0, x[0].s - 0.05), next = groups[i + 1]?.[0].s - 0.05 || v.duration, e = Math.min(next, x.at(-1).e + 0.4);
    return `    tl.set("#cg${i}", { opacity: 1 }, ${s.toFixed(2)}); tl.set("#cg${i}", { opacity: 0 }, ${e.toFixed(2)});`; }).join('\n') + `\n    tl.set({}, {}, ${v.duration});`));
const CARD = `#root { position: absolute; inset: 0; font-family: "Jost", sans-serif; color: #0a1930; }
    .card { position: absolute; right: 70px; top: 110px; width: 480px; background: #fff; border-radius: 28px; padding: 34px 38px; box-shadow: 0 24px 60px rgba(10,25,48,.25); }
    .big { font: 400 150px/.95 "Instrument Serif", serif; } .title { font: 400 66px/1 "Instrument Serif", serif; }
    .lab { font: 500 30px/1.3 "Jost", sans-serif; margin-top: 14px; }
    .pill { margin-top: 24px; display: inline-block; background: #c4defd; border-radius: 999px; padding: 10px 22px; font: 600 28px/1.3 "Jost", sans-serif; }
    .step { display: flex; align-items: center; gap: 16px; font: 500 32px/1.25 "Jost", sans-serif; margin-top: 18px; } .step i { flex: none; width: 38px; height: 38px; border-radius: 50%; background: #4da3ff; color: #0a1930; font: 700 22px/38px "Jost", sans-serif; text-align: center; }
    .url { margin-top: 24px; background: #c4defd; border-radius: 18px; padding: 14px 20px; font: 600 28px/1.3 "Jost", sans-serif; }`;
// kind "ask": full screen, a request typed into Claude; with "inbox" the demo inbox follows (times = seconds in the video)
const ASK = `#root { position: absolute; inset: 0; font-family: "Jost", sans-serif; color: #0a1930; background: #dfe4f0; }
    .win { position: absolute; left: 260px; top: 130px; width: 1400px; height: 740px; background: #fff; border-radius: 26px; overflow: hidden; box-shadow: 0 30px 70px rgba(10,25,48,.28); }
    .bar { height: 60px; background: #c4defd; display: flex; align-items: center; gap: 12px; padding: 0 24px; }
    .bar i { width: 17px; height: 17px; border-radius: 50%; background: #fff; display: block; } .bar span { margin-left: 16px; font: 500 26px "Jost", sans-serif; }
    .hello { position: absolute; left: 0; right: 0; top: 190px; text-align: center; font: 400 84px/1.05 "Instrument Serif", serif; }
    .prompt { position: absolute; left: 90px; right: 90px; top: 380px; min-height: 210px; border: 3px solid #4da3ff; border-radius: 26px; padding: 34px 40px; font: 500 50px/1.3 "Jost", sans-serif; }
    .k { opacity: 0; }
    .shot { position: absolute; left: 0; top: 60px; width: 1400px; height: 680px; overflow: hidden; background: #dfe4f0; } .shot img { position: absolute; width: 2420px; left: -510px; top: -496px; }
    .ring { position: absolute; left: 24px; width: 1352px; border: 6px solid #4da3ff; border-radius: 22px; }
    .draft { position: absolute; right: 60px; background: #0a1930; color: #fff; border-radius: 22px; padding: 18px 28px; font: 500 34px/1.3 "Jost", sans-serif; } .draft b { color: #a6cffc; }`;
const FULL = `#root { position: absolute; inset: 0; font-family: "Jost", sans-serif; color: #0a1930; background: #dfe4f0; }
    .line { position: absolute; left: 160px; right: 160px; top: 340px; text-align: center; font: 400 130px/1.05 "Instrument Serif", serif; }
    .win { position: absolute; left: 120px; top: 150px; width: 1000px; background: #fff; border-radius: 26px; overflow: hidden; box-shadow: 0 30px 70px rgba(10,25,48,.28); }
    .bar { height: 60px; background: #c4defd; display: flex; align-items: center; gap: 12px; padding: 0 24px; }
    .bar i { width: 17px; height: 17px; border-radius: 50%; background: #fff; display: block; } .win img { display: block; width: 1000px; }
    .side { position: absolute; left: 1190px; top: 190px; width: 610px; } .title { font: 400 84px/1 "Instrument Serif", serif; }
    .step { display: flex; align-items: center; gap: 20px; font: 500 40px/1.25 "Jost", sans-serif; margin-top: 30px; } .step i { flex: none; width: 50px; height: 50px; border-radius: 50%; background: #4da3ff; font: 700 28px/50px "Jost", sans-serif; text-align: center; }`;
const askScene = (c, d) => {
  const at = (t) => (t - c.start).toFixed(2), chars = [...c.text], step = (c.typed[1] - c.typed[0]) / chars.length;
  const html = `    <div class="win"><div class="bar"><i></i><i></i><i></i><span>Claude Code</span></div>
      <div class="hello">What do you want to do?</div><div class="prompt">${chars.map((ch, i) => `<span class="k" id="${c.id}-k${i}">${ch}</span>`).join('')}</div></div>
${c.inbox ? `    <div class="win" id="${c.id}-inbox"><div class="bar"><i></i><i></i><i></i><span>Your Chat Manager inbox</span></div><div class="shot"><img src="assets/inbox.png" alt="" />
      ${c.inbox.rings.map((r, i) => `<div class="ring" id="${c.id}-r${i}" style="top:${r.top}px;height:${r.h}px"></div>`).join('')}<div class="draft" id="${c.id}-draft" style="top:${c.inbox.draftTop}px">${c.inbox.draft}</div></div></div>` : ''}`;
  const js = chars.map((_, i) => `    tl.set("#${c.id}-k${i}", { opacity: 1 }, ${(c.typed[0] - c.start + i * step).toFixed(3)});`).join('\n')
    + (c.inbox ? `\n    tl.fromTo("#${c.id}-inbox", { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 0.4, ease: "power3.out" }, ${at(c.inbox.at)});
${c.inbox.rings.map((r, i) => `    tl.fromTo("#${c.id}-r${i}", { opacity: 0 }, { opacity: 1, duration: 0.3 }, ${at(r.at)});`).join('\n')}
    tl.fromTo("#${c.id}-draft", { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.4, ease: "power2.out" }, ${at(c.inbox.draftAt)});` : '') + `\n    tl.set({}, {}, ${d});`;
  return comp(c.id, ASK, html, js);
};
for (const c of v.cards) {
  const d = +(c.end - c.start).toFixed(2);
  if (c.kind === 'full') { // full screen, any html: a big line, or a window with a real screenshot
    writeFileSync(path.join(dir, `compositions/${c.id}.html`), comp(c.id, FULL, `    <div class="full" id="${c.id}-full">${c.html}</div>`,
      `    tl.fromTo("#${c.id}-full", { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.4, ease: "power3.out" }, 0);
${(c.late || []).map(([sel, at]) => `    tl.fromTo("${sel}", { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.4, ease: "power2.out" }, ${(at - c.start).toFixed(2)});`).join('\n')}
    tl.set({}, {}, ${d});`)); continue; }
  if (c.kind === 'ask') { writeFileSync(path.join(dir, `compositions/${c.id}.html`), askScene(c, d)); continue; }
  writeFileSync(path.join(dir, `compositions/${c.id}.html`), comp(c.id, CARD, `    <div class="card" id="${c.id}-card">${c.html}</div>`,
    `    tl.fromTo("#${c.id}-card", { x: 60, opacity: 0 }, { x: 0, opacity: 1, duration: 0.5, ease: "power3.out" }, 0);
${(c.late || []).map(([sel, at]) => `    tl.fromTo("${sel}", { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.4, ease: "power2.out" }, ${(at - c.start).toFixed(2)});`).join('\n')}
${c.hold ? '' : `    tl.to("#${c.id}-card", { x: 60, opacity: 0, duration: 0.4, ease: "power2.in" }, ${(d - 0.45).toFixed(2)});`}
    tl.set({}, {}, ${d});`));
}
const host = (id, s, d, track, kind, z) => `      <div id="${id}" class="clip" data-composition-id="${id}" data-composition-src="compositions/${id}.html" data-start="${s}" data-duration="${d}" data-track-index="${track}" data-track-kind="${kind}" data-width="1920" data-height="1080" style="z-index:${z}"></div>`;
writeFileSync(path.join(dir, 'index.html'), `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=1920, height=1080" />
    <script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script>
    <style>
      * { margin: 0; padding: 0; box-sizing: border-box; }
      html, body { width: 1920px; height: 1080px; overflow: hidden; background: #0a1930; }
      #root { width: 100%; height: 100%; position: relative; }
      .clip { position: absolute; left: 0; top: 0; width: 1920px; height: 1080px; }
    </style>
  </head>
  <body>
    <div id="root" data-composition-id="main" data-start="0" data-duration="${v.duration}" data-width="1920" data-height="1080">
      <video id="master" class="clip" data-start="0" data-duration="${v.duration}" data-track-index="0" data-has-audio="true" playsinline src="assets/master.mp4" style="z-index:1"></video>
${v.cards.map((c) => host(c.id, c.start, +(c.end - c.start).toFixed(2), 1, 'graphics', 5)).join('\n')}
${host('captions', 0, v.duration, 2, 'captions', 10)}
    </div>
    <script>
      window.__timelines = window.__timelines || {};
      window.__timelines["main"] = gsap.timeline({ paused: true });
    </script>
  </body>
</html>
`);
console.log(groups.map((x) => x.map((w) => w.t).join(' ')).join(' | '));
