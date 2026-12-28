// Checks kit/setup/keyword.mjs (what Claude uses for "make a keyword for my new freebie") against a real inbox
// server with made-up data. Nothing leaves this computer.   node test/run-keyword-test.mjs
import { spawn, spawnSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, readdirSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const HELPER = [join(ROOT, 'setup', 'keyword.mjs'), join(ROOT, 'kit', 'setup', 'keyword.mjs')].find(existsSync);
const URL_ = 'http://localhost:5698';
const tmp = mkdtempSync(join(tmpdir(), 'cm-keyword-'));
const cfg = join(tmp, 'config');
const sec = join(tmp, 'secrets');
for (const d of [cfg, sec, join(tmp, 'data')]) mkdirSync(d);
writeFileSync(join(sec, 'keys.json'), JSON.stringify({ INBOX_API_SECRET: 'kw-secret' }));
// One keyword saved by an old version (few fields), one switched off
const OLD = [
  { keyword: 'MATH', freebie: 'Calculator', url: 'https://example.com/math', live: true, dmApproved: true, dm: 'Here: {url}' },
  { keyword: 'QUIZ', freebie: 'Quiz', url: 'https://example.com/quiz', live: false, dmApproved: false, dm: 'Here: {url}' },
];
writeFileSync(join(cfg, 'keywords-all.json'), JSON.stringify({ keywords: OLD }));
const server = spawn(process.execPath, [join(ROOT, 'inbox', 'server.mjs')], {
  env: { ...process.env, PORT: '5698', DATA_DIR: join(tmp, 'data'), CONFIG_DIR: cfg, INBOX_API_SECRET: 'kw-secret', INBOX_SETUP_CODE: 'x', EMAIL_LIST: 'builtin', MAILERLITE_API_KEY: '', RUN_SECRET: '' }, stdio: 'ignore',
});
for (let i = 0; i < 50; i++) { try { await fetch(`${URL_}/inbox`); break; } catch { await new Promise((r) => setTimeout(r, 100)); } }

let pass = 0, fail = 0;
const check = (name, ok, detail = '') => { ok ? pass++ : fail++; console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${ok ? '' : `\n      ${detail}`}`); };
const run = (...args) => {
  const r = spawnSync(process.execPath, [HELPER, ...args], { encoding: 'utf8', env: { ...process.env, CM_URL: URL_, CM_SECRETS: sec } });
  return { code: r.status, out: r.stdout + r.stderr };
};
const file = (o) => { const f = join(tmp, `k${Math.random()}.json`); writeFileSync(f, JSON.stringify(o)); return f; };
const stored = () => JSON.parse(readFileSync(join(cfg, 'keywords-all.json'), 'utf8')).keywords;
const sending = () => { try { return JSON.parse(readFileSync(join(cfg, 'keywords.json'), 'utf8')).keywords.map((k) => k.keyword); } catch { return []; } };

let r = run('list');
check('list shows both keywords, on and off', r.code === 0 && /ON\s+MATH/.test(r.out) && /off\s+QUIZ/.test(r.out), r.out);
r = run('add', file({ keyword: 'planner', freebie: 'Weekly planner', url: 'https://example.com/planner.pdf' }));
check('add: saved with safe wording, switched off', r.code === 0 && stored().length === 3 && stored()[2].keyword === 'PLANNER' && !stored()[2].live && /DM with the signup link/.test(r.out), r.out);
check('nobody gets it before approval; the live keyword still works', sending().join() === 'MATH', sending().join());
r = run('add', file({ keyword: 'SNEAKY', freebie: 'x', url: 'https://example.com/x', live: true, dmApproved: true }));
check('a file can\'t switch a keyword on', r.code === 1 && /unknown field/.test(r.out) && stored().length === 3, r.out);
r = run('add', file({ keyword: 'MATH', freebie: 'Other', url: 'https://example.com/o' }));
check('an existing keyword is never overwritten', r.code === 1 && /already exists/.test(r.out) && stored()[0].url === 'https://example.com/math', r.out);
r = run('on', 'planner');
check('on: now it goes out', r.code === 0 && sending().join() === 'MATH,PLANNER', r.out);
r = run('change', 'PLANNER', file({ ask: { text: 'Want the planner? Reply READY' } }));
check('change: keeps the rest, needs approval again', r.code === 0 && stored()[2].ask.text.includes('planner') && stored()[2].ask.word === 'READY' && stored()[2].ask.on && sending().join() === 'MATH', r.out);
r = run('change', 'PLANNER', file({ url: '' }));
const bad = run('on', 'PLANNER');
check('no freebie link: refuses to switch on, says why', bad.code === 1 && /freebie link/.test(bad.out) && sending().join() === 'MATH', bad.out);
check('old keywords unchanged through it all', OLD.every((o) => { const n = stored().find((k) => k.keyword === o.keyword); return Object.keys(o).every((f) => n[f] === o[f]); }), JSON.stringify(stored().slice(0, 2)));
check('a copy of the list is kept before every save', readdirSync(join(sec, 'backups')).length >= 4);
check('the dashboard secret is never printed', ![run('list'), run('show', 'MATH'), bad, r].some((x) => x.out.includes('kw-secret')));
writeFileSync(join(sec, 'keys.json'), JSON.stringify({ INBOX_API_SECRET: 'wrong' }));
r = run('list');
check('wrong secret: a plain error', r.code === 1 && /FAILED/.test(r.out), r.out);
server.kill();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
