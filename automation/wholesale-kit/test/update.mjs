// The update button: one test shop plays theambitiondepartment.com (port 8865), another updates from it (port 8862).
//   node test/update.mjs <shop folder>     Run it on its own: it really replaces the plugin in the shop folder, then puts it back.
import { readFileSync, writeFileSync, cpSync, rmSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { createRequire } from 'node:module';
import { shopOn } from './lib.mjs';
const puppeteer = createRequire(import.meta.url)('../../hyperframes-test/node_modules/puppeteer'), pics = process.argv[3]; // optional folder for pictures of the real screens
const shop = process.argv[2], HERE = dirname(fileURLToPath(import.meta.url)), WP = join(shop, 'wordpress/wp-content'), live = join(WP, 'plugins/wholesale-order-page'), mu = join(WP, 'mu-plugins/zz-updates.php'), tmp = join(shop, 'update-test');
const seller = shopOn('http://localhost:8865'), us = shopOn('http://localhost:8862');
let pass = 0, fail = 0;
const ok = (name, good, extra) => { good ? pass++ : fail++; console.log(`${good ? 'PASS' : 'FAIL'}  ${name}${good ? '' : '   got: ' + JSON.stringify(extra)?.slice(0, 600)}`); };
const main = (v) => readFileSync(join(live, 'wholesale-order-page.php'), 'utf8').match(/Version: (\S+)/)[1];
try {
  rmSync(tmp, { recursive: true, force: true }); mkdirSync(tmp, { recursive: true });
  cpSync(join(HERE, '../plugin/wholesale-order-page'), join(tmp, 'wholesale-order-page'), { recursive: true });
  const f = join(tmp, 'wholesale-order-page/wholesale-order-page.php'), now = main(), next = '99.0.0';
  writeFileSync(f, readFileSync(f, 'utf8').replaceAll(now, next));
  spawnSync(join(process.env.SystemRoot || 'C:/Windows', 'System32/tar.exe'), ['-a', '-cf', 'new.zip', 'wholesale-order-page'], { cwd: tmp });
  const box = join(WP, 'uploads-8865/woocommerce_uploads/wholesale'); mkdirSync(box, { recursive: true }); cpSync(join(tmp, 'new.zip'), join(box, 'new.zip'));
  writeFileSync(mu, `<?php define('WOP_UPDATE_URL','http://localhost:8865/wp-json/ambition/v1/wholesale-order-page');add_filter('upgrader_pre_download',function($x){@unlink(ABSPATH.'.maintenance');return $x;});add_filter('http_request_host_is_external','__return_true');add_filter('http_allowed_safe_ports',fn($p)=>[...$p,8865]);if(!defined('FS_METHOD'))define('FS_METHOD','direct');add_filter('pre_http_request',fn($p,$a,$u)=>str_contains($u,'api.wordpress.org/plugins/update-check')?['headers'=>[],'body'=>'{"plugins":[],"translations":[],"no_update":[]}','response'=>['code'=>200,'message'=>'OK'],'cookies'=>[],'filename'=>null]:$p,20,3);\n` + readFileSync(join(HERE, '../server/wholesale-updates.php'), 'utf8').replace(/^<\?php/, ''));
  // the seller sells it
  const s = new seller.Shopper(), P = Object.fromEntries(Object.values(await s.api('/products?per_page=50')).filter((p) => p?.id).map((p) => [p.name, p.id])), kit = P['Fig Candle'], other = P['Wick Trimmer'];
  await seller.state('opt', { amb_wholesale_update: { product: kit, zip: 'wholesale/new.zip', version: next, requires: '6.2', requires_php: '7.4', tested: '7.1', changes: 'Faster.' } });
  const guesses = (n) => seller.state('opt', Object.fromEntries(['127.0.0.1', '::1'].map((ip) => ['_transient_amb_wu_' + createHash('md5').update(ip).digest('hex'), n]))); await guesses(0);
  const buy = async (id, mail) => { const b = new seller.Shopper(); await b.api('/cart'); await b.api('/cart/add-item', { id, quantity: 1 }); return (await b.pay(mail)).order_id; };
  const good = await buy(kit, 'Maker@example.test'), wrong = await buy(other, 'maker@example.test');
  const ask = async (order, email) => (await fetch('http://localhost:8865/wp-json/ambition/v1/wholesale-order-page', { method: 'POST', body: new URLSearchParams({ order, email }) })).json();
  const a = await ask(good, 'maker@example.test');
  ok('seller: a buyer gets the version and a download', a.version === next && /sign=/.test(a.package ?? ''), a);
  ok('seller: wrong email, other product or no order: version only', !(await ask(good, 'x@example.test')).package && !(await ask(wrong, 'maker@example.test')).package && !(await ask('', '')).package);
  ok('seller: a changed or old link is refused', (await fetch(a.package.replace(/order=\d+/, 'order=' + wrong))).status === 403 && (await fetch(a.package.replace(/until=\d+/, 'until=5'))).status === 403);
  await guesses(20); ok('seller: too many wrong guesses in an hour are shut out', !(await ask(good, 'maker@example.test')).package); await guesses(0);
  const zip = await fetch(a.package); ok('seller: the real link gives the zip', zip.status === 200 && Buffer.from(await zip.arrayBuffer()).subarray(0, 2).toString() === 'PK');
  // a shop owner updates
  const A = '/wp-admin/admin.php?page=wholesale-order-page', o = new us.Shopper(); await o.go('/wp-login.php'); await o.go('/wp-login.php', { method: 'POST', body: new URLSearchParams({ log: 'admin', pwd: 'test-only-pass', testcookie: '1' }) });
  const nonce = (await o.html(A)).match(/name="_wpnonce" value="([^"]+)"/)[1], save = async (order, email) => { await o.go(A, { method: 'POST', body: new URLSearchParams({ wop_do: 'updates', _wpnonce: nonce, wop_update_order: order, wop_update_email: email }) }); return o.html(A); };
  ok('owner: a wrong order number is explained', /find that order/.test(await save('1', 'no@example.test')));
  let u = await us.state('updates');
  ok('owner: still told about the new version, and where to add the order', u.found?.new_version === next && !u.found.package && /Add your order number to update here/.test(u.row), u);
  ok('owner: the right one works', /That works\. Version 99\.0\.0 is ready/.test(await save('#' + good, 'maker@example.test')));
  u = await us.state('updates'); ok('owner: now there is something to install', /\/file\?order=/.test(u.found?.package ?? '') && !/Add your order number/.test(u.row), u);
  ok('owner: "View details" shows what changed', /Faster\./.test(u.info?.sections?.changelog ?? ''), u.info);
  await us.state('opt', { wop_settings: { set_size: 7 } }); 
  // the real Plugins screen, clicked like an owner would
  const b = await puppeteer.launch({ headless: true });
  try {
    const p = await b.newPage(), U = 'http://localhost:8862', row = 'tr.plugin-update-tr[data-slug="wholesale-order-page"]'; p.setDefaultTimeout(60000); await p.setViewport({ width: 1180, height: 800 });
    for (const [k, v] of Object.entries(o.jar)) await p.setCookie({ name: k, value: v, url: U });
    const shot = async (n) => { if (pics) await p.screenshot({ path: join(pics, n) }); };
    await p.goto(U + '/wp-admin/plugins.php', { waitUntil: 'load' }); await p.waitForSelector(row);
    ok('screen: the Plugins screen offers version 99.0.0', /version 99\.0\.0/.test(await p.$eval(row, (e) => e.textContent)), await p.$eval(row, (e) => e.textContent));
    await p.$eval(row, (e) => e.scrollIntoView({ block: 'center' })); await shot('1-update-offered.png'); await p.click(row + ' .update-link');
    await p.waitForFunction((r) => /Updated!|failed/i.test(document.querySelector(r)?.textContent ?? ''), {}, row);
    await shot('2-updated.png'); const said = await p.$eval(row, (e) => e.textContent.trim());
    await p.goto(U + '/wp-admin/plugins.php', { waitUntil: 'load' });
    ok('screen: one click installs it, and it stays on', /Updated!/.test(said) && main() === next && !!(await p.$('tr.active[data-slug="wholesale-order-page"]')), [said, main()]);
    await p.goto(U + '/wp-admin/options-privacy.php?tab=policyguide', { waitUntil: 'load' });
    const policy = await p.evaluate(() => { const h = [...document.querySelectorAll('.privacy-settings-accordion-trigger')].find((x) => /Wholesale Order Page/.test(x.textContent)); if (!h) return ''; if (h.getAttribute('aria-expanded') !== 'true') h.click(); h.scrollIntoView(); return document.getElementById(h.getAttribute('aria-controls')).textContent; });
    ok('screen: Settings, Privacy, Policy Guide has the suggested wording', /certificate/i.test(policy), policy); await shot('3-privacy-wording.png');
  } finally { await b.close(); }
  ok('...settings stay', /name="wop\[set_size\]"[^>]*value="7"/.test(await o.html(A)));
  u = await us.state('updates'); ok('...and it stops asking', !u.found && !!u.same, u);
  await save('', ''); await us.state('opt', { wop_settings: {} });
} finally {
  rmSync(mu, { force: true }); rmSync(tmp, { recursive: true, force: true }); rmSync(join(WP, 'uploads-8865/woocommerce_uploads/wholesale'), { recursive: true, force: true });
  rmSync(live, { recursive: true, force: true }); cpSync(join(HERE, '../plugin/wholesale-order-page'), live, { recursive: true });
}
console.log(`\n${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
