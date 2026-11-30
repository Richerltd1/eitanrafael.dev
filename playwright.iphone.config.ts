import { defineConfig, devices } from "@playwright/test";

/**
 * iPhone/WebKit pass against the DEPLOYED site — Safari's engine, where
 * iPhone-specific surprises live. Chromium coverage does not vouch for it.
 *   npx playwright test -c playwright.iphone.config.ts
 *   npx playwright test -c playwright.iphone.config.ts --grep "no JavaScript"
 */
export default defineConfig({
  testDir: "./tests",
  reporter: [["list"]],
  use: {
    baseURL: "https://eitanrafael.vercel.app",
    trace: "retain-on-failure",
  },
  projects: [
    {
      name: "iphone-live",
      use: { ...devices["iPhone 13"] },
      testMatch: /mobile\.spec\.ts|site\.spec\.ts/,
      // site.spec's desktop-pointer suites (grab, drag) don't apply on touch;
      // run mobile contracts by default and the no-JS suite via --grep.
      grep: /mobile|no JavaScript/,
    },
  ],
});
