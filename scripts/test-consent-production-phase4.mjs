// Run after: SITE_ENV=production npx astro build --outDir /private/tmp/paradise-phase4-production
// Local-only: intercept every non-loopback request; no real vendor scripts execute.
import assert from 'node:assert/strict';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from '@playwright/test';
const root = '/private/tmp/paradise-phase4-production';
assert(fs.readFileSync(path.join(root, 'contact/index.html'), 'utf8').includes('pt-analytics-config'));
const server = http.createServer((req, res) => {
  let file = path.join(root, decodeURIComponent(new URL(req.url, 'http://localhost').pathname));
  if (!file.startsWith(root + '/')) {
    res.writeHead(403);
    res.end();
    return;
  }
  if (fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file, 'index.html');
  if (!fs.existsSync(file)) {
    res.writeHead(404);
    res.end();
    return;
  }
  res.setHeader(
    'Content-Type',
    file.endsWith('.js')
      ? 'application/javascript'
      : file.endsWith('.css')
        ? 'text/css'
        : file.endsWith('.html')
          ? 'text/html'
          : 'application/octet-stream',
  );
  fs.createReadStream(file).pipe(res);
});
await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
const origin = `http://127.0.0.1:${server.address().port}`;
const browser = await chromium.launch();
const context = await browser.newContext();
const analytics = [];
const blocked = [];
await context.route('**/*', async (route) => {
  const url = route.request().url();
  if (url.startsWith(origin + '/')) return route.continue();
  if (
    /^https:\/\/(www\.googletagmanager\.com\/gtag\/js|www\.clarity\.ms\/tag\/|analytics\.ahrefs\.com\/analytics\.js)/.test(
      url,
    )
  ) {
    analytics.push(url);
    return route.fulfill({ contentType: 'application/javascript', body: '/* inert local vendor fixture */' });
  }
  blocked.push(url);
  return route.abort();
});
try {
  const page = await context.newPage();
  await page.goto(origin + '/contact');
  await page.waitForTimeout(1800);
  assert.equal(analytics.length, 0, 'no loaders before consent');
  await page.locator('[data-consent-choice="denied"]').click();
  await page.reload();
  await page.waitForTimeout(1800);
  assert.equal(analytics.length, 0, 'decline persists');
  await page.locator('[data-consent-reopen]').click();
  await page.locator('[data-consent-choice="granted"]').click();
  await page.waitForFunction(() => document.querySelectorAll('script[data-analytics]').length === 3);
  await page.waitForTimeout(100);
  assert.equal(analytics.length, 3, 'exactly three stubbed vendor loaders');
  await page.evaluate(() => {
    document.cookie = '_ga=fixture; Path=/';
    document.cookie = '_clck=fixture; Path=/';
  });
  await page.locator('[data-consent-reopen]').click();
  assert.equal(await page.evaluate(() => document.documentElement.dataset.analyticsConsent), 'granted');
  await Promise.all([page.waitForEvent('domcontentloaded'), page.locator('[data-consent-choice="denied"]').click()]);
  await page.waitForTimeout(1800);
  assert.equal(analytics.length, 3, 'withdrawal reload does not restart loaders');
  assert.equal(await page.evaluate(() => localStorage.getItem('pt-consent')), 'denied');
  assert(!(await page.evaluate(() => /(?:^|; )_(?:ga|clck)=/.test(document.cookie))), 'analytics cookies removed');
  const result = {
    productionBundle: true,
    passed: true,
    checks: 8,
    realExternalRequests: 0,
    interceptedVendorLoaders: analytics.length,
    otherBlockedRequests: blocked.length,
  };
  fs.writeFileSync('docs/qa/phase-4-production-consent.json', JSON.stringify(result, null, 2) + '\n');
  console.log(JSON.stringify(result));
} finally {
  await browser.close();
  await new Promise((resolve) => server.close(resolve));
}
