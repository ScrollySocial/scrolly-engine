// Builds the customer download: node build-package.mjs → dist/copy-my-wholesale-workflow-<version>.zip
// Holds the plugin zip, the guide, the Claude skill and the readme. Stops if anything of Mercedes's or of the test shop is inside.
import { cpSync, mkdirSync, rmSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const HERE = dirname(fileURLToPath(import.meta.url));
const DIST = join(HERE, 'dist');
const version = readFileSync(join(HERE, 'kit/VERSION'), 'utf8').trim();
const main = readFileSync(join(HERE, 'plugin/wholesale-order-page/wholesale-order-page.php'), 'utf8');
const stop = (why) => { console.log(`FAILED    ${why}; nothing zipped`); process.exit(1); };
if (!main.includes(`* Version: ${version}\n`) || !main.includes(`'WOP_VERSION', '${version}'`)) stop(`kit/VERSION says ${version} but the plugin file does not (it has two places)`);
if (!readFileSync(join(HERE, 'kit/CHANGELOG.md'), 'utf8').includes(`## ${version}`)) stop(`CHANGELOG.md has no entry for ${version}`);

// Windows' own tar writes zips with forward slashes (PowerShell's Compress-Archive does not, which breaks WordPress uploads).
const zip = (cwd, folder, out) => {
  rmSync(out, { force: true });
  const r = process.platform === 'win32'
    ? spawnSync(join(process.env.SystemRoot || 'C:/Windows', 'System32/tar.exe'), ['-a', '-cf', out, folder], { cwd, encoding: 'utf8' })
    : spawnSync('zip', ['-rq', out, folder], { cwd, encoding: 'utf8' });
  if (r.status !== 0) stop(`zip: ${r.stderr}`);
};
const name = `copy-my-wholesale-workflow-${version}`, out = join(DIST, name);
rmSync(DIST, { recursive: true, force: true });
mkdirSync(join(out, '.claude/skills'), { recursive: true });
zip(join(HERE, 'plugin'), 'wholesale-order-page', join(out, 'wholesale-order-page.zip'));
cpSync(join(HERE, 'kit/guide'), join(out, 'guide'), { recursive: true });
cpSync(join(HERE, 'kit/skills/wholesale-setup'), join(out, '.claude/skills/wholesale-setup'), { recursive: true });
for (const f of ['README.md', 'CHANGELOG.md', 'VERSION']) cpSync(join(HERE, 'kit', f), join(out, f));

const FORBIDDEN = [/sudsy/i, /scrolly/i, /provincial goods/i, /mercedes/i, /SD_BULK|sd_cert/, /gmail\.com/i, /t_state|test-only-pass/, /C:[\\/]Users/i, /\b(sk|rk|pk)_(live|test)_/, /shippo|easypost/i];
const files = (d) => readdirSync(d).flatMap((f) => (statSync(join(d, f)).isDirectory() ? files(join(d, f)) : [join(d, f)]));
const all = [...files(out), ...files(join(HERE, 'plugin'))];
const leaks = all.filter((f) => !/\.(png|jpe?g|webp|zip)$/i.test(f)).flatMap((f) => FORBIDDEN.filter((re) => re.test(readFileSync(f, 'utf8'))).map((re) => `${relative(HERE, f)} has ${re}`));
if (leaks.length) stop(leaks.join(', '));
zip(DIST, name, join(DIST, `${name}.zip`));
console.log(`OK        ${files(out).length} files → dist/${name}.zip (${Math.round(statSync(join(DIST, `${name}.zip`)).size / 1024)} KB)`);
