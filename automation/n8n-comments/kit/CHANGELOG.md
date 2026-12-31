# Chat Manager changes

## 1.3.4 (December 2026)
- Busy Reels: Instagram allows 750 automatic comment DMs an hour. Past that, Chat Manager now saves the rest and sends them
  by itself as soon as it can, up to 7 days after the comment.
- The same goes for a DM that couldn't be sent because Instagram was down or your token had expired.
- Connections on your dashboard shows how many DMs are waiting.
- Sturdier: if the automation can't reach your dashboard for a moment, it tries again, so nobody loses their place.

## 1.3.3 (December 2026)
- Busy Reels: the signup limit now counts tries per visitor, so a rush of real people no longer sees "Too many tries".
- Fewer junk signups: a hidden box on the signup form catches simple bots. People never see it.
- Guide: a "What gets installed" list.

## 1.3.2 (December 2026)
- Setup now checks first that your computer has Node.js, a free program the setup needs, and walks you through installing
  it if it's missing. (Already set up? Nothing changes for you.)

## 1.3.1 (December 2026)
- Setup now asks if you have your own website and uses it for your Chat Manager's address (with steps for GoDaddy,
  Namecheap, Squarespace, Wix, Bluehost and Cloudflare). No website: you get a free address.
- Claude can look up which company manages your website's DNS.
- You can use your own website's privacy policy and terms.
- Clearer guide: how keys work, how to open your dashboard in any browser tab, how to test the READY reply, and a
  "Something not working?" list that links to each fix.

## 1.3.0 (December 2026)
- Just ask: "I want to set up a new lead magnet with a new keyword". Claude helps with the freebie, writes the messages,
  picks the email list and saves the keyword switched off. It goes live after you've read the messages and said yes.
  Your other keywords aren't touched, and a copy of them is kept each time.
- "Do I have any important messages in my Chat Manager?": Claude reads what's waiting, tells you what matters first and
  offers to draft replies. You still approve every reply.
- Clearer steps for changing colors, fonts and features after setup.
- Fix: "update my Chat Manager" now restarts the dashboard, so the new version shows right away.

## 1.2.1 (December 2026)
- Running it for clients: setup asks whether this copy is for you or a client, and a new README section covers one
  folder per client, hosting, access, updates and hand-over. Each server is now named after the Instagram handle, so
  several clients on one DigitalOcean account are easy to tell apart.

## 1.2.0 (December 2026)
- Five more email tools connect directly: Klaviyo, ActiveCampaign, Brevo, GetResponse and systeme.io. Each keyword
  picks its list (or tag in systeme.io), "+ New list" works, answers to questions go in a field (a profile property
  in Klaviyo), and the Connections check, "Try again now" and "Send a test signup" work as for the others.
- Any other email tool can go through the n8n already on your server, so no Zapier or Make plan is needed: Claude
  builds a small workflow for your tool during setup. The webhook setting now accepts that server-only address.

## 1.1.0 (December 2026)
- Instagram setup for new Meta apps: Meta no longer offers "Instagram login" to new apps, so the guide and setup now use
  Facebook login for business (a Facebook Page linked to your Instagram, a business portfolio, and a token that never
  expires). Older apps keep working as before.
- The setup check now looks at Meta's side too: token, permissions, your Page and both notification switches. It
  catches the silent problem where comments work but DM replies never arrive (your Page subscribed to "0 fields").
- Dashboard warning when Ask-first DMs go out but no replies come back.
- Setup fixes from a fresh install test (Dec 2026): the download unzips properly on Macs, the install works on Windows
  computers that have Git, the install waits for your bot to be ready before checking it, and the page that shows your
  dashboard setup code no longer crashes.
- Setup is more self-sufficient: when something unexpected happens, Claude looks into it, researches changes at Meta,
  Google or DigitalOcean, and fixes it, and only asks you for the things that are yours (sign-ins, cards, approvals).
- Brand colors: setup asks if you'd like your pages and dashboard in your brand's colors, taken from your website, a
  logo or screenshot, or a description. No color codes needed.
- Guide: screenshots for DigitalOcean, DuckDNS (including its reCaptcha), the dashboard's first visit, and the new
  Meta screens.
- "Here or by email": two buttons on the first DM, "Send it here" (link by DM) or "By email" (signup link).
- Flows tab: every keyword drawn as connected step cards with its numbers from the last 30 days.
- Click tracking: freebie links in DMs go through your own server, so the Flows tab shows how many people opened them.
- Questions: up to 3 per keyword, answers as buttons, saved with each person (Inbox, Email list, CSV, webhook); an answer can send its own freebie.
- Answers go to your email tool: a field in MailerLite, beehiiv and Flodesk, a tag like "sews: Quilts" in Kit and Mailchimp (made for you the first time). If the tool refuses, the signup still goes in and the answer stays on your Email list.

## 1.0.0
First version: Instagram comment and DM keywords (link in the DM, or "reply READY" → personal signup link → email
list → freebie shown right away), reminders and an after-signup DM inside Instagram's 24-hour window, a first-DM
welcome message, YouTube comment keywords, TikTok comments in the inbox (copy and paste), one email-style inbox,
keyword pages that start from a template (freebie by email, freebie link, product or offer, waitlist), previews and a
go-live checklist, a Connections check (automation, Instagram, YouTube, TikTok, email tool, failed replies), stats with
period comparisons, top posts and your reply time, a public reply under the comment ("sent you a DM!"), an optional "only for followers" gate, a demo dashboard with made-up data, an email list three ways (built-in with CSV, MailerLite,
Kit, Mailchimp, beehiiv, Flodesk, or a webhook), your own privacy, terms and home pages, setup and updates by Claude.
