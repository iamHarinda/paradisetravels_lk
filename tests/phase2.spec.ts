import { expect, test } from '@playwright/test';
import { KO_PAGES } from '../src/lib/i18n';

const changed = [
  '/',
  '/about',
  '/leadership/upul-thabrew',
  '/services',
  '/services/air-ticketing',
  '/services/visa-consultation',
  '/partnerships/south-korea',
  '/contact',
  '/destinations/bentota',
  '/experiences/beaches',
  '/experiences',
  '/tours',
];

test('English templates have unique metadata and images load when visited', async ({ page }) => {
  test.setTimeout(90000);
  const titles = new Set<string>();
  const descriptions = new Set<string>();
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  for (const path of changed) {
    await page.goto(path);
    const title = await page.title();
    const description = await page.locator('meta[name="description"]').getAttribute('content');
    expect(titles.has(title), path).toBe(false);
    expect(descriptions.has(description!), path).toBe(false);
    titles.add(title);
    descriptions.add(description!);
    await expect(page.locator('html')).toHaveAttribute('lang', 'en-GB');
    await expect(page.locator('meta[property="og:title"]')).toHaveAttribute('content', title);
    await expect(page.locator('meta[name="twitter:title"]')).toHaveAttribute('content', title);
    for (const image of await page.locator('main img').all()) {
      if (!(await image.isVisible())) continue;
      await image.scrollIntoViewIfNeeded();
      await expect
        .poll(() => image.evaluate((node: HTMLImageElement) => node.complete && node.naturalWidth > 0))
        .toBe(true);
    }
  }
  expect(errors).toEqual([]);
});

test('genuine EN/KO pairs have reciprocal language metadata and mobile switching', async ({ page, request }) => {
  for (const [en, ko] of Object.entries(KO_PAGES)) {
    for (const [path, expectedLang, alternateLang, alternatePath] of [
      [en, 'en-GB', 'ko', ko],
      [ko, 'ko', 'en', en],
    ]) {
      const response = await request.get(path);
      expect(response.status(), path).toBe(200);
      const html = await response.text();
      expect(html).toContain(`lang="${expectedLang}"`);
      expect(html).toContain(`hreflang="${alternateLang}" href="https://paradisetravels.lk${alternatePath}"`);
    }
  }
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('/contact');
  await page.locator('header a[lang="ko"]').click();
  await expect(page).toHaveURL(/\/ko\/contact$/);
  await page.locator('header a[lang="en"]').click();
  await expect(page).toHaveURL(/\/contact$/);
  await page.goto('/partnerships/south-korea');
  await expect(page.locator('link[hreflang]')).toHaveCount(0);
});

test('form preserves help text across errors and redirects only after confirmed success (mocked)', async ({ page }) => {
  await page.goto('/partnerships/south-korea');
  // Intercept every API request. No PHP handler, email or real enquiry is reached.
  let attempts = 0;
  await page.route('**/api/enquiry.php', async (route) => {
    attempts++;
    expect(route.request().postData()).toContain('International Travel Partnership');
    if (attempts === 1)
      return route.fulfill({
        status: 422,
        contentType: 'application/json',
        body: JSON.stringify({
          ok: false,
          message: 'Please check the highlighted fields.',
          fieldErrors: { message: 'Please add your agency name.' },
        }),
      });
    if (attempts === 2) return route.abort('failed');
    if (attempts === 3)
      return route.fulfill({
        status: 503,
        contentType: 'application/json',
        body: JSON.stringify({ ok: true, redirect: '/thank-you', message: 'Service unavailable. Please try again.' }),
      });
    return route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({ ok: true, redirect: '/thank-you' }),
    });
  });
  const form = page.locator('#enquiry-form');
  await form.getByLabel('Your name').fill('Local QA');
  await form.getByRole('textbox', { name: 'Email', exact: true }).fill('qa@example.invalid');
  const message = form.locator('[name="message"]');
  await message.fill('Local intercepted browser test only.');
  const submit = form.getByRole('button', { name: 'Send message' });
  await submit.click();
  await expect(message).toHaveAttribute('aria-invalid', 'true');
  await expect(message).toHaveAttribute('aria-describedby', 'enq-message-help enq-message-error');
  await expect(message).toBeFocused();
  await message.fill('Updated local test, not a real enquiry.');
  await submit.click();
  await expect(form.locator('[data-form-message]')).toContainText('Network error');
  await expect(message).toHaveAttribute('aria-describedby', 'enq-message-help');
  await expect(page.locator('#enq-message-error')).toHaveCount(0);
  await expect(submit).toBeEnabled();
  await submit.click();
  await expect(form.locator('[data-form-message]')).toContainText('Service unavailable');
  await expect(page).toHaveURL(/\/partnerships\/south-korea$/);
  await submit.click();
  await expect(page).toHaveURL(/\/thank-you$/);
  expect(attempts).toBe(4);
});

test('desktop dropdown keyboard and Escape behaviour', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  const trigger = page.getByRole('button', { name: 'Show Tours menu', exact: true });
  await trigger.focus();
  await page.keyboard.press('Enter');
  await expect(trigger).toHaveAttribute('aria-expanded', 'true');
  await page.keyboard.press('Escape');
  await expect(trigger).toHaveAttribute('aria-expanded', 'false');
});

test('all internal page links and anchors resolve', async ({ page, request }) => {
  test.setTimeout(90000);
  const links = new Set<string>();
  for (const path of changed) {
    await page.goto(path);
    for (const href of await page
      .locator('a[href]')
      .evaluateAll((nodes) =>
        nodes.map((node) => node.getAttribute('href')!).filter((href) => href.startsWith('/') || href.startsWith('#')),
      )) {
      links.add(new URL(href, `http://127.0.0.1:4322${path}`).href);
    }
  }
  for (const link of links) {
    const url = new URL(link);
    const response = await request.get(url.pathname + url.search);
    expect(response.status(), link).toBeLessThan(400);
    if (url.hash) {
      const html = await response.text();
      expect(html, link).toContain(`id="${decodeURIComponent(url.hash.slice(1))}"`);
    }
  }
  console.log(`Checked ${links.size} internal URLs and anchors.`);
});

test('island explorer filters and destination selection remain interactive', async ({ page }) => {
  await page.goto('/');
  const atlas = page.locator('[data-atlas]');
  await atlas.locator('[data-theme-btn="hills"]').click();
  await expect(atlas.locator('[data-theme-btn="hills"]')).toHaveAttribute('aria-pressed', 'true');
  const ella = atlas.locator('.place-list [data-pin="ella"]');
  await ella.click();
  await expect(atlas.locator('[data-card="ella"]')).toHaveClass(/is-active/);
  await expect(atlas.locator('[data-card="ella"] a[href="/destinations/ella"]')).toBeVisible();
  await atlas.locator('[data-theme-btn="all"]').click();
  await expect(atlas.locator('[data-theme-btn="all"]')).toHaveAttribute('aria-pressed', 'true');
});
