import { defineConfig, devices } from "@playwright/test";

// Port 3101 so the suite never collides with a dev server already on 3100.
const PORT = 3101;
const BASE_URL = `http://localhost:${PORT}`;

export default defineConfig({
  testDir: "./tests",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: [["list"]],
  use: {
    baseURL: BASE_URL,
    trace: "retain-on-failure",
  },
  projects: [
    {
      name: "desktop",
      use: { ...devices["Desktop Chrome"], viewport: { width: 1440, height: 900 } },
      // mobile.spec.ts asserts the small-screen layout; running it at desktop
      // width would fail by design.
      testIgnore: /mobile\.spec\.ts/,
    },
    {
      // Pixel 5 rather than an iPhone: it runs on Chromium, so the suite
      // needs only one browser download.
      name: "mobile",
      use: { ...devices["Pixel 5"] },
      testMatch: /mobile\.spec\.ts/,
    },
  ],
  webServer: {
    // A production build rather than `next dev`: it matches what's deployed,
    // and Next 16 refuses to run a second dev server for the same directory
    // (one is usually already up on 3100 for preview).
    command: `npm run build && npx next start --port ${PORT}`,
    url: BASE_URL,
    reuseExistingServer: !process.env.CI,
    timeout: 300_000,
  },
});
