import { expect, test } from '@playwright/test';
import { readdirSync } from 'node:fs';
const routes = [
  ...new Set([
    '/',
    '/about',
    '/leadership/upul-thabrew',
    '/services',
    '/services/air-ticketing',
    '/services/visa-consultation',
    '/partnerships/south-korea',
    '/contact',
    '/plan-your-trip',
    '/destinations/ella',
    '/destinations/bentota',
    '/experiences',
    '/experiences/scenic-train-journeys',
    '/tours',
    ...readdirSync('src/content/destinations')
      .filter((file) => file.endsWith('.md'))
      .map((file) => `/destinations/${file.slice(0, -3)}`),
    ...readdirSync('src/content/tours')
      .filter((file) => file.endsWith('.md'))
      .map((file) => `/tours/${file.slice(0, -3)}`),
  ]),
];
for (const width of [320, 360, 375, 390, 430, 768, 1024, 1440]) {
  test(`updated templates at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    const errors: string[] = [];
    page.on('pageerror', (error) => errors.push(error.message));
    for (const route of routes) {
      expect((await page.goto(route))?.status()).toBe(200);
      await expect(page.locator('main h1')).toHaveCount(1);
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', `https://paradisetravels.lk${route}`);
      await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', /.{50,165}/);
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth),
        route,
      ).toBeLessThanOrEqual(0);
      for (const data of await page.locator('script[type="application/ld+json"]').allTextContents())
        expect(() => JSON.parse(data)).not.toThrow();
      expect(await page.locator('img:not([alt])').count()).toBe(0);
    }
    expect(errors).toEqual([]);
  });
}
test('traveller and partner navigation and safe form validation', async ({ page }) => {
  await page.goto('/');
  await page.locator('.hero').getByRole('link', { name: 'Plan Your Journey', exact: true }).click();
  await expect(page).toHaveURL(/\/plan-your-trip$/);
  await page.goto('/partnerships/south-korea');
  await page.getByRole('link', { name: 'Become a Travel Partner', exact: true }).click();
  await expect(page).toHaveURL(/#partner-enquiry$/);
  const form = page.locator('#enquiry-form');
  await expect(form).toHaveAttribute('action', '/api/enquiry.php');
  await expect(form.locator('[name="subject"]')).toHaveValue('International Travel Partnership');
  let submitted = false;
  await page.route('**/api/**', async (route) => {
    submitted = true;
    await route.abort();
  });
  await form.getByRole('button', { name: 'Send message' }).click();
  expect(await form.evaluate((node: HTMLFormElement) => node.checkValidity())).toBe(false);
  expect(submitted).toBe(false);
  await page.goto('/about');
  await page.getByRole('link', { name: 'Meet our Chairman' }).click();
  await expect(page).toHaveURL(/\/leadership\/upul-thabrew$/);
});
test('mobile menu and keyboard focus remain usable', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('/about');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'Skip to content' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.locator('#main')).toBeFocused();
  await page.getByRole('button', { name: 'Open menu' }).click();
  const menu = page.getByRole('dialog', { name: 'Menu' });
  await expect(menu).toBeVisible();
  await menu.getByRole('link', { name: 'Partners', exact: true }).click();
  await expect(page).toHaveURL(/\/partnerships\/south-korea$/);
});

test('new pages are in the sitemap and indexing matches the build mode', async ({ request, page }) => {
  const sitemap = await request.get('/sitemap.xml');
  expect(sitemap.status()).toBe(200);
  const xml = await sitemap.text();
  for (const route of ['/leadership/upul-thabrew', '/partnerships/south-korea', '/destinations/bentota']) {
    expect(xml).toContain(`https://paradisetravels.lk${route}`);
  }
  await page.goto('/leadership/upul-thabrew');
  const expectedRobots =
    process.env.SITE_ENV === 'production' ? 'index, follow, max-image-preview:large' : 'noindex, nofollow';
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', expectedRobots);
  const schema = (await page.locator('script[type="application/ld+json"]').allTextContents()).flatMap((data) =>
    JSON.parse(data),
  );
  expect(schema.some((item) => item['@type'] === 'Person')).toBe(true);
  expect((await request.get('/robots.txt')).status()).toBe(200);
  expect(await (await request.get('/llms.txt')).text()).toContain('Paradise Travels Private Limited');
});
