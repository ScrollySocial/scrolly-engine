# Chat Manager: WooCommerce product 1764 (live)

Live since 2026-10-26. Current download: "Chat Manager 1.2.1" (media 2333, uploaded 2026-12-17: client-setup instructions; 1.2.0 = media 2330, five more email tools; 1.1.0 was media 2267; download id
c3d8ad20-d51e-4154-938c-5379c7b680f0 never changes, so past buyers get each new zip). Same pattern as the Reel Engine: a downloadable
product, no shipping, no setup calls.

| Field | Value |
| --- | --- |
| Name | Chat Manager |
| Type | Simple, Virtual + Downloadable |
| Price | Her decision (evaluated: $97 launch, about $147 later) |
| Download | `kit/dist/chat-manager-<version>.zip` from `node kit/build-package.mjs` (name the file "Chat Manager <version>") |
| Download limit / expiry | Unlimited / never (updates are re-downloads from My Account → Downloads) |
| Category | Same as the Reel Engine |
| Short description | Your freebie goes out when someone comments or DMs a keyword. Email signups, one inbox for Instagram, YouTube and TikTok, on your own $6 server. Claude sets it up with you. |
| Licence (Mercedes 2026-10-29) | One buyer. They may set it up for their own accounts and for every client they manage (one copy per client). Not allowed: reselling the kit, or giving it to someone else to set up for themselves. Shown in the sales-page FAQ and the kit README; Mercedes may want it on the terms page too. |
| Product page | `website/scrolly-site/pages/chat-manager.mjs` (draft; buttons point at this product's add-to-cart link) |

## Updating buyers

1. Bump `kit/VERSION`, add a `kit/CHANGELOG.md` entry, `node kit/build-package.mjs`.
2. Upload the zip as new WP media (random suffix in the file name) and PUT it on product 1764 keeping the same
   download **id**; rename the download to "Chat Manager <version>". Existing buyers get it in My Account.
3. Buyers unzip it over their folder and say "update my Chat Manager".
