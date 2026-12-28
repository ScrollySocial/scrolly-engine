// Puts the current Chat Manager kit zip and the customer videos on product 1764 (WooCommerce → My Account → Downloads).
//   node chat-manager-downloads.mjs         shows what customers have now and what they'd get (changes nothing)
//   node chat-manager-downloads.mjs --go    uploads and switches the downloads over
//   ... --go --media ,,2392        uses files already uploaded, in FILES order, blank = upload it (the site answers 502 on a big video, but
//                                  the file usually arrived: find its id in the media library). Compared byte for byte.
// Existing download ids never change, so past buyers keep access. Old media stays in the library.
import fs from 'fs';
import path from 'path';
import https from 'https';
import { randomBytes, createHash } from 'crypto';
import { fileURLToPath } from 'url';
import { wp, BASE } from './wp-client.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const KIT = path.join(ROOT, 'automation/n8n-comments/kit');
const version = fs.readFileSync(path.join(KIT, 'VERSION'), 'utf8').trim();
// match: finds the download already on the product, so running this again replaces it instead of adding a second one.
// Customers see them in this order.
const FILES = [
  { match: /^Start here: Welcome/, name: 'Start here: Welcome (3 min video)', file: path.join(ROOT, 'automation/customer-videos/welcome/renders/welcome-preview-1-small.mp4'), slug: 'Chat-Manager-Welcome', type: 'video/mp4' },
  { match: /^Chat Manager \d/, name: `Chat Manager ${version}`, file: path.join(KIT, `dist/chat-manager-${version}.zip`), slug: `Chat-Manager-${version}`, type: 'application/zip' },
  { match: /^Video: You can just ask/, name: 'Video: You can just ask (1 min)', file: path.join(ROOT, 'automation/customer-videos/video-2/renders/video-2-preview-2.mp4'), slug: 'Chat-Manager-You-Can-Just-Ask', type: 'video/mp4' },
];
const env = Object.fromEntries(fs.readFileSync(path.join(ROOT, 'automation/.env'), 'utf8').split(/\r?\n/)
  .map((l) => l.match(/^([A-Z_0-9]+)=(.*)$/)).filter(Boolean).map((m) => [m[1], m[2].replace(/^["']|["']$/g, '')]));
const auth = 'Basic ' + Buffer.from(env.WP_LIVE_APP_USER + ':' + env.WP_LIVE_APP_PASSWORD).toString('base64');
const upload = (name, type, body) => new Promise((ok, fail) => {
  const req = https.request(BASE + '/wp-json/wp/v2/media', { method: 'POST', timeout: 30 * 60 * 1000, headers: { Authorization: auth,
    'Content-Type': type, 'Content-Disposition': `attachment; filename="${name}"`, 'Content-Length': body.length } }, (res) => {
    let t = ''; res.on('data', (c) => (t += c)); res.on('end', () => { let j = t; try { j = JSON.parse(t); } catch {} ok({ status: res.statusCode, json: j }); });
  });
  req.on('timeout', () => req.destroy(new Error('upload timed out'))); req.on('error', fail); req.end(body);
});

const reuse = process.argv.includes('--media') ? process.argv[process.argv.indexOf('--media') + 1].split(',') : [];
const hash = (b) => createHash('sha256').update(b).digest('hex');
const go = process.argv.includes('--go');
const p = await wp('/wp-json/wc/v3/products/1764');
if (p.status !== 200) throw new Error(`product 1764: ${p.status}`);
console.log(`NOW   ${p.json.downloads.map((d) => d.name).join(' | ')}`);
const downloads = p.json.downloads.map(({ id, name, file }) => ({ id, name, file }));
for (const f of FILES) {
  const body = fs.readFileSync(f.file);
  const old = downloads.find((d) => f.match.test(d.name));
  console.log(`${go ? 'UPLOAD' : 'WOULD'} ${old ? `replace "${old.name}" with` : 'add'} "${f.name}" (${(body.length / 1e6).toFixed(1)} MB)`);
  if (!go) continue;
  const id = reuse[FILES.indexOf(f)];
  const up = id ? await wp(`/wp-json/wp/v2/media/${id}`) : await upload(`${f.slug}-${randomBytes(5).toString('hex')}${path.extname(f.file)}`, f.type, body);
  if (!up.json.id) throw new Error(`upload failed: ${up.status} ${JSON.stringify(up.json).slice(0, 200)}`);
  const live = Buffer.from(await (await fetch(up.json.source_url)).arrayBuffer());
  if (hash(live) !== hash(body)) throw new Error(`media ${up.json.id}: the file on the site (${live.length} bytes) isn't the one here (${body.length})`);
  console.log(`      media ${up.json.id}, identical to the file here`);
  if (old) Object.assign(old, { name: f.name, file: up.json.source_url });
  else downloads.push({ name: f.name, file: up.json.source_url });
}
if (go) {
  const rank = (d) => { const i = FILES.findIndex((f) => f.match.test(d.name)); return i < 0 ? FILES.length : i; };
  downloads.sort((x, y) => rank(x) - rank(y));
  const put = await wp('/wp-json/wc/v3/products/1764', { method: 'PUT', body: JSON.stringify({ downloads }) });
  const now = put.json.downloads || [];
  const ok = now.length === downloads.length && downloads.every((d, i) => now[i].file === d.file && now[i].name === d.name && (!d.id || now[i].id === d.id));
  console.log(`DONE  PUT ${put.status}: ${now.map((d) => d.name).join(' | ')} ${ok ? '(checked)' : 'MISMATCH'}`);
  if (!ok) process.exitCode = 1;
}
