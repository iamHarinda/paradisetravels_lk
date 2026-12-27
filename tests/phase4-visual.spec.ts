import { expect, test } from '@playwright/test';
import { existsSync, copyFileSync, mkdirSync } from 'node:fs';
const folder = '/private/tmp/paradise-phase4-visual';
mkdirSync(folder, { recursive: true });
const desktop = [
  ['home', '/'],
  ['about', '/about'],
  ['leadership', '/leadership/upul-thabrew'],
  ['services', '/services'],
  ['partners', '/partnerships/south-korea'],
  ['contact', '/contact'],
];
const mobile = desktop.filter(([name]) => ['home', 'services', 'partners'].includes(name));
for (const [device, pages, width, height] of [
  ['desktop', desktop, 1440, 1000],
  ['mobile', mobile, 375, 900],
] as const)
  for (const [name, path] of pages) {
    const baseline = `/tmp/phase2-${name}-${device}.png`;
    const target = `${folder}/${name}-${device}.png`;
    if (existsSync(baseline)) copyFileSync(baseline, target);
    test(`approved ${name} ${device} appearance`, async ({ page }) => {
      expect(existsSync(target), 'Approved Phase 2 screenshot is required; do not create a new expected image.').toBe(
        true,
      );
      // Phase 2 mobile captures followed desktop browsing in the same browser, so
      // warm the responsive-image cache at desktop width before matching them.
      if (device === 'mobile') {
        await page.setViewportSize({ width: 1440, height: 1000 });
        await page.goto(path);
        await page.evaluate(() => document.fonts.ready);
      }
      await page.setViewportSize({ width, height });
      await page.goto(path);
      await page.evaluate(() => document.fonts.ready);
      expect(await page.screenshot({ animations: 'disabled' })).toMatchSnapshot(`${name}-${device}.png`, {
        maxDiffPixels: 0,
      });
    });
  }
