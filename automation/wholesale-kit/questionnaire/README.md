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
