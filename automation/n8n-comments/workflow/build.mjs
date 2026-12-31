// Builds scrolly-comments.json (the n8n workflow) from the Code node sources in
// src/. Edit the .js files, run `node workflow/build.mjs`, then re-import:
//   docker compose exec n8n n8n import:workflow --input=/data/workflow/scrolly-comments.json
// The workflow id and webhook ids are fixed, so a re-import updates the same
// workflow and keeps the same webhook URLs.
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

// `node workflow/build.mjs <brand>` builds a second copy of the same workflow from
// brand-<brand>.json, for another Instagram account run by the same n8n (Mercedes only;
// the kit never ships brand files). The brand file gives the workflow its own id, name,
// file, webhook prefix and text swaps: its settings get a prefix (so it can never read the
// main account's token or app secret), and it gets its own state file, config folder and
// inbox. After the build, none of the swapped-out text may be left.
const here = dirname(fileURLToPath(import.meta.url));
const BRAND = process.argv[2] || 'scrolly';
const B =
  BRAND === 'scrolly'
    ? { hook: '', id: 'ScrollyComments1', name: 'Scrolly comments', file: 'scrolly-comments.json', seed: 'scrolly-comments', swaps: [] }
    : JSON.parse(readFileSync(join(here, `brand-${BRAND}.json`), 'utf8'));
const swapped = new Set();
const swap = (text) => {
  for (const [from, to] of B.swaps) if (text.includes(from)) (text = text.split(from).join(to)), swapped.add(from);
  return text;
};

const lib = readFileSync(join(here, 'src', '_lib.js'), 'utf8');
// Each node's own code runs inside an async function so the shared state is
// saved after it returns, whichever return it took.
const dmLib = readFileSync(join(here, 'src', '_dm.js'), 'utf8');
const code = (file) =>
  swap(`${lib}\n${['send-keyword-dms.js', 'send-waiting-dms.js'].includes(file) ? dmLib : ''}\nconst __result = await (async () => {\n${readFileSync(join(here, 'src', file), 'utf8')}\n})();\nsaveState();\nreturn __result;\n`);
const uuid = (seed) => {
  const h = createHash('sha256').update(`${B.seed}:${seed}`).digest('hex');
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-4${h.slice(13, 16)}-a${h.slice(17, 20)}-${h.slice(20, 32)}`;
};

const nodes = [];
const add = (name, type, typeVersion, position, parameters, extra = {}) =>
  nodes.push({ id: uuid(`node:${name}`), name, type, typeVersion, position, parameters, ...extra });
const codeNode = (name, file, position) =>
  add(name, 'n8n-nodes-base.code', 2, position, { mode: 'runOnceForAllItems', language: 'javaScript', jsCode: code(file) });
const webhook = (name, method, path, position, responseMode, extraParams = {}) =>
  add(name, 'n8n-nodes-base.webhook', 2, position, { httpMethod: method, path: B.hook + path, responseMode, options: {}, ...extraParams }, { webhookId: uuid(`webhook:${name}`) });
const schedule = (name, interval, position) =>
  add(name, 'n8n-nodes-base.scheduleTrigger', 1.2, position, { rule: { interval: [interval] } });

add('About this workflow', 'n8n-nodes-base.stickyNote', 1, [-420, -260], {
  width: 420,
  height: 300,
  content: B.note ||
    '## Scrolly comments\nInstagram comment with a keyword → freebie DM (automatic).\nEvery Instagram, YouTube and TikTok comment → sorted by free word rules → the comment inbox (hooks.scrollyseo.com/inbox) as Needs draft.\nClaude (subscription) writes the drafts; approve in the dashboard → posted right away or within 10 minutes (TikTok: reply by hand).\nOptional: CLAUDE_API_DRAFTS=true drafts with the paid Claude API instead.\n\nTest mode is on until COMMENTS_DRY_RUN=false.\nCode lives in automation/n8n-comments/workflow/src (edit there, rebuild, re-import).',
});

webhook('Instagram check', 'GET', 'instagram', [0, 0], 'responseNode');
codeNode('Answer Meta check', 'answer-meta-check.js', [220, 0]);
add('Reply to Meta', 'n8n-nodes-base.respondToWebhook', 1.1, [440, 0], {
  respondWith: 'text',
  responseBody: '={{ $json.body }}',
  options: { responseCode: '={{ $json.status }}' },
});

webhook('Instagram comment', 'POST', 'instagram', [0, 200], 'onReceived', { options: { rawBody: true } });
codeNode('Read Instagram comment', 'read-instagram-comment.js', [220, 200]);
schedule('Every 30 min: YouTube', { field: 'minutes', minutesInterval: 30 }, [0, 400]);
codeNode('Fetch YouTube comments', 'fetch-youtube-comments.js', [220, 400]);
schedule('Daily 8am: TikTok', { field: 'days', daysInterval: 1, triggerAtHour: 8 }, [0, 600]);
codeNode('Fetch TikTok comments', 'fetch-tiktok-comments.js', [220, 600]);

codeNode('New comments only', 'new-comments-only.js', [480, 400]);
codeNode('Send keyword DMs', 'send-keyword-dms.js', [700, 400]);
codeNode('Sort comments', 'sort-comments.js', [920, 400]);
codeNode('Add to Comment inbox', 'add-to-inbox.js', [1140, 400]);

schedule('Every 10 min: approved replies', { field: 'minutes', minutesInterval: 10 }, [0, 800]);
codeNode('Post approved replies', 'post-approved-replies.js', [220, 800]);
schedule('Weekly: Instagram token', { field: 'weeks', weeksInterval: 1, triggerAtDay: [1], triggerAtHour: 6 }, [0, 1000]);
codeNode('Refresh Instagram token', 'refresh-instagram-token.js', [220, 1000]);
schedule('Daily 3am: YouTube cleanup', { field: 'days', daysInterval: 1, triggerAtHour: 3 }, [0, 1200]);
codeNode('YouTube cleanup', 'youtube-cleanup.js', [220, 1200]);
schedule('Every 15 min: freebie reminders', { field: 'minutes', minutesInterval: 15 }, [0, 1400]);
codeNode('Send reminders', 'send-reminders.js', [220, 1400]);
schedule('Every 5 min: waiting DMs', { field: 'minutes', minutesInterval: 5 }, [0, 1600]);
codeNode('Send waiting DMs', 'send-waiting-dms.js', [220, 1600]);

webhook('Run a job now', 'POST', 'comments-run', [-480, 700], 'onReceived');
codeNode('Pick job', 'pick-job.js', [-260, 700]);
webhook('Status check', 'GET', 'comments-status', [-480, 1000], 'lastNode', { responseData: 'firstEntryJson' });
codeNode('Status', 'status.js', [-260, 1000]);

const link = (...targets) => ({ main: [targets.map((node) => ({ node, type: 'main', index: 0 }))] });
const connections = {
  'Instagram check': link('Answer Meta check'),
  'Answer Meta check': link('Reply to Meta'),
  'Instagram comment': link('Read Instagram comment'),
  'Read Instagram comment': link('New comments only'),
  'Every 30 min: YouTube': link('Fetch YouTube comments'),
  'Fetch YouTube comments': link('New comments only'),
  'Daily 8am: TikTok': link('Fetch TikTok comments'),
  'Fetch TikTok comments': link('New comments only'),
  'New comments only': link('Send keyword DMs'),
  'Send keyword DMs': link('Sort comments'),
  'Sort comments': link('Add to Comment inbox'),
  'Every 10 min: approved replies': link('Post approved replies'),
  'Weekly: Instagram token': link('Refresh Instagram token'),
  'Daily 3am: YouTube cleanup': link('YouTube cleanup'),
  'Every 15 min: freebie reminders': link('Send reminders'),
  'Every 5 min: waiting DMs': link('Send waiting DMs'),
  'Run a job now': link('Pick job'),
  'Pick job': link('Fetch YouTube comments', 'Fetch TikTok comments', 'Post approved replies', 'Refresh Instagram token', 'YouTube cleanup', 'Send reminders', 'Send waiting DMs'),
  'Status check': link('Status'),
};

const workflow = {
  id: B.id,
  name: B.name,
  active: false,
  nodes,
  connections,
  settings: { executionOrder: 'v1', saveManualExecutions: true },
  pinData: {},
  meta: { builtBy: 'automation/n8n-comments/workflow/build.mjs' },
};
for (const [from] of B.swaps) if (!swapped.has(from)) throw new Error(`${BRAND}: nothing to swap for ${from} (did src/ change?)`);
const json = JSON.stringify(workflow, null, 2) + '\n';
for (const [from] of B.swaps) if (json.includes(from)) throw new Error(`${BRAND}: ${from} is still in the build`);
writeFileSync(join(here, B.file), json);
console.log(`built ${B.file}: ${nodes.length} nodes`);
