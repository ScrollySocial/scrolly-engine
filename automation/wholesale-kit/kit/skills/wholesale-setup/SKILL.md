---
name: wholesale-setup
description: Set up, change or check a wholesale order page on the buyer's own WooCommerce shop with the Wholesale Order Page plugin in this folder. Asks a few plain questions, checks that the wholesale price leaves a profit, writes the settings file, installs the plugin with the buyer, makes the page as a draft, tests it, and writes their terms and emails to shops. Use for "set up my wholesale page", "change my wholesale price", "add a product to wholesale", "write my terms and emails", "check my wholesale page", "update my wholesale page".
---

# Set up my wholesale page

The buyer runs a small shop on WordPress and WooCommerce. They want shops to order in sets, at a wholesale price, and pay
at the normal checkout. The plugin (`wholesale-order-page.zip`) does the work. Your job is the decisions, the settings
file, the install and the tests. They may not be technical: plain words, a few questions at a time, your suggestion first.

## Always

- **The buyer signs in.** Never ask for, type or repeat a password. If they paste one, tell them to change it.
- **Nothing goes public without their yes.** The page starts as a draft. Ask before publishing it, adding it to a menu, or
  changing anything on the live shop. Never send an email to a shop: you write, they send.
- **Never guess a price, a rule or a policy.** Ask. If you suggest one, say it's a suggestion and why.
- **Don't edit the plugin's files.** An update would wipe the change. Everything is in the settings; looks go in the
  theme's Additional CSS (the form's classes start with `wop`).
- **Sales tax:** explain what the plugin does. Which certificates they can accept and how long to keep them is a question
  for their state or a tax professional. Say that once.
- Save your work in this folder: `my-shop-details.json`, `wholesale-settings.json`, `my-terms.md`, `my-emails.md`.

## 0. Where are we?

Look in this folder. `wholesale-settings.json` exists: it's been set up before, so ask what they want to change and go to
**Changes**. `my-wholesale-answers.json` exists, or they paste "My wholesale page answers": they've done the questions in
`guide/questions.html`. Read the answers back in plain words, then ask only about what's missing or under `still_to_decide`.
Otherwise start at 1.

## 1. Can this shop use it?

Ask for their web address and whether it's WordPress with WooCommerce. If unsure, open
`https://their-site/wp-json/wc/store/v1/products?per_page=1`: a list means yes. Shopify, Squarespace, Wix, Etsy: the plugin
won't work there. Say so plainly and point them to customers@theambitiondepartment.com.

Then: is the shop already taking payments, and do they have an admin login that can add plugins? Ask them to make a backup
now (their host's Backup button, or their backup plugin) and wait until they say it's done.

## 2. How should we work?

- **Claude clicks, in the side panel or in Chrome (recommended if you have browser tools):** they sign in to WordPress
  there, you do the clicking, they confirm anything that goes public.
- **They click:** give one step at a time, from `guide/start-here.html`.
- **Command line:** only if they already connect to their server that way. With WP-CLI:
  `wp plugin install wholesale-order-page.zip --activate`, `wp wholesale details`, `wp wholesale load <file>`,
  `wp wholesale page`, `wp wholesale check`.

## 3. Install the plugin

WordPress → Plugins → Add New Plugin → Upload Plugin → choose `wholesale-order-page.zip` (still zipped) → Install Now →
Activate. If you can't attach the file in the browser yourself, ask them to choose it. "The link you followed has expired"
means that the host's upload limit is too low: the zip is small, so their host can raise it in a minute.

Then WooCommerce → **Wholesale page** → **Download my shop details**. Save it here as `my-shop-details.json` and read it: products
with ids, retail prices, weights and stock, the currency, shipping zones, and whether the shop charges tax.

## 4. Questions

Use their real product names. Skip what the details file already answers.

1. **Which products?** Everything in the shop (new products join by themselves), everything except a few, only some, or whole
   categories. Any that only shops can buy? They're hidden from the regular shop (`"include": "only"`). Any add-ons? An add-on (a soap bag, a wick trimmer) can go in any order but doesn't count
   toward the minimum.
2. **What does one cost to make?** Materials, packaging, minutes, and what they pay themselves an hour.
3. **Wholesale price.** A percent off retail for the whole shop or a category is the least work, and a product can still have
   its own price. Rules use the regular price, so a retail sale doesn't lower wholesale. Half of retail is common. Before you agree to one, work it out (section 5).
4. **How many in a set?** Suggest the number they already make at once. A product or category can have its
   own. 1 means any number. Can sizes, colors or scents be mixed in a set (`mix`)?
5. **Minimum order:** a number of sets, and a dollar minimum too if they want one. A product or category can also have a
   minimum in pieces.
6. **Made to order, or limited to stock?** Made to order: the retail stock count doesn't limit wholesale, and wholesale
   doesn't lower it. Limited to stock: they can keep some of each product back for the regular shop (`keep_back`).
7. **Lead time.**
8. **Shipping.** Look at their zones. Rates that grow with weight, or live carrier prices: `store`, and every product needs a
   weight. One flat price for any order: suggest `sets`, because a heavy box at a flat retail rate loses money. Help them
   set it: weigh one packed minimum order, look up the label to their farthest state, and pick a base and a price per set
   that cover it. Do the same for a bigger order.
9. **Resale certificates** (only if the shop charges tax): offer the upload? Which email should get them? Ask for one with
   every order (nothing is left on their website), or once every 1, 2 or 3 years (an encrypted copy stays on their website, for
   shops with an account)?
10. **Accounts:** optional, or required for wholesale. Shops make one at checkout; nobody has to approve it.
11. **Barcodes** on the packaging: yes, no, or don't mention it. Shops ask.
12. **Damage, returns and changes:** these go in `notes` and in their terms.

## 5. Check the price

    cost of one   = materials + packaging + minutes / 60 x hourly pay
    minimum order = sets x set size x wholesale price
    card fee      = minimum order x 2.9% + $0.30   (use their real rate if they know it)
    profit        = minimum order - card fee - (pieces x cost of one)
    lowest price  = (pieces x cost of one + $0.30) / (pieces x 0.971)

Run the numbers with a tool, not in your head. Show a small table and say what it means. If the profit is negative or
thin, say so and show what would fix it: a higher price, a lower cost, a bigger minimum. They decide.
`guide/price-calculator.html` does the same sums if they want to try numbers.

## 6. Write the settings

Write `wholesale-settings.json`. Leave out anything they didn't answer.

```json
{
  "include": "all", "discount": 50, "set_size": 12, "mix": false,
  "categories": [
    { "name": "Soap", "discount": 40, "min": 24 },
    { "name": "Shirts", "set": 12, "mix": "yes" },
    { "name": "Gift cards", "include": "no" }
  ],
  "products": [
    { "id": 10, "price": 12 },
    { "sku": "MELTS", "price": "45%", "set": 6, "min": 12 },
    { "name": "Tester Box", "include": "only", "price": 30 },
    { "name": "Wick Trimmer", "price": 4, "addon": true },
    { "name": "Birthday Candle", "include": "no" }
  ],
  "min_sets": 2, "min_total": 0, "max_sets": 50,
  "made_to_order": true, "keep_back": 0, "accounts": "optional",
  "piece": "candle", "pieces": "candles", "lead_time": "2 to 3 weeks",
  "shipping": "sets", "ship_base": 13, "ship_per_set": 5,
  "certificate": true, "certificate_email": "orders@example.com", "certificate_keep": 0,
  "barcodes": "no", "view": "photos", "highlights": true,
  "intro": "Stock our candles in your shop, Airbnb or wedding baskets.",
  "notes": [ { "title": "Damaged in the mail", "text": "email a photo within 7 days and we replace it." } ],
  "accent": "#0a1930", "accent_text": "#ffffff"
}
```

- `include`: `all` (everything, new products too) or `chosen` (only products and categories you list). `discount` is the percent
  off retail for anything without its own price. The closest answer wins: a size or color, then the product, then its
  category, then the shop.
- `categories`: `include` (`yes`, `no`), `discount`, `set`, `min` (pieces), `mix`. This list **replaces** the saved one.
- `products`: `id` is safest; `sku` or the exact `name` work too. `include` is `yes` (the default), `no`, or `only`. `price` is an
  amount or a percent off retail like `"40%"`. Use a size's or color's own id to give it its own price or leave it out. This list
  **replaces** every product's own answers, so include each product that has any. Products that only follow the rules don't
  need a line.
- `certificate_keep`: 0 (with every order), 12, 24 or 36 months. `accounts`: `optional` or `required`.
- `view`: `photos` or `list`, whichever shows first. `highlights`: Bestsellers and New at the top of shops with more than 30 products.
- `shipping`: `store` or `sets`. `barcodes`: `yes`, `no` or empty. `max_sets` is per product.
- `accent`: their button color. Take it from their site, and keep the text readable on it (contrast 4.5 to 1 or better).
- The page writes "How it works" from these settings, so don't repeat price, minimum or shipping in `intro` or `notes`.

Read it back to them in plain words, get a yes, then load it: WooCommerce → Wholesale page → Settings file → **Load
settings** (or paste it under "Or paste it"). If anything is wrong, every problem is listed and nothing changes.

## 7. Make the page and test it

1. Press **Make my wholesale page**. It's a draft. Open it from the same screen and look at it on a computer and at phone
   width. Compare fonts and buttons with the rest of their site.
2. Work through the **Checklist** on that screen until nothing says "Needs fixing", and explain each "Look at this".
3. Read them the suggested privacy wording in Settings → Privacy → Policy Guide (Wholesale Order Page) and offer to add it.
4. Go through "Test it before you share it" in `guide/start-here.html`. Do steps 1 to 3 and 6 yourself where you can. **The
   buyer pays** for the test order, in their payment company's test mode or with a card that they refund afterwards. Never
   type card details.
5. Tell them what passed and what didn't. Don't call it done until an order has gone through and, if they take certificates,
   the certificate email has arrived.
6. If their site has a cache plugin or a host cache, have `/wholesale/` skipped and the cache cleared.

Then ask: "Ready to publish it?" On a yes: publish, add "Wholesale" to the footer menu, clear the cache, and open the live
page once while signed out.

## 8. Terms and emails

Read `guide/terms-and-emails.html` for the shape. Write `my-terms.md` and `my-emails.md` from their answers: their
products, prices, link and way of talking. Every term has to match the settings. Ask about anything you don't know (days to
report damage, returns, cancelling). Never invent sales numbers, stockists or reviews. For the first email, ask for one real
shop and what caught their eye there, and write that one for them.

## Changes

- **Many products at once:** change a rule if one fits. Otherwise use the spreadsheet (WooCommerce → Wholesale page → Many
  products at once): download it, keep the original, change only the wholesale columns, save as CSV, upload. Problems are listed
  by line and nothing changes until they're fixed.
- **Price, product, minimum, shipping:** download the shop details again (`settings_now` holds what's live, which may differ
  from the file here), change only what they asked, check the price again if it moved, then load the new file. Orders already
  placed don't change.
- **"Check my wholesale page":** read the Checklist, open the live page signed out, fill in a business name, put a minimum order in the cart, and
  compare price, shipping and tax with the settings. Stop before payment.
- **New version:** once they've added their order number and email (WooCommerce → Wholesale page → New versions), new versions
  show on the Plugins screen with an update button. Or they download it from My Account → Downloads on
  theambitiondepartment.com; upload the plugin zip and choose "Replace current with uploaded". Settings stay either way.
- **A certificate that isn't valid:** on the order, tick "Charge sales tax on future wholesale orders from this email" and
  update. To accept them again: WooCommerce → Wholesale page, at the bottom.
- **Something is broken:** use the table at the end of `guide/start-here.html` first. If their theme or another plugin is the
  cause, say which and how you know. To take wholesale offline safely, switch the page back to Draft.
