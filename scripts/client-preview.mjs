// Client preview: shows photo choices from assets-src/client-preview/ on a temporary copy of the site.
// Run:  npm run preview:client          (build + serve on port 4323)
//       node scripts/client-preview.mjs --apply --build-only  (copy choices into production source and build)
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

const root = process.cwd();
const samples = path.join(root, 'assets-src/client-preview');
const work = path.join(os.tmpdir(), 'paradise-client-preview');
const buildOnly = process.argv.includes('--build-only');
const devServer = process.argv.includes('--dev');
const apply = process.argv.includes('--apply');

// place → alt text, plus where the photo is used besides the destination page.
const PLACES = {
  polonnaruwa: { alt: 'The Vatadage ruins in Polonnaruwa', map: 'Polonnaruwa' },
  dambulla: { alt: 'The white entrance of the Dambulla cave temple under the rock', map: 'Dambulla' },
  kandy: { alt: 'Kandy Lake and the city among green hills', map: 'Kandy', ko: true, stay: 'kandy' },
  'nuwara-eliya': { alt: 'Green tea hills in Nuwara Eliya', map: 'Nuwara Eliya', ko: true, stay: 'nuwara-eliya' },
  yala: { alt: 'A safari jeep beside an elephant', map: 'Yala' },
  galle: { alt: 'The ramparts and clock tower of Galle Fort', map: 'Galle Fort', ko: true, stay: 'south' },
  mirissa: { alt: 'People watching whales from a boat', map: 'Mirissa', ko: true },
  udawalawe: { alt: 'A herd of elephants on open grassland', map: 'Udawalawe' },
  colombo: { alt: 'The Lotus Tower and the Colombo skyline', map: 'Colombo', stay: 'colombo' },
  negombo: { alt: 'A hotel pool in Negombo', map: 'Negombo', stay: 'negombo' },
  bentota: { alt: 'A hotel pool beside the beach', map: null },
  trincomalee: { alt: 'Fishing boats on a sandy bay in Trincomalee', map: 'Trincomalee' },
  'arugam-bay': { alt: 'A surfer riding a large wave', map: 'Arugam Bay' },
};

fs.rmSync(work, { recursive: true, force: true });
fs.mkdirSync(work, { recursive: true });
const skip = new Set(['node_modules', 'dist', '.git', '.astro', 'assets-src', 'docs', 'test-results', '.lighthouseci']);
for (const name of fs.readdirSync(root)) {
  if (skip.has(name) || name.endsWith('.zip') || name === 'paradise-config.php') continue;
  fs.cpSync(path.join(root, name), path.join(work, name), { recursive: true });
}
fs.symlinkSync(path.join(root, 'node_modules'), path.join(work, 'node_modules'), 'dir');

const edit = (file, fn) => {
  const p = path.join(work, file);
  const before = fs.readFileSync(p, 'utf8');
  const after = fn(before);
  if (after === before) throw new Error(`Client preview: nothing changed in ${file}`);
  fs.writeFileSync(p, after);
};
// Replace the photo value that follows (dir 1) or precedes (dir -1) a marker.
const setPhoto = (text, marker, name, dir) => {
  const at = text.indexOf(marker);
  if (at < 0) throw new Error(`Client preview: marker not found: ${marker}`);
  const start = dir > 0 ? text.indexOf("photo: '", at) : text.lastIndexOf("photo: '", at);
  const end = text.indexOf("'", start + 8);
  return `${text.slice(0, start)}photo: '${name}${text.slice(end)}`;
};

// Own cache folder, so the preview never mixes with the real build cache.
edit('astro.config.mjs', (t) => t.replace('defineConfig({', "defineConfig({\n  cacheDir: './.preview-cache',"));

const credits = {};
for (const [place, p] of Object.entries(PLACES)) {
  const name = `client-${place}`;
  const alt = `${p.alt} (sample photo, licence pending)`;
  fs.copyFileSync(path.join(samples, `${name}.jpg`), path.join(work, `src/assets/images/photos/${name}.jpg`));
  credits[name] = {
    file: `${name}.jpg`,
    alt,
    title: name,
    author: '',
    license: apply ? 'Used with permission' : 'Sample only, licence pending',
    source: '',
  };
  edit(`src/content/destinations/${place}.md`, (t) =>
    t
      .replace(/^heroImage: .*$/m, `heroImage: ../../assets/images/photos/${name}.jpg`)
      .replace(/^heroAlt: .*$/m, `heroAlt: ${alt}`),
  );
  if (p.map) edit('src/data/island-highlights.ts', (t) => setPhoto(t, `en: { name: '${p.map}'`, name, -1));
  if (p.ko) edit('src/data/ko-guides.ts', (t) => setPhoto(t, `slug: '${place}'`, name, 1));
  if (p.stay) edit('src/data/stays.ts', (t) => setPhoto(t, `id: '${p.stay}'`, name, 1));
}
edit('src/data/photo-credits.json', (t) => JSON.stringify({ ...JSON.parse(t), ...credits }, null, 2));

if (apply) {
  const files = [
    ...Object.keys(PLACES).map((place) => `src/content/destinations/${place}.md`),
    'src/data/island-highlights.ts',
    'src/data/ko-guides.ts',
    'src/data/stays.ts',
    'src/data/photo-credits.json',
    ...Object.keys(PLACES).map((place) => `src/assets/images/photos/client-${place}.jpg`),
  ];
  for (const file of files) {
    const source = path.join(work, file);
    const destination = path.join(root, file);
    fs.mkdirSync(path.dirname(destination), { recursive: true });
    fs.copyFileSync(source, destination);
  }
  console.log('Applied 13 client photos and their site references to the production source.');
}

const astro = path.join(root, 'node_modules/astro/bin/astro.mjs');
const env = { ...process.env, SITE_ENV: 'staging' };
const run = (...args) =>
  spawnSync(process.execPath, [astro, ...args], { cwd: work, env, stdio: 'inherit' }).status ?? 1;
if (devServer) process.exit(run('dev', '--host', '--port', '4321'));
const status = run('build');
if (status !== 0) process.exit(status);
  console.log('\nClient preview is ready.\n');
if (!buildOnly) process.exit(run('preview', '--host', '--port', '4323'));
