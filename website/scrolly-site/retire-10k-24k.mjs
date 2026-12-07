// Retire the $10K and $24K Clubs from the live site (Mercedes 2026-12-07, "hide + redirect"; vault
// brand/direction-2026-12-copy-my-homework.md). Hide, not delete: every page's live content is backed up first and can be put back.
// - Pages 304 (/10k-club/) and 306 (/24k-club/) become a short "moved" stub that forwards to /1k-club/.
// - Pages 305/307 (old Challenge forwards) now forward to /1k-club/#join.
// - Main Menu items 323/325 go to draft; earned shirt products 634 ($10K) / 774 ($24K) go private.
// - About (119) and Refund (66) lose their $10K/$24K mentions (same wording as content/legal/*.html).
// Homepage and calculators are published from source separately (node publish.mjs home calculators ...).
// The PHP redirects snippet (chrome/redirects-snippet.php) also maps 304-307 once Mercedes pastes it.
// Usage: node retire-10k-24k.mjs [--dry]
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { wp } from './wp-client.mjs';
const here = path.dirname(fileURLToPath(import.meta.url));
const dry = process.argv.includes('--dry');
const ok = (r, what) => { if (r.status >= 300) throw new Error(`${what}: ${r.status} ${JSON.stringify(r.json).slice(0, 200)}`); return r; };

const stub = (to, label) => `<!-- wp:html -->
<section style="text-align:center;padding:80px 20px"><h1>This page has moved.</h1><p style="margin-top:22px"><a href="${to}">${label}</a></p></section><script>location.replace('${to}')</script>
<!-- /wp:html -->`;

const REPLACE = { 304: stub('/1k-club/', 'See the $1K Club'), 306: stub('/1k-club/', 'See the $1K Club') };
const EDITS = {
  305: [["location.replace('/10k-club/#join')", "location.replace('/1k-club/#join')"], ['href="/10k-club/#join"', 'href="/1k-club/#join"'],
    ['See the $10K Club + Challenge', 'See the $1K Club + Challenge'], ['The $10K Challenge lives', 'The Challenge lives']],
  307: [["location.replace('/24k-club/#join')", "location.replace('/1k-club/#join')"], ['href="/24k-club/#join"', 'href="/1k-club/#join"'],
    ['See the $24K Club + Challenge', 'See the $1K Club + Challenge'], ['The $24K Challenge lives', 'The Challenge lives']],
  119: [['<li><strong>The Clubs:</strong> a step-by-step plan toward a revenue goal. Start with the <a href="/1k-club/">$1K Club</a>. The $10K and $24K Clubs are coming soon.</li>',
    '<li><strong>The $1K Club:</strong> a step-by-step plan toward your first $1,000. Start with the <a href="/1k-club/">$1K Club</a>, and add the Challenge when you want a deadline.</li>']],
  66: [['This includes the $1K, $10K and $24K Clubs and Challenges, downloadable', 'This includes the $1K Club and Challenge, downloadable']],
};
const MENU_ITEMS = [323, 325];
const PRODUCTS = [634, 774];

const backupDir = path.join(here, '..', 'backups', 'pages');
fs.mkdirSync(backupDir, { recursive: true });
const stamp = new Date().toISOString().replace(/[:.]/g, '-');
const newContent = {};
for (const id of [...Object.keys(REPLACE), ...Object.keys(EDITS)]) {
  let c = ok(await wp(`/wp-json/wp/v2/pages/${id}?context=edit`), `read ${id}`).json.content.raw;
  if (!dry) fs.writeFileSync(path.join(backupDir, `${id}-${stamp}.html`), c);
  if (REPLACE[id]) { newContent[id] = REPLACE[id]; console.log(`page ${id}: will become a forward to /1k-club/`); continue; }
  for (const [from, to] of EDITS[id]) {
    const n = c.split(from).length - 1;
    if (n !== 1) throw new Error(`page ${id}: expected 1 match, found ${n} for ${from.slice(0, 60)}`);
    c = c.replace(from, to);
  }
  if (/\$10K|\$24K|10k-club|24k-club/i.test(c)) throw new Error(`page ${id} still mentions $10K/$24K`);
  newContent[id] = c;
  console.log(`page ${id}: edits match`);
}
if (dry) { console.log('dry run, nothing changed'); process.exit(0); }
console.log('backups:', backupDir, stamp);

for (const [id, content] of Object.entries(newContent)) {
  const r = ok(await wp(`/wp-json/wp/v2/pages/${id}`, { method: 'POST', body: JSON.stringify({ content }) }), `update ${id}`);
  console.log(`page ${id} ${r.json.slug}: updated`);
}
for (const id of MENU_ITEMS) {
  const r = ok(await wp(`/wp-json/wp/v2/menu-items/${id}`, { method: 'POST', body: JSON.stringify({ status: 'draft' }) }), `menu item ${id}`);
  console.log(`menu item ${id} ${r.json.title?.rendered}: ${r.json.status}`);
}
for (const id of PRODUCTS) {
  const r = ok(await wp(`/wp-json/wc/v3/products/${id}`, { method: 'PUT', body: JSON.stringify({ status: 'private' }) }), `product ${id}`);
  console.log(`product ${id} ${r.json.name}: ${r.json.status}`);
}
