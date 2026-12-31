// What the dashboard's Connections card says while DMs are waiting. Runs the real dashboard with a pretend n8n.
// No Docker, nothing leaves this computer.   node test/run-waiting-card-test.mjs
import { createServer } from 'node:http';
import { spawn } from 'node:child_process';
import { mkdtempSync, mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const tmp = mkdtempSync(join(tmpdir(), 'cm-card-'));
mkdirSync(join(tmp, 'data'));
mkdirSync(join(tmp, 'config'));
const base = { testMode: false, commentsSeen: 5, dmsSent: 5, instagramCheckedAt: new Date().toISOString(), lastRuns: {}, errors: [] };
let status = base;
const n8n = createServer((req, res) => { req.resume(); res.setHeader('Content-Type', 'application/json'); res.end(JSON.stringify(status)); }).listen(5693);
const server = spawn(process.execPath, [join(ROOT, 'inbox', 'server.mjs')], { env: { ...process.env, PORT: '5694', DATA_DIR: join(tmp, 'data'), CONFIG_DIR: join(tmp, 'config'), INBOX_API_SECRET: 's', INBOX_SETUP_CODE: 'c', RUN_SECRET: 'r', N8N_RUN_URL: 'http://localhost:5693/run', N8N_HOST: 'localhost:5694', IG_ACCESS_TOKEN: '', INBOX_TEST_HOOKS: 'true' }, stdio: 'ignore' });
let failed = 0;
const card = async (extra) => {
  status = { ...base, ...extra };
  const r = await fetch('http://localhost:5694/inbox/api/health?fresh=1', { headers: { 'x-inbox-secret': 's' } });
  return ((await r.json()).checks || []).find((c) => c.id === 'instagram');
};
const check = (name, ok, got) => { if (!ok) failed++; console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${ok ? '' : `  -> ${JSON.stringify(got)}`}`); };
for (let i = 0; i < 40; i++) { if (await fetch('http://localhost:5694/inbox/health').then((r) => r.ok).catch(() => false)) break; await new Promise((r) => setTimeout(r, 250)); }
let c = await card({ dmsWaiting: 0, dmsWaitingWhy: '' });
check('Nothing waiting: no mention of it', c && !/waiting/.test(c.text), c);
c = await card({ dmsWaiting: 260, dmsWaitingWhy: '' });
check('Busy hour: calm, with the count', c?.state === 'ok' && c.text.includes('260 DMs are waiting') && c.text.includes('750 an hour'), c);
c = await card({ dmsWaiting: 1, dmsWaitingWhy: 'Instagram refused it (401, code 190): Session expired' });
check('Another reason: a warning that names it', c?.state === 'warn' && c.text.includes('1 DM is waiting') && c.text.includes('Session expired'), c);
server.kill();
n8n.closeAllConnections();
n8n.close();
console.log(failed ? `${failed} failed` : 'all passed');
process.exitCode = failed ? 1 : 0;
