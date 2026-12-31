// Every 5 minutes: the keyword DMs that couldn't go out right away (see _dm.js), oldest first. About a minute at a
// time, so new comments never wait long behind them. Each one is crossed off the list as soon as it's sent.
if (!isMyJob('waiting')) return [];
let list = readWaiting();
// Test mode: nothing goes out; they stay on the list.
if (!list.length || DRY_RUN) return [{ json: { job: 'waiting', waiting: list.length, sent: 0 } }];
let keywords = null;
try {
  keywords = JSON.parse(fs.readFileSync(cfg('KEYWORDS_FILE', '/data/config/keywords.json'), 'utf8')).keywords || [];
} catch (e) {
  // Can't read the list right now: that's not the same as "switched off", so leave everything waiting.
  logError('keywords-file', e);
  return [{ json: { job: 'waiting', waiting: list.length, sent: 0, error: errText(e) } }];
}
const startedAt = Date.now();
const counts = { sent: 0, failed: 0 };
// The person's row in the inbox shows what happened to their DM.
async function tellInbox(job, dm, mid, note) {
  try {
    const row = ((await inbox('GET', `/rows?commentId=${encodeURIComponent(job.id)}`)).rows || [])[0];
    if (!row) return;
    const rest = String(row.note || '').replace(job.shown, dm);
    await inbox('PATCH', `/rows/${row.id}`, { dm, ...(mid ? { replyMid: mid } : {}), note: [rest, note].filter(Boolean).join(' ') });
  } catch (e) {
    logError('inbox-row-dm', e);
  }
}
async function done(job, result, dm, mid = '', note = '') {
  writeWaiting(readWaiting().filter((x) => x.id !== job.id));
  saveState();
  counts[result]++;
  if (!job.ready) await event(job.keyword, 'Instagram', job.recipient.comment_id ? await igPermalink(job.postId) : '', result);
  await tellInbox(job, dm, mid, note);
}
for (const job of list.filter((x) => x.nextAt <= Date.now()).sort((a, b) => a.at.localeCompare(b.at))) {
  if (Date.now() - startedAt > 60e3) break;
  const hit = keywords.find((k) => k.keyword === job.keyword);
  if (!hit || Date.now() > job.until) {
    const why = hit ? `too late, Instagram's time limit passed (${job.why})` : 'the keyword was switched off before it could be sent';
    logError('instagram-dm', new Error(why));
    await done(job, 'failed', `failed: ${why}`);
    continue;
  }
  let mid;
  try {
    mid = await sendDm(job.recipient, job.text, job.buttons);
  } catch (e) {
    if (saveForLater(job, e)) continue;
    // A comment gets one DM ever. If an earlier try got no answer and now it's refused, the first one may have arrived.
    const why = `${e.message}${job.unsure ? ' (an earlier try may have arrived)' : ''}`;
    logError('instagram-dm', new Error(why));
    await done(job, 'failed', `failed: ${why}`);
    continue;
  }
  // Crossed off before anything else, so a crash can't send it twice.
  remember('dm', job.id);
  writeWaiting(readWaiting().filter((x) => x.id !== job.id));
  saveState();
  const note = await afterDm(hit, job);
  await done(job, 'sent', `sent: ${job.text}`, mid, note);
}
list = readWaiting();
state.lastRuns = { ...(state.lastRuns || {}), waiting: { at: now(), ...counts, left: list.length } };
return [{ json: { job: 'waiting', ...counts, waiting: list.length } }];
