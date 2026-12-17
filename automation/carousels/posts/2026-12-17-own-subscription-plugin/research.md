# Research: Why I built my own subscription plugin

| Claim | Source | How verified |
| --- | --- | --- |
| Official WooCommerce Subscriptions: $279, 1-year plan (2-year $446.40); "a paid annual extension" | woocommerce.com/products/woocommerce-subscriptions/ | Read 2026-12-17. Mercedes's own note 2026-11-09 also says $279/yr |
| Free plugin = WPSubscription ("Subscriptions for WooCommerce with Stripe Recurring Payments", wordpress.org/plugins/subscription/); free version includes Stripe and PayPal auto-renewals | wordpress.org page, v2.6.2 | Read 2026-12-17: "Stripe and PayPal recurring payments are included in this free plugin" |
| What the free version didn't do for her (customer picks 1/2/3 months, mixed scents, mixed carts, skip/change date, shipping rules on renewals) | Provincial Goods memory sudsy-day-website-platform.md (checks 2026-11-23/24) + theme-src/subscribe.php header comments ("The free plugin only renews monthly") | Code + notes. Worded as "didn't do for me", not as a feature list of the plugin's paid tier |
| Subscribe & save $1 a bar; Ships every month / 2 months / 3 months | Live bar page sudsyday.com/product/crimson-cinnamon/ | Captured 2026-12-17 (capture2.mjs, shots/sub-only.png) |
| $1 off every bar plus bundle savings on 3+; price locked into the subscription | subscribe-customer.php form text; subscribe.php line 10 | Code |
| One checkout for subscription + one-time items; guest checkout auto-creates account | memory 2026-11-24 (subscrpt_allow_multiple_subscriptions_in_cart, guest checkout on) | Notes + code |
| My Account buttons: Skip next order, Change date, Change your bars; Cancel from the plugin | subscribe.php 457-477, subscribe-customer.php 41 | Code labels. Slide is a drawn mock with those exact labels (couldn't log in as a customer) |
| Changes lock 2 days before next order; email to her only if latest order is Processing | SD_SUB_LOCK_DAYS + memory 2026-11-24 (her rule) | Code + notes |
| Free shipping at $50, else $7.95; AK/HI/territories own rate | subscribe.php line 66 and header; live site banner "orders of $50 or more" | Code + live site 2026-12-17 (was $75 in Nov) |
| Stripe test: order 64 then renewal 66 auto-charged with scents, shipping and tax; both refunded | memory 2026-11-24 | Notes from the session that ran it |

Not claimed: number of subscribers, sales, or that it never breaks. Calendar months on slides 1 and 12 are illustration, not real ship dates.
