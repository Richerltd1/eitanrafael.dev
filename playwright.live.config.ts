import { defineConfig, devices } from "@playwright/test";

/**
 * Runs the suite against the DEPLOYED site instead of a local build.
 * Used to distinguish real-browser behaviour from embedded-pane quirks:
 *   npx playwright test -c playwright.live.config.ts -g "grabbed"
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
      name: "desktop-live",
      use: {
        ...devices["Desktop Chrome"],
        viewport: { width: 1440, height: 900 },
      },
      testIgnore: /mobile\.spec\.ts/,
    },
  ],
});
