// Builds compositions/captions.html from ../sales.json (word timings from local Whisper).
// Fixes the words Whisper misheard, groups 3-5 words, and marks one key word per group
// with the sky marker stroke.   node build-captions.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
const HERE = dirname(fileURLToPath(import.meta.url));
const segs = JSON.parse(readFileSync(join(HERE, '..', 'sales.json'), 'utf8'));
const END = 401.3; // ffprobe length of the master

// 1. flatten words, fix misheard ones
let words = [];
segs.forEach((s, si) => s.words.forEach((w) => words.push({ t: w.w.trim(), s: w.s, e: w.e, seg: si })));
for (let i = words.length - 1; i > 0; i--) if (/^[,.]\d/.test(words[i].t)) { words[i - 1].t += words[i].t; words[i - 1].e = words[i].e; words.splice(i, 1); }
const out = [];
for (let i = 0; i < words.length; i++) {
  const w = words[i], n = words[i + 1];
  const low = w.t.toLowerCase().replace(/[^a-z0-9']/g, '');
  if (low === 'many' && n && /^chat/i.test(n.t)) { out.push({ ...w, t: 'ManyChat' + n.t.slice(4), e: n.e }); i++; continue; }
  if (low === '24' && n && /^seven/i.test(n.t)) { out.push({ ...w, t: '24/7' + n.t.slice(5), e: n.e }); i++; continue; }
  if (low === 'a' && n && /^(automation|meta's)/i.test(n.t)) { if (/^automation/i.test(n.t)) out.push({ ...w, t: 'an' }); continue; }
  let t = w.t.replace(/^cloud/i, (m) => (m[0] === 'C' ? 'Claude' : 'Claude')).replace(/^meta/, 'Meta');
  out.push({ ...w, t });
}
words = out;

// 2. group each transcript line into balanced chunks of up to 5 words / 34 characters
//    (so no one-word leftovers), splitting first at pauses of .3 s or more
const groups = [];
const lines = [];
words.forEach((w) => { const L = lines[lines.length - 1]; const p = L && L[L.length - 1];
  if (!p || p.seg !== w.seg || w.s - p.e >= 0.3) lines.push([w]); else L.push(w); });
for (const L of lines) {
  let k = Math.ceil(L.length / 5);
  const fits = (k) => { const n = Math.ceil(L.length / k); for (let i = 0; i < L.length; i += n) if (L.slice(i, i + n).map((x) => x.t).join(' ').length > 34) return false; return true; };
  while (!fits(k)) k++;
  const n = Math.ceil(L.length / k);
  const size = (i) => Math.floor(L.length / k) + (i < L.length % k ? 1 : 0);
  let at = 0; for (let i = 0; i < k; i++) { groups.push(L.slice(at, at + size(i))); at += size(i); }
}

// 3. one key word per group, by priority
const KEYS = ['ManyChat', '$6', '30%', '50,000', '24/7', 'Claude', 'inbox', 'keyword', 'DM', 'email', 'list', 'READY', 'ready', 'code',
  'commands', 'hour', 'test', 'server', 'DigitalOcean', 'clients', 'client', 'affiliate', 'Meta', 'official', 'Mac', 'Windows', 'YouTube',
  'TikTok', 'free', 'own', 'one-time', 'private', 'approve', 'keys'];
const strip = (t) => t.replace(/[.,?!]+$/, '');
const esc = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;');
let html = '', js = '';
groups.forEach((g, gi) => {
  let key = -1;
  for (const k of KEYS) { key = g.findIndex((w) => strip(w.t).replace(/'s$/, '') === k); if (key >= 0) break; }
  const text = g.map((w, i) => (i === key ? `<b>${esc(strip(w.t))}</b>${esc(w.t.slice(strip(w.t).length))}` : esc(w.t))).join(' ');
  const start = Math.max(0.15, g[0].s - 0.05);
  const next = groups[gi + 1];
  let end = Math.min(END, g[g.length - 1].e + 0.35);
  if (next) end = Math.min(end, next[0].s - 0.06);
  end = Math.max(end, g[g.length - 1].e);
  html += `      <div class="cg" id="cg${gi}"><span>${text}</span></div>\n`;
  js += `    tl.set("#cg${gi}", { opacity: 1, visibility: "visible" }, ${start.toFixed(2)});\n    tl.set("#cg${gi}", { opacity: 0, visibility: "hidden" }, ${end.toFixed(2)});\n`;
});

writeFileSync(join(HERE, 'compositions', 'captions.html'), `<template>
  <style>
    @font-face { font-family: "Jost"; src: url("assets/fonts/jost.woff2") format("woff2"); font-weight: 400 700; }
    #root { position: absolute; inset: 0; pointer-events: none; }
    .cg { position: absolute; left: 0; right: 0; bottom: 64px; text-align: center; opacity: 0; visibility: hidden; overflow: visible; }
    .cg span { display: inline-block; background: #fff; color: #0a1930; font: 600 46px/1.2 "Jost", "Outfit", sans-serif; padding: 14px 30px;
      border-radius: 18px; box-shadow: 0 6px 24px rgba(10, 25, 48, .18); white-space: nowrap; }
    .cg b { position: relative; z-index: 0; isolation: isolate; font-weight: 700; }
    .cg b::before { content: ""; position: absolute; z-index: -1; left: -8px; right: -8px; top: 39%; height: 42%;
      background: rgba(77, 163, 255, .5); border-radius: 10px 16px 12px 18px / 14px 10px 16px 12px; transform: rotate(-1.2deg); }
  </style>
  <div id="root" data-composition-id="captions" data-width="1920" data-height="1080">
${html}  </div>
  <script>
    const tl = gsap.timeline({ paused: true });
${js}    tl.set({}, {}, ${END});
    window.__timelines["captions"] = tl;
  </script>
</template>
`);
console.log(`${groups.length} caption groups`);
console.log(groups.slice(0, 12).map((g) => g.map((w) => w.t).join(' ')).join('\n'));
console.log(groups.filter((g) => g.some((w) => /Claude|ManyChat|Meta|24\/7|an$/.test(w.t))).map((g) => g.map((w) => w.t).join(' ')).join('\n'));
