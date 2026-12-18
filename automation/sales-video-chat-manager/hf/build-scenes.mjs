// Writes the insert scenes in compositions/ (phone, green screens, split, cards, call to action).
// Layouts = the stills she approved 2026-12-18 (stills/stills.html). Blues only, no teal.
// Times in each scene are local: 0 = the host's data-start in index.html.   node build-scenes.mjs
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
const DIR = join(dirname(fileURLToPath(import.meta.url)), 'compositions');

const BASE = `
    @font-face { font-family: "Jost"; src: url("assets/fonts/jost.woff2") format("woff2"); font-weight: 400 700; }
    @font-face { font-family: "Instrument Serif"; src: url("assets/fonts/instrument-serif.ttf") format("truetype"); }
    #root { position: absolute; inset: 0; overflow: hidden; font-family: "Jost", "Outfit", sans-serif; color: #0a1930; }
    .mist { position: absolute; inset: 0; background: #dfe4f0; }
    .win { position: absolute; background: #fff; border-radius: 22px; overflow: hidden; box-shadow: 0 30px 70px rgba(10,25,48,.28); }
    .bar { height: 44px; background: #c4defd; display: flex; align-items: center; gap: 10px; padding: 0 18px; }
    .bar i { width: 14px; height: 14px; border-radius: 50%; background: #fff; display: block; }
    .bar span { margin-left: 14px; font: 500 18px "Jost", "Outfit", sans-serif; color: #0a1930; opacity: .75; }
    .view { position: relative; overflow: hidden; background: #dfe4f0; }
    .view img { position: absolute; display: block; }
    .ring { position: absolute; border: 5px solid #4da3ff; border-radius: 20px; box-shadow: 0 0 0 6px rgba(77,163,255,.25); opacity: 0; }
    .card { position: absolute; background: #fff; border-radius: 28px; padding: 34px 38px; box-shadow: 0 24px 60px rgba(10,25,48,.25); }
    .serif { font-family: "Instrument Serif", serif; font-weight: 400; }
    .row { display: flex; align-items: center; gap: 16px; font: 500 30px/1.25 "Jost", "Outfit", sans-serif; margin-top: 16px; opacity: 0; }
    .tick { flex: none; width: 38px; height: 38px; border-radius: 50%; background: #4da3ff; color: #0a1930; font: 700 22px/38px "Jost", "Outfit", sans-serif; text-align: center; }
    .dot { flex: none; width: 14px; height: 14px; border-radius: 50%; background: #4da3ff; }
    .meWrap { position: absolute; left: 0; top: 0; width: 1920px; height: 1080px; transform-origin: 0 0; filter: drop-shadow(0 18px 30px rgba(10,25,48,.25)); }
    .meWrap video { position: absolute; left: 0; top: 0; width: 1920px; height: 1080px; }`;

const scene = (id, dur, css, body, js) => writeFileSync(join(DIR, `${id}.html`), `<template>
  <style>${BASE}
${css}
  </style>
  <div id="root" data-composition-id="${id}" data-width="1920" data-height="1080" data-layout-allow-overlap>
${body}
  </div>
  <script>
    const tl = gsap.timeline({ paused: true });
${js}
    tl.set({}, {}, ${dur});
    window.__timelines["${id}"] = tl;
  </script>
</template>
`);
const win = (id, url, view, h, inner) => `    <div class="win" id="${id}"><div class="bar"><i></i><i></i><i></i><span>${url}</span></div>
      <div class="view" id="${id}-view" style="height:${h}px">${inner}</div></div>`;

// Dashboard crops: the captures are 2880 px wide (2x); the content column is x 620-2260.
const crop = (w) => { const k = w / 1640; return { k, w: Math.round(2880 * k), x: Math.round(-620 * k) }; };
const G = crop(1180); // green-screen window, 1180 wide

// Green screen enter/exit: she slides from her centred spot to the right, in front of the dashboard.
const greenInOut = (p, dur) => `
    tl.fromTo("#${p}-bg", { opacity: 0 }, { opacity: 1, duration: 0.5, ease: "power2.out" }, 0);
    tl.fromTo("#${p}-me", { x: 116, y: 0, scale: 1 }, { x: 763, y: 162, scale: 0.85, duration: 0.7, ease: "power3.inOut" }, 0.05);
    tl.fromTo("#${p}-win", { x: -120, opacity: 0 }, { x: 0, opacity: 1, duration: 0.6, ease: "power3.out" }, 0.25);
    tl.to("#${p}-win", { x: -120, opacity: 0, duration: 0.45, ease: "power2.in" }, ${dur - 0.75});
    tl.to("#${p}-me", { x: 116, y: 0, scale: 1, duration: 0.6, ease: "power3.inOut" }, ${dur - 0.65});
    tl.to("#${p}-bg", { opacity: 0, duration: 0.4, ease: "power2.in" }, ${dur - 0.45});`;
const meVideo = (p, src, dur) => `    <div class="meWrap" id="${p}-me"><video id="${p}-cut" class="clip" data-start="0" data-duration="${dur}" muted playsinline src="${src}"></video></div>`;
const ringAt = (sel, t, out) => `
    tl.fromTo("${sel}", { opacity: 0, scale: 1.08 }, { opacity: 1, scale: 1, duration: 0.35, ease: "back.out(2)" }, ${t});
    tl.to("${sel}", { opacity: 0, duration: 0.3 }, ${out});`;
const rowIn = (sel, t) => `
    tl.fromTo("${sel}", { opacity: 0, x: -24 }, { opacity: 1, x: 0, duration: 0.4, ease: "power3.out" }, ${t});`;

// ---------- 1. phone (0:37.1 - 0:51.3): comment -> DM -> signup ----------
scene('phone', 14.2, `
    #ph { position: absolute; left: 1370px; top: 110px; width: 400px; height: 820px; border-radius: 56px; background: #0a1930; padding: 16px; box-shadow: 0 30px 70px rgba(10,25,48,.35); }
    #ph-screen { position: relative; width: 100%; height: 100%; border-radius: 42px; overflow: hidden; background: #fff; }
    .scr { position: absolute; inset: 0; background: #fff; }
    .hd { height: 92px; padding-top: 46px; text-align: center; font: 600 22px "Jost", "Outfit", sans-serif; border-bottom: 1px solid #dfe4f0; }
    .cm { display: flex; gap: 12px; padding: 16px 20px; font: 400 19px/1.3 "Jost", "Outfit", sans-serif; }
    .cm .av { flex: none; width: 40px; height: 40px; border-radius: 50%; background: #c4defd; }
    .cm b { font-weight: 600; display: block; font-size: 17px; }
    .bub { max-width: 270px; margin: 12px 18px; padding: 12px 16px; border-radius: 20px; font: 400 19px/1.3 "Jost", "Outfit", sans-serif; opacity: 0; }
    .them { background: #dfe4f0; }
    .me { background: #4da3ff; margin-left: auto; width: fit-content; font-weight: 600; }
    #ph-s3 img { width: 100%; display: block; }
    #ph-toast { position: absolute; left: 24px; right: 24px; bottom: 34px; background: #0a1930; color: #fff; border-radius: 18px; padding: 16px; text-align: center; font: 600 20px "Jost", "Outfit", sans-serif; opacity: 0; }
    #ph-new { opacity: 0; background: #f2f6fd; }`,
`    <div id="ph"><div id="ph-screen">
      <div class="scr" id="ph-s1"><div class="hd">Comments</div>
        <div class="cm"><div class="av"></div><div><b>sewwithsam.demo</b>Love this tote!</div></div>
        <div class="cm"><div class="av"></div><div><b>linenlou.demo</b>So pretty, what fabric is it?</div></div>
        <div class="cm" id="ph-new"><div class="av"></div><div><b>maya.makes.demo</b>PATTERN</div></div></div>
      <div class="scr" id="ph-s2"><div class="hd">bloomstudio.demo</div>
        <div class="bub them" id="ph-b1">Want the free pattern? Reply READY and I'll send it over.</div>
        <div class="bub me" id="ph-b2">READY</div>
        <div class="bub them" id="ph-b3">Here you go! Pop in your email and it opens right away: bloomstudio.duckdns.org/inbox/f/…</div></div>
      <div class="scr" id="ph-s3"><img src="assets/signup-phone.png" alt="" />
        <div id="ph-toast">✓ maya@example.com joined your list</div></div>
    </div></div>`,
`    tl.fromTo("#ph", { y: 80, opacity: 0 }, { y: 0, opacity: 1, duration: 0.55, ease: "power3.out" }, 0);
    tl.fromTo("#ph-s2", { opacity: 0 }, { opacity: 0, duration: 0.01 }, 0);
    tl.fromTo("#ph-s3", { opacity: 0 }, { opacity: 0, duration: 0.01 }, 0);
    tl.fromTo("#ph-new", { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.4, ease: "power3.out" }, 3.3);
    tl.to("#ph-s2", { opacity: 1, duration: 0.3 }, 6.2);
    tl.fromTo("#ph-b1", { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.35, ease: "back.out(1.6)" }, 6.5);
    tl.fromTo("#ph-b2", { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.35, ease: "back.out(1.6)" }, 7.5);
    tl.fromTo("#ph-b3", { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.35, ease: "back.out(1.6)" }, 8.3);
    tl.to("#ph-s3", { opacity: 1, duration: 0.3 }, 9.5);
    tl.fromTo("#ph-toast", { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.4, ease: "power3.out" }, 11.6);
    tl.to("#ph", { y: 80, opacity: 0, duration: 0.4, ease: "power2.in" }, 13.7);`);

// ---------- 2. green screen 1 (0:51.3 - 1:12.6): one inbox, then the READY step ----------
scene('green1', 21.3, `
    #g1-win { left: 70px; top: 60px; width: 1180px; }
    #g1-in { width: ${G.w}px; left: ${G.x}px; top: 0; }
    #g1-cv { width: ${G.w}px; left: ${G.x}px; top: -300px; opacity: 0; }
    #g1-r1 { left: 557px; top: 277px; width: 611px; height: 112px; }
    #g1-r2 { left: 13px; top: 381px; width: 126px; height: 115px; }`,
`    <div class="mist" id="g1-bg"></div>
${win('g1-win', 'bloomstudio.duckdns.org/inbox', '', 840, `<img id="g1-in" src="assets/inbox.png" alt="" /><img id="g1-cv" src="assets/conversation.png" alt="" /><div class="ring" id="g1-r1"></div><div class="ring" id="g1-r2"></div>`)}
${meVideo('g1', 'assets/g1.webm', 21.3)}`,
`${greenInOut('g1', 21.3)}
    tl.fromTo("#g1-in", { y: 0 }, { y: -455, duration: 5.5, ease: "power1.inOut" }, 1.0);
    tl.to("#g1-cv", { opacity: 1, duration: 0.4 }, 9.2);
${ringAt('#g1-r1', 12.0, 13.6)}${ringAt('#g1-r2', 13.8, 18.5)}`);

// ---------- 3. split (1:26.5 - 2:14.1): Claude Code setup, then test mode ----------
const S = crop(760);
scene('claude', 47.6, `
    #c-side { position: absolute; inset: 0; }
    #c-side video { position: absolute; left: 0; top: 0; width: 1920px; height: 1080px; }
    #c-win, #t-win { left: 1110px; top: 200px; width: 760px; }
    #c-view { background: #fff !important; }
    .msg { position: absolute; left: 28px; right: 28px; font: 400 23px/1.35 "Jost", "Outfit", sans-serif; opacity: 0; }
    .msg.u { left: auto; right: 28px; background: #dfe4f0; border-radius: 16px; padding: 10px 18px; font-weight: 500; }
    .msg .sw { display: inline-block; width: 30px; height: 30px; border-radius: 8px; margin: 8px 8px 0 0; vertical-align: middle; }
    #c-prompt { position: absolute; left: 22px; right: 22px; bottom: 22px; height: 64px; border: 2px solid #c4defd; border-radius: 16px; padding: 0 20px; font: 400 24px/60px "Jost", "Outfit", sans-serif; }
    #c-typed { display: inline-block; overflow: hidden; white-space: nowrap; vertical-align: bottom; width: 0; }
    #c-caret { display: inline-block; width: 2px; height: 28px; background: #0a1930; vertical-align: middle; margin-left: 2px; }
    #c-part { position: absolute; left: 28px; right: 28px; top: 26px; opacity: 0; }
    #c-part h3 { font: 400 40px "Instrument Serif", serif; margin-bottom: 4px; }
    #c-hour { margin-top: 26px; display: inline-block; background: #c4defd; border-radius: 999px; padding: 10px 22px; font: 600 26px "Jost", "Outfit", sans-serif; opacity: 0; }
    #t-win { opacity: 0; }
    #t-in { width: ${S.w}px; left: ${S.x}px; top: 0; }
    #t-ban { position: absolute; left: 16px; right: 16px; top: 16px; background: #0a1930; color: #fff; border-radius: 16px; padding: 18px 20px; display: flex; gap: 16px; align-items: center; font: 500 22px/1.3 "Jost", "Outfit", sans-serif; opacity: 0; }
    #t-tog { flex: none; width: 74px; height: 40px; border-radius: 999px; background: #4da3ff; position: relative; }
    #t-tog::after { content: ""; position: absolute; right: 5px; top: 5px; width: 30px; height: 30px; border-radius: 50%; background: #fff; }`,
`    <div class="mist" id="c-bg"></div>
    <div id="c-side"><video id="c-vid" class="clip" data-start="0" data-duration="47.6" data-media-start="86.5" muted playsinline src="assets/master-office.mp4"></video></div>
${win('c-win', 'Claude Code', '', 540, `
        <div class="msg u" id="c-m0" style="top:24px">set up my chat manager</div>
        <div class="msg" id="c-m1" style="top:96px">Hi! I'll set up your Chat Manager with you. A few quick questions first.</div>
        <div class="msg" id="c-m2" style="top:190px"><b>1.</b> What are your brand colours?<br><span class="sw" style="background:#0a1930"></span><span class="sw" style="background:#4da3ff"></span><span class="sw" style="background:#dfe4f0"></span></div>
        <div class="msg" id="c-m3" style="top:290px"><b>2.</b> Where should email signups go?</div>
        <div class="msg" id="c-m4" style="top:350px">Next, I'll open each setup page with you.</div>
        <div id="c-part"><h3>Your part</h3>
          <div class="row" id="c-p1"><span class="tick">✓</span>Sign in</div>
          <div class="row" id="c-p2"><span class="tick">✓</span>Paste a couple of secret keys</div>
          <div class="row" id="c-p3"><span class="tick">✓</span>Click Approve</div>
          <div id="c-hour">About an hour, one time</div></div>
        <div id="c-prompt"><span id="c-typed">set up my chat manager</span><span id="c-caret"></span></div>`)}
${win('t-win', 'bloomstudio.duckdns.org/inbox', '', 540, `<img id="t-in" src="assets/inbox.png" alt="" />
        <div id="t-ban"><span id="t-tog"></span><span>Test mode is on: keyword DMs and replies are not really sent.</span></div>`)}`,
`    tl.fromTo("#c-side", { clipPath: "inset(0px 0px 0px 0px round 0px)" }, { clipPath: "inset(90px 860px 230px 60px round 28px)", duration: 0.8, ease: "power3.inOut" }, 0);
    tl.fromTo("#c-vid", { x: 0, y: 0 }, { x: -330, y: -200, duration: 0.8, ease: "power3.inOut" }, 0);
    tl.fromTo("#c-win", { x: 140, opacity: 0 }, { x: 0, opacity: 1, duration: 0.6, ease: "power3.out" }, 0.4);
    tl.fromTo("#c-typed", { width: 0 }, { width: 262, duration: 2.0, ease: "steps(22)" }, 7.4);
    tl.to("#c-typed", { opacity: 0, duration: 0.1 }, 9.9);
    tl.fromTo("#c-m0", { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.3 }, 9.9);
    tl.fromTo("#c-m1", { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.35 }, 10.2);
    tl.fromTo("#c-m2", { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.35 }, 13.1);
    tl.fromTo("#c-m3", { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.35 }, 16.4);
    tl.fromTo("#c-m4", { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.35 }, 17.8);
    tl.to("#c-m0, #c-m1, #c-m2, #c-m3, #c-m4", { opacity: 0, y: -16, duration: 0.35 }, 21.6);
    tl.to("#c-part", { opacity: 1, duration: 0.3 }, 21.9);${rowIn('#c-p1', 22.5)}${rowIn('#c-p2', 24.7)}${rowIn('#c-p3', 28.2)}
    tl.fromTo("#c-hour", { opacity: 0, scale: 0.9 }, { opacity: 1, scale: 1, duration: 0.4, ease: "back.out(2)" }, 31.4);
    tl.to("#c-win", { opacity: 0, x: 40, duration: 0.35, ease: "power2.in" }, 35.4);
    tl.fromTo("#t-win", { opacity: 0, x: 140 }, { opacity: 1, x: 0, duration: 0.5, ease: "power3.out" }, 35.7);
    tl.fromTo("#t-ban", { opacity: 0, y: -16 }, { opacity: 1, y: 0, duration: 0.4, ease: "power3.out" }, 36.4);
    tl.fromTo("#t-tog", { scale: 1 }, { scale: 1.18, duration: 0.3, yoyo: true, repeat: 3, ease: "sine.inOut" }, 42.9);
    tl.to("#t-win", { opacity: 0, x: 140, duration: 0.4, ease: "power2.in" }, 46.6);
    tl.to("#c-side", { clipPath: "inset(0px 0px 0px 0px round 0px)", duration: 0.7, ease: "power3.inOut" }, 46.9);
    tl.to("#c-vid", { x: 0, y: 0, duration: 0.7, ease: "power3.inOut" }, 46.9);`);

// ---------- 4. side cards on the talking head ----------
const CARD = `left: 1420px; top: 250px; width: 450px;`;
const cardInOut = (sel, dur) => `
    tl.fromTo("${sel}", { x: 60, opacity: 0 }, { x: 0, opacity: 1, duration: 0.5, ease: "power3.out" }, 0);
    tl.to("${sel}", { x: 60, opacity: 0, duration: 0.4, ease: "power2.in" }, ${dur - 0.45});`;
scene('cost', 15.0, `    #k { ${CARD} }
    #k .lab { font: 500 28px "Jost", "Outfit", sans-serif; color: #4a4e66; }
    #k .big { font-size: 150px; line-height: .95; } #k .big small { font-size: 48px; }`,
`    <div class="card" id="k"><div class="lab">Your server</div><div class="big serif">$6<small>/month</small></div>
      <div class="row" id="k1"><span class="dot"></span>DigitalOcean</div>
      <div class="row" id="k2"><span class="dot"></span>2 business accounts</div>
      <div class="row" id="k3"><span class="dot"></span>1 server</div></div>`,
`${cardInOut('#k', 15.0)}${rowIn('#k1', 2.3)}${rowIn('#k2', 5.8)}${rowIn('#k3', 8.7)}`);

scene('same', 10.8, `    #s { ${CARD} }
    #s .big { font-size: 110px; line-height: 1; } #s .lab { font: 500 28px "Jost", "Outfit", sans-serif; color: #4a4e66; }
    #s .row b { margin-left: auto; font-weight: 700; }`,
`    <div class="card" id="s"><div class="big serif">24/7</div><div class="lab">always on, same price</div>
      <div class="row" id="s1"><span class="dot"></span>50 people<b>$6</b></div>
      <div class="row" id="s2"><span class="dot"></span>50,000 people<b>$6</b></div></div>`,
`${cardInOut('#s', 10.8)}${rowIn('#s1', 7.4)}${rowIn('#s2', 9.0)}`);

scene('affiliate', 9.4, `    #a { ${CARD} }
    #a .big { font-size: 160px; line-height: .95; } #a .lab { font: 500 30px/1.3 "Jost", "Outfit", sans-serif; }
    #a .pill { margin-top: 22px; display: inline-block; background: #c4defd; border-radius: 999px; padding: 10px 22px; font: 600 28px "Jost", "Outfit", sans-serif; opacity: 0; }`,
`    <div class="card" id="a"><div class="big serif">30%</div><div class="lab">commission when a client or friend buys with your affiliate link</div>
      <div class="pill" id="a1">Every customer can join</div></div>`,
`${cardInOut('#a', 9.4)}
    tl.fromTo("#a1", { opacity: 0, scale: 0.9 }, { opacity: 1, scale: 1, duration: 0.4, ease: "back.out(2)" }, 6.2);`);

// ---------- 5. green screen 2 (4:35.4 - 5:16.4): what it works with ----------
scene('green2', 41.0, `
    #g2-win { left: 70px; top: 60px; width: 1180px; }
    #g2-kw { width: ${G.w}px; left: ${G.x}px; top: 0; }
    #g2-in { width: ${G.w}px; left: ${G.x}px; top: -455px; opacity: 0; }
    #g2-r { left: 13px; top: 585px; width: 1150px; height: 150px; }
    #g2-list { left: 110px; top: 330px; width: 660px; }
    #g2-list h3 { font: 400 46px "Instrument Serif", serif; }`,
`    <div class="mist" id="g2-bg"></div>
${win('g2-win', 'bloomstudio.duckdns.org/inbox', '', 840, `<img id="g2-kw" src="assets/keywords.png" alt="" /><img id="g2-in" src="assets/inbox.png" alt="" /><div class="ring" id="g2-r"></div>`)}
    <div class="card" id="g2-list"><h3>Works with</h3>
      <div class="row" id="g2-1"><span class="tick">✓</span>Meta's official Instagram API</div>
      <div class="row" id="g2-2"><span class="tick">✓</span>Instagram professional account</div>
      <div class="row" id="g2-3"><span class="tick">✓</span>Mac and Windows</div>
      <div class="row" id="g2-4"><span class="tick">✓</span>No website needed</div>
      <div class="row" id="g2-5"><span class="tick">✓</span>No email tool needed</div>
      <div class="row" id="g2-6"><span class="tick">✓</span>YouTube comments too</div></div>
${meVideo('g2', 'assets/g2.webm', 41.0)}`,
`${greenInOut('g2', 41.0)}
    tl.fromTo("#g2-list", { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.5, ease: "power3.out" }, 1.6);
    tl.to("#g2-list", { opacity: 0, duration: 0.35 }, 40.2);${rowIn('#g2-1', 4.2)}${rowIn('#g2-2', 13.4)}${rowIn('#g2-3', 20.9)}${rowIn('#g2-4', 23.4)}${rowIn('#g2-5', 25.9)}${rowIn('#g2-6', 32.8)}
    tl.to("#g2-in", { opacity: 1, duration: 0.4 }, 32.8);
    tl.to("#g2-list", { y: -215, duration: 0.6, ease: "power3.inOut" }, 32.3);${ringAt('#g2-r', 33.3, 39.5)}`);

// ---------- 6. call to action (6:31.2 - end) ----------
scene('cta', 10.1, `    #c { left: 1380px; top: 280px; width: 490px; }
    #c .big { font-size: 58px; line-height: 1.05; }
    #c .btn { margin-top: 28px; display: inline-block; background: #4da3ff; color: #0a1930; border-radius: 999px; padding: 18px 34px; font: 600 30px "Jost", "Outfit", sans-serif; opacity: 0; }
    #c .lab { margin-top: 20px; font: 500 28px "Jost", "Outfit", sans-serif; color: #4a4e66; opacity: 0; }`,
`    <div class="card" id="c"><div class="big serif">Stop paying more just because you grew.</div>
      <div class="btn" id="c1">Grab the Chat Manager</div>
      <div class="lab" id="c2">Own your contact list.</div></div>`,
`    tl.fromTo("#c", { x: 60, opacity: 0 }, { x: 0, opacity: 1, duration: 0.5, ease: "power3.out" }, 0.2);
    tl.fromTo("#c1", { opacity: 0, scale: 0.9 }, { opacity: 1, scale: 1, duration: 0.45, ease: "back.out(2)" }, 5.3);
    tl.fromTo("#c2", { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.4 }, 7.0);`);

console.log('scenes written');
