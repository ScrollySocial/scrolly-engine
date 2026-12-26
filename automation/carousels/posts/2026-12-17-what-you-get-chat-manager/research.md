# Research: What you actually get with my ManyChat alternative (2026-12-17)

| Claim | Source | How verified |
| --- | --- | --- |
| $49 one time, intro price (no end date decided, 2026-12-26) | Woo Store API product 1764 (price 4900, regular 7500) + website/scrolly-site/pages/chat-manager.mjs | fetched 2026-12-17 |
| Instagram keyword DMs, public YouTube comment replies, one inbox for IG comments/DMs, YouTube and TikTok comments | kit/CHANGELOG.md 1.0.0, kit/README.md | read 2026-12-17 |
| 6 keyword starting points | demo dashboard #k/new (shots/templates.png) | captured 2026-12-17 |
| 10 email tools connect directly; built-in list with CSV | CHANGELOG 1.0.0 (MailerLite, Kit, Mailchimp, beehiiv, Flodesk) + 1.2.0 (Klaviyo, ActiveCampaign, Brevo, GetResponse, systeme.io); dashboard Email list tab | read + captured |
| Setup: say "set up my Chat Manager"; you sign in, paste keys, press approve; about an hour | kit/README.md "Start here" | read |
| Claude makes the server, installs everything, connects Instagram | chat-manager-kit-plan.md section 3 | read |
| Guide: 10 steps, 35 screenshots, traps in warning boxes; quoted trap is verbatim | kit/guide/index.html (10 h2 sections, 35 img, 17 .trap boxes, line 171) | counted 2026-12-17 |
| Updates included in My Account, "update my Chat Manager" keeps settings/data | README "Later", woocommerce-product.md (same download id, past buyers get each zip), kit plan section 4 | read |
| 1.2.0 this week added 5 tools | CHANGELOG 1.2.0, uploaded 2026-12-17 (media 2330) | read |
| Clients allowed, one copy per Instagram account; no reselling | README "Who can use it" | read |
| $6/month server; paid Claude plan needed | README "What you need" | read |
| Can't do TikTok or WhatsApp DMs; TikTok replies are copy and paste | kit plan + 12-16 post caption (approved) | read |

Screens are the demo shop (made-up data), said in the caption.

## Added 2026-12-17 (round 2: instructions-for-Claude framing + cost slide)
| Claim | Source | How verified |
| --- | --- | --- |
| ManyChat monthly: Essential $17 (250 active contacts), Pro $39 (2,500), Business $99 (7,500), Advanced $199 (25,000); yearly billing $14/$29/$69/$139 | manychat.com/pricing, Monthly toggle | read in the built-in browser 2026-12-17 (WebFetch gets 403) |
| First year: Chat Manager $49 + 12 × $6 = $121, then $72 a year; ManyChat = monthly price × 12 ($204/$468/$1,188/$2,388) | arithmetic from the rows above | Claude plan left out and said on the slide |
| Claude drives in the desktop app's side window (or Claude in Chrome) | skills/chat-manager-setup/SKILL.md description + README "Start here" | read |
| Troubleshooting steps; customer help email as last resort | SKILL.md "When something unexpected happens" (customers@theambitiondepartment.com, step 9) | read; address not shown on the slide |
| Server installs (Docker, n8n, inbox, Caddy) done by Claude | chat-manager-kit-plan.md section 3 step 3 | read |

## Video slides (2026-12-17)
- Slide 7 background: Pexels clip 11961226 (SUV stuck on a dirt hill), sent by Mercedes; Pexels license, free commercial use, no credit needed. Copy in OneDrive Scrolly Media/videos/stock-pexels/suv-stuck-hill.mp4. Also saved there: buggy-mud.mp4 (10005905), watch-check.mp4 (10339461), used on slide 6.
- slide-06.mp4: Pexels clip 10339461 (smartwatch check, sent by Mercedes; saved as videos/stock-pexels/watch-check.mp4), 3.5 s to 9.5 s, cropped to 3:4, overlay = art.mjs 6 with OVERLAY=1. (The drawn clock version was replaced at her request.)
- slide-08.mp4 (was slide 7 before v4): clip cropped to 3:4, 1080x1440, overlay = art.mjs 8 with OVERLAY=1 (transparent PNG), no audio.
- v4 (2026-12-18): savings slide = ManyChat year (monthly x 12) minus Chat Manager's $121: Essential 204-121=83, Pro 468-121=347, Business 1188-121=1067, Advanced 2388-121=2267.
