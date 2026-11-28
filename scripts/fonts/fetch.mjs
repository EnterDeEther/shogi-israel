import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const list = JSON.parse(readFileSync(join(root, 'scripts/fonts/ziv.json'), 'utf8'));
const dest = join(root, 'src/fonts/private');
const cache = join(root, 'node_modules/.cache/site-fonts');
const bucket = 'site-fonts';

const sha = (buf) => createHash('sha256').update(buf).digest('hex');
const valid = (path, want) => existsSync(path) && sha(readFileSync(path)) === want;

async function download(file) {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return null;
  try {
    const res = await fetch(`${url.replace(/\/$/, '')}/storage/v1/object/${bucket}/${encodeURIComponent(file)}`, { headers: { Authorization: `Bearer ${key}`, apikey: key } });
    if (!res.ok) return null;
    return Buffer.from(await res.arrayBuffer());
  } catch {
    return null;
  }
}

mkdirSync(dest, { recursive: true });
const missing = [];
for (const { file, sha256 } of list) {
  const target = join(dest, file);
  if (valid(target, sha256)) continue;
  let buf = null;
  for (const dir of [cache, process.env.FONT_DIR].filter(Boolean)) {
    const p = join(dir, file);
    if (valid(p, sha256)) { buf = readFileSync(p); break; }
  }
  if (!buf) {
    const got = await download(file);
    if (got && sha(got) === sha256) buf = got;
  }
  if (!buf) { missing.push(file); continue; }
  writeFileSync(target, buf);
  try { mkdirSync(cache, { recursive: true }); writeFileSync(join(cache, file), buf); } catch {}
}

const css = missing.length ? '' : list.map(({ file, weight }) => `@font-face{font-family:'Ziv';src:url('./${file}') format('woff2');font-weight:${weight};font-style:normal;font-display:swap}`).join('\n') + '\n';
writeFileSync(join(dest, 'ziv.css'), css);

if (missing.length) {
  const msg = `Ziv font files unavailable: ${missing.join(', ')}`;
  if (process.env.VERCEL_ENV === 'production') { console.error(msg); process.exit(1); }
  console.warn(`${msg}. Building with fallback fonts.`);
} else {
  console.log('Ziv font files ready.');
}
