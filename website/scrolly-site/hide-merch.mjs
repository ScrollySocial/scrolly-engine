// Take the merch shirts off the site (Mercedes 2026-12-29: "Want to remove the merch please"). Nothing is deleted.
// The 6 shirts, the home page's shirt section and the apparel page (/scrolly-shop/) go private, the Apparel menu item goes to draft, and "Shop" links to /shop/.
// The earned $1K Challenge shirt is not in the Merch category's published products and is left alone.
//   node hide-merch.mjs          dry run: shows what would change, and which pages still link to the shirts
//   node hide-merch.mjs --go     do it (saves the old values in ../backups/ first)
//   node hide-merch.mjs --undo ../backups/hide-merch-<time>.json     put it all back
import fs from 'fs';
import { wp, BASE } from './wp-client.mjs';
const SHIRTS = { 684: 'Earn Your Stripes', 719: 'Go Get', 750: 'Goal Digger', 696: 'Stay Wild', 671: 'Easy Tiger', 659: 'Tiger Face' };
const ok = (r, what) => { if (r.status >= 300) throw new Error(`${what}: ${r.status} ${JSON.stringify(r.json).slice(0, 200)}`); return r.json; };
const put = {
  product: async (id, b) => ok(await wp(`/wp-json/wc/v3/products/${id}`, { method: 'PUT', body: JSON.stringify(b) }), `product ${id}`),
  page: async (id, b) => ok(await wp(`/wp-json/wp/v2/pages/${id}`, { method: 'POST', body: JSON.stringify(b) }), `page ${id}`),
  menu: async (id, b) => ok(await wp(`/wp-json/wp/v2/menu-items/${id}`, { method: 'POST', body: JSON.stringify(b) }), `menu ${id}`),
};
const args = process.argv.slice(2);
if (args[0] === '--undo') {
  for (const c of JSON.parse(fs.readFileSync(args[1], 'utf8'))) { await put[c.kind](c.id, c.was); console.log('restored', c.kind, c.id, c.name); }
  process.exit(0);
}
const changes = [];
for (const [id, name] of Object.entries(SHIRTS)) {
  const p = ok(await wp(`/wp-json/wc/v3/products/${id}`), `product ${id}`);
  if (!p.name.includes(name) || !p.categories.some((c) => c.slug === 'merch')) throw new Error(`product ${id} is "${p.name}", expected the shirt "${name}"`);
  if (p.status !== 'private') changes.push({ kind: 'product', id: p.id, name: p.name, was: { status: p.status }, now: { status: 'private' } });
}
const others = ok(await wp('/wp-json/wc/v3/products?per_page=100&status=publish'), 'products').filter((p) => p.categories.some((c) => c.slug === 'merch') && !SHIRTS[p.id]);
for (const p of others) console.log(`NOTE: another published Merch product, left alone: ${p.id} ${p.name}`);
const pages = ok(await wp('/wp-json/wp/v2/pages?per_page=100&context=edit&status=publish,private'), 'pages');
const apparel = pages.find((p) => p.slug === 'scrolly-shop');
if (!apparel) throw new Error('page scrolly-shop not found');
const menu = ok(await wp('/wp-json/wp/v2/menu-items?per_page=100&context=edit&status=publish,draft'), 'menus');
for (const m of menu.filter((x) => x.status === 'publish' && /\/scrolly-shop\/?$/.test(x.url))) {
  const name = m.title.raw || m.title.rendered;
  if (name === 'Apparel') changes.push({ kind: 'menu', id: m.id, name, was: { status: 'publish' }, now: { status: 'draft' } });
  // a "page" menu item ignores its url field, so it becomes a custom link
  else if (name === 'Shop') changes.push({ kind: 'menu', id: m.id, name, was: { type: m.type, object: m.object, object_id: m.object_id, url: m.url, title: name }, now: { type: 'custom', url: BASE + '/shop/', title: name } });
  else console.log(`NOTE: menu item ${m.id} "${name}" also links to the apparel page`);
}
if (apparel.status !== 'private') changes.push({ kind: 'page', id: apparel.id, name: '/scrolly-shop/', was: { status: apparel.status }, now: { status: 'private' } });
// The home page's last section ("Less scrolling.") is only the shirts, so the whole section comes out.
const home = pages.find((p) => p.id === 161);
const without = home.content.raw.replace(/\s*<section class="hp-merch" id="products">[\s\S]*?<\/section>/, '');
if (without !== home.content.raw) {
  if (/scrolly-shop|\/product\//.test(without)) throw new Error('the home page still links to shirts outside its merch section');
  changes.push({ kind: 'page', id: 161, name: 'home page, shirt section removed', was: { content: home.content.raw }, now: { content: without } });
}
for (const c of changes) console.log(`${c.kind} ${c.id} ${c.name}: ${JSON.stringify(c.was).slice(0, 160)} -> ${JSON.stringify(c.now).slice(0, 160)}`);
for (const p of pages.filter((x) => x.status === 'publish' && x.id !== apparel.id && x.id !== 161)) {
  const hits = [...new Set(p.content.raw.match(/\/(?:scrolly-shop|product\/(?:earn-your-stripes|go-get-em-tiger|goal-digger|stay-wild|easy-tiger|tiger-face))\//g) || [])];
  if (hits.length) console.log(`STILL LINKS: page ${p.id} /${p.slug}/ -> ${hits.join(' ')}`);
}
if (args[0] !== '--go') { console.log('dry run, nothing changed'); process.exit(0); }
const file = `../backups/hide-merch-${new Date().toISOString().replace(/[:.]/g, '-')}.json`;
fs.writeFileSync(file, JSON.stringify(changes, null, 1));
for (const c of changes) { await put[c.kind](c.id, c.now); console.log('done', c.kind, c.id, c.name); }
console.log('undo with: node hide-merch.mjs --undo ' + file);
