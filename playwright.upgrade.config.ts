import { defineConfig } from '@playwright/test';
export default defineConfig({
  testDir: 'tests',
  testMatch: [
    'upgrade.spec.ts',
    'smoke.spec.ts',
    'phase2.spec.ts',
    'phase4-consent.spec.ts',
    'phase4-enquiry.spec.ts',
    'phase4-visual.spec.ts',
  ],
  use: {
    baseURL: process.env.PREVIEW_URL ?? 'http://127.0.0.1:4322',
    browserName: 'chromium',
    reducedMotion: 'reduce',
  },
  webServer: {
    command: 'PORT=4322 node scripts/serve-compressed.mjs',
    url: 'http://127.0.0.1:4322',
    reuseExistingServer: true,
  },
  // This static preview has no PHP mail handler. Do not send enquiries in local QA.
  grepInvert: /inline validation errors from the server|robots, sitemap/,
  snapshotPathTemplate: '/private/tmp/paradise-phase4-visual/{arg}{ext}',
  workers: 2,
  reporter: 'list',
});
