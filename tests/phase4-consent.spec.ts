import { expect, test } from '@playwright/test';
import { readFileSync } from 'node:fs';
import ts from 'typescript';

const controller = ts
  .transpileModule(readFileSync('src/scripts/consent.ts', 'utf8'), {
    compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext },
  })
  .outputText.replace('export function installConsent', 'function installConsent');
const cfg = { ga4: 'G-LOCAL-TEST', clarity: 'local-test', ahrefs: 'local-test' };
const calls = `window.__vendorCalls = [];`;
async function setup(page: import('@playwright/test').Page, saved?: string) {
  const requests: string[] = [];
  await page.route('https://**/*', async (route) => {
    requests.push(route.request().url());
    // A local stand-in script records loading. It never calls the real vendor.
    await route.fulfill({
      contentType: 'application/javascript',
      body: 'window.__vendorCalls.push(document.currentScript.src);',
    });
  });
  await page.addInitScript(
    ({ controller, cfg, calls, saved }) => {
      if (saved !== undefined && !sessionStorage.getItem('qa-seeded')) {
        localStorage.setItem('pt-consent', saved);
        sessionStorage.setItem('qa-seeded', '1');
      }
      document.addEventListener('DOMContentLoaded', () => {
        const init = new Function(controller + '; installConsent(' + JSON.stringify(cfg) + ');');
        new Function(calls)();
        init();
      });
    },
    { controller, cfg, calls, saved },
  );
  await page.goto('/contact');
  return requests;
}

test('no consent or invalid preference loads no optional analytics', async ({ page }) => {
  const requests = await setup(page, 'invalid-value');
  await page.waitForTimeout(1700);
  expect(requests).toEqual([]);
  expect(await page.evaluate(() => document.documentElement.dataset.analyticsConsent)).toBe('unset');
});
test('accept loads each vendor once; reopening preserves the decision', async ({ page }) => {
  const requests = await setup(page);
  await page.evaluate(() => {
    window.ptConsent?.('granted');
    window.ptConsent?.('granted');
  });
  await expect.poll(() => requests.length).toBe(3);
  await page.evaluate(() => window.ptConsentOpen?.());
  expect(await page.evaluate(() => document.documentElement.dataset.analyticsConsent)).toBe('granted');
  expect(await page.evaluate(() => document.documentElement.dataset.consent)).toBe('unset');
  expect(new Set(requests).size).toBe(3);
});
test('declining before delayed startup cancels all loaders', async ({ page }) => {
  const requests = await setup(page);
  await page.evaluate(() => {
    window.ptConsent?.('granted');
    window.ptConsent?.('denied');
  });
  await page.waitForTimeout(1700);
  expect(requests).toEqual([]);
  expect(await page.evaluate(() => localStorage.getItem('pt-consent'))).toBe('denied');
});
test('withdrawal clears analytics cookies, reloads and does not restart tracking', async ({ page }) => {
  const requests = await setup(page, 'granted');
  await expect.poll(() => requests.length).toBe(3);
  await page.evaluate(() => {
    document.cookie = '_ga=synthetic; Path=/';
    document.cookie = '_clck=synthetic; Path=/';
    document.cookie = 'necessary-fixture=keep; Path=/';
  });
  await page.evaluate(() => {
    const vendor = window as unknown as { clarity: (...args: unknown[]) => void; gtag: (...args: unknown[]) => void };
    const clarity = vendor.clarity;
    vendor.clarity = (...args) => {
      sessionStorage.setItem('qa-clarity', JSON.stringify(args));
      clarity(...args);
    };
    const gtag = vendor.gtag;
    vendor.gtag = (...args) => {
      sessionStorage.setItem('qa-google', JSON.stringify(args));
      gtag(...args);
    };
  });
  const navigation = page.waitForEvent('domcontentloaded');
  await page.evaluate(() => window.ptConsent?.('denied'));
  await navigation;
  await page.waitForTimeout(1700);
  expect(requests.length).toBe(3);
  expect(await page.evaluate(() => document.cookie)).not.toContain('_ga=');
  expect(await page.evaluate(() => document.cookie)).not.toContain('_clck=');
  expect(await page.evaluate(() => document.cookie)).toContain('necessary-fixture=keep');
  expect(await page.evaluate(() => localStorage.getItem('pt-consent'))).toBe('denied');
  expect(await page.evaluate(() => JSON.parse(sessionStorage.getItem('qa-clarity')!))).toEqual([
    'consentv2',
    { ad_Storage: 'denied', analytics_Storage: 'denied' },
  ]);
  expect((await page.evaluate(() => JSON.parse(sessionStorage.getItem('qa-google')!)))[2].analytics_storage).toBe(
    'denied',
  );
});
test('another tab withdrawing consent stops an active tab', async ({ page, context }) => {
  const requests = await setup(page, 'granted');
  await expect.poll(() => requests.length).toBe(3);
  const other = await context.newPage();
  await other.goto('/about');
  const navigation = page.waitForEvent('domcontentloaded');
  await other.evaluate(() => localStorage.setItem('pt-consent', 'denied'));
  await navigation;
  await page.waitForTimeout(1700);
  expect(requests.length).toBe(3);
});
test('blocked browser storage remains opt-in, with no automatic tracking', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', {
      get() {
        throw new DOMException('Blocked', 'SecurityError');
      },
    });
  });
  const requests = await setup(page);
  await page.waitForTimeout(1700);
  expect(requests).toEqual([]);
  await page.evaluate(() => window.ptConsent?.('granted'));
  await expect.poll(() => requests.length).toBe(3);
});

test('preference buttons and footer control use the real consent handlers', async ({ page }) => {
  const requests = await setup(page);
  await page.evaluate(() => {
    const controls = document.createElement('div');
    controls.innerHTML =
      '<button data-consent-choice="granted">Accept fixture</button><button data-consent-choice="denied">Decline fixture</button>';
    document.body.append(controls);
  });
  const source = readFileSync('src/components/analytics/ConsentBanner.astro', 'utf8').match(
    /<script>([\s\S]*?)<\/script>/,
  )![1]!;
  const js = ts.transpileModule(source, {
    compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext },
  }).outputText;
  await page.addScriptTag({ content: js });
  await page.getByRole('button', { name: 'Accept fixture', exact: true }).click();
  await expect.poll(() => requests.length).toBe(3);
  await page.locator('[data-consent-reopen]').click();
  expect(await page.evaluate(() => document.documentElement.dataset.consent)).toBe('unset');
  expect(await page.evaluate(() => document.documentElement.dataset.analyticsConsent)).toBe('granted');
});

test('application events are discarded before consent and after withdrawal', async ({ page }) => {
  const requests = await setup(page);
  const source = readFileSync('src/lib/analytics.ts', 'utf8');
  const js = ts
    .transpileModule(source, { compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext } })
    .outputText.replace(/^export /gm, '');
  await page.addScriptTag({ content: js + '; window.__qaTrack = track;' });
  await page.evaluate(() => {
    (window as unknown as { __qaTrack: (event: string) => void }).__qaTrack('before-consent');
  });
  const events = () =>
    page.evaluate(() =>
      (window as unknown as { dataLayer: IArguments[] }).dataLayer
        .map((args) => Array.from(args))
        .filter((args) => args[0] === 'event'),
    );
  expect(await events()).toEqual([]);
  await page.evaluate(() => window.ptConsent?.('granted'));
  await page.evaluate(() => {
    (window as unknown as { __qaTrack: (event: string) => void }).__qaTrack('after-consent');
  });
  expect(await events()).toEqual([['event', 'after-consent', {}]]);
  // Decline before the delayed loaders start: no navigation is needed and new events must stop immediately.
  await page.evaluate(() => window.ptConsent?.('denied'));
  await page.evaluate(() => {
    (window as unknown as { __qaTrack: (event: string) => void }).__qaTrack('after-withdrawal');
  });
  expect(await events()).toEqual([['event', 'after-consent', {}]]);
  await page.waitForTimeout(1700);
  expect(requests).toEqual([]);
});

declare global {
  interface Window {
    ptConsent?: (value: string) => void;
    ptConsentOpen?: () => void;
  }
}
