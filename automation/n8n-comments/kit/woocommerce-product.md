# Chat Manager: WooCommerce product 1764 (live)

Live since 2026-10-26. Current downloads (2026-12-31), in this order: "Start here: Welcome (3 min video)" (media 2394, from `automation/customer-videos/welcome`), "Chat Manager 1.3.4" (media 2473) and "Video: You can just ask (1 min)" (media 2392, from `automation/customer-videos/video-2`). Earlier zips: 1.3.2 = media 2465; 1.3.1 = media 2395; 1.3.0 = media 2391; 1.2.1 = media 2333 (client-setup instructions); 1.2.0 = media 2330, five more email tools; 1.1.0 was media 2267; download id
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
2. `cd website/scrolly-site && node chat-manager-downloads.mjs` shows the change, `--go` makes it (download **ids** never
   change, so existing buyers get the new file in My Account). The site answers 502 on the 40 MB video although the file
   arrives: finish with `--go --media <zip id>,<video id>`, which compares both files byte for byte first.
3. Buyers unzip it over their folder and say "update my Chat Manager".

## Customer help email

Purchase note on product 1764 (shows in the order emails, thank-you page and order page), set 2026-12-28: "Need help with Chat Manager?
Email us at customers@theambitiondepartment.com", then the affiliate line. The address is also in the setup guide, the setup skill
and the welcome video. NOT YET CONFIRMED that customers@ receives mail (Namecheap Private Email): Mercedes to send a test.
