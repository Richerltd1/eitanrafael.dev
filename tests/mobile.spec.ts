import { test, expect } from "@playwright/test";

const SLUGS = ["command-center", "agents-hub", "richertask"];

test.describe("mobile", () => {
  test("the Character stays put on touch and never swallows a scroll", async ({
    page,
  }) => {
    await page.goto("/");
    const him = page.locator("#character");
    await expect(him).toBeVisible();

    // No grab on touch: no grab cursor, and the browser keeps the gesture.
    expect(
      await him.evaluate((el) => getComputedStyle(el).touchAction),
    ).toBe("auto");
    const box = (await him.boundingBox())!;
    await page.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2);
    await expect(him).toHaveAttribute("data-state", "idle");
    await expect(him).toHaveAttribute("data-face", "0");
  });

  test("both actions sit on the first screen", async ({ page }) => {
    await page.goto("/");
    const viewport = page.viewportSize()!;
    for (const name of [/^email me$/i, /^download résumé$/i]) {
      const box = (await page
        .getByRole("link", { name })
        .first()
        .boundingBox())!;
      expect(box.y + box.height).toBeLessThanOrEqual(viewport.height);
    }
  });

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

      // Giant display type is exactly the kind of thing that overflows
      // small screens.
      const overflow = await page.evaluate(
        () =>
          document.documentElement.scrollWidth -
          document.documentElement.clientWidth,
      );
      expect(overflow).toBeLessThanOrEqual(0);
    });
  }
});
