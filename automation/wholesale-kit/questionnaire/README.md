# Onboarding questionnaire (draft, 2026-12-30)

`questionnaire.html` is the form buyers fill in before Claude sets up their wholesale page. It gives Claude the answers as
text or as `my-wholesale-answers.json`. It is NOT in the download: some options don't work in plugin 1.0.0 yet.

Works in 1.0.0, or as a setup step Claude does: page name and location, choosing or leaving out products, products only
shops can buy (drafts), add-ons, prices, sets, whole-order minimums, certificate upload or tax for everyone, forms by
email, optional accounts (the shop's guest checkout and sign-up settings decide), stock, shipping.

Not built yet (marked `new:1` in the page):
- a minimum for each product or category
- account required at checkout (same filter as the $1K Club: `woocommerce_checkout_registration_required`)
- wholesale accounts the owner approves, and who sees prices
- tax off only after the certificate is checked
- tax forms kept on the website with the shop's account
- line sheet PDF

To ship it: build those (or remove the options), take off the `new:1` marks, move the page to `kit/guide/`, link it from the
guide, and have the `wholesale-setup` skill read the answers file before it asks anything.

Update, later on 2026-12-30: the plugin now does minimums by product and category, required accounts, percent-off rules,
mixed sets, stock kept back, wholesale only, barcodes on the page. The page's `new:1` marks for minimums and required
accounts can go when the questionnaire is updated. Still not built: approved accounts, saved tax forms, line sheet.
Before packaging: raise the version, and rewrite the setup steps in `kit/guide/start-here.html` and the
`wholesale-setup` skill, because the product table on the settings screen is gone (Wholesale tab and rules instead).
