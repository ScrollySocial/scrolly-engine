// Desktop screenshots of her live tools for slides 2 and 4 (cut/, gitignored). Usage: node shot.mjs
import { launch } from '../../carousels/lib/common.mjs';
const b = await launch(); const p = await b.newPage();
await p.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1 });
for (const [u, f] of [['https://scrollyseo.com/quiz/', 'quiz-desktop.png'], ['https://scrollyseo.com/calculators/', 'calc-desktop.png'], ['https://scrollyseo.com/next-move/', 'next-move-desktop.png']]) {
  await p.goto(u, { waitUntil: 'networkidle2', timeout: 60000 }); await new Promise((r) => setTimeout(r, 2500)); await p.addStyleTag({ content: '.cmplz-cookiebanner,.cmplz-manage-consent,[class*=accessib],[id*=accessib]{display:none!important}' });
  await p.screenshot({ path: 'cut/' + f }); console.log(f, await p.title());
}
await b.close();
