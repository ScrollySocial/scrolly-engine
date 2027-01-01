// The order page in popular themes, in a real browser: how it looks, and an order from start to paid.
//   node test/themes.mjs <shop folder> <folder for pictures> [theme ...]
// Each theme gets its own copy of the shop on port 8861, on ports 8881 and up. All run side by side.
import { copyFileSync, cpSync, existsSync, mkdirSync, rmSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { spawn, execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { shopOn } from './lib.mjs';
const puppeteer = createRequire(import.meta.url)('../../hyperframes-test/node_modules/puppeteer');
const shop = resolve(process.argv[2]), out = resolve(process.argv[3]), ALL = ['astra', 'kadence', 'storefront', 'twentytwentyfive'], names = process.argv.slice(4).length ? process.argv.slice(4) : ALL;
mkdirSync(out, { recursive: true });
const ext = join(dirname(execFileSync('php', ['-r', 'echo PHP_BINARY;']).toString()), 'ext/php_opcache.dll'), fast = existsSync(ext) ? ['-d', 'zend_extension=' + ext, '-d', 'opcache.enable_cli=1', '-d', 'opcache.max_accelerated_files=20000', '-d', 'opcache.revalidate_freq=0'] : [];
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
let pass = 0, fail = 0;
const browser = await puppeteer.launch({ headless: true }), servers = [];
async function theme(name) {
  const port = 8881 + ALL.indexOf(name), B = `http://localhost:${port}`, W = join(shop, 'wordpress'), up = (p) => join(W, `wp-content/uploads-${p}`), lines = [];
  const ok = (what, good, extra) => { good ? pass++ : fail++; lines.push(`${good ? 'PASS' : 'FAIL'}  ${name}: ${what}${good ? '' : '   got: ' + JSON.stringify(extra)?.slice(0, 500)}`); };
  const db = (p, x = '') => join(shop, `db/shop-${p}.sqlite${x}`);
  for (const x of ['', '-wal', '-shm']) rmSync(db(port, x), { force: true }); // leftovers next to a fresh copy would break it
  copyFileSync(db(8861), db(port)); if (existsSync(db(8861, '-wal'))) copyFileSync(db(8861, '-wal'), db(port, '-wal'));
  if (!existsSync(up(port))) cpSync(up(8861), up(port), { recursive: true });
  const php = spawn('php', [...fast, '-d', 'memory_limit=512M', '-S', `localhost:${port}`, 'router.php'], { cwd: W, stdio: 'ignore' }); servers.push(php);
  try {
    for (let i = 0; i < 30; i++) { try { await fetch(B + '/readme.html'); break; } catch { await wait(300); } }
    const { state } = shopOn(B);
    ok('switches on', (await state('theme&name=' + name)) === name);
    const ctx = await browser.createBrowserContext(), p = await ctx.newPage(), errs = [];
    p.on('pageerror', (e) => errs.push(e.message)); p.setDefaultTimeout(60000);
    const shot = (n) => p.screenshot({ path: join(out, `${name}-${n}.png`) });
    const tap = (sel, n = 0) => p.evaluate((sel, n) => [...document.querySelectorAll(sel)].filter((x) => x.offsetParent)[n].click(), sel, n);
    // What a shop would trip over: sideways scroll, squashed or unreadable buttons, covered search.
    const look = () => p.evaluate(() => {
      const cv = Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d', { willReadFrequently: true });
      const rgb = (c, under = [255, 255, 255]) => { cv.clearRect(0, 0, 1, 1); cv.fillStyle = `rgb(${under})`; cv.fillRect(0, 0, 1, 1); cv.fillStyle = c; cv.fillRect(0, 0, 1, 1); return [...cv.getImageData(0, 0, 1, 1).data].slice(0, 3); };
      const back = (e) => { const s = []; for (let x = e; x; x = x.parentElement) s.unshift(getComputedStyle(x).backgroundColor); return s.reduce((u, c) => rgb(c, u), [255, 255, 255]); };
      const lum = (c) => c.map((v) => ((v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)).reduce((a, v, i) => a + v * [0.2126, 0.7152, 0.0722][i], 0);
      const seen = [...document.querySelectorAll('.wop *')].filter((e) => e.offsetParent && e.getClientRects().length);
      const faint = [], small = [], round = [], tiny = [];
      for (const e of seen) {
        const c = getComputedStyle(e), r = e.getBoundingClientRect(), says = [...e.childNodes].some((n) => n.nodeType === 3 && n.data.trim()) || e.matches('input,select'), id = `${e.tagName}.${e.className} ${(e.textContent || e.closest('.wop-product')?.dataset.name || '').trim().slice(0, 20)}`;
        if (says) { const b = back(e), a = lum(rgb(c.color, b)), z = lum(b), k = (Math.max(a, z) + 0.05) / (Math.min(a, z) + 0.05); if (k < 4.5) faint.push([id, +k.toFixed(1), c.color, b.join()]); if (parseFloat(c.fontSize) < 14.5) tiny.push([id, c.fontSize]); }
        if (e.matches('button,select,input:not([type=hidden]),summary') && r.height < 40 && !e.matches('[type=file],[type=checkbox]')) small.push([id, Math.round(r.width), Math.round(r.height)]);
        if (e.matches('.wop-step') && Math.abs(r.width - r.height) > 1) round.push([id, r.width, r.height]);
      }
      const off = [], left = document.querySelector('.wop').getBoundingClientRect().left;
      for (const l of seen.filter((e) => e.matches('.wop-cat > .wop-list'))) if (Math.abs(l.getBoundingClientRect().left - left) > 1) off.push('list pushed in ' + Math.round(l.getBoundingClientRect().left - left) + ' ' + l.closest('.wop-cat').textContent.trim().slice(0, 30));
      for (const s of seen.filter((e) => e.matches('.wop-qty'))) { const [a, , b] = s.children; if (b && Math.abs(a.getBoundingClientRect().top - b.getBoundingClientRect().top) > 1) off.push('+ under -'); }
      for (const s of seen.filter((e) => e.matches('select'))) if (getComputedStyle(s).appearance === 'none') off.push('no arrow on dropdown');
      for (const h of seen.filter((e) => e.matches('.wop-cat h3'))) if (parseFloat(getComputedStyle(h).marginTop) < 10) off.push('heading squeezed');
      if (document.querySelector('.wop').getBoundingClientRect().width > 761) off.push('too wide');
      return { off: [...new Set(off)], products: document.querySelectorAll('.wop-product').length, wide: document.documentElement.scrollWidth - innerWidth, width: Math.round(document.querySelector('.wop').getBoundingClientRect().width), faint: faint.slice(0, 5), small: small.slice(0, 5), round: round.slice(0, 2), tiny: tiny.slice(0, 5) };
    });
    const judge = async (where) => { const r = await look(); ok(`${where}: fits, readable, buttons the right size (page ${r.width}px wide)`, r.wide <= 1 && r.products === 265 && ![r.off, r.faint, r.small, r.round, r.tiny].some((x) => x.length), r); };
    for (const [size, w, h] of [['computer', 1280, 900], ['phone', 390, 844]]) {
      await p.setViewport({ width: w, height: h }); await p.goto(B + '/wholesale/', { waitUntil: 'load' }); await wait(500);
      await shot(`${size}-1-top`); await judge(`${size}, photos`);
      await p.evaluate(() => { const l = [...document.querySelectorAll('.wop-product')].filter((x) => x.offsetParent); l[0].querySelector('[data-step="1"]').click(); l[12].scrollIntoView({ block: 'center' }); }); await wait(600); await shot(`${size}-2-scrolled`);
      const free = await p.evaluate(() => [document.querySelector('.wop-look'), document.querySelector('.wop-total')].map((e) => { const r = e.getBoundingClientRect(), t = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); const b = e.querySelector('button:not([hidden])')?.getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight && e.contains(t) && (!b || e.contains(document.elementFromPoint(b.right - 12, b.bottom - 8))); }));
      ok(`${size}: search and total stay in view while scrolling`, free.every(Boolean), free);
      await p.evaluate(() => { const d = [...document.querySelectorAll('.wop-options')].find((x) => x.offsetParent); d.open = true; d.scrollIntoView({ block: 'center' }); }); await wait(400); await shot(`${size}-3-options`); await judge(`${size}, sizes and colors open`);
      await p.evaluate(() => { document.querySelectorAll('.wop-options').forEach((d) => (d.open = false)); [...document.querySelectorAll('.wop-views button')].find((b) => /List/.test(b.textContent)).click(); document.querySelector('.wop-list').scrollIntoView(); }); await wait(400); await shot(`${size}-4-list`); await judge(`${size}, list`);
      await p.evaluate(() => { [...document.querySelectorAll('.wop-views button')].find((b) => /Photos/.test(b.textContent)).click(); const h = document.querySelector('.wop-how'); h.open = true; h.scrollIntoView(); }); await wait(300); await shot(`${size}-5-how-it-works`);
      await p.evaluate(() => { document.querySelector('.wop-how').open = false; }); await tap('.wop-zoom'); await wait(700); await shot(`${size}-6-bigger-look`);
      const box = await p.evaluate(() => { const d = document.querySelector('.wop-box[open]'); if (!d) return null; const r = d.getBoundingClientRect(), t = document.elementFromPoint(r.x + r.width / 2, r.y + 30); d.close(); return r.left >= 0 && r.right <= innerWidth && d.contains(t); }); ok(`${size}: the bigger look opens on top`, box === true, box);
    }
    // An order, by hand, on the phone
    await p.evaluate(() => document.querySelectorAll('.wop-qty input').forEach((i) => { i.value = 0; i.dispatchEvent(new Event('input', { bubbles: true })); }));
    await p.evaluate(() => { const s = document.querySelector('.wop-look input'); s.value = 'Fig Candle'; s.dispatchEvent(new Event('input', { bubbles: true })); }); await wait(500);
    const added = await p.evaluate(() => { const x = [...document.querySelectorAll('.wop-product')].find((e) => e.offsetParent && e.dataset.name === 'Fig Candle'); for (let i = 0; i < 5; i++) x.querySelector('[data-step="1"]').click(); x.scrollIntoView({ block: 'center' }); return x.querySelector('.wop-state').textContent; });
    ok('+ adds sets', /30 pieces/.test(added), added);
    await tap('[data-review]'); await p.type('#wop-business', 'Corner Shop'); await p.type('#wop-po', '77'); await p.evaluate(() => document.querySelector('.wop-who').scrollIntoView({ block: 'center' })); await wait(300); await shot('phone-7-check-out'); await judge('phone, review');
    await Promise.all([p.waitForNavigation({ waitUntil: 'load' }), tap('.wop-go')]);
    ok('Check out goes to the checkout', /checkout/.test(p.url()), p.url()); await p.waitForFunction(() => /Subtotal/.test(document.body.innerText), { timeout: 30000 }).catch(() => {}); await wait(500); await shot('phone-8-checkout');
    ok('the checkout shows the wholesale price', await p.evaluate(() => /270\.00/.test(document.body.innerText)), await p.evaluate(() => document.body.innerText.slice(0, 400)));
    const jar = new (shopOn(B).Shopper)(); for (const c of await ctx.cookies()) jar.jar[c.name] = c.value;
    const paid = await jar.pay('theme@example.test'), order = paid.order_id && await state('order&id=' + paid.order_id);
    ok('the order is paid, with the business name and PO number', order?.status === 'processing' && order.business === 'Corner Shop' && order.po === '77' && order.items.some((i) => i[0] === 'Fig Candle' && i[2] === 270), [paid.message, order]);
    ok('no script errors', !errs.length, errs); await ctx.close();
  } catch (e) { ok('ran to the end', false, e.stack); }
  console.log(lines.join('\n'));
}
await Promise.all(names.map(theme)); await browser.close(); for (const s of servers) s.kill();
console.log(`\n${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
