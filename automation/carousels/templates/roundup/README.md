# Product roundup carousel template

"I spend hours every week on small business accounts... these are the ones I loved SO much I had to share."
Zine look (approved 2026-12-10): Anton caps, big numbers, bar labels, clean framed images, paper / navy / sky, grain.

## Slides
1. Cover: giant count (auto from the number of picks), 3-line promise, 3 of the picks' photos.
2. Second hook (navy): her "I spend hours..." line + "loved SO much" card.
3+. One account per slide: number, @handle, business name, "what they make" bar, "why I love it" card.
   Layouts rotate so no two in a row match: `frame` (one photo), `phone` (IG screenshot on a phone), `polaroids` (2-3 product photos).
   Backgrounds rotate paper / navy / sky.
Last: "Follow me for more small business content" + photo grid of the picks + a Follow button (her pick 2026-12-10).

10 to 17 accounts = one per slide. 18 to 34 = the extras pair up two to a slide (Instagram's limit is 20 slides).

## Make one
1. `mkdir posts/<id>` and copy `sample.json` to `posts/<id>/roundup.json`; set `id`.
2. Per account: `handle` (no @), `name`, `what` (a few words), `why` (one or two sentences, in her words),
   `kind` (`screenshot` or `photo`), `images` (paths relative to roundup.json, e.g. `shots/handle.jpg`), optional `focus` ("50% 30%"), optional `layout`.
3. The last slide is a follow CTA by default (`cta.title` to reword). Setting `cta.keyword` swaps the button for a comment-word box; it must be live with an approved DM in `config/destinations.json`.
4. Fill `caption` (CTA in the first two sentences, tag the accounts) and exactly 3 `hashtags`.
5. `node templates/roundup/render.mjs posts/<id>/roundup.json` (add `3,7` to redo only those slides). It prints any text that
   doesn't fit: shorten or split, never shrink. Look at `overview.png`, then show her `preview.html` in the exports folder.
6. After approval: planner card + `ledger.mjs add`, as in the scrolly-carousel skill.

If Edge refuses to launch, set `CHROME` to the headless shell in `~/.cache/puppeteer/chrome-headless-shell/<ver>/chrome-headless-shell-win64/chrome-headless-shell.exe`.
