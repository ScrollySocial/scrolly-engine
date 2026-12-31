// ---- Instagram DMs (build.mjs puts this in front of the nodes that send keyword DMs) ----
// Instagram allows 750 private replies to comments an hour per account
// (developers.facebook.com/docs/instagram-platform/overview, checked 2026-12-31). We stop a little short of it. A DM that
// can't go out now (over the limit, Instagram down, a connection that timed out, an expired token) is saved in
// WAITING_FILE and send-waiting-dms.js sends it later: up to 7 days after a comment, 24 hours after a DM (Meta's rules).
const ownId = cfg('IG_USER_ID');
const COMMENT_DMS_PER_HOUR = Number(cfg('IG_COMMENT_DMS_PER_HOUR', '740'));
const MAX_WAITING = 10000;
const WAITING_FILE = STATE_FILE.replace(/(\.json)?$/, '-waiting.json');
const HOUR = 3600e3;
function readWaiting() {
  try {
    return JSON.parse(fs.readFileSync(WAITING_FILE, 'utf8'));
  } catch (e) {
    return [];
  }
}
function writeWaiting(list) {
  fs.writeFileSync(`${WAITING_FILE}.tmp`, JSON.stringify(list));
  fs.renameSync(`${WAITING_FILE}.tmp`, WAITING_FILE);
}
// kind: busy = over Instagram's limit, later = worth another try, no = Instagram refused it for good.
const dmError = (message, kind, extra = {}) => Object.assign(new Error(message), { kind, ...extra });
// How long Instagram says to wait (minutes, in its usage header); 15 minutes when it doesn't say.
function busyUntil(headers) {
  let minutes = 0;
  try {
    for (const list of Object.values(JSON.parse(headers?.['x-business-use-case-usage'] || '{}'))) for (const u of list) minutes = Math.max(minutes, Number(u.estimated_time_to_regain_access) || 0);
  } catch (e) {
    minutes = 0;
  }
  return Date.now() + Math.min(minutes || 15, 24 * 60) * 60e3;
}
async function dmCall(recipient, message) {
  if (recipient.comment_id) {
    const sent = (state.commentDms = (state.commentDms || []).filter((t) => t > Date.now() - HOUR));
    const until = sent.length >= COMMENT_DMS_PER_HOUR ? sent[0] + HOUR : state.commentDmsPausedUntil || 0;
    if (until > Date.now()) throw dmError('Instagram allows 750 of these DMs an hour', 'busy', { until });
    sent.push(Date.now());
  }
  let res;
  try {
    res = await helpers.httpRequest({
      method: 'POST',
      url: `${GRAPH}/${ownId || 'me'}/messages`,
      headers: { Authorization: `Bearer ${igToken()}` },
      body: { recipient, message },
      json: true,
      timeout: 20000,
      // The answer's body says why it was refused; the thrown error doesn't carry it.
      returnFullResponse: true,
      ignoreHttpStatusErrors: true,
    });
  } catch (e) {
    throw dmError(errText(e), 'later', { unsure: true });
  }
  let body = res.body;
  if (typeof body === 'string') {
    try {
      body = JSON.parse(body);
    } catch (e) {
      body = {};
    }
  }
  const err = body?.error;
  if (res.statusCode < 300 && !err) return body;
  const code = Number(err?.code) || 0;
  const why = `Instagram refused it (${res.statusCode}${code ? `, code ${code}` : ''})${err?.message ? `: ${err.message}` : ''}`.slice(0, 400);
  if (res.statusCode === 429 || [4, 17, 32, 613].includes(code) || (code >= 80000 && code < 80100)) {
    const until = busyUntil(res.headers);
    if (recipient.comment_id) state.commentDmsPausedUntil = until;
    throw dmError(why, 'busy', { until });
  }
  // 190: the token ran out. Worth keeping: the DMs go out once it's renewed.
  if (res.statusCode >= 500 || [1, 2, 190].includes(code) || err?.is_transient) throw dmError(why, 'later', { code });
  throw dmError(why, 'no', { code });
}
async function sendDm(recipient, text, buttons) {
  if (!buttons?.length) return (await dmCall(recipient, { text }))?.message_id || '';
  try {
    return (await dmCall(recipient, { text, quick_replies: buttons.map(([title, payload]) => ({ content_type: 'text', title, payload })) }))?.message_id || '';
  } catch (e) {
    // Meta's docs don't promise buttons on a comment's private reply: if they're refused, the same
    // message goes out as text, telling them which word to reply (both words work, see pickOf).
    if (e.kind !== 'no') throw e;
    logError('instagram-buttons', e);
    return (await dmCall(recipient, { text: `${text}\n\nReply HERE or EMAIL.` }))?.message_id || '';
  }
}
// Saves a DM for later. false: it can't be saved (refused for good, too late, or a DM conversation where we don't know
// whether it arrived: a comment can only ever get one, but there a second copy would really be sent).
function saveForLater(job, e) {
  if (e.kind === 'no' || (e.unsure && !job.recipient.comment_id)) return false;
  const tries = (job.tries || 0) + (e.kind === 'busy' ? 0 : 1);
  const started = Date.parse(job.at) || Date.now();
  const until = job.until || started + (job.recipient.comment_id ? 7 * 24 - 1 : 23.5) * HOUR;
  const nextAt = e.kind === 'busy' ? e.until : Date.now() + Math.min(5 * 60e3 * 2 ** (tries - 1), 6 * HOUR);
  const list = readWaiting().filter((x) => x.id !== job.id);
  if (nextAt >= until || list.length >= MAX_WAITING) return false;
  list.push({ ...job, at: new Date(started).toISOString(), until, nextAt, tries, kind: e.kind, why: e.message });
  writeWaiting(list);
  return true;
}
async function publicReply(hit, commentId) {
  const lines = String(hit.publicReply?.text || '').split('\n').map((l) => l.trim()).filter(Boolean);
  if (!hit.publicReply?.on || !lines.length) return '';
  const n = state.publicReplyN || 0;
  state.publicReplyN = n + 1;
  try {
    await http({ method: 'POST', url: `${GRAPH}/${commentId}/replies`, qs: { message: lines[n % lines.length] }, headers: { Authorization: `Bearer ${igToken()}` } });
    return 'Replied under the comment.';
  } catch (e) {
    logError('instagram-public-reply', e);
    return '';
  }
}
// After a keyword DM went out: remember it, move the person's flow on, reply under their comment. Problems here are
// only logged: the DM is already with them, so it must never count as failed (and be sent again).
async function afterDm(hit, job) {
  remember('dm', job.id);
  if (job.flow && job.patch) {
    try {
      await inbox('PATCH', `/flows/${job.flow}`, job.patch);
    } catch (e) {
      logError('inbox-flow', e);
    }
  }
  return job.recipient.comment_id ? await publicReply(hit, job.id) : '';
}
async function event(keyword, platform, post, result) {
  try {
    await inbox('POST', '/events', { keyword, platform, post, result });
  } catch (e) {
    logError('inbox-event', e);
  }
}
