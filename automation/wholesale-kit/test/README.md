# Testing the wholesale kit

`run.mjs` places real orders on a blank WordPress + WooCommerce shop that runs on this computer only (SQLite, no
network, email caught in a file, a pretend card that can decline). It never touches a live shop.

- The shop lives in `test-shop/` next to this folder (not in git). Don't keep it in Windows' temporary folder: a clean-up
  there deleted thousands of its files on 2026-12-31.
- Shop folder needed: `<shop>/wordpress` with WordPress core, WooCommerce and the "SQLite Database Integration" plugin
  (with its `db.php` drop-in, folder path set to `__DIR__ . '/plugins/sqlite-database-integration'`).
- First time: copy `shop/seed.php`, `seed2.php`, `act.php` into `<shop>`, run `bash start.sh <shop>`, then
  `php seed.php`, `php seed2.php` twice, `php act.php`, and copy `db/shop-8861.sqlite` to `shop-8862` ... `shop-8865`.
- Each time: `bash test/start.sh <shop>` (installs the current plugin, starts ports 8861 to 8865), then
  `node test/run.mjs <shop>`. About a minute: four groups run side by side, each on its own copy of the shop.

First passed 2026-12-30 on WordPress 7.1.5, WooCommerce 11.4.2, PHP 8.3 (85 checks).

## The big shop

`big.mjs` checks shop and category rules, mixed sets, minimums, stock kept back, wholesale-only products, accounts and the
Wholesale tab on 300 products (60 shirts in sizes and colors).

- First time: copy `shop/seed-big.php` into `<shop>`, copy a fresh `shop-8861.sqlite` to `shop-8866.sqlite`, run
  `php -d memory_limit=1G seed-big.php` (about 5 minutes, and nothing else can use that copy meanwhile), then copy it to
  `shop-8867.sqlite`, `shop-8868.sqlite` and `shop-8869.sqlite`.
- Each time: `bash test/start.sh <shop>`, then `node test/big.mjs <shop>` (about a minute and a half, four groups at once).

## 1,200 products, and the update button

- `huge.mjs`: first time, copy `shop-8868.sqlite` to `shop-8872.sqlite` and `shop/seed-huge.php` into `<shop>`, run it, then
  `node test/huge.mjs`. Prints how long the slow things take.
- `update.mjs`: run it alone. One test shop sells the kit with `server/wholesale-updates.php`, another updates itself from it.
  It replaces the plugin in the test shop and puts it back.

Passed 2026-12-31: 86 checks in `run.mjs`, 137 in `big.mjs` (six groups), 13 in `update.mjs`, 5 in `huge.mjs`. At 1,205 products
the order page took 0.7 to 1.4 seconds on this computer, 107 KB zipped; search and sorting under 0.1 second.
Not tested: a live host, Stripe, popular themes. The test shop lacks 2,543 WordPress core files (some admin screens), so the
update button and privacy text are tested through WordPress's inner functions, not their screens.
