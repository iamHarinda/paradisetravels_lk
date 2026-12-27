import { expect, test } from '@playwright/test';
async function fillContact(page: import('@playwright/test').Page) {
  await page.goto('/contact');
  const form = page.locator('#enquiry-form');
  await form.getByLabel('Your name').fill('Local regression');
  await form.getByRole('textbox', { name: 'Email', exact: true }).fill('qa@example.invalid');
  await form.locator('[name="message"]').fill('Intercepted local test only.');
  return form;
}
test('double submission is blocked while processing and failure restores the form', async ({ page }) => {
  let count = 0;
  let release: () => void = () => {};
  await page.route('**/api/enquiry.php', async (route) => {
    count++;
    await new Promise<void>((resolve) => {
      release = resolve;
    });
    await route.fulfill({
      status: 422,
      contentType: 'application/json',
      body: JSON.stringify({ ok: false, message: 'Please check the highlighted fields.' }),
    });
  });
  const form = await fillContact(page);
  const button = form.locator('[data-submit]');
  await button.click();
  await expect(button).toBeDisabled();
  await expect(form).toHaveAttribute('aria-busy', 'true');
  await form.evaluate((node: HTMLFormElement) => node.requestSubmit());
  expect(count).toBe(1);
  release();
  await expect(button).toBeEnabled();
  await expect(form).not.toHaveAttribute('aria-busy');
});
test('network error resets CAPTCHA so retry can obtain a fresh token', async ({ page }) => {
  await page.route('**/api/enquiry.php', (route) => route.abort('failed'));
  const form = await fillContact(page);
  await page.evaluate(() => {
    (window as unknown as { turnstile: { reset: () => void } }).turnstile = {
      reset: () => {
        document.documentElement.dataset.qaResets = String(Number(document.documentElement.dataset.qaResets ?? 0) + 1);
      },
    };
  });
  await form.getByRole('button', { name: 'Send message' }).click();
  await expect(form.locator('[data-form-message]')).toContainText('Network error');
  await expect(page.locator('html')).toHaveAttribute('data-qa-resets', '1');
});
for (const redirect of ['https://other.example.invalid/thank-you', '/about'])
  test(`unexpected success destination rejected: ${redirect}`, async ({ page }) => {
    await page.route('**/api/enquiry.php', (route) =>
      route.fulfill({ contentType: 'application/json', body: JSON.stringify({ ok: true, redirect }) }),
    );
    const form = await fillContact(page);
    await form.getByRole('button', { name: 'Send message' }).click();
    await expect(form.locator('[data-form-message]')).toContainText('Network error');
    await expect(page).toHaveURL(/\/contact$/);
  });
test('trip builder reveals the step containing a server validation error', async ({ page }) => {
  await page.route('**/api/trip-builder.php', (route) =>
    route.fulfill({
      status: 422,
      contentType: 'application/json',
      body: JSON.stringify({
        ok: false,
        message: 'Please check the highlighted fields.',
        fieldErrors: { adults: 'Please enter a valid traveller count.' },
      }),
    }),
  );
  await page.goto('/plan-your-trip');
  for (let i = 0; i < 4; i++) await page.getByRole('button', { name: 'Next', exact: true }).click();
  await page.getByLabel('Your name').fill('Local QA');
  await page.getByRole('textbox', { name: 'Email', exact: true }).fill('qa@example.invalid');
  await page.getByRole('button', { name: 'Send my trip request' }).click();
  await expect(page.getByLabel('Adults', { exact: true })).toBeVisible();
  await expect(page.getByLabel('Adults', { exact: true })).toBeFocused();
  await expect(page.getByLabel('Adults', { exact: true })).toHaveAttribute('aria-invalid', 'true');
});
test('list errors reveal the interests step and focus an accessible control', async ({ page }) => {
  await page.route('**/api/trip-builder.php', (route) =>
    route.fulfill({
      status: 422,
      contentType: 'application/json',
      body: JSON.stringify({
        ok: false,
        message: 'Please check the highlighted fields.',
        fieldErrors: { interests: 'Please choose a listed interest.' },
      }),
    }),
  );
  await page.goto('/plan-your-trip');
  for (let i = 0; i < 4; i++) await page.getByRole('button', { name: 'Next', exact: true }).click();
  await page.getByLabel('Your name').fill('Local QA');
  await page.getByRole('textbox', { name: 'Email', exact: true }).fill('qa@example.invalid');
  await page.getByRole('button', { name: 'Send my trip request' }).click();
  const field = page.locator('[name="interests[]"]').first();
  await expect(field).toBeVisible();
  await expect(field).toBeFocused();
  await expect(field).toHaveAttribute('aria-describedby', 'interests-error');
});
test('confirmation pages do not promise an acknowledgement email', async ({ page }) => {
  await page.goto('/thank-you');
  await expect(page.getByText('We have sent a confirmation to your email.')).toHaveCount(0);
  await expect(page.locator('[data-thanks-text]')).toContainText('Our team will review');
  await page.goto('/ko/thank-you');
  await expect(page.getByText('확인 메일을 보내드렸습니다.', { exact: false })).toHaveCount(0);
  await expect(page.getByText('콜롬보 팀이 확인 후 답변 드리겠습니다.', { exact: true })).toBeVisible();
});
