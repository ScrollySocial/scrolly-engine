// Uploads the COLORS freebie zip to WordPress media once (looks first, so a rerun never duplicates).
import { readFileSync } from 'node:fs';
import { wp } from '../../../../website/scrolly-site/wp-client.mjs';
const name = 'website-color-contrast-prompt';
const find = async () => {
  const s = (await wp(`/wp-json/wp/v2/media?search=${name}&per_page=10&_fields=id,source_url`)).json;
  return Array.isArray(s) ? s.find((x) => x.source_url.endsWith(`/${name}.zip`)) : null;
};
let hit = await find();
if (!hit) {
  const r = await wp('/wp-json/wp/v2/media', {
    method: 'POST',
    headers: { 'Content-Type': 'application/zip', 'Content-Disposition': `attachment; filename="${name}.zip"` },
    body: readFileSync(new URL(`./${name}.zip`, import.meta.url)),
  });
  hit = r.status < 300 ? r.json : await find();
  if (!hit) throw new Error(`upload failed ${r.status} ${JSON.stringify(r.json).slice(0, 300)}`);
}
console.log(hit.id, hit.source_url);
