# Meta watch (Chat Manager)

Weekly notes from the scheduled task "meta-watch-chat-manager" (Mondays 9am): Meta changes that could break the
Ambition bot, the Sudsy Day bot or new kit buyers. Newest at the bottom.

## 2026-12-07 (starting point)
- New Meta apps no longer offer "Instagram login"; they use Facebook login for business (Page + business portfolio +
  system-user token). Kit guide and setup rewritten for it.
- On those apps Meta connects the Facebook Page with "0 fields": comments work, DM replies never arrive, no error.
  Fix: Messenger → Instagram settings → Subscribe on the Page. Now caught by `scripts/instagram-setup.mjs --check`,
  `node setup/cm.mjs check` and the dashboard's "Instagram DM replies" warning.
- Graph API versions in use: Sudsy v24.0, Ambition + kit v26.0.
