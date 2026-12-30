// Take the $1K Club + Challenge and the SEO Site Audit off the site for now, and put the wholesale and subscription setups in the menu
// (Mercedes 2026-12-30: "temporarily remove"). Nothing is deleted.
//   node hide-1k-and-audit.mjs          dry run: shows what would change and what would still mention them
//   node hide-1k-and-audit.mjs --go     do it (saves the old values in ../backups/ first)
//   node hide-1k-and-audit.mjs --undo ../backups/hide-1k-audit-<time>.json     put it all back (the two new menu items go to draft)
// /1k-club/ forwards to the home page instead of going private, because live DM keywords and old posts still link to it.
import fs from 'fs';
import { wp, BASE } from './wp-client.mjs';
const api = { page: (id) => `/wp-json/wp/v2/pages/${id}`, product: (id) => `/wp-json/wc/v3/products/${id}`, menu: (id) => `/wp-json/wp/v2/menu-items/${id}` };
const ok = (r, what) => { if (r.status >= 300) throw new Error(`${what}: ${r.status} ${JSON.stringify(r.json).slice(0, 200)}`); return r.json; };
const put = async (k, id, b) => ok(await wp(api[k](id), { method: k === 'product' ? 'PUT' : 'POST', body: JSON.stringify(b) }), `${k} ${id}`);
const [mode, file] = process.argv.slice(2);
if (mode === '--undo') {
  for (const c of JSON.parse(fs.readFileSync(file, 'utf8'))) { await put(c.kind, c.id, c.was); console.log('restored', c.kind, c.id, c.name); }
  process.exit(0);
}
const pages = ok(await wp('/wp-json/wp/v2/pages?per_page=100&context=edit&status=publish,private'), 'pages');
const menu = ok(await wp('/wp-json/wp/v2/menu-items?per_page=100&context=edit&status=publish,draft'), 'menu');
const changes = [];
const status = (kind, x, name, to) => { if (x.status !== to) changes.push({ kind, id: x.id, name, was: { status: x.status }, now: { status: to } }); };
// every replacement must match exactly once, so a page someone else changed stops the run instead of being half edited
const edit = (id, reps) => {
  const p = pages.find((x) => x.id === id); let c = p.content.raw;
  for (const [a, b] of reps) { const n = c.split(a).length - 1; if (n !== 1) throw new Error(`page ${id}: found ${n} times: ${a.slice(0, 80)}`); c = c.replace(a, () => b); }
  changes.push({ kind: 'page', id, name: '/' + p.slug + '/ text', was: { content: p.content.raw }, now: { content: c } });
};
const cut = (id, re) => { const m = pages.find((x) => x.id === id).content.raw.match(re); if (!m) throw new Error(`page ${id}: no match for ${re}`); return m[0]; };

// menu: Clubs & Challenges + its $1K link, and SEO Audit
for (const [id, t] of [[133, 'Clubs & Challenges'], [321, 'Make your first $1k'], [329, 'SEO Audit']]) {
  const m = menu.find((x) => x.id === id);
  if (m.title.raw.replace('&amp;', '&') !== t) throw new Error(`menu ${id} is "${m.title.raw}"`);
  status('menu', m, t, 'draft');
}
const NEW = [['Wholesale Setup', '/#wholesale', 14], ['Subscription Setup', '/#subscription', 15]];
// home page: the $1K box out; each setup card gets its own address for the menu
edit(161, [
  [cut(161, /<div class="hw-chal">[\s\S]*?<\/a><\/div>/), ''],
  ['<div class="hw-two"><article class="hw-card">', '<div class="hw-two"><article class="hw-card" id="wholesale" style="scroll-margin-top:110px">'],
  ['</article><article class="hw-card">', '</article><article class="hw-card" id="subscription" style="scroll-margin-top:110px">'],
]);
const club = pages.find((p) => p.id === 291);
changes.push({ kind: 'page', id: 291, name: '/1k-club/ forwards home', was: { content: club.content.raw }, now: { content: '<!-- wp:html -->\n<section style="text-align:center;padding:80px 20px"><h1>This page has moved.</h1><p style="margin-top:22px"><a href="/">Go to the home page</a></p></section><script>location.replace(\'/\')</script>\n<!-- /wp:html -->' } });
for (const id of [16, 316]) status('page', pages.find((p) => p.id === id), id === 16 ? '/seo-site-audit/' : '/seo-tools/ (only sold the audit)', 'private');
for (const [id, n] of [[24, 'SEO Site Audit'], [279, '$1K Club']]) {
  const p = ok(await wp(api.product(id)), 'product ' + id);
  if (p.name !== n) throw new Error(`product ${id} is "${p.name}"`);
  status('product', p, n, 'private');
}
// calculators: the two $1K cards out, Chat Manager stays
for (const id of [1132, 1151, 1152, 1153, 1154, 1155, 1156, 1157, 1158, 1159, 1479]) {
  edit(id, [[cut(id, /<li><div class="amt">\$1K<small>Club<\/small>[\s\S]*?<\/li><li><div class="amt">\$1K<small>Challenge<\/small>[\s\S]*?<\/li>/), ''],
    ['<ul class="cdir-clubs">', '<ul class="cdir-clubs" style="grid-template-columns:1fr">'], ['href="/#clubs"', 'href="/#homework"']]);
}
edit(119, [[cut(119, /<li><strong>The \$1K Club:<\/strong>[\s\S]*?<\/li><li><strong>The Challenges:<\/strong>[\s\S]*?<\/li>/), ''],
  ['a personalized <a href="/seo-site-audit/">SEO Site Audit</a> and <a href="/calculators/">', '<a href="/calculators/">']]);
edit(312, [[cut(312, /<a class="card" href="\/seo-site-audit\/">[\s\S]*?<\/a>/), ''], [cut(312, /<section class="cat-end[\s\S]*?<\/section>/), '']]);
// quizzes: their last screen offers the $1K Club from inside the plugin's frame, so the page hides that box
for (const [id, sc] of [[1254, '[scrolly_next_move_quiz]'], [1249, '[scrolly_offer_finder]']]) {
  edit(id, [[sc, sc + `\n\n<!-- wp:html --><script>(function(){function h(f){try{var d=f.contentDocument;if(!d||!d.head||d.getElementById('no1k'))return;var s=d.createElement('style');s.id='no1k';s.textContent='#club-panel,#club-link{display:none!important}';d.head.appendChild(s)}catch(e){}}[].forEach.call(document.querySelectorAll('.scrolly-tool-embed iframe'),function(f){f.addEventListener('load',function(){h(f)});h(f)})})();</script><!-- /wp:html -->`]]);
}

for (const c of changes) console.log(`${c.kind} ${c.id} ${c.name}: ${c.now.status ? c.was.status + ' -> ' + c.now.status : c.was.content.length + ' -> ' + c.now.content.length + ' characters'}`);
for (const [t, u] of NEW) console.log('new menu item under Shop:', t, u);
for (const p of pages) {
  const c = changes.filter((x) => x.kind === 'page' && x.id === p.id); if ((c.find((x) => x.now.status)?.now.status || p.status) !== 'publish') continue;
  const hits = [...new Set((c.find((x) => x.now.content)?.now.content || p.content.raw).match(/\/1k-club\/|\/1k-challenge\/|\/seo-site-audit\/|\/seo-tools\/|\/#clubs|\$1K (?:Club|Challenge)|SEO (?:Site )?Audits?/gi) || [])];
  if (hits.length) console.log(`STILL MENTIONS: page ${p.id} /${p.slug}/ -> ${hits.join(', ')}`);
}
if (mode !== '--go') { console.log('dry run, nothing changed'); process.exit(0); }
const out = `../backups/hide-1k-audit-${new Date().toISOString().replace(/[:.]/g, '-')}.json`;
const save = () => fs.writeFileSync(out, JSON.stringify(changes, null, 1)); save();
for (const c of [...changes]) { await put(c.kind, c.id, c.now); console.log('done', c.kind, c.id, c.name); }
for (const [t, u, o] of NEW) {
  let m = menu.find((x) => x.title.raw === t);
  const body = { title: t, url: BASE + u, type: 'custom', status: 'publish', menus: 18, parent: 328, menu_order: o };
  m = ok(await wp(m ? api.menu(m.id) : '/wp-json/wp/v2/menu-items', { method: 'POST', body: JSON.stringify(body) }), t);
  changes.push({ kind: 'menu', id: m.id, name: t, was: { status: 'draft' } }); save(); console.log('menu item', m.id, t);
}
console.log('undo with: node hide-1k-and-audit.mjs --undo ' + out);
