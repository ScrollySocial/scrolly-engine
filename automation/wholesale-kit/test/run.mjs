// Places real orders on the blank test shop (see test/README.md) the way shoppers would.
//   node test/run.mjs <shop folder>            all four groups side by side, each on its own copy of the shop
//   node test/run.mjs <shop folder> <group>    one group (orders, rules, tax, other)
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { spawn } from 'node:child_process';
const GROUPS = { orders: 8862, rules: 8863, tax: 8864, other: 8865 };
const shop = process.argv[2], group = process.argv[3];
if (!group) {
  const codes = await Promise.all(Object.keys(GROUPS).map((g) => new Promise((done) => {
    const c = spawn(process.execPath, [process.argv[1], shop, g]); let out = '';
    c.stdout.on('data', (d) => (out += d)); c.stderr.on('data', (d) => (out += d));
    c.on('close', (code) => { console.log(`== ${g}\n${out}`); done(code); });
  })));
  process.exit(codes.some(Boolean) ? 1 : 0);
}
const B = `http://localhost:${GROUPS[group]}`;
const mailFile = join(shop, 'mail', `mail-${GROUPS[group]}.log`);
let pass = 0, fail = 0;
const ok = (name, good, extra) => { good ? pass++ : fail++; console.log(`${good ? 'PASS' : 'FAIL'}  ${name}${good ? '' : '   got: ' + JSON.stringify(extra)}`); };
const state = async (q, body) => (await fetch(`${B}/?t_state=${q}`, { method: body ? 'POST' : 'GET', body: body && JSON.stringify(body) })).json();
const mails = () => { try { return readFileSync(mailFile, 'utf8').trim().split('\n').filter(Boolean).map((l) => JSON.parse(l)); } catch { return []; } };
const certMails = () => mails().filter((m) => /resale certificate/.test(m.subject));
const PDF = new Blob(['%PDF-1.4 test certificate'], { type: 'application/pdf' });

class Shopper {
  jar = {}; nonce = '';
  async go(path, opt = {}) {
    const r = await fetch(path.startsWith('http') ? path : B + path, { redirect: 'manual', ...opt, headers: { cookie: Object.entries(this.jar).map(([k, v]) => `${k}=${v}`).join('; '), ...(this.nonce ? { Nonce: this.nonce } : {}), ...opt.headers } });
    for (const c of r.headers.getSetCookie()) { const [k, ...v] = c.split(';')[0].split('='); this.jar[k] = v.join('='); }
    if (r.headers.get('nonce')) this.nonce = r.headers.get('nonce');
    return r;
  }
  async html(path) { return (await this.go(path)).text(); }
  // Fill in the wholesale page and press "Check out"
  async order(sets, { cert, certName = 'cert.pdf', remove, nonce } = {}) {
    const page = await this.html('/wholesale/');
    const f = new FormData();
    f.set('wop_order', '1'); f.set('_wop_order', nonce ?? page.match(/name="_wop_order" value="([^"]+)"/)[1]);
    for (const [id, n] of Object.entries(sets)) f.set(`sets[${id}]`, String(n));
    if (cert) f.set('wop_cert', cert, certName);
    if (remove) f.set('wop_cert_remove', '1');
    const r = await this.go('/wholesale/', { method: 'POST', body: f });
    const text = r.status === 200 ? await r.text() : '';
    return { to: r.headers.get('location') || '', errors: [...(text.match(/class="wop-errors"[\s\S]*?<\/div>/)?.[0].matchAll(/<p>(.*?)<\/p>/g) ?? [])].map((m) => m[1].replace(/&#0?39;|&#8217;/g, "'")), text };
  }
  async api(path, body) { const r = await this.go('/wp-json/wc/store/v1' + path, body ? { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) } : {}); return { status: r.status, ...(await r.json()) }; }
  addr(email, state = 'TX') { return { first_name: 'Sam', last_name: 'Buyer', company: 'Corner Shop', address_1: '5 Main St', city: 'Dallas', state, postcode: '75201', country: 'US', email, phone: '5555550100' }; }
  async cart(email = 'shop@example.test') { const a = this.addr(email); await this.api('/cart'); return this.api('/cart/update-customer', { billing_address: a, shipping_address: a }); }
  // The newer block checkout
  async pay(email = 'shop@example.test') { const a = this.addr(email); await this.cart(email); return this.api('/checkout', { billing_address: a, shipping_address: a, payment_method: 't_card' }); }
  // The classic checkout
  async payClassic(email = 'shop@example.test') {
    const page = await this.html('/classic-checkout/');
    const n = page.match(/name="woocommerce-process-checkout-nonce" value="([^"]+)"/)?.[1];
    const a = this.addr(email), p = new URLSearchParams({ 'woocommerce-process-checkout-nonce': n, payment_method: 't_card' });
    for (const [k, v] of Object.entries(a)) { p.set('billing_' + k, v); p.set('shipping_' + k, v); }
    const m = page.match(/name="shipping_method\[0\]"[^>]*value="([^"]+)"/)?.[1]; if (m) p.set('shipping_method[0]', m);
    return (await this.go('/?wc-ajax=checkout', { method: 'POST', body: p })).json();
  }
}

// ---- the owner sets it up through the settings screen ----
writeFileSync(mailFile, '');
await state('opt', { t_decline: 0, t_mail_fail: 0, wop_tax_blocked: [], wop_settings: {} });
await state('reset');
const owner = new Shopper();
await owner.go('/wp-login.php'); await owner.go('/wp-login.php', { method: 'POST', body: new URLSearchParams({ log: 'admin', pwd: 'test-only-pass', testcookie: '1' }) });
const screen = await owner.html('/wp-admin/admin.php?page=wholesale-order-page');
ok('settings screen opens and says what is missing', /Pick your wholesale products/.test(screen) && /Make the page with the button/.test(screen), screen.slice(0, 300));
const nonce = screen.match(/name="_wpnonce" value="([^"]+)"/)?.[1];
const load = async (json) => { await owner.go('/wp-admin/admin.php?page=wholesale-order-page', { method: 'POST', body: new URLSearchParams({ wop_do: 'load', _wpnonce: nonce, wop_json: typeof json === 'string' ? json : JSON.stringify(json) }) }); return owner.html('/wp-admin/admin.php?page=wholesale-order-page'); };
const details = await (await owner.go(`/wp-admin/admin.php?page=wholesale-order-page&wop_do=details&_wpnonce=${nonce}`)).json();
const P = Object.fromEntries(details.products.map((p) => [p.name, p.id]));
ok('shop details list every product and option, drafts too', P['Fig Candle'] && P['Winter Candle'] && P['Wax Melts - Vanilla'] && P['Wax Melts - Cedar'], P);
const [FIG, PINE, ROSE, DRAFT, WICK, VAN] = ['Fig Candle', 'Pine Candle', 'Rose Candle', 'Winter Candle', 'Wick Trimmer', 'Wax Melts - Vanilla'].map((n) => P[n]);
const S = { set_size: 12, min_sets: 2, max_sets: 50, made_to_order: true, piece: 'candle', pieces: 'candles', lead_time: '3 to 4 weeks', shipping: 'sets', ship_base: 13, ship_per_set: 5, certificate: true, certificate_email: 'owner@example.test', barcodes: 'no', intro: '', accent: '#0a1930', accent_text: '#ffffff', notes: [{ title: 'Labels', text: 'every candle has one.' }],
  products: [{ name: 'Fig Candle', price: 9 }, { sku: 'PINE', price: 9 }, { id: ROSE, price: 9 }, { sku: 'WINTER', price: 9 }, { sku: 'MELT', price: 4.5, set: 6 }, { sku: 'WICK', price: 4, addon: true }] };
ok('bad settings: every problem named, nothing saved', /No product found/.test(await load({ ...S, products: [{ sku: 'NOPE', price: 9 }] })) && /Pick your wholesale products/.test(await owner.html('/wp-admin/admin.php?page=wholesale-order-page')));
ok('text that is not a settings file is refused', /isn&#039;t a settings file|isn’t a settings file/.test(await load('hello')));
ok('good settings load (by name, SKU, id, and a product with options)', /7 products on the wholesale page/.test(await load(S)));
await owner.go(`/wp-admin/admin.php?page=wholesale-order-page&wop_do=page&_wpnonce=${nonce}`);
const list = await owner.html('/wp-admin/admin.php?page=wholesale-order-page');
ok('page is made as a draft', /still a draft/.test(list));
const pageId = list.match(/post=(\d+)&(?:amp;|#038;)?action=edit/)?.[1];
ok('visitors cannot see the draft', (await new Shopper().go('/wholesale/')).status === 404);
await state('page&id=' + pageId);

// ---- the page ----
const p0 = await new Shopper().html('/wholesale/');
ok('page shows the form, 7 products and the rules', /Place your order/.test(p0) && (p0.match(/class="wop-step" data-step="1"/g) || []).length === 7 && /Minimum order:<\/strong> 2 sets/.test(p0) && /3 to 4 weeks/.test(p0) && /\$13(\.00)? plus \$5(\.00)? a set/.test(p0), p0.match(/How it works[\s\S]{0,900}/)?.[0]);

// ---- rules ----
let s = new Shopper(), r, c, o, T, m, files;
if (group === 'rules') {
r = await s.order({ [FIG]: 1 });
ok('1 set: stopped, told the minimum', /minimum is 2 sets/.test(r.errors[0]) && !r.to, r.errors);
ok('nothing picked: stopped', /minimum is 2 sets/.test((await s.order({})).errors[0]));
ok('add-ons do not count toward the minimum', /minimum is 2 sets/.test((await s.order({ [FIG]: 1, [WICK]: 3 })).errors[0]));
ok('negative, half and huge numbers refused', (await s.order({ [FIG]: -1, [PINE]: '2.5', [ROSE]: 999 })).errors.length === 3);
r = await s.order({ [FIG]: 2 }, { nonce: 'bad' }); ok('old or forged form refused', /open for a long time/.test(r.errors[0]) && !r.to, r);

}
if (group === 'orders') {
// ---- a normal wholesale order, block checkout, tax charged ----
s = new Shopper(); r = await s.order({ [FIG]: 1, [VAN]: 1, [WICK]: 1 });
ok('2 mixed sets and an add-on go to checkout', /checkout/.test(r.to), r);
c = await s.cart(); T = c.totals;
ok('wholesale prices: $108 + $27 + $48 = $183', T.total_items === '18300', T);
ok('shipping is $13 + $5 x 3 sets = $28', T.total_shipping === '2800', T);
ok('sales tax charged on items and shipping (8.25%)', T.total_tax === '1741', T);
r = await s.pay(); o = await state('order&id=' + r.order_id);
ok('block checkout: paid, right total', o.status === 'processing' && o.total === '228.41', o);
ok('order shows "sets of 12" and notes that tax applied', o.items[0][3] === 'sets of 12' && o.notes.some((n) => /without a resale certificate/.test(n)), o);
ok('no certificate email for an order without one', certMails().length === 0);

// ---- reordering from My Account ----
await state('finish&id=' + r.order_id); { const again = new Shopper(); again.jar = { ...owner.jar };
const view = await again.html(`/my-account/view-order/${r.order_id}/`); const link = view.match(/href="([^"]*order_again=[^"]+)"/)?.[1]?.replace(/&#038;|&amp;/g, '&');
if (link) await again.go(link); const ac = await again.api('/cart');
ok('"Order again" brings back the wholesale price', ac.totals?.total_items === '18300', { link, t: ac.totals }); }

// ---- retail prices untouched ----
const retail = new Shopper(); await retail.api('/cart'); c = await retail.api('/cart/add-item', { id: FIG, quantity: 12 });
ok('retail: 12 of the same candle still cost $18 each', c.totals?.total_items === '21600', c.totals);
c = await retail.api('/cart/add-item', { id: FIG, quantity: 1, wop: 1, cart_item_data: { wop: 1 } });
ok('nobody can ask for the wholesale price from outside the form', c.totals?.total_items === '23400', c.totals);
ok('sold-out and draft products stay closed to retail', (await retail.api('/cart/add-item', { id: PINE, quantity: 1 })).status >= 400 && (await retail.api('/cart/add-item', { id: DRAFT, quantity: 1 })).status >= 400);

// ---- made to order ----
s = new Shopper(); r = await s.order({ [PINE]: 1, [ROSE]: 1, [DRAFT]: 1 });
r = await s.pay(); o = await state('order&id=' + r.order_id);
ok('made to order: sold-out, low-stock and draft products can be ordered', o.status === 'processing' && o.items.length === 3, r);
ok('made to order: retail stock count is untouched', (await state('stock&id=' + ROSE)) === 5 && (await state('stock&id=' + PINE)) === 0);

}
if (group === 'rules') {
// ---- changing the cart afterwards ----
s = new Shopper(); await s.order({ [FIG]: 2 }); c = await s.cart();
const key = c.items[0].key; await s.api('/cart/update-item', { key, quantity: 13 }); c = await s.api('/cart');
const q = c.items[0].quantity;
ok('a cart changed to 13 candles is refused', q !== 13 || (await s.pay()).status >= 400, q);
await s.api('/cart/update-item', { key, quantity: 12 }); r = await s.pay();
ok('a cart cut to 1 set cannot be paid for', r.status >= 400 && /minimum is 2 sets/.test(JSON.stringify(r)), r);
s = new Shopper(); await s.order({ [FIG]: 2 }); await s.order({ [FIG]: 3 }); c = await s.api('/cart');
ok('going back and ordering again replaces the order', c.items.length === 1 && c.items[0].quantity === 36, c.items);

// ---- coupons ----
c = await s.api('/cart/apply-coupon', { code: 'SAVE20' });
ok('retail coupon refused on wholesale', c.status >= 400, c);
s = new Shopper(); await s.api('/cart'); await s.api('/cart/add-item', { id: WICK, quantity: 1 }); await s.api('/cart/apply-coupon', { code: 'SAVE20' }); await s.order({ [FIG]: 2 }); c = await s.api('/cart');
ok('a coupon added first drops off', c.totals.total_discount === '0', c.totals);

}
if (group === 'tax') {
// ---- certificate, classic checkout, declined card ----
s = new Shopper(); r = await s.order({ [FIG]: 2 }, { cert: PDF });
c = await s.cart(); ok('certificate: no tax on items or shipping', c.totals.total_tax === '0' && c.totals.total_price === '23900', c.totals);
files = await state('certs');
ok('certificate is stored scrambled, not as a readable PDF', files.length === 1 && !files[0].pdf, files);
ok('page says it has the certificate', /We have your certificate/.test(await s.html('/wholesale/')));
await state('opt', { t_decline: 1 }); r = await s.payClassic();
ok('declined card: no certificate email yet', r.result === 'failure' && /declined/.test(r.messages) && certMails().length === 0, r);
await state('opt', { t_decline: 0 }); c = await s.api('/cart');
ok('declined card: still tax free on the next try', c.totals.total_tax === '0', c.totals);
r = await s.payClassic(); const cid = await state('lastorder'); o = await state('order&id=' + cid);
ok('second try paid with no tax (classic checkout)', r.result === 'success' && o.total === '239.00' && +o.tax === 0 && o.exempt === 'yes', o);
m = certMails();
ok('certificate emailed once, readable name, to the right address', m.length === 1 && m[0].to === 'owner@example.test' && m[0].attachments[0].name === `resale-certificate-order-${cid}.pdf` && m[0].attachments[0].bytes === 25, m);
ok('certificate deleted from the site after the email', (await state('certs')).length === 0 && o.cert === 'sent', o.cert);
ok('recalculating the order keeps it tax free', +(await state('recalc&id=' + cid)).tax === 0);
await s.api('/cart'); c = await s.api('/cart/add-item', { id: FIG, quantity: 1 });
ok('the same visitor pays tax on their next retail order', +c.totals.total_tax > 0, c.totals);

}
if (group === 'orders') {
// ---- certificate with a retail item ----
s = new Shopper(); await s.api('/cart'); await s.api('/cart/add-item', { id: FIG, quantity: 1 }); r = await s.order({ [FIG]: 2 }, { cert: PDF });
ok('certificate plus a retail item: sent to the cart to sort it out', /cart/.test(r.to), r);
c = await s.cart(); ok('...tax stays on and it cannot be paid for', +c.totals.total_tax > 0 && (await s.pay()).status >= 400, c.totals);
s = new Shopper(); await s.api('/cart'); await s.api('/cart/add-item', { id: FIG, quantity: 1 }); await s.order({ [FIG]: 2 }); c = await s.cart();
ok('retail item without a certificate: $18 + $216, both shipping charges', c.totals.total_items === '23400' && c.totals.total_shipping === '3095', c.totals);
r = await s.pay(); ok('...and it can be paid for', r.payment_result?.payment_status === 'success', r);

}
if (group === 'other') {
// ---- bad files ----
s = new Shopper(); r = await s.order({ [FIG]: 2 }, { cert: new Blob(['<?php echo 1;']), certName: 'cert.pdf' });
ok('a script renamed to .pdf is refused', /PDF or a photo/.test(r.errors[0]) && !r.to, r.errors);
r = await s.order({ [FIG]: 1 }, { cert: PDF }); ok('certificate kept while they fix the sets', /minimum/.test(r.errors[0]) && /We have your certificate/.test(r.text), r.errors);
await s.order({ [FIG]: 2 }, { remove: true }); c = await s.cart(); ok('certificate can be removed again', +c.totals.total_tax > 0, c.totals);

// ---- email down, then back ----
const before = certMails().length; await state('opt', { t_mail_fail: 1 });
s = new Shopper(); await s.order({ [FIG]: 2 }, { cert: PDF }); r = await s.pay('late@example.test'); o = await state('order&id=' + r.order_id);
ok('email down: certificate kept, order note says so', /^keep-/.test(o.cert) && o.notes.some((n) => /failed/.test(n)), o);
await state('age&days=90'); await state('do', ['wop_clean_up', []]); ok('clean-up never deletes a certificate you have not received', (await state('certs')).length === 1);
await state('opt', { t_mail_fail: 0 }); await state('do', ['wop_cert_retry', [r.order_id]]);
ok('email back: sent on the retry, then deleted', certMails().length === before + 1 && (await state('certs')).length === 0);
s = new Shopper(); await s.order({ [FIG]: 2 }, { cert: PDF }); await state('age&days=4'); await state('do', ['wop_clean_up', []]);
c = await s.cart(); ok('abandoned certificate deleted after 3 days, tax back on', (await state('certs')).length === 0 && +c.totals.total_tax > 0, c.totals);

// ---- turned-down certificate ----
await state('block&email=bad@example.test&on=1'); s = new Shopper(); await s.order({ [FIG]: 2 }, { cert: PDF }); r = await s.pay('Bad@example.test'); o = await state('order&id=' + r.order_id);
ok('turned-down email pays tax even with a certificate', +o.tax > 0 && o.notes.some((n) => /turned down/.test(n)), o);

// ---- the other choices: limit to stock, the shop's own shipping, a minimum total ----
await load({ ...S, made_to_order: false, shipping: 'store', min_sets: 1, min_total: 150 });
s = new Shopper(); ok('minimum total is enforced', /minimum is \$150(\.00)? before shipping/.test((await s.order({ [FIG]: 1 })).errors[0]));
r = await s.order({ [ROSE]: 1, [FIG]: 2 }); ok('limited to stock: told how many are left', /only have 5/.test(r.errors[0]) && !r.to, r.errors);
await state(`setstock&id=${ROSE}&n=30`); r = await s.order({ [ROSE]: 2 }); c = await s.cart();
ok("uses the shop's own shipping price", c.totals.total_shipping === '795', c.totals);
await s.pay(); ok('limited to stock: stock goes down by 24', (await state('stock&id=' + ROSE)) === 6); await state(`setstock&id=${ROSE}&n=5`);
}

let log = ''; try { log = readFileSync(join(shop, 'wordpress/wp-content/debug.log'), 'utf8'); } catch {}
const ours = log.split('\n').filter((l) => /wholesale-order-page/.test(l) && !/textdomain/.test(l));
ok('no PHP errors or warnings from the plugin', !ours.length, ours.slice(0, 3));
console.log(`\n${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
