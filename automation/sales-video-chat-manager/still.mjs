// Renders each .frame of an HTML page to PNG (1920x1080).  node still.mjs <page.html> <out-prefix>
import { createRequire } from 'node:module';
import { pathToFileURL, fileURLToPath } from 'node:url';
import { join, dirname, resolve } from 'node:path';
const HERE = dirname(fileURLToPath(import.meta.url));
const require = createRequire(join(HERE, '..', 'hyperframes-test', 'package.json'));
const b = await require('puppeteer').launch({ headless: 'shell', args: ['--allow-file-access-from-files'] });
const p = await b.newPage(); await p.setViewport({ width: 1920, height: 1080 });
await p.goto(pathToFileURL(resolve(process.argv[2])).href, { waitUntil: 'networkidle0' });
await p.evaluate(() => document.fonts.ready);
const fr = await p.$$('.frame');
for (let i = 0; i < fr.length; i++) await fr[i].screenshot({ path: `${process.argv[3]}-${i + 1}.png` });
await b.close();
