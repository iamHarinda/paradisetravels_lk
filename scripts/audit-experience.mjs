// Local-only Lighthouse benchmark. No reports are uploaded and no enquiries are submitted.
import { spawnSync } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { tmpdir } from 'node:os';
import { chromium } from '@playwright/test';

const [label = 'after', route = '/', count = '3'] = process.argv.slice(2);
const runs = Number(count);
if (!/^[a-z0-9-]+$/.test(label) || !route.startsWith('/') || !Number.isInteger(runs) || runs < 1 || runs > 5) {
  throw new Error('Usage: node scripts/audit-experience.mjs <label> </route> <1–5 runs>');
}
const directory = join(tmpdir(), 'paradise-phase2-audits');
mkdirSync(directory, { recursive: true });
const results = [];
for (let i = 1; i <= runs; i++) {
  const output = join(directory, `${label}-${i}.json`);
  const run = spawnSync(
    resolve('node_modules/.bin/lighthouse'),
    [
      `http://127.0.0.1:4322${route}`,
      '--output=json',
      `--output-path=${output}`,
      '--chrome-flags=--headless --no-sandbox',
      '--quiet',
    ],
    { env: { ...process.env, CHROME_PATH: chromium.executablePath() }, encoding: 'utf8' },
  );
  if (run.status !== 0) throw new Error(run.stderr || 'Lighthouse failed');
  const report = JSON.parse(readFileSync(output, 'utf8'));
  const result = {
    run: i,
    scores: Object.fromEntries(
      Object.entries(report.categories).map(([key, category]) => [key, Math.round(category.score * 100)]),
    ),
    lcpMs: Math.round(report.audits['largest-contentful-paint'].numericValue),
    cls: report.audits['cumulative-layout-shift'].numericValue,
    bytes: report.audits['total-byte-weight'].numericValue,
    accessibilityFailures: report.categories.accessibility.auditRefs
      .filter((ref) => report.audits[ref.id].score === 0)
      .map((ref) => ref.id),
    lcpElement: report.audits['largest-contentful-paint-element']?.details?.items?.[0]?.items?.[0]?.node?.selector,
  };
  results.push(result);
  console.log(JSON.stringify(result));
}
const median = (key) => [...results].sort((a, b) => a[key] - b[key])[Math.floor(results.length / 2)][key];
const summary = { label, route, runs: results, medianLcpMs: median('lcpMs') };
writeFileSync(join(directory, `${label}-summary.json`), JSON.stringify(summary, null, 2));
console.log(JSON.stringify({ label, medianLcpMs: summary.medianLcpMs, directory }));
