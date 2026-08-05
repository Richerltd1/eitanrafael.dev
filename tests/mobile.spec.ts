import { test, expect } from "@playwright/test";

const SLUGS = ["command-center", "agents-hub", "richertask"];

test.describe("mobile", () => {
  test("home does not scroll horizontally", async ({ page }) => {
    await page.goto("/");
    const overflow = await page.evaluate(
      () =>
        document.documentElement.scrollWidth -
        document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
  });

  for (const slug of SLUGS) {
    test(`${slug}: offers a new-tab link instead of the iframe`, async ({
      page,
    }) => {
      await page.goto(`/work/${slug}`);

      // A dense desktop dashboard crushed into 375px is worse than honest,
      // so below lg the frame is replaced by a link out.
      await expect(
        page.getByRole("link", { name: /open the demo in a new tab/i }),
      ).toBeVisible();
      await expect(
        page.getByRole("button", { name: /start the demo/i }),
      ).toBeHidden();
    });

    test(`${slug}: case study does not scroll horizontally`, async ({
      page,
    }) => {
      await page.goto(`/work/${slug}`);

      // The demo frame breaks out of the prose column to ~1200px, which is
      // exactly the kind of thing that overflows small screens.
      const overflow = await page.evaluate(
        () =>
          document.documentElement.scrollWidth -
          document.documentElement.clientWidth,
      );
      expect(overflow).toBeLessThanOrEqual(0);
    });
  }
});
