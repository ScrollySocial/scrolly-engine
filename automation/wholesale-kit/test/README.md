# Testing the wholesale kit

`run.mjs` places real orders on a blank WordPress + WooCommerce shop that runs on this computer only (SQLite, no
network, email caught in a file, a pretend card that can decline). It never touches a live shop.

- Shop folder needed: `<shop>/wordpress` with WordPress core, WooCommerce and the "SQLite Database Integration" plugin
  (with its `db.php` drop-in, folder path set to `__DIR__ . '/plugins/sqlite-database-integration'`).
- First time: copy `shop/seed.php`, `seed2.php`, `act.php` into `<shop>`, run `bash start.sh <shop>`, then
  `php seed.php`, `php seed2.php` twice, `php act.php`, and copy `db/shop-8861.sqlite` to `shop-8862` ... `shop-8865`.
- Each time: `bash test/start.sh <shop>` (installs the current plugin, starts ports 8861 to 8865), then
  `node test/run.mjs <shop>`. About a minute: four groups run side by side, each on its own copy of the shop.

First passed 2026-12-30 on WordPress 7.1.5, WooCommerce 11.4.2, PHP 8.3 (85 checks).
