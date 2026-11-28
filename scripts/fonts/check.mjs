import { readdirSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const dir = join(root, 'dist/_astro');
const files = existsSync(dir) ? readdirSync(dir) : [];
const need = ['Ziv-Regular', 'Ziv-Bold', 'kraza-black', 'kraza-bold'];
const absent = need.filter((n) => !files.some((f) => f.startsWith(n) && f.endsWith('.woff2')));
if (absent.length) {
  const msg = `Font files missing from the build: ${absent.join(', ')}`;
  if (process.env.VERCEL_ENV === 'production') { console.error(msg); process.exit(1); }
  console.warn(msg);
}
