// Add or change one keyword from Claude, without touching the others.
//   node setup/keyword.mjs list                 every keyword, on or off
//   node setup/keyword.mjs lists                the lists (groups, tags) in the connected email tool
//   node setup/keyword.mjs newlist "<name>"     make a new list there
//   node setup/keyword.mjs add <file.json>      a new keyword, saved switched OFF
//   node setup/keyword.mjs change <WORD> <file.json>   change some fields; switched OFF until approved again
//   node setup/keyword.mjs show <WORD>          every message people would get
//   node setup/keyword.mjs on <WORD>            only after the owner has read "show" and said yes
//   node setup/keyword.mjs off <WORD>
// The dashboard saves its keywords as one whole list, so every save here reads the list first, keeps a copy in
// .secrets/backups, sends all of it back and then checks that the other keywords are exactly as they were.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { SECRETS, readKeys, readServer, say } from './lib.mjs';

const [cmd = 'list', a, b] = process.argv.slice(2);
// Not process.exit(): on Windows, Node crashes when it's stopped right after a web request.
class Stop extends Error {}
const stop = (status, text) => { say(status, text); throw new Stop(text); };
process.on('uncaughtException', (e) => { process.exitCode = 1; if (!(e instanceof Stop)) say('FAILED', e.message); });
const base = process.env.CM_URL || (readServer().host ? `https://${readServer().host}` : '');
const secret = readKeys().INBOX_API_SECRET;
if (!base || !secret) stop('NEEDS YOU', 'Chat Manager isn\'t set up in this folder yet: say "set up my Chat Manager" first.');

async function api(path, method = 'GET', body) {
  let r;
  try {
    r = await fetch(`${base}/inbox/api${path}`, { method, headers: { 'x-inbox-secret': secret, 'Content-Type': 'application/json' }, body: body && JSON.stringify(body) });
  } catch (e) {
    stop('FAILED', `the dashboard didn't answer (${e.cause?.code || e.message}). Run: node setup/cm.mjs check`);
  }
  const j = await r.json().catch(() => ({}));
  if (!r.ok) stop('FAILED', j.error || `the dashboard answered ${r.status}`);
  return j;
}
const up = (v) => String(v || '').trim().toUpperCase();
const all = async () => {
  const { keywords } = await api('/keywords');
  if (!Array.isArray(keywords)) stop('FAILED', 'the dashboard didn\'t send the keyword list; nothing was changed');
  return keywords;
};
const find = (list, w) => list.find((k) => k.keyword === up(w)) || stop('FAILED', `there's no keyword ${up(w)}. You have: ${list.map((k) => k.keyword).join(', ') || 'none yet'}`);
const readFile = (f) => {
  try { return JSON.parse(readFileSync(f, 'utf8')); } catch (e) { return stop('FAILED', `can't read ${f}: ${e.message}`); }
};

// What people would notice if it changed. Not the whole record: the server adds new settings with their defaults to
// keywords saved by an older version, which is fine.
const essence = (k) => k && JSON.stringify([k.keyword, k.freebie, k.url, k.live, k.dmApproved, k.delivery || 'direct', k.dm, k.linkText, k.ask?.on, k.ask?.text, k.ask?.word || 'READY',
  k.where?.igComments !== false, k.where?.igDms !== false, k.where?.ytComments, k.reminder?.on, k.reminder?.text, k.yt?.text, k.afterSignup?.dm, k.publicReply?.on, k.publicReply?.text,
  k.followGate?.on, k.followGate?.text, k.questions, k.signup?.headline, k.signup?.text, k.list?.id || k.mailerliteGroup].map((v) => (v == null || v === false || v?.length === 0 ? '' : v)));

async function save(before, after, word) {
  const dir = join(SECRETS, 'backups');
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, `keywords-${new Date().toISOString().replace(/[:.]/g, '-')}.json`), JSON.stringify({ keywords: before }, null, 2));
  await api('/keywords', 'PUT', { keywords: after });
  const now = await all();
  const others = before.filter((k) => k.keyword !== word);
  const kept = others.every((k) => essence(now.find((n) => n.keyword === k.keyword)) === essence(k));
  if (!kept || now.length !== after.length) stop('FAILED', 'another keyword changed while saving. The list from before is the newest file in .secrets/backups.');
  return find(now, word);
}

// The same starting point as the dashboard's "Freebie by email" template.
const START = {
  live: false, dmApproved: false, delivery: 'email', where: { igComments: true, igDms: true, ytComments: false },
  ask: { on: true, text: 'Want it? Reply READY and I\'ll send it over.', word: 'READY' }, dm: 'Here you go: {url}',
  linkText: 'Here you go! Pop in your email and it opens right away: {link}', signup: {},
  reminder: { on: true, minutes: 60, text: 'Just checking you got this. Your link is still here: {link}' }, yt: { text: '' },
  afterSignup: { dm: 'Here it is, as promised: {url}' }, publicReply: { on: true, text: 'Sent it to your DMs! 💌\nJust sent you a DM, check your inbox!\nIt\'s in your DMs now 🙌' },
  choice: { on: false, here: 'Send it here', email: 'By email' }, questions: [],
};
const FIELDS = ['keyword', 'freebie', 'url', 'leadsTo', 'delivery', 'where', 'ask', 'dm', 'linkText', 'signup', 'list', 'reminder', 'yt', 'afterSignup', 'publicReply', 'followGate', 'choice', 'questions'];
const NESTED = ['where', 'ask', 'signup', 'list', 'reminder', 'yt', 'afterSignup', 'publicReply', 'followGate', 'choice'];
function merge(from, change) {
  const odd = Object.keys(change).filter((f) => !FIELDS.includes(f));
  if (odd.length) stop('FAILED', `unknown field: ${odd.join(', ')}. Use: ${FIELDS.join(', ')}`);
  const out = { ...from, ...change };
  for (const f of NESTED) if (change[f]) out[f] = { ...from[f], ...change[f] };
  return { ...out, live: false, dmApproved: false };
}

function show(k) {
  const line = (label, text) => text && console.log(`  ${label}: ${String(text).replace(/\n/g, '  /  ')}`);
  const email = k.delivery === 'email';
  console.log(`${k.keyword} (${k.live && k.dmApproved ? 'ON' : 'off'}): ${k.freebie || 'no freebie name'}`);
  line('Freebie link', k.url || 'MISSING');
  line('Works in', [k.where.igComments && 'Instagram comments', k.where.igDms && 'Instagram DMs', k.where.ytComments && 'YouTube comments'].filter(Boolean).join(', '));
  if (k.publicReply.on) line('Reply under the comment (takes turns)', k.publicReply.text);
  if (k.ask.on) line(`First DM (they reply ${k.ask.word})`, k.ask.text);
  if (k.choice.on) line('Buttons', `${k.choice.here} | ${k.choice.email}`);
  k.questions.forEach((q, i) => line(`Question ${i + 1}`, `${q.text} [${q.answers.map((x) => x.label).join(' | ')}]`));
  if (k.followGate?.on) line('If they don\'t follow yet', k.followGate.text);
  if (!email || k.choice.on) line('DM with the freebie', k.dm);
  if (email) {
    line('DM with the signup link', k.linkText);
    line('Signup page', [k.signup.headline, k.signup.text].filter(Boolean).join(' - ') || 'the standard wording');
    line('Email list', k.list.name || k.list.id || 'built-in list, or none picked yet');
    if (k.reminder.on) line(`Reminder after ${k.reminder.minutes} minutes`, k.reminder.text);
    line('DM after they sign up', k.afterSignup.dm);
  }
  if (k.where.ytComments) line('YouTube reply', k.yt.text);
}

if (cmd === 'list') {
  const list = await all();
  for (const k of list) console.log(`${k.live && k.dmApproved ? 'ON ' : 'off'}  ${k.keyword}  ${k.freebie}`);
  say('OK', `${list.length} keyword${list.length === 1 ? '' : 's'}`);
} else if (cmd === 'lists') {
  const info = await api('/lists');
  const t = await api('/lists/targets');
  if (t.error) stop('FAILED', t.error);
  for (const x of t.targets || []) console.log(`${x.id}  ${x.name}`);
  say('OK', t.targets?.length ? `lists in ${info.name || info.label || info.id}: put the id and name in "list"` : 'nothing to pick: this email setup has no separate lists');
} else if (cmd === 'newlist') {
  if (!a) stop('FAILED', 'give the new list a name');
  const t = await api('/lists/targets', 'POST', { name: a });
  say('OK', `made: ${t.id}  ${t.name}`);
} else if (cmd === 'add') {
  const list = await all();
  const k = merge(START, readFile(a));
  k.keyword = up(k.keyword);
  if (list.some((x) => x.keyword === k.keyword)) stop('FAILED', `${k.keyword} already exists. Pick another word, or use: node setup/keyword.mjs change ${k.keyword} <file.json>`);
  show(await save(list, [...list, k], k.keyword));
  say('OK', `${k.keyword} is saved and switched OFF. Your other ${list.length} keyword(s) are unchanged.`);
} else if (cmd === 'change') {
  const list = await all();
  const old = find(list, a);
  const change = readFile(b);
  if (change.keyword && up(change.keyword) !== old.keyword) stop('FAILED', 'to use a different word, add it as a new keyword');
  delete change.keyword;
  show(await save(list, list.map((k) => (k === old ? merge(old, change) : k)), old.keyword));
  say('OK', `${old.keyword} is changed and switched OFF until the messages are approved again.`);
} else if (cmd === 'show') {
  show(find(await all(), a));
} else if (cmd === 'on' || cmd === 'off') {
  const list = await all();
  const old = find(list, a);
  await save(list, list.map((k) => (k === old ? { ...k, live: cmd === 'on', dmApproved: cmd === 'on' ? true : k.dmApproved } : k)), old.keyword);
  say('OK', `${old.keyword} is ${cmd === 'on' ? 'ON' : 'off'}`);
} else {
  stop('FAILED', 'use: list, lists, newlist, add, change, show, on or off');
}
