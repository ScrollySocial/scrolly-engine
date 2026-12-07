// Instagram setup check, run on the laptop after the Meta app exists (and any time later):
//   node scripts/instagram-setup.mjs              checks everything, turns on the account's notifications
//   node scripts/instagram-setup.mjs --with-dms   the same with DM notifications (once the privacy page covers DMs)
//   node scripts/instagram-setup.mjs --check      checks only, changes nothing (exit code 1 if anything is wrong)
// Token: IG_ACCESS_TOKEN env, or IG_ACCESS_TOKEN in .secrets/keys.json (the kit; CM_SECRETS overrides the
// folder), or {"accessToken": "..."} in .secrets/instagram.json. Prints no secrets.
//
// Two kinds of Meta app exist (see the kit guide, "Instagram"):
// - Instagram login (older apps, e.g. the Ambition Department's): token starts with IG, graph.instagram.com.
//   One subscription, on the Instagram account.
// - Facebook login for business (every app made since autumn 2026): a system-user token
//   (starts with EAA, never expires), graph.facebook.com. DMs need TWO subscriptions: the Instagram account
//   AND the Facebook Page linked to it. Meta connects the Page with "0 fields" and then drops every incoming DM
//   with no error anywhere (seen December 2026). This script checks the Page too.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const secrets = process.env.CM_SECRETS || join(root, '.secrets');
const file = join(secrets, 'instagram.json');
const keysFile = join(secrets, 'keys.json');
const keys = existsSync(keysFile) ? JSON.parse(readFileSync(keysFile, 'utf8')) : null;
const token = process.env.IG_ACCESS_TOKEN || keys?.IG_ACCESS_TOKEN || (existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')).accessToken : '');
const CHECK_ONLY = process.argv.includes('--check');
const DMS = process.argv.includes('--with-dms') || /^true$/i.test(process.env.DMS_ENABLED || keys?.DMS_ENABLED || '');

let problems = 0;
// OK = fine, NOTE = worth a look but not a problem, NEEDS YOU / FAILED = something to fix.
const say = (tag, text) => {
  if (tag !== 'OK' && tag !== 'NOTE') problems++;
  console.log(`${tag} ${text}`);
};
const done = () => {
  console.log(problems ? `\n${problems} thing(s) to fix above.` : '\nEverything Meta needs is in place.');
  process.exit(problems ? 1 : 0);
};
if (!token) {
  say('NEEDS YOU', 'No Instagram token yet: node setup/keys.mjs IG_ACCESS_TOKEN (or set IG_ACCESS_TOKEN)');
  done();
}

// Which kind of app: GRAPH_BASE wins if set, otherwise the token tells (Instagram-login tokens start with IG).
const FB = (process.env.GRAPH_BASE || keys?.GRAPH_BASE || '').includes('graph.facebook.com') || (!process.env.GRAPH_BASE && !keys?.GRAPH_BASE && !token.startsWith('IG'));
const GRAPH = process.env.GRAPH_BASE || keys?.GRAPH_BASE || (FB ? 'https://graph.facebook.com/v26.0' : 'https://graph.instagram.com/v26.0');
const get = async (path, tok = token) => (await fetch(`${GRAPH}${path}${path.includes('?') ? '&' : '?'}access_token=${encodeURIComponent(tok)}`)).json();
const post = async (path, tok = token) => (await fetch(`${GRAPH}${path}${path.includes('?') ? '&' : '?'}access_token=${encodeURIComponent(tok)}`, { method: 'POST' })).json();
const fields = DMS ? ['comments', 'messages'] : ['comments'];
// A Meta permission refusal on a token that has the three listed permissions: try instagram_content_publish too.
const permHint = (e) =>
  e && (e.code === 10 || e.code === 200 || /permission/i.test(e.message || ''))
    ? '. Try a new token with instagram_content_publish ticked as well (Business settings → System users → Generate token)'
    : '';
const save = (extra) => {
  if (keys && !CHECK_ONLY) writeFileSync(keysFile, JSON.stringify({ ...keys, ...extra }, null, 2) + '\n');
};

// The Instagram account's own subscription (both kinds of app).
async function accountSubscription(node) {
  if (!CHECK_ONLY) {
    const sub = await post(`/${node}/subscribed_apps?subscribed_fields=${fields.join(',')}`);
    if (!sub.success) return say('FAILED', `Instagram account notifications: ${sub.error?.message || JSON.stringify(sub)}${permHint(sub.error)}`);
  }
  const now = await get(`/${node}/subscribed_apps`);
  const have = (now.data || []).flatMap((a) => a.subscribed_fields || []);
  const missing = fields.filter((f) => !have.includes(f));
  if (now.error) say('FAILED', `Instagram account notifications: ${now.error.message}${permHint(now.error)}`);
  else if (missing.length) say('FAILED', `Instagram account notifications are missing: ${missing.join(', ')} (run without --check to turn them on)`);
  else say('OK', `Instagram account notifications: ${have.join(', ')}`);
}

if (!FB) {
  const me = await get('/me?fields=user_id,username,account_type');
  if (me.error) {
    say('FAILED', `Token check: ${me.error.message}`);
    done();
  }
  say('OK', `Account: @${me.username} (${me.account_type}), Instagram login`);
  console.log(`IG_USER_ID=${me.user_id}`);
  save({ IG_USER_ID: String(me.user_id), IG_USERNAME: me.username });
  if (!['BUSINESS', 'MEDIA_CREATOR', 'CREATOR'].includes(String(me.account_type).toUpperCase()))
    say('NEEDS YOU', 'Switch the Instagram account to Professional (Creator or Business) first');
  await accountSubscription('me');
  done();
}

// ---- Facebook login for business ----
const me = await get('/me?fields=id,name');
if (me.error) {
  say('FAILED', `Token check: ${me.error.message}`);
  done();
}
say('OK', `Token works (${me.name}), Facebook login for business`);

// 1. Permissions the token was generated with. Tested set (stranger DMs working, December 2026):
// instagram_basic, instagram_manage_comments, instagram_manage_messages (+ instagram_content_publish, which the
// guide leaves off: it's for posting, which the bot never does; it's the fallback if Meta refuses with a permission error). Page permissions are NOT needed for DMs (the Page is connected in the app's "Add or remove Pages"
// pop-up); pages_show_list + pages_manage_metadata only let this script look at the Page. Never pages_read_engagement:
// ticking it made Meta ask to accept new terms.
const perms = await get('/me/permissions');
const granted = (perms.data || []).filter((p) => p.status === 'granted').map((p) => p.permission);
const need = ['instagram_basic', 'instagram_manage_comments', ...(DMS ? ['instagram_manage_messages'] : [])];
const lacking = need.filter((p) => !granted.includes(p));
const seesPages = granted.includes('pages_show_list');
if (lacking.length)
  say('NEEDS YOU', `The token is missing: ${lacking.join(', ')}. Make a new one (Business settings → System users → the Chat Manager user → Generate token) with these ticked, then node setup/keys.mjs IG_ACCESS_TOKEN`);
else say('OK', `Token permissions: ${need.join(', ')}`);

// 2. The app secret belongs to this app (a wrong one makes the bot ignore every webhook as forged).
const secret = process.env.META_APP_SECRET || keys?.META_APP_SECRET || '';
const app = await get('/app?fields=id,name');
if (secret && app.id) {
  const dbg = await (await fetch(`${GRAPH}/debug_token?input_token=${encodeURIComponent(token)}&access_token=${encodeURIComponent(`${app.id}|${secret}`)}`)).json();
  const d = dbg.data || {};
  if (dbg.error || d.error) say('FAILED', `App secret: Meta says it doesn't match the ${app.name} app. App settings → Basic → App secret → Show, then node setup/keys.mjs META_APP_SECRET`);
  else say('OK', `App secret matches ${app.name}; token ${d.expires_at === 0 ? 'never expires' : `expires ${new Date(d.expires_at * 1000).toDateString()}`}`);
}

// 3. The Facebook Page linked to the Instagram account (only visible with pages_show_list).
let igId = process.env.IG_USER_ID || keys?.IG_USER_ID || '';
let page = null;
if (seesPages) {
  const pages = await get('/me/accounts?fields=id,name,access_token,instagram_business_account{id,username}&limit=100');
  const linked = (pages.data || []).filter((p) => p.instagram_business_account);
  page = linked.find((p) => p.instagram_business_account.id === igId) || (!igId && linked.length === 1 ? linked[0] : null);
  if (pages.error) say('FAILED', `Facebook Pages: ${pages.error.message}`);
  else if (!page && linked.length > 1)
    say('NEEDS YOU', `Several Pages have an Instagram account (${linked.map((p) => `${p.name} = @${p.instagram_business_account.username} ${p.instagram_business_account.id}`).join('; ')}). Set IG_USER_ID to the right number and run again`);
  else if (!page)
    say('NEEDS YOU', `The token can't see a Facebook Page linked to ${igId ? `Instagram account ${igId}` : 'an Instagram account'}. Business settings → System users → the Chat Manager user → Assign assets: full control of the Facebook Page AND the Instagram account (and the app). No Page yet? Create one and link it to Instagram (Page settings → Linked accounts → Instagram).`);
  else {
    igId = page.instagram_business_account.id;
    say('OK', `Page: ${page.name} ↔ @${page.instagram_business_account.username}`);
  }
}
if (!igId) {
  say('NEEDS YOU', 'Which Instagram account? Set IG_USER_ID: the number under the account in the Meta app (Use cases → Engage with customers on Messenger from Meta → Customize → Instagram settings), or add pages_show_list to the token so this script finds it');
  done();
}
const ig = await get(`/${igId}?fields=id,username`);
if (ig.error) {
  say('FAILED', `Instagram account ${igId}: ${ig.error.message}`);
  done();
}
console.log(`IG_USER_ID=${igId}`);
save({ IG_USER_ID: String(igId), IG_USERNAME: ig.username, ...(page ? { PAGE_ID: String(page.id) } : {}), GRAPH_BASE: GRAPH, IG_TOKEN_REFRESH: 'false' });

// 4. The Instagram account's subscription.
await accountSubscription(igId);

// 5. The Page's subscription: the one Meta leaves at "0 fields". Without it no DM reply ever arrives.
const WHERE = 'developers.facebook.com → your app → Use cases → Engage with customers on Messenger from Meta → Customize → Instagram settings';
if (DMS && !page)
  say('NOTE', `Page not checked from here (the token has no Page permissions, which is fine). Look once: ${WHERE} → Webhooks: your Page's row must show "comments, messages", not 0 fields. Or test: a second account replies to an Ask-first DM and the reply shows in the inbox.`);
if (DMS && page) {
  const subs = await get(`/${page.id}/subscribed_apps`, page.access_token);
  const ours = (subs.data || []).find((a) => String(a.id) === String(app.id));
  const have = ours?.subscribed_fields || [];
  if (subs.error) say('FAILED', `Page notifications: ${subs.error.message}`);
  else if (!ours)
    say('NEEDS YOU', `The app isn't connected to the ${page.name} Page. ${WHERE} → "Add or remove Pages" (a pop-up: the buyer clicks it) → Opt in to current Pages only → tick ${page.name} and the Instagram account → keep every permission on → Save. Then click Subscribe on the Page's row.`);
  else if (!have.length)
    say('NEEDS YOU', `The ${page.name} Page is connected but subscribed to 0 fields, so Meta drops every DM reply. ${WHERE} → Webhooks → click Subscribe on the ${page.name} row (it should then show comments, messages).`);
  else say('OK', `Page notifications: ${have.join(', ')}`);
}
done();
