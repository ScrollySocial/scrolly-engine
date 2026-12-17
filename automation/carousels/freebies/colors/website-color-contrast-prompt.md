# The prompt for checking your website's colors

Made by The Ambition Department (@AmbitionDeptHQ).

This prompt has Claude check every text and button color on your website against the color contrast rules in WCAG 2.1
level AA. That's the standard US courts and the Department of Justice point to for website accessibility under the ADA.
The same contrast numbers are used in Canada, the UK, the EU (European Accessibility Act) and Australia, so the check
holds wherever you are.

It works best with Claude Code, or any Claude that can open your website's files. In a regular Claude chat, paste your
site's colors (the hex codes, like #1F3A5F) or the CSS from your theme settings. Screenshots alone aren't enough: colors
in a screenshot shift slightly, and a few points can turn a pass into a fail.

This is a check, not legal advice. Fill in the [brackets], then paste everything below the line.

---

Check the colors on my website for contrast, using WCAG 2.1 level AA. Don't change anything until I've seen the report.

**My site**
- Website: [your web address]
- It runs on: [WordPress, Shopify, Squarespace, Wix, something else]
- My brand colors: [hex codes, or "find them in my files"]
- Pages to check: [home, shop, product page, contact, or "every page you can reach"]
- Does it have a dark mode? [yes or no]

**How to measure**
1. Calculate every ratio with the WCAG relative luminance formula and show the number to two decimals (like 4.48:1).
   Don't estimate by eye. If you can't find the exact color, say so and ask me.
2. When the background is a photo, a gradient or a see-through color, measure the text against the lightest and the
   darkest part of the background behind it, and use the worse one.
3. Round down, never up. 4.49:1 fails a 4.5:1 rule.

**The rules to check against**
1. Normal text: at least 4.5:1 against its background.
2. Large text: at least 3:1. Large means 24px and up, or 18.66px and up when bold. Check the real font size on the page,
   on a phone as well as a computer, because headings often shrink on phones.
3. Buttons: the button text against the button color, at least 4.5:1 (or 3:1 if the text is large). If the button's
   shape only shows because of its color or border, that color or border needs 3:1 against the page around it.
4. Form fields: the field's border (or background) at least 3:1 against the page. Placeholder text and labels at least
   4.5:1.
5. Links inside a paragraph: at least 4.5:1 against the background. If a link is only told apart by color (no underline),
   it also needs 3:1 against the text around it, and an underline or other marker on hover and keyboard focus.
6. Icons that mean something (a cart, a menu button, a search magnifier, a close X): at least 3:1.
7. The keyboard focus outline: at least 3:1 against what's around it.
8. Every state: normal, hover, keyboard focus, active, the selected tab or menu item, error messages, success messages,
   sale prices and badges.
9. Anything that only uses color to say something (red for "out of stock", green for "in stock", a red border for a
   wrong field) also needs words or an icon, so people who can't see the color still get it.
10. Skip: logos, decorative pictures, and buttons that are switched off. Those don't have a contrast rule. Tell me which
    ones you skipped.

**Where to look**
Header and menu (including the phone menu), announcement bar, hero text over images, headings, body text, buttons,
links, product cards and prices, sale badges, forms and checkout, pop-ups, cookie banner, footer, and dark mode if I have
one. Check the text people tend to make light grey: captions, dates, small print, copyright lines.

**The report**
1. A table: where it is, the text color, the background color, the ratio, the rule it needs, pass or fail.
2. Failures first, the worst ones at the top.
3. For each failure, the closest color that passes and still looks like my brand: keep the same hue and only make it
   darker or lighter. Show the old hex, the new hex and the new ratio.
4. If one brand color fails in many places, say so once and suggest one replacement, instead of a fix per spot.
5. A short list of what already passes, so I know what not to touch.

**After I say yes**
Change the colors in one place (the theme settings or the stylesheet), not page by page. Then measure everything again,
show me the new table, and tell me which pages to look at on my phone.
