# Chat Manager

Your own comment and DM automation on your own small server: people comment or message a keyword and get your
freebie, sign up with their email, and every comment from Instagram, YouTube and TikTok lands in one inbox for you to
answer.

## Start here

1. Open this folder in Claude Code (the desktop app's Code tab, or `claude` in a terminal here).
2. Say: **set up my Chat Manager**.

Claude asks a few questions, then either clicks through the Meta, Google and DigitalOcean pages with you (in the
Claude desktop app's side-panel browser, or Claude in Chrome) or opens the step-by-step guide (`guide/index.html`). You sign in, paste keys into a small page Claude
opens on your own computer and press the approve buttons; Claude does the rest. Plan on about an hour.

## What you need

- Claude Code on a paid Claude plan.
- A Windows or Mac computer with Node.js, a free program (nodejs.org, the version marked LTS). Not sure if you have it?
  Claude checks first and helps you install it.
- A DigitalOcean account with a card: the server is $6 a month.
- An Instagram Professional account (Creator or Business), a Facebook Page linked to it (a quiet one is fine; Meta
  passes DMs on through it) and a Facebook login for Meta's developer site.
- Optional: a Google account with your YouTube channel, a free Apify account for TikTok, your email tool.

## Open your dashboard

Your dashboard is a private web page. Open it in any browser tab, on your computer or phone, at your Chat Manager
address with `/inbox` on the end (for example `https://chat.yoursite.com/inbox`). Claude gives you the link during setup:
bookmark it. Log in with the password you chose. It keeps running when the tab is closed.

## Later

You can just ask, in your own words. For example:

- **I want to set up a new lead magnet with a new keyword**: Claude helps with the freebie, writes the messages and sets
  up the keyword. You read every message before it's switched on.
- **Do I have any important messages in my Chat Manager?**: Claude reads what's waiting and drafts replies for your OK.
- **Change my signup page colors**, or ask for something new.
- **update my Chat Manager**: after downloading a new version from My Account → Downloads on theambitiondepartment.com.
- **check my Chat Manager**: tests every part and says what needs you.
- **draft my comment replies**: Claude writes reply drafts on your plan; you approve them in your dashboard.

Your keys and your server's key live only in the `.secrets` folder here. Keep a copy somewhere safe.

## Who can use it

You can set Chat Manager up for your own accounts and for every client you manage: one copy per Instagram account.
Please don't resell the kit or give it to someone else to set up for themselves.

## Running it for clients

1. **One folder per client.** Unzip the download again into a new folder named after the client (for example
   `Chat Manager - Bloom Studio`), open that folder in Claude and say "set up my Chat Manager". Tell Claude it's for a
   client. Never set two clients up in the same folder: each folder's `.secrets` holds that client's keys.
2. **Hosting:** about $6 a month per client. Put the servers on your own DigitalOcean account (each one is named after
   the client's Instagram handle) or on the client's.
3. **Access:** admin access to the client's Instagram, its Facebook Page and their Meta business portfolio, or have
   the client ready to sign in when Claude asks. About an hour per client.
4. **Their brand and list:** the signup page, privacy page and dashboard use the client's name and colors, and
   signups go to the client's email tool with a key they share with you.
5. **Dashboard:** each client has their own dashboard and password. Keep it, or hand it to the client.
6. **Updates:** open each client's folder and say "update my Chat Manager".
7. **Keep each folder** (and a copy of its `.secrets`) as long as you look after that client. Decide up front whose
   account the hosting is on: a server on the client's own DigitalOcean account keeps running unchanged if you part
   ways, and you can give them the folder.

## Earn with Chat Manager

Share it with a friend and earn 30% of every order placed within 30 days of a click on your link (merch excluded). Apply here:
https://theambitiondepartment.com/affiliates/
