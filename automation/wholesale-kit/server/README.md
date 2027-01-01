# Updates for the wholesale plugin

`wholesale-updates.php` goes on theambitiondepartment.com (not in the customer download). It answers the plugin's question
"is there a new version?" and gives the plugin zip to people with a paid order for the kit.

**Not installed yet.** It needs the kit's WooCommerce product first. Installing it changes the live site, so ask Mercedes.

## Put it live once
1. Zip this file in a folder called `wholesale-updates` and upload it under Plugins.
2. Put the plugin zip (the one inside the customer download) in `wp-content/uploads/woocommerce_uploads/wholesale/`.
3. Save the option `amb_wholesale_update`: `product` (the kit's id), `zip` (`wholesale/wholesale-order-page-1.0.0.zip`), `version`,
   `requires`, `requires_php`, `tested`, `changes` (a few plain sentences).
4. Check: a POST to `/wp-json/ambition/v1/wholesale-order-page` shows the version, and a `package` only with a real order number and email.

## Each new version
Upload the new zip under a new name, then change `zip`, `version` and `changes` together. Also replace the kit in the
WooCommerce product, so new buyers and My Account have it too.

There's no end date on updates in this code. If the sales page promises "one year", add that check in `amb_wu_bought()`.

Tested with `node test/update.mjs <shop>`.
