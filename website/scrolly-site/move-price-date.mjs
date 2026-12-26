// Moves the Chat Manager intro price deadline on the live site (pages, posts, product 1764 text and Woo sale end).
// Backs up everything it changes to ../backups/pages first. Usage: node move-price-date.mjs [--live]
// 2026-12-26 Mercedes: no date anywhere until she decides one. When she does, edit SWAPS + SALE_END ('' = no end date).
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { wp } from './wp-client.mjs';
const live = process.argv.includes('--live');
const SALE_END = '';
const SWAPS = [
  ['until January 31 (goes up to $75 on February 1)', '(intro price)'],
  ['$49 until January 31, goes up to $75 on February 1', '$49 intro price'],
  ['Intro price · goes up to $75 on February 1', 'Intro price'],
  ['one-time until January 31. It goes up to $75 on February 1.', 'one-time, at the intro price.'],
];
const LEFT = /.{0,70}(January 1\b|December 31|in December|December price|January 31|February 1\b|goes up to).{0,50}/g;
const dir = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'backups', 'pages');
const stamp = new Date().toISOString().replace(/[:.]/g, '-');
const swap = (t) => SWAPS.reduce((a, [x, y]) => a.split(x).join(y), t);
for (const type of ['pages', 'posts']) {
  for (let page = 1; ; page++) {
    const { status, json } = await wp(`/wp-json/wp/v2/${type}?per_page=50&page=${page}&status=publish,private&context=edit&_fields=id,slug,content,excerpt`);
    if (status !== 200 || !Array.isArray(json)) { if (page === 1) console.log(type, 'list failed', status); break; }
    for (const p of json) {
      const raw = p.content.raw || '', next = swap(raw), hits = SWAPS.reduce((n, [x]) => n + raw.split(x).length - 1, 0);
      const left = next.match(LEFT) || [];
      if (hits || left.length) console.log(`${type} ${p.id} ${p.slug}: ${hits} to change; other date mentions: ${JSON.stringify(left)}`);
      if (!live || next === raw) continue;
      fs.writeFileSync(path.join(dir, `${type}-${p.id}-${stamp}.html`), raw);
      const r = await wp(`/wp-json/wp/v2/${type}/${p.id}`, { method: 'POST', body: JSON.stringify({ content: next }) });
      console.log('   saved', r.status, 'matches what was sent:', r.json?.content?.raw === next);
    }
    if (json.length < 50) break;
  }
}
const pr = (await wp('/wp-json/wc/v3/products/1764')).json;
console.log('product 1764', { sale: pr.sale_price, regular: pr.regular_price, from: pr.date_on_sale_from, to: pr.date_on_sale_to }, 'text mentions:', JSON.stringify((pr.description + pr.short_description).match(LEFT) || []));
if (live) {
  fs.writeFileSync(path.join(dir, `product-1764-${stamp}.json`), JSON.stringify({ description: pr.description, short_description: pr.short_description, date_on_sale_to: pr.date_on_sale_to }, null, 1));
  const r = await wp('/wp-json/wc/v3/products/1764', { method: 'PUT', body: JSON.stringify({ date_on_sale_to: SALE_END, description: swap(pr.description), short_description: swap(pr.short_description) }) });
  console.log('   saved', r.status, { sale: r.json.sale_price, regular: r.json.regular_price, to: r.json.date_on_sale_to, onSale: r.json.on_sale });
}
