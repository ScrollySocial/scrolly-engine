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

  Add a folder as the last word to save pictures of the real Plugins and Privacy screens.

## Themes

`node test/themes.mjs <shop> <folder for pictures> [theme ...]` (about 2 minutes) opens the page in Astra, Kadence, Storefront and
Twenty Twenty-Five, at computer and phone size: layout, contrast, text and button sizes, search and total staying on screen, and an
order from first click to paid. Look at the pictures too. Uses ports 8881 to 8884 and puppeteer from `automation/hyperframes-test`.

Theme zips come from wordpress.org and go in `<shop>/wordpress/wp-content/themes`. Tested 2027-01-01: Astra 4.14.7, Kadence 1.6.0.2,
Storefront 4.6.2. The free versions with their starting settings, no page builder.

Passed 2027-01-01: 86 checks in `run.mjs`, 137 in `big.mjs` (six groups), 15 in `update.mjs` (with clicks on the real Plugins
screen), 68 in `themes.mjs`, and `huge.mjs`. At 1,205 products the order page took 0.7 to 1.4 seconds on this computer, 107 KB
zipped; search and sorting under 0.1 second. Not tested: a live host, Stripe, page builders, paid theme add-ons.
The pretend card has no button in the newer block checkout, so its picture says "no payment methods". The test pays through the
same checkout address the button uses.
