// "Copy my homework" launch (Mercedes's OK 2026-12-29). Backs up everything it touches first, then publishes.
//   node go-live-2026-12-29.mjs --backup            save the live values only
//   node go-live-2026-12-29.mjs --go <backup.json>  publish home page, SEO Site Audit text and menu (fonts + footer: chrome/install-chrome.mjs)
//   node go-live-2026-12-29.mjs --undo <backup.json>  put every old value back
import fs from 'fs';
import { wp } from './wp-client.mjs';
const [mode, file] = process.argv.slice(2);
const ids = JSON.parse(fs.readFileSync('chrome/ids.json', 'utf8'));
const api = { page: (id) => `/wp-json/wp/v2/pages/${id}`, product: (id) => `/wp-json/wc/v3/products/${id}`, menu: (id) => `/wp-json/wp/v2/menu-items/${id}` };
const ok = (r, what) => { if (r.status >= 300) throw new Error(`${what}: ${r.status} ${JSON.stringify(r.json).slice(0, 200)}`); return r.json; };
const get = async (k, id) => ok(await wp(api[k](id) + '?context=edit'), `${k} ${id}`);
const put = async (k, id, b) => ok(await wp(api[k](id), { method: k === 'product' ? 'PUT' : 'POST', body: JSON.stringify(b) }), `${k} ${id}`);
if (mode === '--backup') {
  const out = [];
  for (const id of [ids.css, ids.js, ids.logo, 161]) out.push({ kind: 'page', id, was: { content: (await get('page', id)).content.raw } });
  out.push({ kind: 'product', id: 24, was: { short_description: (await get('product', 24)).short_description } });
  out.push({ kind: 'menu', id: 327, was: { status: (await get('menu', 327)).status } });
  for (const b of out) if (!Object.values(b.was)[0]) throw new Error(`empty backup for ${b.kind} ${b.id}`);
  const f = `../backups/go-live-${new Date().toISOString().replace(/[:.]/g, '-')}.json`;
  fs.writeFileSync(f, JSON.stringify(out, null, 1));
  console.log(f, out.map((b) => `${b.kind} ${b.id}: ${Object.values(b.was)[0].length}`).join(', '));
} else if (mode === '--undo') {
  for (const b of JSON.parse(fs.readFileSync(file, 'utf8'))) { await put(b.kind, b.id, b.was); console.log('restored', b.kind, b.id); }
} else if (mode === '--go') {
  const saved = JSON.parse(fs.readFileSync(file, 'utf8'));
  const was = (k, id) => Object.values(saved.find((b) => b.kind === k && b.id === id).was)[0];
  const html = fs.readFileSync('dist/home-v4.html', 'utf8');
  if (/\.\.\/assets/.test(html) || (html.match(/uploads\/[^"')]*hw-/g) || []).length < 5) throw new Error('home page pictures are not uploaded yet');
  if ((await get('page', 161)).content.raw !== was('page', 161)) throw new Error('home page changed since the backup');
  const text = was('product', 24).replace(/<img[^>]*wp-image-788[^>]*>/, '');
  if (text === was('product', 24)) throw new Error('old audit picture not found');
  await put('page', 161, { content: html }); console.log('home page published');
  await put('product', 24, { short_description: text }); console.log('SEO Site Audit picture removed');
  await put('menu', 327, { status: 'draft' }); console.log('Digital Products out of the menu');
}
