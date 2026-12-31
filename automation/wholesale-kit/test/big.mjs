// The big shop (300 products, 60 of them shirts in sizes and colors): rules, mixing, minimums, stock, accounts.
//   node test/big.mjs <shop folder>            all four groups side by side, each on its own copy (ports 8866 to 8869)
//   node test/big.mjs <shop folder> <group>    one group (prices, orders, owner, again). Needs the big shop, see README.md
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { spawn } from 'node:child_process';
import { shopOn } from './lib.mjs';
const GROUPS = { prices: 8866, orders: 8867, owner: 8868, again: 8869 }, shop = process.argv[2], group = process.argv[3];
if (!group) {
  const codes = await Promise.all(Object.keys(GROUPS).map((g) => new Promise((done) => {
    const c = spawn(process.execPath, [process.argv[1], shop, g]); let out = '';
    c.stdout.on('data', (d) => (out += d)); c.stderr.on('data', (d) => (out += d));
    c.on('close', (code) => { console.log(`== ${g}\n${out}`); done(code); });
  })));
  process.exit(codes.some(Boolean) ? 1 : 0);
}
const B = `http://localhost:${GROUPS[group]}`, { Shopper, state } = shopOn(B);
let pass = 0, fail = 0;
const ok = (name, good, extra) => { good ? pass++ : fail++; console.log(`${good ? 'PASS' : 'FAIL'}  ${name}${good ? '' : '   got: ' + JSON.stringify(extra)?.slice(0, 700)}`); };
const ADMIN = '/wp-admin/admin.php?page=wholesale-order-page';
await state('opt', { t_decline: 0, wop_tax_blocked: [], wop_settings: {} }); await state('reset');
const owner = new Shopper(); await owner.go('/wp-login.php'); await owner.go('/wp-login.php', { method: 'POST', body: new URLSearchParams({ log: 'admin', pwd: 'test-only-pass', testcookie: '1' }) });
const nonce = (await owner.html(ADMIN)).match(/name="_wpnonce" value="([^"]+)"/)[1];
const load = async (json) => { await owner.go(ADMIN, { method: 'POST', body: new URLSearchParams({ wop_do: 'load', _wpnonce: nonce, wop_json: JSON.stringify(json) }) }); return owner.html(ADMIN); };
const getDetails = async () => (await owner.go(`${ADMIN}&wop_do=details&_wpnonce=${nonce}`)).json();
let d = await getDetails();
ok('shop details list all 300 products and every size and color', new Set(d.products.map((p) => p.product)).size >= 300 && d.products.length > 1300, d.products.length);
const id = (name) => d.products.find((p) => p.name === name)?.id;
const main = (name) => d.products.find((p) => p.name.startsWith(name))?.product;
const shirt = (s, c, n = 'Fig Shirt No. 1') => d.products.find((p) => p.name === `${n} - ${s}, ${c}`)?.id;
const S = { include: 'all', discount: 50, set_size: 6, min_sets: 1, min_total: 0, made_to_order: false, keep_back: 0, accounts: 'optional', shipping: 'sets', ship_base: 10, ship_per_set: 2, piece: 'piece', pieces: 'pieces',
  categories: [{ name: 'Home', discount: 40, min: 24 }, { name: 'Diffusers', discount: 30 }, { name: 'Shirts', set: 12, mix: 'yes' }, { name: 'Jewelry', include: 'no' }, { name: 'Cards', set: 1 }],
  products: [{ name: 'Fig Soap No. 1', price: 3.25, min: 18 }, { name: 'Pine Soap No. 1', price: '25%' }, { name: 'Rose Soap No. 1', include: 'no' }, { name: 'Lemon Soap No. 1', include: 'only' }, { name: 'Fig Jewelry No. 1', include: 'yes' }, { id: shirt('S', 'Navy', 'Pine Shirt No. 1'), price: 10 }, { id: shirt('M', 'Navy', 'Pine Shirt No. 1'), include: 'no' }] };
ok('a wrong category name is refused', /No category found/.test(await load({ ...S, categories: [{ name: 'Nope', discount: 5 }] })));
const saved = await load(S);
ok('rules load: everything except jewelry and one soap', /26\d products on the wholesale page/.test(saved), saved.match(/id="wop-checklist"[\s\S]{0,900}/)?.[0]);
console.log('      ' + saved.match(/\d+ products on the wholesale page/)?.[0]);
const back = (await getDetails()).settings_now;
ok('saved rules come back out the same', back.categories.length === 5 && back.products.length === 8 && back.discount === 50, back);
await owner.go(`${ADMIN}&wop_do=page&_wpnonce=${nonce}`); await state('page&id=' + (await owner.html(ADMIN)).match(/post=(\d+)&(?:amp;|#038;)?action=edit/)[1]);
const guest = new Shopper(); await guest.html('/wholesale/'); const t0 = Date.now(), page = await guest.html('/wholesale/'); const ms = Date.now() - t0;
console.log(`      wholesale page: ${ms} ms, ${Math.round(page.length / 1024)} KB, ${(page.match(/name="sets\[/g) || []).length} boxes`);
ok('page has the grid, search, categories, suggested retail and a barcode', /class="wop-grid"/.test(page) && /data-find=|data-find>/.test(page) && /data-show="\d+"/.test(page) && /Suggested retail \$28/.test(page) && /Barcode 036000291452/.test(page));
ok('left-out products are not on the page', !/Rose Soap No\. 1/.test(page) && !/Pine Jewelry No\. 1/.test(page) && /Fig Jewelry No\. 1/.test(page));
const price = async (sets) => { const s = new Shopper(), r = await s.order(sets), c = await s.api('/cart'); return { r: r.errors, items: c.items?.map((i) => [i.quantity, +i.prices.price / 100]) , t: c.totals }; };
let r;
if (group === 'prices') {
r = await price({ [id('Mint Soap No. 1')]: 1 }); ok('shop rule: 50% off retail', r.items?.[0]?.[1] === 8.5 && r.items[0][0] === 6, r);
r = await price({ [id('Fig Candle No. 1')]: 4 }); ok('category rule from the parent category: 40% off $8', r.items?.[0]?.[1] === 4.8, r);
r = await price({ [id('Fig Diffuser No. 1')]: 4 }); ok('the closer category wins: 30% off', r.items?.[0]?.[1] === 5.6, r);
r = await price({ [id('Fig Soap No. 1')]: 3 }); ok('the product\'s own price wins', r.items?.[0]?.[1] === 3.25, r);
r = await price({ [id('Pine Soap No. 1')]: 1 }); ok('a product\'s own percent wins: 25% off $9', r.items?.[0]?.[1] === 6.75, r);
r = await price({ [shirt('S', 'Navy', 'Pine Shirt No. 1')]: 12 }); ok('one size with its own price', r.items?.[0]?.[1] === 10, r);
r = await price({ [id('Fig Card No. 1')]: 7 }); ok('set of 1: any number can be ordered', r.items?.[0]?.[0] === 7, r);
r = await price({ [id('Fig Candle No. 1')]: 1 }); ok('category minimum stops a small order', /minimum for Home is 24. You picked 6/.test(r.r[0]), r.r);
r = await price({ [id('Fig Candle No. 1')]: 2, [id('Fig Diffuser No. 1')]: 2 }); ok('products in the category count together', !r.r.length && r.items.length === 2, r);
r = await price({ [id('Fig Soap No. 1')]: 2 }); ok('product minimum stops a small order', /minimum for Fig Soap No. 1 is 18. You picked 12/.test(r.r[0]), r.r);
r = await price({ [shirt('S', 'Navy')]: 3, [shirt('M', 'Cream')]: 4, [shirt('2XL', 'Black')]: 5 }); ok('12 shirts in mixed sizes: $14 and $16 each', !r.r.length && JSON.stringify(r.items) === '[[3,14],[4,14],[5,16]]', r);
r = await price({ [shirt('S', 'Navy')]: 3, [shirt('M', 'Cream')]: 8 }); ok('11 mixed shirts: told to add 1 more', /add 1 more/.test(r.r[0]), r.r);
r = await price({ [shirt('S', 'Navy')]: 6, [shirt('S', 'Navy', 'Rose Shirt No. 1')]: 6 }); ok('two different shirts can\'t share a set', r.r.length >= 2, r.r);
r = await price({ [id('Rose Soap No. 1')]: 1 }); ok('a left-out product sent by hand is refused', /isn't sold wholesale any more/.test(r.r[0]), r.r);
{ const f = new Shopper(), h = await f.html('/wholesale/'), b = new FormData(); b.set('wop_order', '1'); b.set('_wop_order', h.match(/name="_wop_order" value="([^"]+)"/)[1]); b.set(`sets[${id('Fig Card No. 1')}]`, '5'); const res = await f.go('/wholesale/', { method: 'POST', body: b }); ok('a form cut short by the server is refused, not half ordered', res.status === 200 && /too long for our website/.test(await res.text())); }
}
if (group === 'orders') {
{ const s = new Shopper(); await s.order({ [shirt('S', 'Navy')]: 3, [shirt('M', 'Cream')]: 9 }); const c = await s.cart(); ok('mixed set ships as 1 set: $10 + $2', c.totals.total_shipping === '1200', c.totals);
  const o = await state('order&id=' + (await s.pay('mix@example.test')).order_id); ok('mixed order is paid and says so on the order', o.status === 'processing' && o.items[0][3] === 'mixed sets of 12', o);
  const s2 = new Shopper(); await s2.order({ [shirt('S', 'Navy')]: 3, [shirt('M', 'Cream')]: 9 }); const c2 = await s2.cart(); await s2.api('/cart/update-item', { key: c2.items[0].key, quantity: 2 }); const bad = await s2.pay('mix@example.test'); ok('a mixed set broken in the cart cannot be paid for', bad.status >= 400 && /comes in sets of 12/.test(JSON.stringify(bad)), bad); }
// ---- stock kept back ----
await load({ ...S, keep_back: 10 });
r = await price({ [id('Fig Mug No. 1')]: 2 }); ok('20 in stock, 10 kept back: 12 is too many', /only have 10/.test(r.r[0]), r.r);
r = await price({ [id('Fig Mug No. 1')]: 1 }); ok('...6 is fine', !r.r.length && r.items[0][0] === 6, r);
{ const s = new Shopper(); await s.order({ [id('Fig Mug No. 1')]: 1 }); const c = await s.cart(); await s.api('/cart/update-item', { key: c.items[0].key, quantity: 18 }); const p = await s.pay('m@example.test'); ok('...and the cart can\'t go past it', p.status >= 400, p); }
{ const s = new Shopper(); await s.api('/cart'); const c = await s.api('/cart/add-item', { id: id('Fig Mug No. 1'), quantity: 15 }); ok('regular customers can still buy the ones kept back', c.items?.[0]?.quantity === 15, c); }
// ---- accounts ----
const mail = `new${Date.now()}@example.test`;
{ const s = new Shopper(); await s.order({ [id('Fig Card No. 1')]: 5 }); const o = await s.pay('guest' + mail); ok('optional: a guest can order without an account', o.payment_result?.payment_status === 'success' && !o.customer_id, o); }
await load({ ...S, accounts: 'required' });
{ const s = new Shopper(); await s.order({ [id('Fig Card No. 1')]: 5 }); const o = await s.pay(mail); ok('required: ordering makes the account', o.payment_result?.payment_status === 'success' && o.customer_id > 0, o);
  const my = await s.html('/my-account/'); ok('they are logged in, with a Wholesale link in My Account', /customer-logout/.test(my) && />\s*Wholesale\s*</.test(my));
  const s2 = new Shopper(); await s2.order({ [id('Fig Card No. 1')]: 5 }); const again = await s2.pay(mail); ok('the same email has to log in next time', again.status >= 400 && /log in/i.test(JSON.stringify(again)), again);
  const s3 = new Shopper(); await s3.order({ [id('Fig Card No. 1')]: 5 }); const c = await s3.payClassic('classic' + mail); ok('required: works on the classic checkout too', c.result === 'success', c);
  const s4 = new Shopper(); await s4.api('/cart'); await s4.api('/cart/add-item', { id: id('Fig Card No. 1'), quantity: 1 }); const o4 = await s4.pay('r' + mail); ok('regular customers still don\'t need an account', o4.payment_result?.payment_status === 'success' && !o4.customer_id, o4); }
}
if (group === 'again') {
const mail = `new${Date.now()}@example.test`; await load({ ...S, accounts: 'required' });
{ const s = new Shopper(); await s.order({ [id('Fig Card No. 1')]: 5 }); await s.pay(mail);
  const past = async (who, q = '') => JSON.parse((await who.html('/wholesale/' + q)).match(/data-past="([^"]*)"/)[1].replace(/&quot;/g, '"').replace(/&#0?39;/g, "'").replace(/&amp;/g, '&'));
  await s.order({ [shirt('S', 'Navy')]: 5, [shirt('M', 'Cream')]: 7, [id('Mint Soap No. 1')]: 2, [id('Fig Card No. 1')]: 0 }); const o2 = await s.pay(mail), list0 = await s.html('/my-account/orders/'), p = await Promise.all([...new Set([...list0.matchAll(/wop_again=(\d+)/g)].map((m) => m[1]))].map((n) => past(s, '?wop_again=' + n)));
  ok('order again: both past orders are in My Account, newest first', p.length === 2 && p[0].id === o2.order_id && p[1].picks[id('Fig Card No. 1')] === 5, p);
  ok('order again: pieces for mixed sets, sets for the rest', p[0].picks[shirt('S', 'Navy')] === 5 && p[0].picks[shirt('M', 'Cream')] === 7 && p[0].picks[id('Mint Soap No. 1')] === 2, p[0]);
  ok('order again: past orders aren\'t on the page itself', (await past(s)) === null && !/>Order again</.test(await s.html('/wholesale/')));
  const other = new Shopper(); await other.order({ [id('Fig Card No. 1')]: 3 }); await other.pay('b' + mail); const theirs = await past(other, '?wop_again=' + o2.order_id); ok('order again: another shop can\'t see it', theirs === null && (await past(new Shopper(), '?wop_again=' + o2.order_id)) === null, theirs);
  await load({ ...S, accounts: 'required', products: [...S.products, { name: 'Mint Soap No. 1', include: 'no' }, { name: 'Fig Card No. 1', set: 2 }] }); const p2 = [await past(s, '?wop_again=' + p[0].id), await past(s, '?wop_again=' + p[1].id)];
  ok('order again: says what\'s gone, uses today\'s set size', p2[0].gone[0] === 'Mint Soap No. 1' && !p2[0].picks[id('Mint Soap No. 1')] && p2[1].picks[id('Fig Card No. 1')] === 3, p2); await load({ ...S, accounts: 'required' });
}
}
if (group === 'owner') {
// ---- wholesale only ----
const only = id('Lemon Soap No. 1');
ok('wholesale-only product is on the page', /Lemon Soap No\. 1/.test(page));
{ const s = new Shopper(), u = await s.go(`/?p=${only}&post_type=product`), u2 = u.status < 400 && u.headers.get('location') ? await s.go(u.headers.get('location')) : u; ok('its own page sends people to the wholesale page', /\/wholesale\//.test(u2.headers.get('location') || u.headers.get('location') || ''), [u.status, u.headers.get('location'), u2.status, u2.headers.get('location')]);
  const list = await s.api('/products?search=Lemon%20Soap&catalog_visibility=visible'); ok('it is not in the regular shop', !Object.values(list).some((p) => p?.id === only) && Object.values(list).some((p) => /Lemon Soap/.test(p?.name)), Object.values(list).map((p) => p?.name));
  await s.api('/cart'); await s.api('/cart/add-item', { id: only, quantity: 1 }); const p = await s.pay('retail@example.test'); ok('nobody can buy one at retail', p.status >= 400 && /only sold wholesale/.test(JSON.stringify(p)), p); }
// ---- a bigger look, how products show first ----
{ const s = new Shopper(), mint0 = id('Mint Soap No. 1'), look = async (n) => { const x = await s.go('/wp-admin/admin-ajax.php?action=wop_look&id=' + n); return { status: x.status, ...(await x.json().catch(() => ({}))) }; };
  await state('shelf', { text: { [mint0]: '<p onclick="x()">Mint <b>oil</b></p><script>alert(1)</script><img src=x onerror="y()">' } });
  const a = await look(mint0); ok('a bigger look shows the description, cleaned', a.status === 200 && /Mint <b>oil<\/b>/.test(a.data.text) && !/onclick|<script|onerror/.test(a.data.text), a);
  ok('...works for a product with sizes', (await look(main('Fig Shirt No. 1'))).status === 200); ok('...not for one that isn\'t wholesale', (await look(id('Rose Soap No. 1'))).status === 404 && (await look(0)).status === 404);
  ok('photos show first', /class="wop wop-photos"/.test(page)); await load({ ...S, view: 'list', highlights: false }); const h = await s.html('/wholesale/');
  ok('the owner can start with the list, without Bestsellers', /class="wop"/.test(h) && !/value="sold"/.test(h) && /&quot;tops&quot;:0/.test(h)); await load(S); }
// ---- the Wholesale tab ----
const edit = async (pid, change) => { const h = await owner.html(`/wp-admin/post.php?post=${pid}&action=edit`), f = new URLSearchParams(); const from = h.indexOf('<form name="post"'), form = h.slice(from);
  // WooCommerce prints a stray </form> in a template, so read on and keep the first of each name.
  for (const m of form.matchAll(/<input[^>]*>/g)) { const n = m[0].match(/name=["']([^"']+)/)?.[1], v = m[0].match(/value=["']([^"']*)/)?.[1] ?? '', ty = m[0].match(/type=["'](\w+)/)?.[1]; if (n && (n.endsWith('[]') || !f.has(n)) && (!['checkbox', 'radio', 'submit', 'button'].includes(ty) || / checked/.test(m[0]))) f.append(n, v.replace(/&amp;/g, '&')); }
  f.set('product-type', 'simple'); f.set('post_title', h.match(/name="post_title"[^>]*value="([^"]*)"/)[1]); f.set('save', 'Update'); for (const [k, v] of Object.entries(change)) f.set(k, v);
  await owner.go('/wp-admin/post.php', { method: 'POST', body: f }); return owner.html(`/wp-admin/post.php?post=${pid}&action=edit`); };
const mint = id('Mint Soap No. 1'); let tab = await owner.html(`/wp-admin/post.php?post=${mint}&action=edit`);
ok('tab shows what shops pay and which rule applies', /Shops pay now:<\/strong> \$8\.50 each, sets of 6/.test(tab) && /Follow my wholesale rules \(now: yes\)/.test(tab), tab.match(/Shops pay now[^\n]{0,200}/)?.[0]);
tab = await edit(mint, { _wop_price: '40%', _wop_set: '4', _wop_min: '8' }); ok('tab saves a percent, set and minimum', /\$10\.20 each, sets of 4, minimum 8/.test(tab), tab.match(/Shops pay now[^\n]{0,200}/)?.[0]);
tab = await edit(mint, { _wop_price: 'cheap' }); ok('a price that isn\'t one is refused and the old one kept', /wasn('|&#0?39;|’)t changed/.test(tab) && /\$10\.20 each/.test(tab), tab.match(/Shops pay now[^\n]{0,200}/)?.[0]);
tab = await edit(mint, { _wop_price: '', _wop_set: '', _wop_min: '' }); ok('emptying the tab goes back to the rule', /\$8\.50 each, sets of 6/.test(tab), tab.match(/Shops pay now[^\n]{0,200}/)?.[0]);
const listp = await owner.html('/wp-admin/edit.php?post_type=product&s=Fig+Soap'); ok('products list has a Wholesale column', /\$3\.25 each, sets of 6, minimum 18/.test(listp), listp.match(/column-wop[^\n]{0,160}/g)?.slice(0, 4));
await load({ ...S, include: 'chosen', categories: [{ name: 'Cards', include: 'yes', set: 1 }], products: [] }); const few = await new Shopper().html('/wholesale/');
ok('"only the ones I pick", by category: just the cards', (few.match(/class="wop-product"/g) || []).length === 40, (few.match(/class="wop-product"/g) || []).length);
{ const v = await new Shopper().api('/products?search=Lemon%20Soap'); ok('no longer wholesale only: back in the regular shop', Object.values(v).some((p) => p?.id === only)); }
}
const ours = readFileSync(join(shop, 'wordpress/wp-content/debug.log'), 'utf8').split('\n').filter((l) => /wholesale-order-page/.test(l) && !/textdomain/.test(l));
ok('no PHP errors or warnings from the plugin', !ours.length, ours.slice(0, 3));
console.log(`\n${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
