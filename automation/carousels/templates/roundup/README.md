# Product roundup carousel template

"I spend hours every week on small business accounts... these are the ones I loved SO much I had to share."
Zine look (approved 2026-12-10): Anton caps, big numbers, bar labels, clean framed images, paper / navy / sky, grain.

## Slides
1. Cover: handwritten "Sharing my favorite" + HANDMADE BUSINESS FINDS + "OF THE WEEK" bar + 3 photos (`cover.hand/lines/bar/images`;
   drop `cover.hand` for the giant-number version).
2. Second hook (navy, her words 2026-12-10): "I spent hours looking at OVER 1K small business accounts over the past week"
   over a dimmed wall of the picks' photos, then a handwritten card "Here are a handful that I absolutely had to share with all of you!".
3+. One account per slide: number, @handle, business name, "what they make" bar, her "why" commentary
   handwritten (Caveat bold) straight on the background with doodles (arrow to the photo, heart, sparkle).
   Layouts rotate so no two in a row match: `frame` (one photo), `phone` (IG screenshot on a phone), `polaroids` (2-3 product photos).
   Backgrounds rotate paper / navy / sky.
Last (scrapbook): six picks as taped polaroids around a navy "Follow me for more small business content" card + "Who should I share next? Comment a handmade
shop you love." (`cta.ask`, so the comments feed the next roundup) + a Follow button (her picks 2026-12-10).

10 to 17 accounts = one per slide. 18 to 34 = the extras pair up two to a slide (Instagram's limit is 20 slides).

## Getting photos from post links
Public posts open without logging in. First roundup (posts/2026-12-10-small-shop-roundup-1) pulled each post's details
and clean 1080px video frames with a headless browser (video frame drawn to a canvas); Instagram's own og:image
thumbnails are 360px wide with a play button baked in, so don't use those. Photos live in
OneDrive/Scrolly Media/photos/roundups/<id>/, never in git.

## Make one
1. `mkdir posts/<id>` and copy `sample.json` to `posts/<id>/roundup.json`; set `id`.
2. Per account: `handle` (no @), `name`, `what` (a few words), `why` (one or two sentences, in her words),
   `kind` (`screenshot` or `photo`), `images` (paths relative to roundup.json, e.g. `shots/handle.jpg`), optional `focus` ("50% 30%"), optional `layout`.
3. The last slide is a follow CTA by default (`cta.title` to reword). Setting `cta.keyword` swaps the button for a comment-word box; it must be live with an approved DM in `config/destinations.json`.
4. `caption` is pre-written in sample.json (follow + "which shop should I share next?" in the first sentence). `{n}` becomes the
   number of accounts and `{list}` a numbered list of `@handle: what`, which tags every account. Exactly 3 `hashtags`.
   `cover.images` picks the 3 cover photos (default: the first photos in the list).
5. `node templates/roundup/render.mjs posts/<id>/roundup.json` (add `3,7` to redo only those slides). It prints any text that
   doesn't fit: shorten or split, never shrink. Look at `overview.png`, then show her `preview.html` in the exports folder.
6. After approval: planner card + `ledger.mjs add`, as in the scrolly-carousel skill.

If Edge refuses to launch, set `CHROME` to the headless shell in `~/.cache/puppeteer/chrome-headless-shell/<ver>/chrome-headless-shell-win64/chrome-headless-shell.exe`.
