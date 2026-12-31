// Keyword DMs that can't go out right away: saved, then sent later. Runs the built workflow's own code (the "Send
// keyword DMs" and "Send waiting DMs" nodes) against a pretend Instagram and dashboard, with a clock that can be wound
// forward. No Docker, nothing leaves this computer.   node test/run-waiting-test.mjs
import { mkdtempSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const nodes = JSON.parse(readFileSync(join(ROOT, 'workflow', 'scrolly-comments.json'), 'utf8')).nodes;
const AsyncFunction = (async () => {}).constructor;
const node = (name) => new AsyncFunction('$input', '$env', 'require', nodes.find((n) => n.name === name).parameters.jsCode);
const sendKeyword = node('Send keyword DMs');
const sendWaiting = node('Send waiting DMs');
const tmp = mkdtempSync(join(tmpdir(), 'cm-waiting-'));
const HOUR = 3600e3;
const realNow = Date.now;
let skew = 0;
Date.now = () => realNow() + skew;
const RealDate = Date;
globalThis.Date = class extends RealDate { constructor(...a) { super(...(a.length ? a : [RealDate.now()])); } };

let pass = 0, fail = 0;
const check = (name, ok, detail = '') => { ok ? pass++ : fail++; console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${ok ? '' : `\n      ${String(detail).slice(0, 500)}`}`); };

const KEYWORDS = [
  { keyword: 'PINS', url: 'https://example.com/p.pdf', delivery: 'direct', dm: 'Here: {url}', publicReply: { on: true, text: 'Sent you a DM!' } },
  { keyword: 'FREE', url: 'https://example.com/f.pdf', delivery: 'email', dm: 'Here: {url}', linkText: 'Grab it: {link}', ask: { on: true, text: 'Reply READY', word: 'READY' }, choice: { on: true, here: 'Send it here', email: 'By email' } },
];
let kwFile, env, ig, sent, tried, events, rows, patches, replies, flows, slow, inboxDown, hang;
// ig(message, attempt number) -> 'ok' | 'timeout' | [status, error, headers]
function fresh(name, extra = {}) {
  skew = 0;
  kwFile = join(tmp, `${name}-kw.json`);
  writeFileSync(kwFile, JSON.stringify({ keywords: KEYWORDS }));
  env = { COMMENTS_DRY_RUN: 'false', IG_USER_ID: 'me1', IG_ACCESS_TOKEN: 't', STATE_FILE: join(tmp, `${name}.json`), KEYWORDS_FILE: kwFile, SETTINGS_FILE: join(tmp, 'none.json'), INBOX_BASE: 'http://inbox', GRAPH_BASE: 'http://graph', N8N_HOST: 'x.test', ...extra };
  ig = () => 'ok'; sent = []; tried = 0; events = []; rows = {}; patches = []; replies = []; flows = []; slow = 0; inboxDown = false; hang = 0;
}
const helpers = {
  async httpRequest(o) {
    const u = new URL(o.url);
    if (u.pathname.endsWith('/messages')) {
      tried++;
      skew += slow;
      const r = ig(o.body, tried);
      if (r === 'timeout') throw new Error('timeout of 20000ms exceeded');
      if (r === 'ok') { sent.push(o.body); return { statusCode: 200, headers: {}, body: { message_id: `m${sent.length}` } }; }
      return { statusCode: r[0], headers: r[2] || {}, body: { error: r[1] } };
    }
    if (u.pathname.endsWith('/replies')) { replies.push(u.pathname); return {}; }
    if (u.host === 'graph') return { permalink: 'https://ig/p/1' };
    const p = u.pathname.replace('/inbox/api', '');
    if (inboxDown && o.method === 'PATCH') throw new Error('Request failed with status code 502');
    if (hang && o.method === 'PATCH' && hang--) throw new Error(`timeout of ${o.timeout}ms exceeded`);
    if (p === '/links') return { id: 'abc' };
    if (p === '/events') return events.push(o.body), {};
    if (p === '/flows' && o.method === 'POST') { const f = { token: `flow${flows.length}`, ...o.body }; flows.push(f); return f; }
    if (p === '/flows') return { flows: flows.filter((f) => f.personId === u.searchParams.get('personId') && ['asked', 'question'].includes(f.step)) };
    if (p.startsWith('/flows/') && o.method === 'PATCH') { Object.assign(flows.find((f) => p.endsWith(f.token)) || {}, o.body); patches.push(o.body); return {}; }
    if (p === '/rows') { const r = rows[u.searchParams.get('commentId')]; return { rows: r ? [r] : [] }; }
    if (p.startsWith('/rows/')) { Object.assign(Object.values(rows).find((r) => p.endsWith(r.id)), o.body); return {}; }
    return {};
  },
};
const run = (fn, items) => fn.call({ helpers }, { all: () => items, first: () => items[0] }, env, createRequire(import.meta.url));
const comment = async (id, text = 'PINS', at = Date.now()) => {
  const c = (await run(sendKeyword, [{ json: { platform: 'Instagram', id, text, authorId: `p-${id}`, author: id, postId: 'post1', createdAt: new Date(at).toISOString() } }]))[0].json;
  rows[id] = { id: `r${id}`, note: `Keyword ${c.keyword}: ${c.dm}`, dm: c.dm };
  return c;
};
const dm = async (id, person, text) => {
  const c = (await run(sendKeyword, [{ json: { platform: 'Instagram', kind: 'dm', id, text, authorId: person, author: person, createdAt: new Date().toISOString() } }]))[0].json;
  rows[id] = { id: `r${id}`, note: '', dm: c.dm };
  return c;
};
const later = async (ms) => { skew += ms; return (await run(sendWaiting, [{ json: {} }]))[0]?.json; };
const waitingFile = () => env.STATE_FILE.replace('.json', '-waiting.json');
const waiting = () => (existsSync(waitingFile()) ? JSON.parse(readFileSync(waitingFile(), 'utf8')) : []);
const BUSY = [400, { code: 80002, message: 'Too many calls' }];
const to = (id) => sent.filter((s) => s.recipient.comment_id === id).length;

// 1. Everything normal
fresh('normal');
let c = await comment('a');
check('Normal: the DM goes out at once, nothing waits', c.dm.startsWith('sent: ') && sent.length === 1 && !waiting().length && events[0]?.result === 'sent' && replies.length === 1, JSON.stringify(c));

// 2. A connection that times out (what lost 1 of 60 DMs in the rush test)
fresh('timeout');
ig = (m, n) => (n === 1 ? 'timeout' : 'ok');
c = await comment('a');
check('Timeout: saved, not lost, not counted yet', c.dm.startsWith('waiting to send') && waiting().length === 1 && !events.length && !replies.length, c.dm);
await later(60e3);
check('Not tried again before its time', sent.length === 0);
await later(5 * 60e3);
check('Sent 5 minutes later, once, and counted once', to('a') === 1 && !waiting().length && events.length === 1 && events[0].result === 'sent', JSON.stringify({ sent, events }));
check('Then the reply under the comment, and the inbox shows the DM', replies.length === 1 && rows.a.dm.startsWith('sent: ') && rows.a.replyMid === 'm1' && !rows.a.note.includes('waiting') && rows.a.note.includes('Replied under the comment'), JSON.stringify(rows.a));
await later(HOUR);
check('Never sent twice', to('a') === 1);
c = await comment('a');
check('Instagram repeating the comment changes nothing', c.dm === 'already sent' && to('a') === 1);

// 3. Instagram says "too many"
fresh('busy');
ig = () => [...BUSY, { 'x-business-use-case-usage': JSON.stringify({ me1: [{ type: 'instagram', estimated_time_to_regain_access: 40 }] }) }];
await comment('a');
await comment('b');
check('Over the limit: both saved, and Instagram isn\'t asked again', waiting().length === 2 && tried === 1, `${tried} tries`);
c = await comment('b');
check('The same comment again while it waits: still saved once', c.dm === 'already sent' && waiting().length === 2);
ig = () => 'ok';
await later(39 * 60e3);
check('Waits as long as Instagram asked (40 minutes)', sent.length === 0);
await later(2 * 60e3);
check('Then both go out, oldest first', sent.map((s) => s.recipient.comment_id).join() === 'a,b' && !waiting().length);

// 4. A Reel takes off: 2,000 comments in 20 minutes, against a pretend Instagram that enforces 750 an hour
fresh('viral');
const calls = [];
let refused = 0;
ig = () => { const t = Date.now(); while (calls.length && calls[0] <= t - HOUR) calls.shift(); if (calls.length >= 750) return refused++, BUSY; calls.push(t); return 'ok'; };
for (let i = 0; i < 2000; i++) { await comment(`v${i}`); skew += 600; }
const first = sent.length;
check('Viral: about 740 go out right away, the rest wait', first === 740 && waiting().length === 1260, `${first} sent, ${waiting().length} waiting`);
slow = 800;
let hours = 0;
while (waiting().length && hours < 24) { await later(5 * 60e3); hours += 5 / 60; }
slow = 0;
check('Everyone gets their DM, exactly once', sent.length === 2000 && new Set(sent.map((s) => s.recipient.comment_id)).size === 2000, `${sent.length} sent`);
check('Instagram never had to refuse one', refused === 0, `${refused} refused`);
check('All 2,000 counted once', events.length === 2000 && events.every((e) => e.result === 'sent'));
console.log(`      (2,000 comments: all sent about ${hours.toFixed(1)} hours after the rush)`);

// 5. One run doesn't hold up new comments for long
fresh('timebox', { IG_COMMENT_DMS_PER_HOUR: '5000' });
ig = () => 'timeout';
for (let i = 0; i < 200; i++) await comment(`t${i}`);
ig = () => 'ok';
slow = 1000;
const r5 = await later(5 * 60e3);
slow = 0;
check('A run stops after about a minute', r5.sent >= 55 && r5.sent <= 65 && r5.waiting === 200 - r5.sent, JSON.stringify(r5));

// 6. Things that must not be sent
fresh('no');
ig = () => [400, { code: 100, message: 'No longer available' }];
c = await comment('a');
check('Refused for good: failed right away with the reason, not kept', c.dm.startsWith('failed: ') && c.dm.includes('No longer available') && !waiting().length && events[0]?.result === 'failed', c.dm);
fresh('week');
ig = () => 'timeout';
await comment('a');
for (let i = 0; i < 40; i++) await later(6 * HOUR);
check('After 7 days it stops trying and counts as failed', !waiting().length && events.length === 1 && events[0].result === 'failed' && rows.a.dm.startsWith('failed'), JSON.stringify({ w: waiting(), events }));
check('It didn\'t hammer Instagram meanwhile', tried < 40, `${tried} tries`);
fresh('off');
ig = () => 'timeout';
await comment('a');
ig = () => 'ok';
writeFileSync(kwFile, JSON.stringify({ keywords: [] }));
await later(HOUR);
check('Keyword switched off meanwhile: not sent', sent.length === 0 && !waiting().length && rows.a.dm.includes('switched off'));
fresh('kwbroken');
ig = () => 'timeout';
await comment('a');
ig = () => 'ok';
writeFileSync(kwFile, '{');
await later(HOUR);
check('Keyword file unreadable for a moment: keeps waiting', sent.length === 0 && waiting().length === 1);
fresh('test');
ig = () => 'timeout';
await comment('a');
ig = () => 'ok';
env.COMMENTS_DRY_RUN = 'true';
await later(HOUR);
check('Test mode switched on: nothing goes out, it stays saved', sent.length === 0 && waiting().length === 1);

// 7. An expired token: DMs wait and go out once it's renewed
fresh('token');
ig = () => [401, { code: 190, message: 'Session expired' }];
await comment('a');
for (let i = 0; i < 10; i++) await later(3 * HOUR);
ig = () => 'ok';
await later(6 * HOUR);
check('Expired token: the DM goes out after it\'s renewed', to('a') === 1 && !waiting().length);

// 8. "Ask first" and DM conversations
fresh('ready');
await comment('a', 'FREE');
flows[0].personId = 'ann';
check('Ask first: buttons on the first DM', sent[0].message.quick_replies?.length === 2);
ig = () => [500, { code: 2, message: 'Temporary' }];
await dm('d1', 'ann', 'READY');
check('READY while Instagram is down: saved, and their place is kept', waiting().length === 1 && flows[0].step === 'asked');
ig = () => 'ok';
await later(6 * 60e3);
check('The link goes out later and they move on', sent.at(-1).recipient.id === 'ann' && sent.at(-1).message.text.includes('/inbox/f/flow0') && flows[0].step === 'linkSent' && !waiting().length, JSON.stringify(flows[0]));
fresh('ready2');
await comment('a', 'FREE');
flows[0].personId = 'ann';
ig = () => [500, { code: 2, message: 'Temporary' }];
await dm('d1', 'ann', 'READY');
ig = () => 'ok';
await dm('d2', 'ann', 'READY');
await later(HOUR);
check('They wrote READY again meanwhile: one link, not two', sent.filter((s) => s.recipient.id === 'ann').length === 1 && !waiting().length);
fresh('dmtimeout');
await comment('a', 'FREE');
flows[0].personId = 'ann';
ig = () => 'timeout';
c = await dm('d1', 'ann', 'READY');
check('A DM conversation that times out isn\'t repeated (it may have arrived)', c.dm.startsWith('failed') && !waiting().length);
fresh('buttons');
ig = (m) => (m.message.quick_replies ? [400, { code: 100, message: 'Invalid parameter' }] : 'ok');
await comment('a', 'FREE');
check('Buttons refused: the same DM as text', sent.length === 1 && sent[0].message.text.includes('Reply HERE or EMAIL'));

// 9. The dashboard hiccups right after a DM went out
fresh('hiccup');
await comment('a', 'FREE');
flows[0].personId = 'ann';
inboxDown = true;
c = await dm('d1', 'ann', 'READY');
await later(HOUR);
check('Dashboard down after the DM went out: counts as sent, not sent again', c.dm.startsWith('sent: ') && sent.filter((s) => s.recipient.id === 'ann').length === 1, c.dm);

fresh('hang');
await comment('a', 'FREE');
flows[0].personId = 'ann';
hang = 2;
c = await dm('d1', 'ann', 'READY');
check('A dashboard connection that hangs is tried again: their place is still saved, one DM', flows[0].step === 'linkSent' && sent.filter((s) => s.recipient.id === 'ann').length === 1, JSON.stringify(flows[0]));

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
