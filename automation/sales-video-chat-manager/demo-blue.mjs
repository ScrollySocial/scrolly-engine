// The Chat Manager demo dashboard (made-up "Bloom Studio" data from n8n-comments/demo/seed.mjs:
// every handle ends in .demo, every email is @example.com) re-coloured in Mercedes's blues for the
// sales video screen clips. Nothing is saved or sent.
//   node demo-blue.mjs   → http://localhost:5698/inbox
import { spawn } from 'node:child_process';
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { seed } from '../n8n-comments/demo/seed.mjs';

const KIT = join(dirname(fileURLToPath(import.meta.url)), '..', 'n8n-comments');
const tmp = mkdtempSync(join(tmpdir(), 'chatmgr-blue-'));
const cfg = join(tmp, 'config'), data = join(tmp, 'data');
seed(cfg, data);
const pf = join(cfg, 'profile.json');
const p = JSON.parse(readFileSync(pf, 'utf8'));
// Blues only (brand/visual-system.md): navy text, sky buttons with navy text, blue-mist ground.
p.look = { background: '#dfe4f0', card: '#ffffff', text: '#0a1930', muted: '#4a4e66', button: '#4da3ff', buttonText: '#0a1930',
  headingFont: 'Instrument Serif', bodyFont: 'Jost', fontsUrl: 'https://fonts.googleapis.com/css2?family=Instrument+Serif&family=Jost:wght@400;500;600;700&display=swap' };
writeFileSync(pf, JSON.stringify(p, null, 2));
const child = spawn(process.execPath, [join(KIT, 'inbox', 'server.mjs')], {
  env: { ...process.env, PORT: '5698', DATA_DIR: data, CONFIG_DIR: cfg, INBOX_API_SECRET: 'demo-secret', INBOX_SETUP_CODE: 'demo-code', INBOX_SECURE_COOKIE: 'false', INBOX_DEMO: 'true', DEMO_BUY_URL: '', N8N_HOST: 'bloomstudio.duckdns.org', EMAIL_LIST: 'builtin', MAILERLITE_API_KEY: '', DMS_ENABLED: 'true', RUN_SECRET: '' },
  stdio: 'inherit',
});
console.log('blue demo dashboard: http://localhost:5698/inbox');
process.on('SIGTERM', () => child.kill());
